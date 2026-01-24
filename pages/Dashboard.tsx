
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink,
  // Added missing Loader2 import
  Trash2, RotateCcw, Layers, ShieldCheck, Link2, Loader2
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { Region, User, Shift, Announcement, Client, Staff } from '../types';
import Modal from '../components/Modal';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const { t, language } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);

  // REAL LIVE DATA STATE
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
      const loadInitialData = async () => {
          setLoading(true);
          try {
              const [c, s, sh] = await Promise.all([
                  api.clients.list(),
                  api.staff.list(),
                  api.shifts.list()
              ]);
              setClients(c);
              setStaff(s);
              setShifts(sh);
          } catch (e) {
              console.error("Failed to load dashboard data", e);
          } finally {
              setLoading(false);
          }
      };
      loadInitialData();
  }, []);

  const filteredClients = useMemo(() => selectedRegion === 'All' ? clients : clients.filter(c => c.region === selectedRegion), [selectedRegion, clients]);
  const filteredStaff = useMemo(() => selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion), [selectedRegion, staff]);
  const dashboardShifts = useMemo(() => {
    if (selectedRegion === 'All') return shifts;
    const clientIdsInRegion = new Set(clients.filter(c => c.region === selectedRegion).map(c => c.id));
    return shifts.filter(s => clientIdsInRegion.has(s.clientId));
  }, [selectedRegion, shifts, clients]);

  const kpiData = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const upcomingShifts = dashboardShifts.filter(s => s.status === 'Scheduled').length;
    const incidents = filteredClients.reduce((acc, client) => acc + (client.recentNotes?.filter(n => n.isFlagged).length || 0), 0);
    const staffClientRatio = activeClients > 0 ? (activeStaff / activeClients).toFixed(2) : '0';
    return { activeClients, activeStaff, upcomingShifts, incidents, staffClientRatio };
  }, [filteredClients, filteredStaff, dashboardShifts]);

  // DAISY AI STATE
  const [isDaisyOpen, setIsDaisyOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
      { role: 'bot', text: t('ai.greeting'), timestamp: new Date() }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleChatSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      const userMsg = chatInput;
      setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
      setChatInput('');
      setIsChatLoading(true);
      try {
          const response = await api.ai.query({ query: userMsg, language });
          setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
      } catch (e) {
          setChatMessages(prev => [...prev, { role: 'bot', text: "Error connecting to AI service.", timestamp: new Date() }]);
      } finally {
          setIsChatLoading(false);
      }
  };

  const volumeData = [
      { name: 'Mon', visits: 50 }, { name: 'Tue', visits: 65 }, { name: 'Wed', visits: 58 },
      { name: 'Thu', visits: 72 }, { name: 'Fri', visits: 68 }, { name: 'Sat', visits: 25 }, { name: 'Sun', visits: 18 },
  ];

  const firstName = user.name.split(' ')[0];

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-slate-400">
              {/* Added Loader2 import above to fix the error here */}
              <Loader2 size={48} className="animate-spin mb-4" />
              <p className="font-bold">Syncing live dashboard data...</p>
          </div>
      );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('dash.welcome')}, {firstName}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('dash.location')} • {selectedRegion}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setIsDaisyOpen(true)} className="flex items-center gap-3 bg-white p-2 pr-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
             <div className="h-10 w-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg"><Bot size={20}/></div>
             <div className="text-left"><p className="text-xs font-bold text-slate-800">Ask Assistant</p><p className="text-[10px] text-slate-400">Active</p></div>
          </button>
          <div className="relative">
            <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm">
              <option value="All">All Regions</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t('dash.active_clients')} value={kpiData.activeClients} trend="Live Census" trendUp={true} icon={Users} color="blue" />
        <StatCard title={t('dash.active_staff')} value={kpiData.activeStaff} trend={`Ratio ${kpiData.staffClientRatio}`} trendUp={true} icon={UserCheck} color="green" />
        <StatCard title={t('dash.scheduled_visits')} value={kpiData.upcomingShifts} trend="Next 7d" trendUp={true} icon={Calendar} color="purple" />
        <StatCard title={t('dash.critical_actions')} value={kpiData.incidents} trend="Incidents" trendUp={kpiData.incidents === 0} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> Operational Volume</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs><linearGradient id="colorVisits" x1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center"><Clock size={20} className="mr-2 text-emerald-500" /> {t('dash.recent_shifts')}</h3>
            <div className="space-y-4">
                {dashboardShifts.slice(0, 5).map((s, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <div className={`w-2 h-2 rounded-full ${s.status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                        <div className="flex-1">
                            <p className="text-xs font-bold text-slate-800">{clients.find(c => c.id === s.clientId)?.firstName} • {s.type}</p>
                            <p className="text-[10px] text-slate-500">{s.startTime} - {s.endTime}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Angels AI Assistant" size="lg">
          <div className="flex flex-col h-[500px]">
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 rounded-xl mb-4">
                  {chatMessages.map((m, i) => (
                      <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-xl text-sm ${m.role === 'user' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-700 shadow-sm'}`}>
                              {m.text}
                          </div>
                      </div>
                  ))}
              </div>
              <form onSubmit={handleChatSend} className="flex gap-2">
                  <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} className="flex-1 border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ask about rosters or billing..." />
                  <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl shadow-md"><SendIcon size={20}/></button>
              </form>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
