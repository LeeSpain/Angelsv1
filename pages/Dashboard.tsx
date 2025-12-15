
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
import { api } from '../services/api'; // Use API instead of geminiService directly
import { shiftService } from '../services/shiftService';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);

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
          setDraftShifts([...globalShifts]);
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
  const plannerShifts = useMemo(() => draftShifts, [draftShifts]);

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

  // --- ACTIONS ---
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
      const targetShift = draftShifts.find(s => s.id === shiftId);
      if (!targetShift) return;
      const hasConflict = draftShifts.some(s => 
          s.staffId === staffId && 
          s.date === targetShift.date &&
          s.id !== shiftId &&
          s.status !== 'Cancelled' &&
          (s.startTime < targetShift.endTime && s.endTime > targetShift.startTime)
      );
      if (hasConflict) {
          const staff = mockStaff.find(s => s.id === staffId);
          if (!window.confirm(`⚠️ Conflict: ${staff?.firstName} is already assigned. Overwrite?`)) return;
      }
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

  const [planningClient, setPlanningClient] = useState<string | null>(null);
  const firstName = user ? user.name.split(' ')[0] : 'Admin';

  return (
    <div className="space-y-8 relative">
      <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div className="z-10">
          <h1 className="text-2xl font-bold text-gray-800">Welcome back, {firstName}</h1>
          <p className="text-slate-500 text-sm mt-1">Global Command Center • {selectedRegion === 'All' ? 'HQ' : selectedRegion}</p>
        </div>
        <div className="w-full md:w-auto md:absolute md:left-1/2 md:-translate-x-1/2 z-0">
            <button onClick={() => setIsDaisyOpen(true)} className="group relative w-full md:w-96 flex items-center gap-4 bg-white p-2 pr-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-purple-50 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-105 transition-transform duration-300 overflow-hidden">
                    {aiAvatar ? <img src={aiAvatar} alt={aiName} className="w-full h-full object-cover" /> : <Bot size={24} strokeWidth={1.5} />}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full z-10"></div>
                </div>
                <div className="relative flex-1 text-left">
                    <div className="flex justify-between items-center"><span className="font-bold text-slate-800 text-sm group-hover:text-indigo-900 transition-colors">{aiName} AI Assistant</span><Sparkles size={14} className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" /></div>
                    <div className="flex items-center text-xs text-slate-500 mt-0.5 group-hover:text-slate-600"><span className="truncate">Ask about staff contracts...</span></div>
                </div>
            </button>
        </div>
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

      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title="Weekly Planning & Dispatch Console" size="full">
          {/* ... existing roster content ... */}
          <div className="flex items-center justify-center h-64 text-slate-400">Roster content hidden for brevity (unchanged).</div>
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
