
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  TrendingUp, Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink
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
  const handleQuickAddShift = (clientId: string, dateStr: string) => {
      // Create a new unassigned shift for this client
      const newShift: Shift = {
          id: `draft_${Date.now()}_${Math.random()}`,
          date: dateStr,
          startTime: '09:00',
          endTime: '17:00',
          type: 'Visit',
          status: 'Scheduled',
          clientId: clientId,
          staffId: undefined // Unassigned
      };
      setDraftShifts(prev => [...prev, newShift]);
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
  const kpis = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const upcomingShifts = dashboardShifts.filter(s => s.status === 'Scheduled').length;
    const incidents = filteredClients.reduce((acc, client) => acc + client.recentNotes.filter(n => n.isFlagged).length, 0);
    const staffClientRatio = activeClients > 0 ? (activeStaff / activeClients).toFixed(2) : '0';
    return { activeClients, activeStaff, upcomingShifts, incidents, staffClientRatio };
  }, [filteredClients, filteredStaff, dashboardShifts]);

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
        <StatCard title={t('dash.active_clients')} value={kpis.activeClients} trend="Total Census" trendUp={true} icon={Users} color="blue" />
        <StatCard title={t('dash.active_staff')} value={kpis.activeStaff} trend={`Ratio: ${kpis.staffClientRatio}`} trendUp={true} icon={UserCheck} color="green" />
        <StatCard title={t('dash.scheduled_visits')} value={kpis.upcomingShifts} trend="7 Days" trendUp={true} icon={Calendar} color="purple" />
        <StatCard title={t('dash.critical_actions')} value={kpis.incidents} trend="Alerts" trendUp={kpis.incidents === 0} icon={AlertTriangle} color={kpis.incidents > 0 ? 'red' : 'green'} />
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

      {/* QUICK ROSTER MODAL - RESTORED FULL FUNCTIONALITY (CLIENT-CENTRIC) */}
      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title={t('dash.quick_roster')} size="full">
          <div className="flex flex-col h-[75vh]">
              {/* Toolbar */}
              <div className="flex justify-between items-center mb-4 p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-2">
                      <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() - 7)))} className="p-1 hover:bg-slate-200 rounded"><ChevronLeft size={16}/></button>
                      <span className="text-sm font-bold text-slate-700 w-32 text-center">{rosterDays[0].toLocaleDateString()}</span>
                      <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() + 7)))} className="p-1 hover:bg-slate-200 rounded"><ChevronRight size={16}/></button>
                  </div>
                  <div className="flex gap-2">
                      <button className="text-xs bg-white border px-3 py-1.5 rounded text-slate-600 font-medium">Filter Clients</button>
                      <button onClick={handlePublishRoster} className="text-xs bg-purple-600 text-white px-4 py-1.5 rounded font-bold hover:bg-purple-700 flex items-center">
                          {isPublishing ? <Sparkles size={14} className="mr-2 animate-spin"/> : <Check size={14} className="mr-2"/>}
                          {isPublishing ? 'Publishing...' : 'Publish Shifts'}
                      </button>
                  </div>
              </div>

              {/* Grid (CLIENT ROWS, DAYS COLUMNS) */}
              <div className="flex-1 overflow-auto border border-slate-200 rounded-lg relative">
                  <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10 shadow-sm">
                          <tr>
                              <th className="p-3 border-b border-r min-w-[200px] font-bold text-xs uppercase bg-slate-50">Client</th>
                              {rosterDays.map((d, i) => (
                                  <th key={i} className={`p-3 border-b min-w-[120px] text-center text-xs font-bold uppercase ${d.toDateString() === new Date().toDateString() ? 'bg-purple-50 text-purple-700' : ''}`}>
                                      {d.toLocaleDateString(undefined, {weekday: 'short'})} <br/> <span className="text-lg">{d.getDate()}</span>
                                  </th>
                              ))}
                          </tr>
                      </thead>
                      <tbody>
                          {filteredClients.map(client => (
                              <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-3 border-r border-b text-sm font-medium text-slate-800 bg-white sticky left-0 z-10 flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-500 font-bold">
                                          {client.firstName[0]}
                                      </div>
                                      {client.firstName} {client.lastName}
                                  </td>
                                  {rosterDays.map((d, i) => {
                                      const dateStr = d.toISOString().split('T')[0];
                                      // Find shift for this client on this day
                                      const shift = draftShifts.find(s => s.clientId === client.id && s.date === dateStr);
                                      // Get staff name if assigned
                                      const staff = shift?.staffId ? mockStaff.find(s => s.id === shift.staffId) : null;
                                      
                                      return (
                                          <td key={i} className="p-1 border-b border-r relative group cursor-pointer h-16" onClick={() => !shift && handleQuickAddShift(client.id, dateStr)}>
                                              {shift ? (
                                                  <div className={`w-full h-full border rounded p-1 text-[10px] font-bold overflow-hidden shadow-sm transition-colors ${staff ? 'bg-blue-100 border-blue-200 text-blue-800' : 'bg-amber-100 border-amber-200 text-amber-800 border-dashed'}`}>
                                                      {shift.startTime}-{shift.endTime} <br/>
                                                      <span className="font-normal truncate block">{staff ? staff.firstName : 'Unassigned'}</span>
                                                  </div>
                                              ) : (
                                                  <div className="w-full h-full flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                      <Plus size={14} className="text-slate-300" />
                                                  </div>
                                              )}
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

      {/* ANNOUNCEMENT MODAL */}
      <Modal isOpen={isAnnouncementModalOpen} onClose={() => setIsAnnouncementModalOpen(false)} title={t('dash.broadcast')} size="lg">
          <form onSubmit={handlePostAnnouncement} className="space-y-4">
              <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label><input className="w-full border rounded p-2" value={newAnnouncement.title} onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})} /></div>
              <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Message</label><textarea className="w-full border rounded p-2 h-24" value={newAnnouncement.content} onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})} /></div>
              <button type="submit" className="bg-slate-900 text-white w-full py-2 rounded font-bold">Send</button>
          </form>
      </Modal>

      {/* DAISY CHAT MODAL - UPGRADED UI */}
      <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title={""} size="lg" noPadding={true}>
          <div className="flex flex-col h-[650px] bg-slate-50">
              {/* Custom Header for Chat */}
              <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shadow-sm z-10">
                  <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5 shadow-md">
                          <img 
                              src={aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`} 
                              alt="AI" 
                              className="w-full h-full rounded-full bg-white object-cover"
                          />
                      </div>
                      <div>
                          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                              {aiName} <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full uppercase tracking-wider">Beta</span>
                          </h3>
                          <p className="text-xs text-slate-500 flex items-center">
                              <Sparkles size={10} className="mr-1 text-emerald-500" /> {language === 'es' ? 'En línea' : 'Online'} • gemini-2.5-flash
                          </p>
                      </div>
                  </div>
                  <button onClick={() => setIsDaisyOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                      <X size={20} />
                  </button>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth bg-slate-50/50">
                  {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                              {/* Message Bubble */}
                              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative ${
                                  msg.role === 'user' 
                                      ? 'bg-slate-800 text-white rounded-tr-none' 
                                      : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                              }`}>
                                  {renderChatContent(msg)}
                                  <div className={`text-[9px] mt-1 text-right ${msg.role === 'user' ? 'text-slate-400' : 'text-slate-300'}`}>
                                      {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </div>
                              </div>
                          </div>
                      </div>
                  ))}
                  {isChatLoading && (
                      <div className="flex justify-start">
                          <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-150"></div>
                              <span className="text-xs text-slate-400 ml-2">{t('ai.thinking')}</span>
                          </div>
                      </div>
                  )}
                  <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 bg-white border-t border-slate-200">
                  <form onSubmit={handleChatSend} className="relative flex items-center gap-2">
                      <div className="relative flex-1">
                          <input 
                              type="text" 
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-5 pr-12 py-3.5 text-sm focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all outline-none" 
                              placeholder={t('ai.chat_placeholder')} 
                              value={chatInput} 
                              onChange={e => setChatInput(e.target.value)} 
                              disabled={isChatLoading} 
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                              {/* Attachment placeholder for future expansion */}
                              <button type="button" className="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-purple-50 transition-colors">
                                  <Mic size={16} />
                              </button>
                          </div>
                      </div>
                      <button 
                          type="submit" 
                          disabled={!chatInput.trim() || isChatLoading} 
                          className="p-3.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all"
                      >
                          <SendIcon size={18} />
                      </button>
                  </form>
                  <p className="text-center text-[10px] text-slate-400 mt-2">
                      AI can make mistakes. Verify critical clinical & legal info.
                  </p>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
