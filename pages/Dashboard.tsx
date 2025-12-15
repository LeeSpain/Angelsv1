
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  TrendingUp, Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { mockClients, mockStaff, mockAnnouncements } from '../services/mockData';
import { Region, User, Shift, Announcement } from '../types';
import Modal from '../components/Modal';
import { api } from '../services/api'; // Use API instead of geminiService directly
import { shiftService } from '../services/shiftService';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // Announcement Form State
  const [newAnnouncement, setNewAnnouncement] = useState<Partial<Announcement>>({
      title: '',
      content: '',
      type: 'General',
      region: 'All',
      priority: 'Medium',
      linkedClientId: '',
      locationLabel: ''
  });

  // --- ROSTER STATE ---
  const [rosterStartDate, setRosterStartDate] = useState(new Date());
  const [globalShifts, setGlobalShifts] = useState<Shift[]>([]);
  const [draftShifts, setDraftShifts] = useState<Shift[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
      const unsubscribe = shiftService.subscribe((updatedShifts) => {
          setGlobalShifts(updatedShifts);
      });
      return () => unsubscribe();
  }, []);

  useEffect(() => {
      if (isQuickRosterOpen) {
          // Deep copy to allow draft editing without affecting live view immediately
          setDraftShifts(JSON.parse(JSON.stringify(globalShifts)));
      }
  }, [isQuickRosterOpen, globalShifts]);

  // --- DAISY AI STATE ---
  const [isDaisyOpen, setIsDaisyOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date, sources?: any[]}[]>([
      { role: 'bot', text: "Hello! I'm Daisy. I have access to staff contracts, policies, and rosters. Ask me anything!", timestamp: new Date() }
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

  // Updated to use RAG Backend
  const handleChatSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      
      const userMsg = chatInput;
      setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
      setChatInput('');
      setIsChatLoading(true);
      
      try {
          // Call Backend RAG Endpoint
          const response = await api.ai.query({ query: userMsg });
          
          setChatMessages(prev => [...prev, { 
              role: 'bot', 
              text: response.answer, 
              timestamp: new Date(),
              sources: response.sources
          }]);
      } catch (e) {
          setChatMessages(prev => [...prev, { role: 'bot', text: "I'm having trouble connecting to the knowledge base right now. Please ensure the backend is running.", timestamp: new Date() }]);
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
      // Adjust to Monday start
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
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
      
      // Update Mock Data
      mockAnnouncements.unshift(announcement);
      setIsAnnouncementModalOpen(false);
      alert("📢 Announcement Broadcasted to Staff Portal");
      setNewAnnouncement({ title: '', content: '', type: 'General', region: 'All', priority: 'Medium', linkedClientId: '', locationLabel: '' });
  };

  const handleLinkClient = (clientId: string) => {
      const client = mockClients.find(c => c.id === clientId);
      if (client) {
          setNewAnnouncement({
              ...newAnnouncement,
              linkedClientId: clientId,
              // Smart Auto-fill location
              locationLabel: `${client.city}, ${client.region}`
          });
      } else {
          setNewAnnouncement({...newAnnouncement, linkedClientId: ''});
      }
  };

  const handleCreateDraftShift = (staffId: string, dateStr: string) => {
      // Create a default shift for this slot
      const newShift: Shift = {
          id: `draft_${Date.now()}_${Math.random()}`,
          date: dateStr,
          startTime: '09:00',
          endTime: '17:00',
          type: 'Visit',
          status: 'Scheduled',
          clientId: '', // Needs assignment
          staffId: staffId
      };
      setDraftShifts(prev => [...prev, newShift]);
  };

  const handleAssignClientToShift = (shiftId: string, clientId: string) => {
      setDraftShifts(prev => prev.map(s => s.id === shiftId ? { ...s, clientId } : s));
  };

  const handleDeleteDraftShift = (shiftId: string) => {
      if (window.confirm("Remove this shift slot?")) setDraftShifts(prev => prev.filter(s => s.id !== shiftId));
  };

  const handlePublishRoster = () => {
      setIsPublishing(true);
      setTimeout(() => {
          shiftService.publishRoster(draftShifts);
          setIsPublishing(false);
          setIsQuickRosterOpen(false);
          alert(`✅ Roster Published Successfully!`);
      }, 1000);
  };

  const firstName = user ? user.name.split(' ')[0] : 'Admin';

  // Metrics for charts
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
          s.qualifications.forEach(q => { if (q.expiryDate) { const exp = new Date(q.expiryDate); if (exp < warningDate && exp >= today) staffExpiring++; } });
      });
      filteredClients.forEach(c => {
          c.documents.forEach(d => { if (d.expiryDate) { const exp = new Date(d.expiryDate); if (exp < warningDate && exp >= today) clientExpiring++; } });
      });
      return { staffExpiring, clientExpiring, total: staffExpiring + clientExpiring };
  }, [filteredStaff, filteredClients]);

  const volumeData = useMemo(() => {
    const base = selectedRegion === 'All' ? 50 : 15;
    return [
      { name: 'Mon', visits: base + Math.floor(Math.random() * 10) },
      { name: 'Tue', visits: base + Math.floor(Math.random() * 15) },
      { name: 'Wed', visits: base + Math.floor(Math.random() * 12) },
      { name: 'Thu', visits: base + Math.floor(Math.random() * 20) },
      { name: 'Fri', visits: base + Math.floor(Math.random() * 18) },
      { name: 'Sat', visits: base - Math.floor(Math.random() * 5) },
      { name: 'Sun', visits: base - Math.floor(Math.random() * 8) },
    ];
  }, [selectedRegion]);

  const careLevelData = useMemo(() => {
    const levels = { Low: 0, Medium: 0, High: 0, Palliative: 0 };
    filteredClients.forEach(c => { if (c.careLevel) levels[c.careLevel]++; });
    return Object.entries(levels).map(([name, value]) => ({ name, value }));
  }, [filteredClients]);

  const highestDemandCare = useMemo(() => {
      if (careLevelData.length === 0) return 'None';
      return [...careLevelData].sort((a,b) => b.value - a.value)[0]?.name;
  }, [careLevelData]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8 relative">
      {/* HEADER SECTION */}
      <div className="relative flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-slate-200 pb-6">
        
        {/* Title */}
        <div className="z-10 w-full xl:w-auto">
          <h1 className="text-2xl font-bold text-gray-800">Welcome back, {firstName}</h1>
          <p className="text-slate-500 text-sm mt-1">Global Command Center • {selectedRegion === 'All' ? 'HQ' : selectedRegion}</p>
        </div>
        
        {/* CENTERED AI CARD - Reduced Width & Mobile Stack Fix */}
        <div className="w-full xl:absolute xl:left-1/2 xl:-translate-x-1/2 z-0 flex justify-center order-last xl:order-none mt-4 xl:mt-0">
            <button onClick={() => setIsDaisyOpen(true)} className="group relative w-full max-w-sm xl:w-72 flex items-center gap-4 bg-white p-2 pr-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-purple-50 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                    {aiAvatar ? <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" /> : <Bot size={24} strokeWidth={1.5} />}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full z-10"></div>
                </div>
                <div className="relative flex-1 text-left">
                    <div className="flex justify-between items-center"><span className="font-bold text-slate-800 text-sm group-hover:text-indigo-900 transition-colors">{aiName} AI</span><Sparkles size={14} className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></div>
                    <div className="flex items-center text-xs text-slate-500 mt-0.5 group-hover:text-slate-600"><span className="truncate">Active Assistant</span></div>
                </div>
            </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 z-10 w-full xl:w-auto xl:justify-end">
          <button 
            onClick={() => setIsAnnouncementModalOpen(true)} 
            className="flex-1 xl:flex-none items-center justify-center bg-slate-900 text-white px-3 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-all flex"
          >
            <Megaphone size={16} className="mr-2" /> Broadcast
          </button>
          <button onClick={() => setIsQuickRosterOpen(true)} className="flex-1 xl:flex-none items-center justify-center flex bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 hover:border-slate-400 transition-all">
            <CalendarClock size={18} className="mr-2 text-purple-600" /> Quick Roster
          </button>
          <div className="relative w-full xl:w-auto">
            <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm hover:border-red-300 transition-colors cursor-pointer">
              <option value="All">All Regions (HQ)</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500" size={18} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Clients" value={kpis.activeClients} trend={selectedRegion === 'All' ? "Total Census" : "Regional Census"} trendUp={true} icon={Users} color="blue" />
        <StatCard title="Active Staff" value={kpis.activeStaff} trend={`ratio: ${kpis.staffClientRatio} staff/client`} trendUp={parseFloat(kpis.staffClientRatio) > 0.5} icon={UserCheck} color="green" />
        <StatCard title="Scheduled Visits" value={kpis.upcomingShifts} trend="Next 7 Days" trendUp={true} icon={Calendar} color="purple" />
        <StatCard title="Critical Actions" value={kpis.incidents} trend="Incidents / Alerts" trendUp={kpis.incidents === 0} icon={AlertTriangle} color={kpis.incidents > 0 ? 'red' : 'green'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> Weekly Visit Volume</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs><linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center"><HeartPulse size={20} className="mr-2 text-purple-500" /> Dependency Levels</h3>
          <div className="h-56 w-full relative">
             <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                    <Pie data={careLevelData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {careLevelData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </RePieChart>
             </ResponsiveContainer>
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-10 text-center">
                <div className="text-3xl font-bold text-slate-800">{filteredClients.length}</div>
                <div className="text-xs text-slate-400 font-bold uppercase">Total Clients</div>
             </div>
          </div>
          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500 text-center">Highest demand in <strong>{highestDemandCare}</strong> care.</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Briefcase size={18} className="mr-2 text-emerald-600" /> Recent Shifts (Live)</h3>
              <div className="space-y-4">
                  {dashboardShifts.slice(0, 4).map((shift, idx) => (
                      <div key={idx} className="flex items-start pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                          <div className={`mt-1.5 w-2 h-2 rounded-full mr-3 shrink-0 ${shift.status === 'Completed' ? 'bg-emerald-500' : shift.status === 'In Progress' ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                          <div>
                              <div className="text-sm font-medium text-slate-800">{mockClients.find(c => c.id === shift.clientId)?.firstName} • {shift.type}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{shift.date} • {shift.startTime}</div>
                          </div>
                          <div className="ml-auto text-xs bg-slate-50 px-2 py-1 rounded text-slate-500 font-medium">{mockStaff.find(s => s.id === shift.staffId)?.firstName || 'Unassigned'}</div>
                      </div>
                  ))}
                  {dashboardShifts.length === 0 && <div className="text-slate-400 text-sm italic">No recent shifts in this region.</div>}
              </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center"><AlertTriangle size={18} className="mr-2 text-orange-500" /> Pending Actions</h3>
              <div className="space-y-3">
                  {complianceStats.total > 0 && (
                      <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg animate-pulse">
                          <div className="flex items-center"><FileText size={16} className="text-red-600 mr-2" /><span className="text-sm font-medium text-red-900">{complianceStats.total} Documents Expiring Soon</span></div>
                          <div className="text-xs text-red-700 font-medium">{complianceStats.staffExpiring > 0 && <span>{complianceStats.staffExpiring} Staff</span>} {complianceStats.staffExpiring > 0 && complianceStats.clientExpiring > 0 && <span> • </span>} {complianceStats.clientExpiring > 0 && <span>{complianceStats.clientExpiring} Clients</span>}</div>
                      </div>
                  )}
                  {filteredClients.filter(c => c.status === 'Assessment').map(client => (
                      <div key={client.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg">
                          <div className="flex items-center"><UserCheck size={16} className="text-orange-600 mr-2" /><span className="text-sm font-medium text-orange-900">New Admission: {client.firstName} {client.lastName}</span></div>
                          <button className="text-xs bg-white border border-orange-200 text-orange-700 px-2 py-1 rounded font-medium hover:bg-orange-100">Assess</button>
                      </div>
                  ))}
                  {filteredClients.filter(c => c.status === 'Assessment').length === 0 && filteredStaff.filter(s => s.complianceStatus !== 'Compliant').length === 0 && complianceStats.total === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 text-slate-400"><UserCheck size={32} className="mb-2 opacity-50" /><p className="text-sm">All clear! No pending actions.</p></div>
                  )}
              </div>
          </div>
      </div>

      {/* QUICK ROSTER MODAL - RESTORED FULL FUNCTIONALITY */}
      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title="Weekly Planning Console" size="full">
          <div className="flex flex-col h-full bg-slate-50 -m-6">
              {/* Toolbar */}
              <div className="bg-white border-b border-slate-200 p-4 flex flex-col md:flex-row justify-between items-center gap-4 shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="flex bg-slate-100 p-1 rounded-lg">
                          <button onClick={() => { const d = new Date(rosterStartDate); d.setDate(d.getDate()-7); setRosterStartDate(d); }} className="p-1 hover:bg-white rounded"><ChevronLeft size={16}/></button>
                          <span className="px-4 text-sm font-bold text-slate-700">Week of {rosterStartDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                          <button onClick={() => { const d = new Date(rosterStartDate); d.setDate(d.getDate()+7); setRosterStartDate(d); }} className="p-1 hover:bg-white rounded"><ChevronRight size={16}/></button>
                      </div>
                      <div className="text-xs text-slate-500 hidden md:block">
                          <span className="font-bold text-emerald-600">{draftShifts.length}</span> shifts scheduled
                      </div>
                  </div>
                  <div className="flex gap-2">
                      <button onClick={() => setIsQuickRosterOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg font-medium text-sm">Cancel</button>
                      <button onClick={handlePublishRoster} className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-purple-700 shadow-md flex items-center">
                          {isPublishing ? 'Publishing...' : <><Send size={16} className="mr-2" /> Publish Roster</>}
                      </button>
                  </div>
              </div>

              {/* Grid - Scrollable Container for Mobile */}
              <div className="flex-1 overflow-auto">
                  <div className="min-w-[1000px] bg-white">
                      {/* Header Row */}
                      <div className="grid grid-cols-[200px_repeat(7,1fr)] border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
                          <div className="p-3 font-bold text-slate-500 text-xs uppercase tracking-wider border-r border-slate-200">Staff Member</div>
                          {rosterDays.map((date, i) => (
                              <div key={i} className={`p-3 text-center border-r border-slate-200 ${new Date().toDateString() === date.toDateString() ? 'bg-purple-50 text-purple-700' : 'text-slate-600'}`}>
                                  <div className="text-xs font-bold uppercase">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                                  <div className="text-lg font-bold">{date.getDate()}</div>
                              </div>
                          ))}
                      </div>

                      {/* Staff Rows */}
                      <div className="divide-y divide-slate-100">
                          {filteredStaff.map(staff => (
                              <div key={staff.id} className="grid grid-cols-[200px_repeat(7,1fr)] hover:bg-slate-50/50 transition-colors">
                                  {/* Staff Info Cell */}
                                  <div className="p-3 border-r border-slate-200 flex items-center bg-white sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 mr-3 border border-slate-300">
                                          {staff.firstName[0]}{staff.lastName[0]}
                                      </div>
                                      <div className="truncate">
                                          <div className="text-sm font-bold text-slate-800">{staff.firstName} {staff.lastName}</div>
                                          <div className="text-[10px] text-slate-500">{staff.role}</div>
                                      </div>
                                  </div>

                                  {/* Day Cells */}
                                  {rosterDays.map((date, i) => {
                                      const dateStr = date.toISOString().split('T')[0];
                                      const shifts = draftShifts.filter(s => s.staffId === staff.id && s.date === dateStr);
                                      
                                      return (
                                          <div key={i} className="p-1 border-r border-slate-100 min-h-[80px] relative group cursor-pointer" onClick={() => handleCreateDraftShift(staff.id, dateStr)}>
                                              <div className="h-full flex flex-col gap-1">
                                                  {shifts.map(shift => {
                                                      const client = mockClients.find(c => c.id === shift.clientId);
                                                      return (
                                                          <div 
                                                              key={shift.id} 
                                                              onClick={(e) => { e.stopPropagation(); if(!shift.clientId) { const cId = prompt("Enter Client ID (mock):", "c1"); if(cId) handleAssignClientToShift(shift.id, cId); } else { handleDeleteDraftShift(shift.id); } }}
                                                              className={`text-[10px] p-1.5 rounded border shadow-sm truncate transition-all hover:scale-105 ${
                                                                  shift.clientId ? 'bg-white border-slate-300 text-slate-700' : 'bg-amber-100 border-amber-300 text-amber-800 animate-pulse'
                                                              }`}
                                                          >
                                                              <span className="font-bold">{shift.startTime}</span> {client ? client.firstName : 'Unassigned'}
                                                          </div>
                                                      )
                                                  })}
                                                  {shifts.length === 0 && (
                                                      <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                          <Plus size={14} className="text-slate-300" />
                                                      </div>
                                                  )}
                                              </div>
                                          </div>
                                      );
                                  })}
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      </Modal>

      {/* ANNOUNCEMENT MODAL - UPGRADED */}
      <Modal isOpen={isAnnouncementModalOpen} onClose={() => setIsAnnouncementModalOpen(false)} title="Broadcast Communication" size="lg">
          <form onSubmit={handlePostAnnouncement} className="space-y-6">
              
              {/* Type Selection Cards */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Announcement Type</label>
                  <div className="grid grid-cols-2 gap-4">
                      <div 
                        onClick={() => setNewAnnouncement({...newAnnouncement, type: 'General'})}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${newAnnouncement.type === 'General' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                          <div className={`p-2 rounded-full ${newAnnouncement.type === 'General' ? 'bg-blue-200 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                              <Info size={20} />
                          </div>
                          <div>
                              <div className={`font-bold text-sm ${newAnnouncement.type === 'General' ? 'text-blue-900' : 'text-slate-700'}`}>General Update</div>
                              <div className="text-xs text-slate-500">Policy, News, or Training</div>
                          </div>
                      </div>

                      <div 
                        onClick={() => setNewAnnouncement({...newAnnouncement, type: 'Opportunity'})}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${newAnnouncement.type === 'Opportunity' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}
                      >
                          <div className={`p-2 rounded-full ${newAnnouncement.type === 'Opportunity' ? 'bg-emerald-200 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                              <Briefcase size={20} />
                          </div>
                          <div>
                              <div className={`font-bold text-sm ${newAnnouncement.type === 'Opportunity' ? 'text-emerald-900' : 'text-slate-700'}`}>Shift Opportunity</div>
                              <div className="text-xs text-slate-500">New Client or Cover Request</div>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Dynamic Fields based on Type */}
              <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Region</label>
                          <select 
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                            value={newAnnouncement.region} 
                            onChange={e => setNewAnnouncement({...newAnnouncement, region: e.target.value as any})}
                          >
                              <option value="All">All Regions</option>
                              <option value="Costa del Sol">Costa del Sol</option>
                              <option value="Costa Blanca">Costa Blanca</option>
                              <option value="Costa Almeria">Costa Almeria</option>
                          </select>
                      </div>
                      
                      {/* Priority only needed for General mostly, but kept for both */}
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority Level</label>
                          <select 
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                            value={newAnnouncement.priority} 
                            onChange={e => setNewAnnouncement({...newAnnouncement, priority: e.target.value as any})}
                          >
                              <option value="Low">Low (Info)</option>
                              <option value="Medium">Medium (Standard)</option>
                              <option value="High">High (Urgent)</option>
                          </select>
                      </div>
                  </div>

                  {newAnnouncement.type === 'Opportunity' && (
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 space-y-4 animate-in fade-in slide-in-from-top-2">
                          <div>
                              <label className="block text-xs font-bold text-emerald-800 uppercase mb-1">Select Client (Auto-fills Location)</label>
                              <select 
                                className="w-full p-2.5 rounded-lg border border-emerald-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white" 
                                value={newAnnouncement.linkedClientId} 
                                onChange={e => handleLinkClient(e.target.value)}
                              >
                                  <option value="">-- Choose Client --</option>
                                  {mockClients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.region})</option>)}
                              </select>
                          </div>
                          
                          <div>
                              <label className="block text-xs font-bold text-emerald-800 uppercase mb-1">Location / Travel Detail</label>
                              <div className="relative">
                                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600" />
                                  <input 
                                    type="text" 
                                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-emerald-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" 
                                    placeholder="e.g. Marbella (Golden Mile)" 
                                    value={newAnnouncement.locationLabel} 
                                    onChange={e => setNewAnnouncement({...newAnnouncement, locationLabel: e.target.value})}
                                  />
                              </div>
                              <p className="text-[10px] text-emerald-600 mt-1">Visible to staff before accepting.</p>
                          </div>
                      </div>
                  )}

                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Headline</label>
                      <input 
                        type="text" 
                        className="w-full p-3 rounded-lg border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none" 
                        required 
                        value={newAnnouncement.title} 
                        onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})} 
                        placeholder={newAnnouncement.type === 'Opportunity' ? 'Shift Cover: [Client Name]' : 'Important Update'} 
                      />
                  </div>

                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Message Details</label>
                      <textarea 
                        className="w-full p-3 rounded-lg border border-slate-300 text-sm h-28 focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                        required 
                        value={newAnnouncement.content} 
                        onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})} 
                        placeholder="Enter full details here..." 
                      />
                  </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setIsAnnouncementModalOpen(false)} className="px-4 py-2 text-slate-500 font-bold hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 shadow-md flex items-center">
                      <Send size={16} className="mr-2" /> Broadcast Now
                  </button>
              </div>
          </form>
      </Modal>

      {/* DAISY CHAT MODAL */}
      <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title={`${aiName} AI Assistant`} size="lg" noPadding={true}>
          <div className="flex flex-col h-[700px] bg-slate-50">
              <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
                  <div className="flex items-center gap-4">
                      <div className="relative">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200/50 overflow-hidden">
                              {aiAvatar ? <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" /> : <Bot size={24} strokeWidth={1.5} />}
                          </div>
                          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                      </div>
                      <div>
                          <h4 className="text-base font-bold text-slate-900 flex items-center">
                              {aiName} <span className="ml-2 px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full border border-indigo-100">Pro</span>
                          </h4>
                          <p className="text-xs text-slate-500">Operational Intelligence • Live RAG</p>
                      </div>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-100/50 scroll-smooth custom-scrollbar relative">
                  {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                              {msg.role === 'bot' && (
                                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm shrink-0 mb-1">
                                      <Bot size={14} className="text-indigo-600" />
                                  </div>
                              )}
                              <div className={`group relative p-4 text-sm leading-relaxed shadow-sm transition-all
                                  ${msg.role === 'user' 
                                      ? 'bg-indigo-600 text-white rounded-2xl rounded-br-sm shadow-indigo-200' 
                                      : 'bg-white text-slate-700 border border-slate-100 rounded-2xl rounded-bl-sm shadow-slate-200'}
                              `}>
                                  <div className="whitespace-pre-wrap">{msg.text}</div>
                                  
                                  {/* Sources Display */}
                                  {msg.sources && msg.sources.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 gap-2">
                                          {msg.sources.map((src, i) => (
                                              <div key={i} className="text-xs bg-slate-50 p-2 rounded border border-slate-100 text-slate-500">
                                                  <span className="font-bold text-slate-700">[{i+1}] {src.title}</span>
                                                  <p className="line-clamp-1 mt-0.5 opacity-80">{src.snippet}</p>
                                              </div>
                                          ))}
                                      </div>
                                  )}
                              </div>
                          </div>
                      </div>
                  ))}
                  {isChatLoading && <div className="flex justify-start w-full"><div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-bl-sm shadow-sm flex gap-1.5 items-center"><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></div><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></div></div></div>}
                  <div ref={chatEndRef} />
              </div>

              <div className="p-4 bg-white border-t border-slate-200">
                  <form onSubmit={handleChatSend} className="relative flex items-center gap-2">
                      <div className="relative flex-1">
                          <input type="text" className="w-full bg-slate-100 border-0 rounded-full pl-5 pr-12 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium" placeholder="Ask anything..." value={chatInput} onChange={e => setChatInput(e.target.value)} disabled={isChatLoading} />
                      </div>
                      <button type="submit" disabled={!chatInput.trim() || isChatLoading} className="p-3.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50"><SendIcon size={18} /></button>
                  </form>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
