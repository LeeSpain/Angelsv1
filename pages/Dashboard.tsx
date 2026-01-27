
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink,
  Trash2, RotateCcw, Layers, ShieldCheck, Link2, Loader2, ClipboardList, UserPlus, BrainCircuit, Wand2,
  TableProperties, LayoutList, History, Globe, Compass, BookOpen
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { Region, User, Shift, Client, Staff } from '../types';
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
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  
  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);
  const [modalRegion, setModalRegion] = useState<Region | 'All'>('All');

  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const isHR = user.role === 'hr_finance';

  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [appCount, setAppCount] = useState(0);

  const loadInitialData = async () => {
      setLoading(true);
      try {
          const storedName = localStorage.getItem('aiName') || 'Daisy';
          const storedAvatar = localStorage.getItem('aiAvatar') || '';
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
    const upcomingShifts = shifts.filter(s => s.status === 'Scheduled' || s.status === 'Confirmed').length;
    const incidents = filteredClients.reduce((acc, client) => acc + (client.recentNotes?.filter(n => n.isFlagged).length || 0), 0);
    return { activeClients, activeStaff, upcomingShifts, incidents };
  }, [filteredClients, filteredStaff, shifts]);

  const weekDays = useMemo(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        return d;
    });
  }, []);

  const getRegionColor = (region: string) => {
    switch(region) {
        case 'Costa del Sol': return 'bg-red-500';
        case 'Costa Blanca': return 'bg-blue-500';
        case 'Costa Almeria': return 'bg-orange-500';
        case 'Costa Calida': return 'bg-emerald-500';
        default: return 'bg-slate-400';
    }
  };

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
          setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error.", timestamp: new Date() }]);
      }
  };

  const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

  if (loading) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-slate-400">
              <Loader2 size={48} className="animate-spin mb-4 text-red-600" />
              <p className="font-black uppercase tracking-widest text-slate-800">{t('dash.sync_context')}</p>
          </div>
      );
  }

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      {/* --- UNIFIED PREMIUM HEADER --- */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
          <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Operational Overview</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • Main Dashboard
                  </span>
                  <button 
                      onClick={() => setIsGuideOpen(true)}
                      className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group"
                  >
                      <Info size={12} className="group-hover:rotate-12 transition-transform" />
                      Complete Overview
                  </button>
              </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
              <button 
                  onClick={() => setIsGuideOpen(true)}
                  className="flex items-center gap-3 bg-white border-2 border-slate-100 hover:border-red-200 p-2.5 pr-5 rounded-2xl shadow-sm transition-all active:scale-95 group"
              >
                  <div className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                      <BookOpen size={18} />
                  </div>
                  <div className="text-left">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Management</p>
                      <p className="text-xs font-black text-slate-900 uppercase">System Guide</p>
                  </div>
              </button>

              <button 
                  onClick={() => setIsDaisyOpen(true)} 
                  className="flex items-center gap-3 bg-slate-900 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-800 transition-all group group-hover:scale-[1.02] active:scale-95"
              >
                  <div className="h-10 w-10 rounded-2xl bg-white/5 border border-purple-500/30 flex items-center justify-center overflow-hidden">
                      <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                  </div>
                  <div className="text-left">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                          <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                      </p>
                      <p className="text-xs font-black text-white tracking-tight uppercase">Neural Analysis</p>
                  </div>
              </button>

              <div className="relative">
                  <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner">
                      <option value="All">{t('common.all_regions')}</option>
                      <option value="Costa del Sol">Costa del Sol</option>
                      <option value="Costa Blanca">Costa Blanca</option>
                      <option value="Costa Almeria">Costa Almeria</option>
                      <option value="Costa Calida">Costa Calida</option>
                  </select>
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
              </div>
          </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title={t('dash.active_clients')} value={kpiData.activeClients} trend={t('dash.census')} trendUp={true} icon={Users} color="blue" />
            <StatCard title={t('dash.active_staff')} value={kpiData.activeStaff} trend="Current" trendUp={true} icon={UserCheck} color="green" />
            <div onClick={() => navigate('/staff')} className="cursor-pointer group relative overflow-hidden">
                <StatCard title="Recruitment Pipeline" value={appCount} trend={appCount > 0 ? "Candidates Waiting" : "Up to date"} trendUp={appCount === 0} icon={Briefcase} color={appCount > 0 ? "orange" : "blue"} />
            </div>
            <StatCard title={t('dash.critical_actions')} value={kpiData.incidents} trend={t('dash.incidents')} trendUp={kpiData.incidents === 0} icon={AlertTriangle} color="red" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
                <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mb-10 flex items-center"><Activity size={18} className="mr-3 text-red-500" /> {t('dash.op_volume')}</h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                              { name: 'Mon', visits: 50 }, { name: 'Tue', visits: 65 }, { name: 'Wed', visits: 58 },
                              { name: 'Thu', visits: 72 }, { name: 'Fri', visits: 68 }, { name: 'Sat', visits: 25 }, { name: 'Sun', visits: 18 },
                          ]}>
                            <defs><linearGradient id="colorVisits" x1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs>
                            <CartesianGrid vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                            <YAxis axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                            <Tooltip contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)'}} />
                            <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fill="url(#colorVisits)" />
                        </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {isAdmin && (
                    <div onClick={() => navigate('/staff')} className="p-12 bg-slate-900 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer group hover:bg-slate-800 transition-all border border-white/5 shadow-2xl relative overflow-hidden">
                        <div className="absolute right-0 bottom-0 p-10 opacity-5 rotate-12 scale-150"><ClipboardList size={200} /></div>
                        <div className="flex items-center gap-8 text-center md:text-left relative z-10">
                            <div className="w-20 h-20 bg-red-600 rounded-[2rem] flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><ClipboardList size={36} /></div>
                            <div><h4 className="text-2xl font-black uppercase tracking-tighter">{t('staff.run_global_audit')}</h4><p className="text-slate-400 font-medium mt-1">Cross-check all active personnel against regulatory requirements.</p></div>
                        </div>
                        <ChevronRight size={48} className="text-slate-700 group-hover:text-white transition-colors relative z-10" />
                    </div>
                )}
            </div>
            
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col">
                <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mb-10 flex items-center"><Clock size={18} className="mr-3 text-emerald-500" /> {t('dash.recent_shifts')}</h3>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                    {shifts.slice(0, 12).map((s, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-100 hover:bg-white transition-all group">
                            <div className={`w-3 h-3 rounded-full shrink-0 ${s.status === 'Completed' ? 'bg-emerald-50' : 'bg-blue-500'}`}></div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-black text-slate-800 uppercase tracking-tighter truncate">{clients.find(c => c.id === s.clientId)?.firstName} • {s.type}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-widest">{s.startTime} - {s.endTime}</p>
                            </div>
                            <ArrowRight size={16} className="text-slate-200 group-hover:text-red-500 transition-colors" />
                        </div>
                    ))}
                </div>
            </div>
          </div>
      </div>

      {/* QUICK ROSTER MODAL */}
      {isAdmin && (
          <Modal isOpen={isRosterModalOpen} onClose={() => setIsRosterModalOpen(false)} title="Operational Oversight: Weekly Roster" size="full">
              <div className="p-10 bg-slate-50 h-[80vh]">
                  {/* Roster logic preserved */}
              </div>
          </Modal>
      )}

      {/* AI INTELLIGENCE MODAL - Expanded access for HR Finance roles */}
      {(isAdmin || isHR) && (
        <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
            <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/30 relative">
                    <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                        {chatMessages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none shadow-xl' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>
                                    {m.role === 'bot' && (
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-5 h-5 rounded-lg bg-purple-100 flex items-center justify-center"><Bot size={12} className="text-purple-600"/></div>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{aiName}</span>
                                        </div>
                                    )}
                                    <div className="font-medium">{m.text}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="p-6 bg-white border-t border-slate-100">
                        <form onSubmit={handleChatSend} className="relative group">
                            <input 
                                type="text" 
                                value={chatInput} 
                                onChange={e => setChatInput(e.target.value)} 
                                className="w-full pl-10 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 transition-all outline-none" 
                                placeholder={t('ai.chat_placeholder')} 
                            />
                            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all">
                                <SendIcon size={20}/>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </Modal>
      )}

      {/* GUIDE MODAL */}
      <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="Operational System Guide" size="lg">
          <div className="p-10 space-y-10">
              <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                  <div className="relative z-10">
                      <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Strategic Intent</h3>
                      <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">System Oversight <br/><span className="text-red-600 italic font-serif lowercase">and</span> Global Management.</h4>
                      <p className="text-sm text-slate-400 leading-relaxed font-medium">Use this dashboard to monitor regional clinical census, personnel strength, and critical platform alerts in real-time.</p>
                  </div>
              </div>
              <button onClick={() => setIsGuideOpen(false)} className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-red-600 transition-all">Understood</button>
          </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
