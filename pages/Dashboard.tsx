
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  TrendingUp, Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink,
  Trash2, RotateCcw, Layers, ShieldCheck, Link2
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { mockClients, mockStaff, mockAnnouncements } from '../services/mockData';
import { Region, User, Shift, Announcement } from '../types';
import Modal from '../components/Modal';
import { api } from '../services/api';
import { shiftService } from '../services/shiftService';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const { t, language } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // Announcement Form State
  const [newAnnouncement, setNewAnnouncement] = useState<Partial<Announcement>>({
      title: '', content: '', type: 'General', region: 'All', priority: 'Medium', linkedClientId: '', locationLabel: ''
  });

  // --- ROSTER STATE ---
  const [rosterStartDate, setRosterStartDate] = useState(new Date());
  const [globalShifts, setGlobalShifts] = useState<Shift[]>([]);
  const [draftShifts, setDraftShifts] = useState<Shift[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  // --- SHIFT EDITOR STATE ---
  const [isShiftEditorOpen, setIsShiftEditorOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Partial<Shift> | null>(null);
  const [newResourceLink, setNewResourceLink] = useState({ label: '', url: '' });

  useEffect(() => {
      // Initialize with data
      setGlobalShifts(shiftService.getAllShifts());
      const unsubscribe = shiftService.subscribe((updatedShifts) => {
          setGlobalShifts(updatedShifts);
      });
      return () => unsubscribe();
  }, []);

  useEffect(() => {
      if (isQuickRosterOpen) {
          // Clone strictly for draft mode
          setDraftShifts(JSON.parse(JSON.stringify(globalShifts)));
      }
  }, [isQuickRosterOpen, globalShifts]);

  // --- DAISY AI STATE ---
  const [isDaisyOpen, setIsDaisyOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{
      role: 'user'|'bot', 
      text: string, 
      timestamp: Date, 
      sources?: any[]
  }[]>([
      { role: 'bot', text: t('ai.greeting'), timestamp: new Date() }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [aiAvatar, setAiAvatar] = useState('');
  const [aiName, setAiName] = useState('Daisy');

  useEffect(() => {
      const loadSettings = () => {
          setAiAvatar(localStorage.getItem('aiAvatar') || '');
          setAiName(localStorage.getItem('aiName') || 'Daisy');
      };
      loadSettings();
      window.addEventListener('ai-settings-changed', loadSettings);
      if (isDaisyOpen && chatEndRef.current) {
          chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
      return () => window.removeEventListener('ai-settings-changed', loadSettings);
  }, [chatMessages, isDaisyOpen]);

  // Updated to use RAG Backend with Language
  const handleChatSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      
      const userMsg = chatInput;
      setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
      setChatInput('');
      setIsChatLoading(true);
      
      try {
          // Pass language to backend to format the response
          const response = await api.ai.query({ query: userMsg, language });
          
          setChatMessages(prev => [...prev, { 
              role: 'bot', 
              text: response.answer, 
              timestamp: new Date(),
              sources: response.sources
          }]);
      } catch (e) {
          setChatMessages(prev => [...prev, { role: 'bot', text: language === 'es' ? "Error de conexión." : "Connection error.", timestamp: new Date() }]);
      } finally {
          setIsChatLoading(false);
      }
  };

  // --- DATA PROCESSING ---
  const filteredClients = useMemo(() => selectedRegion === 'All' ? mockClients : mockClients.filter(c => c.region === selectedRegion), [selectedRegion]);
  const filteredStaff = useMemo(() => selectedRegion === 'All' ? mockStaff : mockStaff.filter(s => s.region === selectedRegion), [selectedRegion]);
  const dashboardShifts = useMemo(() => {
    if (selectedRegion === 'All') return globalShifts;
    const clientIdsInRegion = new Set(mockClients.filter(c => c.region === selectedRegion).map(c => c.id));
    return globalShifts.filter(s => clientIdsInRegion.has(s.clientId));
  }, [selectedRegion, globalShifts]);
  
  // ROSTER UTILS
  const rosterDays = useMemo(() => {
      const days = [];
      const start = new Date(rosterStartDate);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday start
      const monday = new Date(start.setDate(diff));
      for (let i = 0; i < 7; i++) {
          const d = new Date(monday);
          d.setDate(monday.getDate() + i);
          days.push(d);
      }
      return days;
  }, [rosterStartDate]);

  // --- ACTIONS --- 
  const handlePostAnnouncement = (e: React.FormEvent) => {
      e.preventDefault();
      const announcement: Announcement = {
          id: `ann_${Date.now()}`,
          title: newAnnouncement.title!,
          content: newAnnouncement.content!,
          date: new Date().toISOString().split('T')[0],
          author: user.name,
          priority: newAnnouncement.priority as any,
          type: newAnnouncement.type as any,
          region: newAnnouncement.region as any,
          linkedClientId: newAnnouncement.linkedClientId,
          locationLabel: newAnnouncement.locationLabel,
          status: 'Open'
      };
      mockAnnouncements.unshift(announcement);
      setIsAnnouncementModalOpen(false);
      alert("📢 Announcement Broadcasted");
      setNewAnnouncement({ title: '', content: '', type: 'General', region: 'All', priority: 'Medium', linkedClientId: '', locationLabel: '' });
  };

  // Roster Management (Client-centric)
  const handleAddShiftStart = (clientId: string, dateStr: string) => {
      setEditingShift({
          id: `draft_${Date.now()}_${Math.random()}`,
          date: dateStr,
          startTime: '09:00',
          endTime: '12:00',
          type: 'Visit',
          status: 'Scheduled',
          clientId: clientId,
          staffId: '', // Default to empty string for "Unassigned"
          resources: [],
          notifyOnComplete: { family: false, admin: false, manager: false }
      });
      setIsShiftEditorOpen(true);
  };

  const handleEditShiftStart = (shift: Shift) => {
      setEditingShift({ ...shift });
      setIsShiftEditorOpen(true);
  };

  const handleSaveShift = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingShift) return;

      const updatedShift = { 
          ...editingShift,
          staffId: editingShift.staffId === '' ? undefined : editingShift.staffId 
      } as Shift;

      setDraftShifts(prev => {
          const existingIndex = prev.findIndex(s => s.id === updatedShift.id);
          if (existingIndex > -1) {
              const newDrafts = [...prev];
              newDrafts[existingIndex] = updatedShift;
              return newDrafts;
          } else {
              return [...prev, updatedShift];
          }
      });
      
      setIsShiftEditorOpen(false);
      setEditingShift(null);
  };

  const handlePublishRoster = () => {
      setIsPublishing(true);
      setTimeout(() => {
          shiftService.publishRoster(draftShifts);
          setIsPublishing(false);
          setIsQuickRosterOpen(false);
          alert(language === 'es' ? "✅ Turnos publicados" : "✅ Roster Published!");
      }, 800);
  };

  const handleCopyPreviousWeek = () => {
      // Simulating copying logic by just duplicating generic shifts
      const newShifts = [...draftShifts];
      filteredClients.forEach(c => {
          // Add a dummy shift for demo
          if (!newShifts.some(s => s.clientId === c.id)) {
              newShifts.push({
                  id: `copy_${Date.now()}_${c.id}`,
                  date: rosterDays[0].toISOString().split('T')[0],
                  startTime: '09:00',
                  endTime: '13:00',
                  type: 'Visit',
                  status: 'Scheduled',
                  clientId: c.id,
                  staffId: undefined
              });
          }
      });
      setDraftShifts(newShifts);
  };

  const handleClearWeek = () => {
      if(confirm("Clear all draft shifts for this view?")) {
          setDraftShifts([]);
      }
  };

  const handleAddResource = () => {
      if(newResourceLink.label && newResourceLink.url) {
          setEditingShift(prev => ({
              ...prev,
              resources: [...(prev?.resources || []), newResourceLink]
          }));
          setNewResourceLink({label: '', url: ''});
      }
  };

  // Helper to Render Chat Content with Sources
  const renderChatContent = (msg: {role: 'user'|'bot', text: string, sources?: any[]}) => {
      if (msg.role === 'user') return <div className="whitespace-pre-wrap">{msg.text}</div>;
      
      return (
          <div className="space-y-3">
              <div className="whitespace-pre-wrap">{msg.text}</div>
              {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-purple-100 grid gap-2">
                      <p className="text-[10px] font-bold text-purple-700 uppercase tracking-wider flex items-center">
                          <Database size={10} className="mr-1"/> {language === 'es' ? 'Fuentes' : 'Sources'}
                      </p>
                      {msg.sources.map((src, i) => (
                          <div key={i} className="bg-purple-50 p-2 rounded border border-purple-100 text-xs">
                              <div className="font-bold text-purple-900 truncate">{src.title}</div>
                              <div className="text-purple-700 opacity-80 truncate text-[10px]">{src.snippet}</div>
                          </div>
                      ))}
                  </div>
              )}
          </div>
      );
  };

  const firstName = user ? user.name.split(' ')[0] : 'Admin';

  // Metrics
  const kpiData = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const upcomingShifts = dashboardShifts.filter(s => s.status === 'Scheduled').length;
    const incidents = filteredClients.reduce((acc, client) => acc + client.recentNotes.filter(n => n.isFlagged).length, 0);
    const staffClientRatio = activeClients > 0 ? (activeStaff / activeClients).toFixed(2) : '0';
    return { activeClients, activeStaff, upcomingShifts, incidents, staffClientRatio };
  }, [filteredClients, filteredStaff, dashboardShifts]);

  const unassignedCount = draftShifts.filter(s => !s.staffId).length;

  const complianceStats = useMemo(() => {
      const today = new Date();
      const warningDate = new Date();
      warningDate.setDate(today.getDate() + 30);
      let staffExpiring = 0;
      let clientExpiring = 0;
      filteredStaff.forEach(s => {
          s.documents.forEach(d => { if (d.expiryDate) { const exp = new Date(d.expiryDate); if (exp < warningDate && exp >= today) staffExpiring++; } });
      });
      filteredClients.forEach(c => {
          c.documents.forEach(d => { if (d.expiryDate) { const exp = new Date(d.expiryDate); if (exp < warningDate && exp >= today) clientExpiring++; } });
      });
      return { staffExpiring, clientExpiring, total: staffExpiring + clientExpiring };
  }, [filteredStaff, filteredClients]);

  const volumeData = useMemo(() => {
    return [
      { name: 'Mon', visits: 50 + Math.floor(Math.random() * 10) },
      { name: 'Tue', visits: 50 + Math.floor(Math.random() * 15) },
      { name: 'Wed', visits: 50 + Math.floor(Math.random() * 12) },
      { name: 'Thu', visits: 50 + Math.floor(Math.random() * 20) },
      { name: 'Fri', visits: 50 + Math.floor(Math.random() * 18) },
      { name: 'Sat', visits: 20 },
      { name: 'Sun', visits: 15 },
    ];
  }, []);

  const careLevelData = useMemo(() => {
    const levels = { Low: 0, Medium: 0, High: 0, Palliative: 0 };
    filteredClients.forEach(c => { if (c.careLevel) levels[c.careLevel]++; });
    return Object.entries(levels).map(([name, value]) => ({ name: t(`care.${name.toLowerCase()}`) || name, value }));
  }, [filteredClients, t]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8 relative pb-20">
      {/* HEADER SECTION */}
      <div className="relative flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-slate-200 pb-6">
        
        {/* Title */}
        <div className="z-10 w-full xl:w-auto">
          <h1 className="text-2xl font-bold text-gray-800">{t('dash.welcome')}, {firstName}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('dash.location')} • {selectedRegion === 'All' ? 'HQ' : selectedRegion}</p>
        </div>
        
        {/* CENTERED AI CARD */}
        <div className="w-full xl:absolute xl:left-1/2 xl:-translate-x-1/2 z-0 flex justify-center order-last xl:order-none mt-4 xl:mt-0">
            <button onClick={() => setIsDaisyOpen(true)} className="group relative w-full max-w-sm xl:w-72 flex items-center gap-4 bg-white p-2 pr-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-purple-50 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                    {aiAvatar ? <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" /> : <Bot size={24} strokeWidth={1.5} />}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full z-10"></div>
                </div>
                <div className="relative flex-1 text-left">
                    <div className="flex justify-between items-center"><span className="font-bold text-slate-800 text-sm group-hover:text-indigo-900 transition-colors">{aiName} AI</span><Sparkles size={14} className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></div>
                    <div className="flex items-center text-xs text-slate-500 mt-0.5 group-hover:text-slate-600"><span className="truncate">{language === 'es' ? 'Asistente Activo' : 'Active Assistant'}</span></div>
                </div>
            </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 z-10 w-full xl:w-auto xl:justify-end">
          <button 
            onClick={() => setIsAnnouncementModalOpen(true)} 
            className="flex-1 xl:flex-none items-center justify-center bg-slate-900 text-white px-3 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-all flex"
          >
            <Megaphone size={16} className="mr-2" /> {t('dash.broadcast')}
          </button>
          <button onClick={() => setIsQuickRosterOpen(true)} className="flex-1 xl:flex-none items-center justify-center flex bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 hover:border-slate-400 transition-all">
            <CalendarClock size={18} className="mr-2 text-purple-600" /> {t('dash.quick_roster')}
          </button>
          <div className="relative w-full xl:w-auto">
            <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm hover:border-red-300 transition-colors cursor-pointer">
              <option value="All">All Regions</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500" size={18} />
          </div>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t('dash.active_clients')} value={kpiData.activeClients} trend="Total Census" trendUp={true} icon={Users} color="blue" />
        <StatCard title={t('dash.active_staff')} value={kpiData.activeStaff} trend={`Ratio: ${kpiData.staffClientRatio}`} trendUp={true} icon={UserCheck} color="green" />
        <StatCard title={t('dash.scheduled_visits')} value={kpiData.upcomingShifts} trend="7 Days" trendUp={true} icon={Calendar} color="purple" />
        <StatCard title={t('dash.critical_actions')} value={kpiData.incidents} trend="Alerts" trendUp={kpiData.incidents === 0} icon={AlertTriangle} color={kpiData.incidents > 0 ? 'red' : 'green'} />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> Volume</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs><linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip />
                <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center"><HeartPulse size={20} className="mr-2 text-purple-500" /> Dependency</h3>
          <div className="h-56 w-full relative">
             <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                    <Pie data={careLevelData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {careLevelData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </RePieChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* RECENT SHIFTS & ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Briefcase size={18} className="mr-2 text-emerald-600" /> {t('dash.recent_shifts')}</h3>
              <div className="space-y-4">
                  {dashboardShifts.slice(0, 4).map((shift, idx) => (
                      <div key={idx} className="flex items-start pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                          <div className={`mt-1.5 w-2 h-2 rounded-full mr-3 shrink-0 ${shift.status === 'Completed' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                          <div>
                              <div className="text-sm font-medium text-slate-800">{mockClients.find(c => c.id === shift.clientId)?.firstName} • {shift.type}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{shift.date} • {shift.startTime}</div>
                          </div>
                          <div className="ml-auto text-xs bg-slate-50 px-2 py-1 rounded text-slate-500 font-medium">{mockStaff.find(s => s.id === shift.staffId)?.firstName || 'Unassigned'}</div>
                      </div>
                  ))}
                  {dashboardShifts.length === 0 && <div className="text-slate-400 text-sm italic">No recent shifts.</div>}
              </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center"><AlertTriangle size={18} className="mr-2 text-orange-500" /> {t('dash.pending_actions')}</h3>
              <div className="space-y-3">
                  {complianceStats.total > 0 && (
                      <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg">
                          <div className="flex items-center"><FileText size={16} className="text-red-600 mr-2" /><span className="text-sm font-medium text-red-900">{complianceStats.total} Docs Expiring</span></div>
                      </div>
                  )}
                  {filteredClients.filter(c => c.status === 'Assessment').map(client => (
                      <div key={client.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg">
                          <div className="flex items-center"><UserCheck size={16} className="text-orange-600 mr-2" /><span className="text-sm font-medium text-orange-900">Lead: {client.firstName} {client.lastName}</span></div>
                      </div>
                  ))}
                  {complianceStats.total === 0 && filteredClients.filter(c => c.status === 'Assessment').length === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 text-slate-400"><UserCheck size={32} className="mb-2 opacity-50" /><p className="text-sm">{t('dash.no_docs')}</p></div>
                  )}
              </div>
          </div>
      </div>

      {/* QUICK ROSTER MODAL - PROFESSIONAL ENTERPRISE VIEW */}
      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title="Master Planner (Draft Mode)" size="full" noPadding>
          <div className="flex flex-col h-[85vh] bg-white">
              {/* Professional Toolbar */}
              <div className="flex flex-col md:flex-row justify-between items-center p-4 border-b border-slate-200 bg-slate-50 gap-4">
                  <div className="flex items-center gap-4">
                      <div className="flex bg-white rounded-lg border border-slate-300 shadow-sm">
                          <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() - 7)))} className="px-3 py-2 border-r border-slate-200 hover:bg-slate-50 text-slate-600"><ChevronLeft size={18}/></button>
                          <div className="px-4 py-2 text-sm font-bold text-slate-700 min-w-[140px] text-center flex items-center justify-center bg-slate-50/50">
                              <Calendar size={14} className="mr-2 text-slate-400" />
                              {rosterDays[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {rosterDays[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </div>
                          <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() + 7)))} className="px-3 py-2 border-l border-slate-200 hover:bg-slate-50 text-slate-600"><ChevronRight size={18}/></button>
                      </div>
                      
                      <div className="hidden md:flex gap-3 text-xs">
                          <span className="flex items-center px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md font-medium">
                              <AlertCircle size={12} className="mr-1.5" /> {unassignedCount} Unassigned
                          </span>
                          <span className="flex items-center px-3 py-1.5 bg-white text-slate-600 border border-slate-200 rounded-md font-medium">
                              <Layers size={12} className="mr-1.5" /> {draftShifts.length} Shifts Total
                          </span>
                      </div>
                  </div>

                  <div className="flex items-center gap-3">
                      <button onClick={handleCopyPreviousWeek} className="flex items-center px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
                          <Copy size={14} className="mr-2 text-slate-500" /> Copy Previous
                      </button>
                      <button onClick={handleClearWeek} className="flex items-center px-3 py-2 text-xs font-bold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors shadow-sm">
                          <Trash2 size={14} className="mr-2" /> Clear
                      </button>
                      <div className="h-6 w-px bg-slate-300 mx-1"></div>
                      <button onClick={handlePublishRoster} className="flex items-center px-5 py-2.5 text-sm font-bold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-all shadow-md">
                          {isPublishing ? <RotateCcw size={16} className="mr-2 animate-spin"/> : <Check size={16} className="mr-2"/>}
                          {isPublishing ? 'Publishing...' : 'Publish Roster'}
                      </button>
                  </div>
              </div>

              {/* Advanced Grid */}
              <div className="flex-1 overflow-auto bg-slate-100 relative">
                  <table className="w-full text-left border-collapse border-spacing-0">
                      {/* Sticky Header */}
                      <thead className="bg-white sticky top-0 z-20 shadow-sm">
                          <tr>
                              <th className="p-3 border-b border-r border-slate-200 min-w-[220px] w-[220px] bg-white sticky left-0 z-30">
                                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-2">Client / Location</div>
                              </th>
                              {rosterDays.map((d, i) => {
                                  const isToday = d.toDateString() === new Date().toDateString();
                                  return (
                                      <th key={i} className={`p-2 border-b border-r border-slate-200 min-w-[140px] text-center ${isToday ? 'bg-purple-50/50' : 'bg-white'}`}>
                                          <div className={`text-xs font-bold uppercase mb-1 ${isToday ? 'text-purple-600' : 'text-slate-500'}`}>
                                              {d.toLocaleDateString(undefined, {weekday: 'short'})}
                                          </div>
                                          <div className={`text-lg font-bold ${isToday ? 'text-purple-700' : 'text-slate-800'}`}>
                                              {d.getDate()}
                                          </div>
                                      </th>
                                  )
                              })}
                          </tr>
                      </thead>
                      
                      {/* Body */}
                      <tbody className="bg-white">
                          {filteredClients.map((client, idx) => (
                              <tr key={client.id} className="hover:bg-slate-50 transition-colors group">
                                  {/* Sticky Client Column */}
                                  <td className="p-3 border-r border-b border-slate-200 bg-white group-hover:bg-slate-50 sticky left-0 z-10 transition-colors align-top">
                                      <div className="flex items-center gap-3">
                                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${client.careLevel === 'High' ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600'}`}>
                                              {client.firstName[0]}{client.lastName[0]}
                                          </div>
                                          <div className="min-w-0">
                                              <div className="text-sm font-bold text-slate-800 truncate">{client.firstName} {client.lastName}</div>
                                              <div className="text-[10px] text-slate-500 truncate flex items-center">
                                                  <MapPin size={10} className="mr-1" /> {client.city}
                                              </div>
                                          </div>
                                      </div>
                                  </td>

                                  {/* Shift Cells - Multi-Shift Logic */}
                                  {rosterDays.map((d, i) => {
                                      const dateStr = d.toISOString().split('T')[0];
                                      // Get ALL shifts for this client/day
                                      const shifts = draftShifts.filter(s => s.clientId === client.id && s.date === dateStr);
                                      const isToday = d.toDateString() === new Date().toDateString();

                                      return (
                                          <td 
                                            key={i} 
                                            className={`p-1.5 border-b border-r border-slate-200 relative align-top min-h-[5rem] transition-colors ${isToday ? 'bg-purple-50/10' : ''} hover:bg-blue-50/20`}
                                          >
                                              <div className="flex flex-col gap-1.5 h-full min-h-[4rem]">
                                                  {shifts.map((shift) => {
                                                      const staff = shift.staffId ? mockStaff.find(s => s.id === shift.staffId) : null;
                                                      const isUnassigned = !staff;
                                                      return (
                                                          <div 
                                                              key={shift.id}
                                                              onClick={() => handleEditShiftStart(shift)}
                                                              className={`
                                                                  w-full rounded-md border p-1.5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all cursor-pointer group/card
                                                                  ${isUnassigned 
                                                                      ? 'bg-amber-50 border-amber-200 border-dashed' 
                                                                      : 'bg-white border-slate-200 border-l-4 border-l-blue-500'}
                                                              `}
                                                          >
                                                              <div className="flex justify-between items-start">
                                                                  <span className={`text-[10px] font-bold ${isUnassigned ? 'text-amber-700' : 'text-slate-700'}`}>
                                                                      {shift.startTime} - {shift.endTime}
                                                                  </span>
                                                                  {isUnassigned && <AlertCircle size={10} className="text-amber-500" />}
                                                              </div>
                                                              
                                                              <div className="text-xs font-medium truncate mt-1">
                                                                  {staff ? (
                                                                      <span className="text-blue-700">{staff.firstName}</span>
                                                                  ) : (
                                                                      <span className="text-amber-600 italic">Unassigned</span>
                                                                  )}
                                                              </div>
                                                              
                                                              <div className="flex justify-between items-center mt-1 pt-1 border-t border-slate-100/50">
                                                                  <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">
                                                                      {shift.type === 'Visit' ? 'VIS' : shift.type.substring(0,3)}
                                                                  </span>
                                                                  <div className="flex gap-1">
                                                                      {shift.resources && shift.resources.length > 0 && <Link2 size={10} className="text-slate-400" />}
                                                                      {(shift.notifyOnComplete?.admin || shift.notifyOnComplete?.family) && <Bell size={10} className="text-slate-400" />}
                                                                  </div>
                                                              </div>
                                                          </div>
                                                      );
                                                  })}
                                                  
                                                  {/* Add Button Inside Cell */}
                                                  <button 
                                                      onClick={() => handleAddShiftStart(client.id, dateStr)}
                                                      className="w-full py-1 rounded border border-dashed border-slate-200 text-slate-300 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50 transition-all flex items-center justify-center mt-auto"
                                                  >
                                                      <Plus size={14} />
                                                  </button>
                                              </div>
                                          </td>
                                      )
                                  })}
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </Modal>

      {/* SHIFT EDITOR MODAL */}
      <Modal isOpen={isShiftEditorOpen} onClose={() => setIsShiftEditorOpen(false)} title="Shift Details" size="lg">
          {editingShift && (
              <form onSubmit={handleSaveShift} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time</label>
                          <div className="flex gap-2 items-center">
                              <input 
                                  type="time" 
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                  value={editingShift.startTime}
                                  onChange={e => setEditingShift({...editingShift, startTime: e.target.value})}
                              />
                              <span className="text-slate-400">-</span>
                              <input 
                                  type="time" 
                                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                  value={editingShift.endTime}
                                  onChange={e => setEditingShift({...editingShift, endTime: e.target.value})}
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                          <select 
                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                              value={editingShift.type}
                              onChange={e => setEditingShift({...editingShift, type: e.target.value as any})}
                          >
                              <option value="Visit">Hourly Visit</option>
                              <option value="Live-in">Live-In</option>
                              <option value="Night Shift">Night Shift</option>
                              <option value="Nursing Procedure">Nursing Procedure</option>
                          </select>
                      </div>
                  </div>

                  {/* Staff Association */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Associate Staff Member</label>
                      <select 
                          className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500"
                          value={editingShift.staffId || ''}
                          onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}
                      >
                          <option value="">-- Unassigned (Open) --</option>
                          {filteredStaff.map(s => (
                              <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                          ))}
                      </select>
                  </div>

                  {/* Advanced Options Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Notifications */}
                      <div className="border border-slate-200 rounded-xl p-4">
                          <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                              <Bell size={16} className="mr-2 text-slate-500" /> Notify on Completion
                          </h4>
                          <div className="space-y-2">
                              <label className="flex items-center space-x-2 cursor-pointer">
                                  <input 
                                      type="checkbox" 
                                      className="rounded text-blue-600 focus:ring-blue-500"
                                      checked={editingShift.notifyOnComplete?.family || false}
                                      onChange={e => setEditingShift({
                                          ...editingShift, 
                                          notifyOnComplete: { ...editingShift.notifyOnComplete!, family: e.target.checked }
                                      })}
                                  />
                                  <span className="text-sm text-slate-600">Family App Notification</span>
                              </label>
                              <label className="flex items-center space-x-2 cursor-pointer">
                                  <input 
                                      type="checkbox" 
                                      className="rounded text-blue-600 focus:ring-blue-500"
                                      checked={editingShift.notifyOnComplete?.admin || false}
                                      onChange={e => setEditingShift({
                                          ...editingShift, 
                                          notifyOnComplete: { ...editingShift.notifyOnComplete!, admin: e.target.checked }
                                      })}
                                  />
                                  <span className="text-sm text-slate-600">Admin Email Alert</span>
                              </label>
                          </div>
                      </div>

                      {/* Links */}
                      <div className="border border-slate-200 rounded-xl p-4">
                          <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                              <Link2 size={16} className="mr-2 text-slate-500" /> Links & Resources
                          </h4>
                          <div className="space-y-2 mb-3">
                              {editingShift.resources?.map((res, i) => (
                                  <div key={i} className="flex justify-between items-center text-xs bg-slate-50 p-2 rounded">
                                      <a href={res.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate max-w-[150px]">{res.label}</a>
                                      <button 
                                          type="button"
                                          onClick={() => setEditingShift({
                                              ...editingShift,
                                              resources: editingShift.resources?.filter((_, idx) => idx !== i)
                                          })}
                                          className="text-slate-400 hover:text-red-500"
                                      >
                                          <X size={12} />
                                      </button>
                                  </div>
                              ))}
                          </div>
                          <div className="flex gap-2">
                              <input 
                                  type="text" 
                                  placeholder="Label" 
                                  className="w-1/3 border rounded px-2 py-1 text-xs"
                                  value={newResourceLink.label}
                                  onChange={e => setNewResourceLink({...newResourceLink, label: e.target.value})}
                              />
                              <input 
                                  type="text" 
                                  placeholder="https://..." 
                                  className="flex-1 border rounded px-2 py-1 text-xs"
                                  value={newResourceLink.url}
                                  onChange={e => setNewResourceLink({...newResourceLink, url: e.target.value})}
                              />
                              <button 
                                  type="button" 
                                  onClick={handleAddResource}
                                  className="bg-slate-100 px-2 rounded hover:bg-slate-200 text-slate-600"
                              >
                                  <Plus size={14} />
                              </button>
                          </div>
                      </div>
                  </div>

                  <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                      <button type="button" onClick={() => setIsShiftEditorOpen(false)} className="px-4 py-2 text-sm text-slate-600 font-bold bg-slate-100 rounded-lg hover:bg-slate-200">{t('common.cancel')}</button>
                      <button type="submit" className="px-6 py-2 text-sm text-white font-bold bg-slate-900 rounded-lg hover:bg-slate-800 flex items-center">
                          <Check size={16} className="mr-2" /> Save Shift
                      </button>
                  </div>
              </form>
          )}
      </Modal>

      {/* ANNOUNCEMENT MODAL - UPGRADED UI */}
      <Modal isOpen={isAnnouncementModalOpen} onClose={() => setIsAnnouncementModalOpen(false)} title="Compose Broadcast" size="lg">
          <form onSubmit={handlePostAnnouncement} className="space-y-6 p-2">
              
              {/* Type Selection */}
              <div className="grid grid-cols-2 gap-4">
                  <button
                      type="button"
                      onClick={() => setNewAnnouncement({...newAnnouncement, type: 'General'})}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${newAnnouncement.type === 'General' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 hover:border-slate-300 text-slate-500'}`}
                  >
                      <Megaphone size={24} className="mb-2" />
                      <span className="font-bold text-sm">General Update</span>
                  </button>
                  <button
                      type="button"
                      onClick={() => setNewAnnouncement({...newAnnouncement, type: 'Opportunity'})}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${newAnnouncement.type === 'Opportunity' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 hover:border-slate-300 text-slate-500'}`}
                  >
                      <Briefcase size={24} className="mb-2" />
                      <span className="font-bold text-sm">Shift Opportunity</span>
                  </button>
              </div>

              {/* Priority & Region */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Priority Level</label>
                      <div className="flex bg-slate-100 p-1 rounded-lg">
                          {['Low', 'Medium', 'High'].map((p) => {
                              const isActive = newAnnouncement.priority === p;
                              const activeClass = p === 'High' ? 'bg-white text-red-600 shadow-sm ring-1 ring-red-100' : p === 'Medium' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-orange-100' : 'bg-white text-blue-600 shadow-sm ring-1 ring-blue-100';
                              return (
                                  <button
                                      key={p}
                                      type="button"
                                      onClick={() => setNewAnnouncement({...newAnnouncement, priority: p as any})}
                                      className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${isActive ? activeClass : 'text-slate-500 hover:text-slate-600'}`}
                                  >
                                      {p}
                                  </button>
                              );
                          })}
                      </div>
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Target Region</label>
                      <select 
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-slate-200"
                          value={newAnnouncement.region}
                          onChange={(e) => setNewAnnouncement({...newAnnouncement, region: e.target.value as any})}
                      >
                          <option value="All">Global (All Regions)</option>
                          <option value="Costa del Sol">Costa del Sol</option>
                          <option value="Costa Blanca">Costa Blanca</option>
                          <option value="Costa Almeria">Costa Almeria</option>
                      </select>
                  </div>
              </div>

              {/* Content Inputs */}
              <div className="space-y-4">
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Headline</label>
                      <input 
                          className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                          placeholder="e.g. Urgent Cover Needed / Policy Update"
                          value={newAnnouncement.title} 
                          onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})} 
                      />
                  </div>
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Message Body</label>
                      <textarea 
                          className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 text-sm text-slate-600 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all min-h-[120px] resize-none" 
                          placeholder="Type your message here..."
                          value={newAnnouncement.content} 
                          onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})} 
                      />
                  </div>
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition-transform active:scale-[0.98] shadow-lg flex items-center justify-center">
                  <SendIcon size={18} className="mr-2" /> Broadcast Now
              </button>
          </form>
      </Modal>

      {/* DAISY CHAT MODAL - UPGRADED UI */}
      <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title={""} size="lg" noPadding={true}>
          <div className="flex flex-col h-[650px] bg-slate-50 font-sans">
              {/* Custom Header for Chat */}
              <div className="bg-white border-b border-slate-200 p-5 flex justify-between items-center shadow-sm z-10">
                  <div className="flex items-center gap-4">
                      <div className="relative">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 p-0.5 shadow-md">
                              <div className="w-full h-full rounded-full bg-white p-0.5">
                                <img 
                                    src={aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`} 
                                    alt="AI" 
                                    className="w-full h-full rounded-full object-cover bg-slate-100"
                                />
                              </div>
                          </div>
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-sm" title="System Operational"></div>
                      </div>
                      <div>
                          <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                              {aiName} 
                              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-widest border border-indigo-100">
                                  Pro
                              </span>
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                              <span className="flex items-center text-emerald-600 bg-emerald-50 px-1.5 rounded">
                                <Activity size={10} className="mr-1" /> {language === 'es' ? 'Activo' : 'Online'}
                              </span>
                              <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                              <span className="flex items-center">
                                <Sparkles size={10} className="mr-1 text-violet-500" /> Gemini 2.5
                              </span>
                          </div>
                      </div>
                  </div>
                  <div className="flex items-center gap-2">
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="Clear History">
                          <Trash2 size={18} />
                      </button>
                      <div className="w-px h-6 bg-slate-200 mx-1"></div>
                      <button onClick={() => setIsDaisyOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                          <X size={20} />
                      </button>
                  </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-slate-50/50 relative">
                  {/* Empty State / Suggestions */}
                  {chatMessages.length <= 1 && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-8 opacity-40">
                          <Bot size={64} className="text-slate-300 mb-4" />
                          <p className="text-slate-400 text-sm text-center max-w-xs">
                              I have access to your roster, compliance docs, and client protocols.
                          </p>
                      </div>
                  )}

                  {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
                          <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                              {/* Avatar for Bot only */}
                              {msg.role === 'bot' && (
                                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-1">
                                      <Bot size={16} className="text-indigo-600" />
                                  </div>
                              )}
                              
                              {/* Message Bubble */}
                              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative group ${
                                  msg.role === 'user' 
                                      ? 'bg-slate-900 text-white rounded-tr-none' 
                                      : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                              }`}>
                                  {renderChatContent(msg)}
                                  <div className={`text-[9px] mt-1.5 text-right opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'text-slate-400' : 'text-slate-300'}`}>
                                      {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </div>
                              </div>
                          </div>
                      </div>
                  ))}
                  
                  {isChatLoading && (
                      <div className="flex justify-start animate-in fade-in">
                          <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-1">
                                  <Bot size={16} className="text-indigo-600" />
                              </div>
                              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                                  <span className="flex gap-1">
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-100"></span>
                                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-200"></span>
                                  </span>
                                  <span className="text-xs text-slate-400 ml-2 font-medium">{t('ai.thinking')}</span>
                              </div>
                          </div>
                      </div>
                  )}
                  <div ref={chatEndRef} />
              </div>

              {/* Suggestions (Visible if history is short) */}
              {chatMessages.length <= 1 && (
                  <div className="px-6 pb-2">
                      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                          {[
                              "Draft a late payment email",
                              "Summarize recent incidents",
                              "Check compliance for new staff",
                              "Explain Spanish labor laws"
                          ].map((suggestion, i) => (
                              <button 
                                  key={i}
                                  onClick={() => { setChatInput(suggestion); }}
                                  className="whitespace-nowrap px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors shadow-sm"
                              >
                                  {suggestion}
                              </button>
                          ))}
                      </div>
                  </div>
              )}

              {/* Input Area */}
              <div className="p-5 bg-white border-t border-slate-200">
                  <form onSubmit={handleChatSend} className="relative flex items-end gap-2">
                      <div className="relative flex-1 bg-slate-50 border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all shadow-inner">
                          <input 
                              type="text" 
                              className="w-full bg-transparent border-none pl-4 pr-12 py-3.5 text-sm focus:ring-0 text-slate-800 placeholder:text-slate-400" 
                              placeholder={t('ai.chat_placeholder')} 
                              value={chatInput} 
                              onChange={e => setChatInput(e.target.value)} 
                              disabled={isChatLoading} 
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                              <button type="button" className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors" title="Voice Input">
                                  <Mic size={18} />
                              </button>
                          </div>
                      </div>
                      <button 
                          type="submit" 
                          disabled={!chatInput.trim() || isChatLoading} 
                          className="p-3.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all active:scale-95"
                      >
                          <SendIcon size={18} />
                      </button>
                  </form>
                  <div className="flex justify-center mt-3 items-center gap-1.5 text-[10px] text-slate-400">
                      <ShieldCheck size={10} className="text-emerald-500" />
                      <span>Private Enterprise Instance. Data strictly confidential (GDPR).</span>
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
