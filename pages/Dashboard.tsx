import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink,
  Trash2, RotateCcw, Layers, ShieldCheck, Link2, Loader2, ClipboardList, UserPlus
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
import { useNavigate } from 'react-router-dom';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [loading, setLoading] = useState(true);
  const [aiAvatar, setAiAvatar] = useState<string>('');
  const [aiName, setAiName] = useState<string>('Daisy');

  const isAdmin = user.role === 'super_admin' || user.role === 'admin';

  // REAL LIVE DATA STATE
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [appCount, setAppCount] = useState(0);

  const loadInitialData = async () => {
      setLoading(true);
      try {
          // Load AI Settings
          const storedName = localStorage.getItem('aiName') || 'Daisy';
          const storedAvatar = localStorage.getItem('aiAvatar') || `https://api.dicebear.com/7.x/bottts/svg?seed=${storedName}&backgroundColor=ffdfbf`;
          setAiName(storedName);
          setAiAvatar(storedAvatar);

          const [cRes, sRes, shRes, appRes] = await Promise.all([
              api.clients.list(),
              api.staff.list(),
              api.shifts.list(),
              api.recruitment.list()
          ]);
          
          setClients(cRes);
          setStaff(sRes);
          setShifts(shRes);
          setAppCount(appRes?.length || 0);
      } catch (e) {
          console.error("Dashboard data load error:", e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      loadInitialData();
      
      // Reactive Listener for AI Persona changes
      const handleAIChange = () => {
          setAiName(localStorage.getItem('aiName') || 'Daisy');
          setAiAvatar(localStorage.getItem('aiAvatar') || '');
      };
      window.addEventListener('ai-settings-changed', handleAIChange);
      return () => window.removeEventListener('ai-settings-changed', handleAIChange);
  }, []);

  const filteredClients = useMemo(() => selectedRegion === 'All' ? clients : clients.filter(c => c.region === selectedRegion), [selectedRegion, clients]);
  const filteredStaff = useMemo(() => selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion), [selectedRegion, staff]);
  
  const kpiData = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const upcomingShifts = shifts.filter(s => s.status === 'Scheduled').length;
    const incidents = filteredClients.reduce((acc, client) => acc + (client.recentNotes?.filter(n => n.isFlagged).length || 0), 0);
    return { activeClients, activeStaff, upcomingShifts, incidents };
  }, [filteredClients, filteredStaff, shifts]);

  // AI INTERFACE STATE
  const [isDaisyOpen, setIsDaisyOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
      { role: 'bot', text: t('ai.greeting'), timestamp: new Date() }
  ]);

  const handleChatSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      const userMsg = chatInput;
      setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
      setChatInput('');
      try {
          const response = await api.ai.query({ query: userMsg, language });
          setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
      } catch (e) {
          setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error. Using local backup.", timestamp: new Date() }]);
      }
  };

  const volumeData = [
      { name: 'Mon', visits: 50 }, { name: 'Tue', visits: 65 }, { name: 'Wed', visits: 58 },
      { name: 'Thu', visits: 72 }, { name: 'Fri', visits: 68 }, { name: 'Sat', visits: 25 }, { name: 'Sun', visits: 18 },
  ];

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-slate-400">
              <Loader2 size={48} className="animate-spin mb-4 text-red-500" />
              <p className="font-black uppercase tracking-widest text-slate-800">{t('dash.sync_context')}</p>
          </div>
      );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('dash.welcome')}, {user.name.split(' ')[0]}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('dash.location')} • {selectedRegion === 'All' ? t('common.all_regions') : selectedRegion}</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button 
                onClick={() => setIsDaisyOpen(true)} 
                className="flex items-center gap-3 bg-slate-950 p-1.5 pr-5 rounded-2xl border border-slate-800 shadow-2xl hover:bg-slate-900 transition-all group group-hover:scale-[1.02] active:scale-95"
            >
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shadow-lg group-hover:border-purple-500/50 transition-all overflow-hidden bg-slate-800">
                    {aiAvatar ? (
                        <img src={aiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                    ) : (
                        <Bot size={22} className="text-purple-400" />
                    )}
                </div>
                <div className="text-left">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{aiName}</p>
                    <p className="text-xs font-bold text-white tracking-tight">Operational Query</p>
                </div>
            </button>
          )}
          
          <div className="relative">
            <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer">
              <option value="All">{t('common.all_regions')}</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t('dash.active_clients')} value={kpiData.activeClients} trend={t('dash.census')} trendUp={true} icon={Users} color="blue" />
        <StatCard title={t('dash.active_staff')} value={kpiData.activeStaff} trend="Current" trendUp={true} icon={UserCheck} color="green" />
        
        {/* RECRUITMENT PIECE - VISIBLE ALERT */}
        <div 
            onClick={() => navigate('/staff')} 
            className="cursor-pointer group relative overflow-hidden"
        >
            <StatCard 
                title="Recruitment Pipeline" 
                value={appCount} 
                trend={appCount > 0 ? "Candidates Waiting" : "Up to date"} 
                trendUp={appCount === 0} 
                icon={Briefcase} 
                color={appCount > 0 ? "orange" : "blue"} 
            />
            {appCount > 0 && (
                <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
            )}
        </div>

        <StatCard title={t('dash.critical_actions')} value={kpiData.incidents} trend={t('dash.incidents')} trendUp={kpiData.incidents === 0} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                    <Activity size={20} className="mr-2 text-red-500" /> {t('dash.op_volume')}
                </h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={volumeData}>
                        <defs><linearGradient id="colorVisits" x1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
                        <CartesianGrid vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                        <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fill="url(#colorVisits)" />
                    </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {isAdmin && (
                <div onClick={() => navigate('/staff')} className="p-8 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer group hover:bg-slate-800 transition-all border border-white/5 shadow-2xl">
                    <div className="flex items-center gap-5 text-center md:text-left">
                        <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><ClipboardList size={32} /></div>
                        <div><h4 className="text-xl font-bold">{t('staff.run_global_audit')}</h4><p className="text-slate-400 text-sm mt-1">Cross-check all active personnel against regulatory requirements.</p></div>
                    </div>
                    <ChevronRight size={32} className="text-slate-600 group-hover:text-white transition-colors" />
                </div>
            )}
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center"><Clock size={20} className="mr-2 text-emerald-500" /> {t('dash.recent_shifts')}</h3>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {shifts.slice(0, 12).map((s, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-red-100 transition-colors">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${s.status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">{clients.find(c => c.id === s.clientId)?.firstName} • {s.type}</p>
                            <p className="text-[10px] font-medium text-slate-400 mt-0.5">{s.startTime} - {s.endTime}</p>
                        </div>
                        <ArrowRight size={14} className="text-slate-300 shrink-0" />
                    </div>
                ))}
            </div>
        </div>
      </div>

      {isAdmin && (
        <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title={aiName} size="lg">
            <div className="flex flex-col h-[500px]">
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 rounded-xl mb-4 border border-slate-100 shadow-inner">
                    {chatMessages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>{m.text}</div>
                        </div>
                    ))}
                </div>
                <form onSubmit={handleChatSend} className="flex gap-2">
                    <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400" placeholder={t('ai.chat_placeholder')} />
                    <button type="submit" className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transition-all"><SendIcon size={20}/></button>
                </form>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;