
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  TrendingUp, Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { mockClients, mockStaff } from '../services/mockData';
import { Region, User, Shift } from '../types';
import Modal from '../components/Modal';
import { geminiService } from '../services/geminiService';
import { shiftService } from '../services/shiftService';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);

  // --- ROSTER STATE ---
  const [rosterStartDate, setRosterStartDate] = useState(new Date());
  
  // Real Global State (for dashboard KPIs)
  const [globalShifts, setGlobalShifts] = useState<Shift[]>([]);
  
  // Draft State (for the Planning Console)
  const [draftShifts, setDraftShifts] = useState<Shift[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  // --- SUBSCRIPTION TO SHIFT SERVICE ---
  useEffect(() => {
      const unsubscribe = shiftService.subscribe((updatedShifts) => {
          setGlobalShifts(updatedShifts);
      });
      return () => unsubscribe();
  }, []);

  // When opening modal, initialize draft with current global state
  useEffect(() => {
      if (isQuickRosterOpen) {
          setDraftShifts([...globalShifts]);
      }
  }, [isQuickRosterOpen, globalShifts]);

  // --- DAISY AI STATE ---
  const [isDaisyOpen, setIsDaisyOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
      { role: 'bot', text: "Hello! I'm Daisy, your operational assistant. I can help with roster planning, compliance checks, and client insights. What's on your mind?", timestamp: new Date() }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Settings State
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

  const handleChatSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      const userMsg = chatInput;
      setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
      setChatInput('');
      setIsChatLoading(true);
      try {
          const response = await geminiService.chat(userMsg);
          setChatMessages(prev => [...prev, { role: 'bot', text: response, timestamp: new Date() }]);
      } catch (e) {
          setChatMessages(prev => [...prev, { role: 'bot', text: "I'm having trouble connecting to my knowledge base right now.", timestamp: new Date() }]);
      } finally {
          setIsChatLoading(false);
      }
  };

  // --- DATA PROCESSING (Uses globalShifts for dashboard view) ---

  const filteredClients = useMemo(() => {
    return selectedRegion === 'All' ? mockClients : mockClients.filter(c => c.region === selectedRegion);
  }, [selectedRegion]);

  const filteredStaff = useMemo(() => {
    return selectedRegion === 'All' ? mockStaff : mockStaff.filter(s => s.region === selectedRegion);
  }, [selectedRegion]);

  // For dashboard display (Recent Shifts list), use global confirmed shifts
  const dashboardShifts = useMemo(() => {
    if (selectedRegion === 'All') return globalShifts;
    const clientIdsInRegion = new Set(mockClients.filter(c => c.region === selectedRegion).map(c => c.id));
    return globalShifts.filter(s => clientIdsInRegion.has(s.clientId));
  }, [selectedRegion, globalShifts]);

  // For the Planner Console, we filter the *draft* shifts based on the planner view
  const plannerShifts = useMemo(() => {
      // The planner shows everything relevant to the active clients, region filtering happens visually
      return draftShifts; 
  }, [draftShifts]);

  // KPI Calculations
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

  // --- ROSTER LOGIC (Operating on Draft Shifts) ---
  const getRosterDates = () => {
      const dates = [];
      const start = new Date(rosterStartDate);
      for (let i = 0; i < 7; i++) {
          const d = new Date(start);
          d.setDate(d.getDate() + i);
          dates.push(d);
      }
      return dates;
  };

  const handleQuickAssign = (shiftId: string, staffId: string) => {
      setDraftShifts(prev => prev.map(s => s.id === shiftId ? { ...s, staffId, status: 'Scheduled' } : s));
  };

  const handleCreateDraftShift = (clientId: string, dateStr: string) => {
      const client = mockClients.find(c => c.id === clientId);
      const defaultDuration = client?.careLevel === 'High' ? 4 : 1; 
      
      const newShift: Shift = {
          id: `draft_${Date.now()}_${Math.random()}`,
          date: dateStr,
          startTime: '09:00',
          endTime: `${9 + defaultDuration}:00`,
          type: 'Visit',
          status: 'Scheduled',
          clientId,
          staffId: '' 
      };
      setDraftShifts(prev => [...prev, newShift]);
  };

  const handleDeleteDraftShift = (shiftId: string) => {
      if (window.confirm("Remove this shift slot?")) {
          setDraftShifts(prev => prev.filter(s => s.id !== shiftId));
      }
  };

  const handlePublishRoster = () => {
      setIsPublishing(true);
      
      // Simulate network delay for effect
      setTimeout(() => {
          // Commit drafts to Shift Service
          shiftService.publishRoster(draftShifts);
          
          setIsPublishing(false);
          setIsQuickRosterOpen(false);
          
          // Confirmation Toast/Alert
          const assignedCount = draftShifts.filter(s => s.staffId).length;
          alert(`✅ Roster Published Successfully!\n\n• ${draftShifts.length} Total Visits Processed\n• ${assignedCount} Staff Assignments Sent\n• Client CRM Cards Updated`);
      }, 1000);
  };

  // Dedicated Client Drill-Down Modal State
  const [planningClient, setPlanningClient] = useState<string | null>(null);

  const firstName = user ? user.name.split(' ')[0] : 'Admin';

  return (
    <div className="space-y-8 relative">
      {/* Header & Controls */}
      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div className="z-10">
          <h1 className="text-2xl font-bold text-gray-800">Welcome back, {firstName}</h1>
          <p className="text-slate-500 text-sm mt-1">Global Command Center • {selectedRegion === 'All' ? 'HQ' : selectedRegion}</p>
        </div>

        {/* Daisy AI Button */}
        <div className="w-full md:w-auto md:absolute md:left-1/2 md:-translate-x-1/2 z-0">
            <button onClick={() => setIsDaisyOpen(true)} className="group relative w-full md:w-96 flex items-center gap-4 bg-white p-2 pr-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-purple-50 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                    {aiAvatar ? <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" /> : <Bot size={24} strokeWidth={1.5} />}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full z-10"></div>
                </div>
                <div className="relative flex-1 text-left">
                    <div className="flex justify-between items-center"><span className="font-bold text-slate-800 text-sm group-hover:text-indigo-900 transition-colors">{aiName} AI Assistant</span><Sparkles size={14} className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></div>
                    <div className="flex items-center text-xs text-slate-500 mt-0.5 group-hover:text-slate-600"><span className="truncate">Ask about roster, compliance...</span></div>
                </div>
            </button>
        </div>
        
        {/* Right Controls */}
        <div className="flex items-center gap-3 z-10 w-full md:w-auto justify-end">
          <button onClick={() => setIsQuickRosterOpen(true)} className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 hover:border-slate-400 transition-all">
            <CalendarClock size={18} className="mr-2 text-purple-600" /> Quick Roster
          </button>
          <div className="relative">
            <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm hover:border-red-300 transition-colors cursor-pointer">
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Clients" value={kpis.activeClients} trend={selectedRegion === 'All' ? "Total Census" : "Regional Census"} trendUp={true} icon={Users} color="blue" />
        <StatCard title="Active Staff" value={kpis.activeStaff} trend={`ratio: ${kpis.staffClientRatio} staff/client`} trendUp={parseFloat(kpis.staffClientRatio) > 0.5} icon={UserCheck} color="green" />
        <StatCard title="Scheduled Visits" value={kpis.upcomingShifts} trend="Next 7 Days" trendUp={true} icon={Calendar} color="purple" />
        <StatCard title="Critical Actions" value={kpis.incidents} trend="Incidents / Alerts" trendUp={kpis.incidents === 0} icon={AlertTriangle} color={kpis.incidents > 0 ? 'red' : 'green'} />
      </div>

      {/* Main Charts */}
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

      {/* Operational Feed */}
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

      {/* --- WEEKLY PLANNING & DISPATCH CONSOLE (ROSTER) --- */}
      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title="Weekly Planning & Dispatch Console" size="full">
          <div className="flex flex-col h-[85vh]">
              {/* Toolbar */}
              <div className="flex justify-between items-center mb-6 px-1">
                  <div className="flex items-center gap-4">
                      <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                          <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() - 7)))} className="p-2 hover:bg-white rounded-md transition-colors"><ChevronLeft size={16} /></button>
                          <button onClick={() => setRosterStartDate(new Date())} className="px-4 text-xs font-bold text-slate-700 hover:bg-white rounded-md transition-colors">Today</button>
                          <button onClick={() => setRosterStartDate(new Date(rosterStartDate.setDate(rosterStartDate.getDate() + 7)))} className="p-2 hover:bg-white rounded-md transition-colors"><ChevronRight size={16} /></button>
                      </div>
                      <div className="text-sm font-bold text-slate-800">
                          {getRosterDates()[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - {getRosterDates()[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </div>
                  </div>
                  <div className="flex gap-3">
                      <button className="flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                          <Copy size={16} className="mr-2 text-slate-400" /> Copy Previous Week
                      </button>
                      <button 
                          onClick={handlePublishRoster}
                          disabled={isPublishing}
                          className="flex items-center px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 shadow-md transition-colors disabled:opacity-70"
                      >
                          {isPublishing ? 'Publishing...' : <><SendIcon size={16} className="mr-2" /> Publish & Notify Staff</>}
                      </button>
                  </div>
              </div>

              {/* Roster Board (Overview Mode) */}
              {!planningClient ? (
                  <div className="flex-1 overflow-auto border border-slate-200 rounded-xl bg-white shadow-inner custom-scrollbar relative">
                      <table className="w-full text-left border-collapse table-fixed">
                          <thead className="bg-slate-50 sticky top-0 z-20 shadow-sm border-b border-slate-200">
                              <tr>
                                  <th className="p-4 font-bold text-xs text-slate-500 uppercase tracking-wider w-64 bg-slate-50 sticky left-0 z-30 border-r border-slate-200">Client / Requirement</th>
                                  {getRosterDates().map((date, i) => (
                                      <th key={i} className={`p-4 border-r border-slate-200 text-center min-w-[160px] bg-slate-50 ${date.toDateString() === new Date().toDateString() ? 'text-red-600' : 'text-slate-600'}`}>
                                          <div className="text-xs font-bold uppercase mb-1">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                                          <div className="text-xl font-bold">{date.getDate()}</div>
                                      </th>
                                  ))}
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                              {filteredClients.filter(c => c.status === 'Active').map(client => (
                                  <tr key={client.id} className="hover:bg-slate-50/30 group transition-colors">
                                      {/* Client Row Header */}
                                      <td 
                                        onClick={() => setPlanningClient(client.id)}
                                        className="p-4 border-r border-slate-200 bg-white sticky left-0 z-10 group-hover:bg-slate-50/30 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] cursor-pointer hover:text-blue-600"
                                      >
                                          <div className="flex items-start justify-between mb-1">
                                              <div className="font-bold text-sm">{client.firstName} {client.lastName}</div>
                                              <div className={`w-2 h-2 rounded-full mt-1.5 ${client.careLevel === 'High' ? 'bg-red-500' : client.careLevel === 'Medium' ? 'bg-orange-400' : 'bg-green-400'}`}></div>
                                          </div>
                                          <div className="text-xs text-slate-500 flex items-center mb-2"><MapPin size={10} className="mr-1" /> {client.city}</div>
                                          <div className="flex gap-1 flex-wrap">
                                              <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">{client.careLevel} Care</span>
                                              <span className="text-[9px] bg-slate-50 text-slate-400 px-1.5 py-0.5 rounded border border-slate-100 italic group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-200">Click to manage week</span>
                                          </div>
                                      </td>

                                      {/* Day Cells (Overview) */}
                                      {getRosterDates().map((date, i) => {
                                          const dateStr = date.toISOString().split('T')[0];
                                          const shifts = plannerShifts.filter(s => s.clientId === client.id && s.date === dateStr).sort((a,b) => a.startTime.localeCompare(b.startTime));
                                          return (
                                              <td key={i} className={`p-2 border-r border-slate-100 align-top h-32 relative group/cell ${date.toDateString() === new Date().toDateString() ? 'bg-slate-50/30' : ''}`}>
                                                  <div className="flex flex-col gap-2 h-full">
                                                      {shifts.map(shift => {
                                                          const assignedStaff = mockStaff.find(s => s.id === shift.staffId);
                                                          return (
                                                              <div key={shift.id} className={`p-2 rounded-lg border text-xs relative ${assignedStaff ? 'bg-white border-emerald-200 shadow-sm' : 'bg-white border-amber-300 border-dashed'}`}>
                                                                  <div className="flex justify-between items-center mb-1">
                                                                      <span className={`font-bold ${assignedStaff ? 'text-slate-700' : 'text-amber-700'}`}>{shift.startTime} - {shift.endTime}</span>
                                                                  </div>
                                                                  <div className="truncate">
                                                                      {assignedStaff ? (
                                                                          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                                                                              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-[8px] font-bold border border-emerald-200">{assignedStaff.firstName[0]}{assignedStaff.lastName[0]}</div>
                                                                              <span className="truncate">{assignedStaff.firstName}</span>
                                                                          </div>
                                                                      ) : (
                                                                          <div className="flex items-center gap-1 text-amber-600 font-bold animate-pulse"><AlertTriangle size={10} /> Needs Cover</div>
                                                                      )}
                                                                  </div>
                                                              </div>
                                                          );
                                                      })}
                                                      {/* Add Trigger */}
                                                      <button onClick={() => setPlanningClient(client.id)} className="mt-auto w-full border border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-300 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50 transition-all py-1.5 opacity-0 group-hover/cell:opacity-100" title="Manage Schedule"><Plus size={14} /></button>
                                                  </div>
                                              </td>
                                          );
                                      })}
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              ) : (
                  // Client Specific Weekly Planner (Drill Down)
                  <div className="flex-1 overflow-auto border border-slate-200 rounded-xl bg-white shadow-inner flex flex-col">
                      {(() => {
                          const client = filteredClients.find(c => c.id === planningClient);
                          const rosterDates = getRosterDates();
                          const dateStrings = new Set(rosterDates.map(d => d.toISOString().split('T')[0]));
                          
                          // Calculate Total Weekly Hours
                          const weeklyHours = plannerShifts
                              .filter(s => s.clientId === planningClient && dateStrings.has(s.date))
                              .reduce((acc, s) => {
                                  const [sh, sm] = s.startTime.split(':').map(Number);
                                  const [eh, em] = s.endTime.split(':').map(Number);
                                  const start = sh + (sm || 0)/60;
                                  const end = eh + (em || 0)/60;
                                  let duration = end - start;
                                  if (duration < 0) duration += 24;
                                  return acc + duration;
                              }, 0);

                          return (
                              <>
                                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between sticky top-0 z-20">
                                      <div className="flex items-center gap-4">
                                          <button onClick={() => setPlanningClient(null)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-500"><ArrowRight className="rotate-180" size={20}/></button>
                                          <div>
                                              <h3 className="font-bold text-lg text-slate-800 flex items-center gap-3">
                                                  {client?.firstName} {client?.lastName}
                                                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold border border-blue-200 flex items-center">
                                                      <Clock size={12} className="mr-1.5" />
                                                      {weeklyHours.toFixed(1)} hrs / week
                                                  </span>
                                              </h3>
                                              <p className="text-xs text-slate-500">Weekly Care Plan Management • {client?.region}</p>
                                          </div>
                                      </div>
                                      <div className="flex gap-2">
                                          <div className="text-xs bg-white px-3 py-1.5 rounded border border-slate-200 text-slate-600">
                                              <strong>Care Level:</strong> {client?.careLevel}
                                          </div>
                                      </div>
                                  </div>
                                  
                                  <div className="flex-1 grid grid-cols-7 divide-x divide-slate-100 min-w-[1000px]">
                                      {getRosterDates().map((date, i) => {
                                          const dateStr = date.toISOString().split('T')[0];
                                          const shifts = plannerShifts.filter(s => s.clientId === planningClient && s.date === dateStr).sort((a,b) => a.startTime.localeCompare(b.startTime));
                                          
                                          return (
                                              <div key={i} className="flex flex-col min-h-[400px] bg-white group/day">
                                                  <div className={`p-3 text-center border-b border-slate-100 ${date.toDateString() === new Date().toDateString() ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-600'}`}>
                                                      <div className="text-xs font-bold uppercase">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                                                      <div className="text-lg font-bold">{date.getDate()}</div>
                                                  </div>
                                                  
                                                  <div className="flex-1 p-2 space-y-2 bg-slate-50/30">
                                                      {shifts.map(shift => {
                                                          const assignedStaff = mockStaff.find(s => s.id === shift.staffId);
                                                          return (
                                                              <div key={shift.id} className={`p-3 rounded-lg border shadow-sm relative group/shift transition-all hover:-translate-y-0.5 ${assignedStaff ? 'bg-white border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                                                                  <div className="flex justify-between items-start mb-2">
                                                                      <span className="font-bold text-xs text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">{shift.startTime} - {shift.endTime}</span>
                                                                      <button onClick={() => handleDeleteDraftShift(shift.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover/shift:opacity-100 transition-opacity"><X size={14}/></button>
                                                                  </div>
                                                                  
                                                                  {assignedStaff ? (
                                                                      <div className="flex items-center gap-2 text-sm text-slate-700 group/staff cursor-pointer hover:bg-slate-50 p-1 -mx-1 rounded">
                                                                          <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold">{assignedStaff.firstName[0]}{assignedStaff.lastName[0]}</div>
                                                                          <div className="truncate font-medium">{assignedStaff.firstName} {assignedStaff.lastName}</div>
                                                                          {/* Reassign Dropdown */}
                                                                          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 shadow-xl rounded-lg z-50 hidden group-hover/staff:block p-1">
                                                                              <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase border-b border-slate-100 mb-1">Reassign To</div>
                                                                              <div className="max-h-32 overflow-y-auto custom-scrollbar">
                                                                                  {mockStaff.filter(s => s.region === client?.region && s.status === 'Active' && s.id !== assignedStaff.id).map(s => (
                                                                                      <button key={s.id} onClick={(e) => { e.stopPropagation(); handleQuickAssign(shift.id, s.id); }} className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-100 rounded flex items-center text-slate-700"><div className="w-4 h-4 bg-slate-200 rounded-full flex items-center justify-center text-[8px] font-bold mr-2">{s.firstName[0]}</div>{s.firstName} {s.lastName}</button>
                                                                                  ))}
                                                                              </div>
                                                                          </div>
                                                                      </div>
                                                                  ) : (
                                                                      <div className="relative group/assign">
                                                                          <button className="w-full bg-amber-100 text-amber-700 text-xs font-bold py-1.5 rounded flex items-center justify-center hover:bg-amber-200 transition-colors">ALLOCATE STAFF</button>
                                                                          {/* Assign Dropdown */}
                                                                          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 shadow-xl rounded-lg z-50 hidden group-hover/assign:block p-1">
                                                                              <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase border-b border-slate-100 mb-1">Available Staff</div>
                                                                              <div className="max-h-32 overflow-y-auto custom-scrollbar">
                                                                                  {mockStaff.filter(s => s.region === client?.region && s.status === 'Active').map(s => (
                                                                                      <button key={s.id} onClick={(e) => { e.stopPropagation(); handleQuickAssign(shift.id, s.id); }} className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-100 rounded flex items-center text-slate-700"><div className="w-4 h-4 bg-slate-200 rounded-full flex items-center justify-center text-[8px] font-bold mr-2">{s.firstName[0]}</div>{s.firstName} {s.lastName}</button>
                                                                                  ))}
                                                                              </div>
                                                                          </div>
                                                                      </div>
                                                                  )}
                                                              </div>
                                                          );
                                                      })}
                                                      <button onClick={() => client && handleCreateDraftShift(client.id, dateStr)} className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50 transition-all flex items-center justify-center opacity-0 group-hover/day:opacity-100"><Plus size={16} /></button>
                                                  </div>
                                              </div>
                                          );
                                      })}
                                  </div>
                              </>
                          );
                      })()}
                  </div>
              )}
              
              {/* Footer Legend */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 px-1">
                  <div className="flex gap-4">
                      <span className="flex items-center"><span className="w-3 h-3 bg-white border border-emerald-200 rounded mr-2"></span> Assigned / Confirmed</span>
                      <span className="flex items-center"><span className="w-3 h-3 bg-white border border-amber-300 border-dashed rounded mr-2"></span> Needs Cover / Draft</span>
                  </div>
                  <div>Last published: Today at 08:30 AM by Admin</div>
              </div>
          </div>
      </Modal>

      {/* DAISY CHAT MODAL (REDESIGNED) */}
      <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title={`${aiName} AI Assistant`} size="lg" noPadding={true}>
          <div className="flex flex-col h-[700px] bg-slate-50">
              
              {/* Professional Chat Header (Overrides Modal Header Visually via Styling) */}
              <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
                  <div className="flex items-center gap-4">
                      <div className="relative">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200/50 overflow-hidden">
                              {aiAvatar ? (
                                  <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" />
                              ) : (
                                  <Bot size={24} strokeWidth={1.5} />
                              )}
                          </div>
                          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                      </div>
                      <div>
                          <h4 className="text-base font-bold text-slate-900 flex items-center">
                              {aiName} <span className="ml-2 px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider rounded-full border border-indigo-100">Pro</span>
                          </h4>
                          <p className="text-xs text-slate-500">Operational Intelligence • Gemini 2.5</p>
                      </div>
                  </div>
                  {/* Close button is handled by Modal parent, but we can add extra controls here if needed */}
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-100/50 scroll-smooth custom-scrollbar relative">
                  
                  {/* Date Divider (Mock) */}
                  <div className="flex justify-center">
                      <span className="bg-slate-200/60 text-slate-500 text-[10px] px-3 py-1 rounded-full font-medium">Today</span>
                  </div>

                  {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                              
                              {/* Avatar for Bot */}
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
                                  {msg.role === 'bot' && (
                                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-50">
                                          <span className="text-xs font-bold text-indigo-600 flex items-center">
                                              <Sparkles size={10} className="mr-1" /> AI Generated
                                          </span>
                                      </div>
                                  )}
                                  <div className="whitespace-pre-wrap">{msg.text}</div>
                                  
                                  {/* Timestamp */}
                                  <div className={`text-[10px] mt-2 text-right opacity-70 ${msg.role === 'user' ? 'text-indigo-100' : 'text-slate-400'}`}>
                                      {msg.timestamp?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </div>
                              </div>
                          </div>
                      </div>
                  ))}

                  {isChatLoading && (
                      <div className="flex justify-start w-full">
                          <div className="flex items-end gap-2">
                              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm shrink-0 mb-1">
                                  <Bot size={14} className="text-indigo-600" />
                              </div>
                              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-bl-sm shadow-sm flex gap-1.5 items-center">
                                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
                              </div>
                          </div>
                      </div>
                  )}
                  <div ref={chatEndRef} />
              </div>

              {/* Suggestions / Footer */}
              <div className="p-4 bg-white border-t border-slate-200">
                  {/* Suggestion Chips */}
                  {chatMessages.length === 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
                          {['Check roster conflicts', 'Draft email to Elena', 'Summarize Arthur\'s care plan', 'Show expiring docs'].map(suggestion => (
                              <button 
                                  key={suggestion}
                                  onClick={() => setChatInput(suggestion)}
                                  className="whitespace-nowrap px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                              >
                                  {suggestion}
                              </button>
                          ))}
                      </div>
                  )}

                  <form onSubmit={handleChatSend} className="relative flex items-center gap-2">
                      <div className="relative flex-1">
                          <input 
                              type="text" 
                              className="w-full bg-slate-100 border-0 rounded-full pl-5 pr-12 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner placeholder:text-slate-400 font-medium"
                              placeholder="Ask anything..."
                              value={chatInput}
                              onChange={e => setChatInput(e.target.value)}
                              disabled={isChatLoading}
                          />
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                              <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-200 rounded-full transition-colors">
                                  <Paperclip size={16} />
                              </button>
                          </div>
                      </div>
                      <button 
                          type="submit" 
                          disabled={!chatInput.trim() || isChatLoading}
                          className="p-3.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5 active:translate-y-0"
                      >
                          <SendIcon size={18} className={chatInput.trim() ? 'ml-0.5' : ''} />
                      </button>
                  </form>
                  <div className="text-center mt-2">
                      <p className="text-[10px] text-slate-400">AI can make mistakes. Verify critical clinical info.</p>
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
