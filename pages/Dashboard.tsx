
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User as UserIcon,
  Bot, Sparkles, Send, X, MessageSquare, Search, Command, ChevronLeft, ChevronRight, Plus, Check,
  Bell, Save, Copy, Send as SendIcon, Paperclip, Mic, CornerDownLeft, Megaphone, Info, Database, ExternalLink,
  Trash2, RotateCcw, Layers, ShieldCheck, Link2, Loader2, ClipboardList, UserPlus, BrainCircuit, Wand2,
  TableProperties, LayoutList, History, Globe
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
  
  // ROSTER MODAL STATE
  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);
  const [modalRegion, setModalRegion] = useState<Region | 'All'>('All');

  const isAdmin = user.role === 'super_admin' || user.role === 'admin';

  // REAL LIVE DATA STATE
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

  // WEEKLY ROSTER CALCULATIONS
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

  const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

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
          <h1 className="text-2xl font-bold text-slate-800">{t('dash.welcome')}, {(user?.name || 'User').split(' ')[0]}</h1>
          <p className="text-slate-500 text-sm mt-1">{t('dash.location')} • {selectedRegion === 'All' ? t('common.all_regions') : selectedRegion}</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <>
              {/* QUICK ACCESS ROSTER BUTTON */}
              <button 
                onClick={() => { setModalRegion('All'); setIsRosterModalOpen(true); }}
                className="flex items-center gap-3 bg-white p-2 pr-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-red-200 transition-all group active:scale-95"
              >
                <div className="h-12 w-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 shadow-inner group-hover:bg-red-600 group-hover:text-white transition-all">
                  <CalendarClock size={24} />
                </div>
                <div className="text-left">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational</p>
                  <p className="text-xs font-black text-slate-800 tracking-tight uppercase">Quick Roster</p>
                </div>
              </button>

              {/* AI DAISY BUTTON */}
              <button 
                  onClick={() => setIsDaisyOpen(true)} 
                  className="flex items-center gap-3 bg-slate-950 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-900 transition-all group group-hover:scale-[1.02] active:scale-95"
              >
                  <div className="h-12 w-12 rounded-2xl bg-white/5 border-2 border-purple-500/30 flex items-center justify-center text-white shadow-lg group-hover:border-purple-500 transition-all overflow-hidden bg-slate-800 relative">
                      <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                      <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent"></div>
                  </div>
                  <div className="text-left">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-1.5">
                          <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                      </p>
                      <p className="text-xs font-black text-white tracking-tight uppercase">{t('ai.title')}</p>
                  </div>
              </button>
            </>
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
        
        <div onClick={() => navigate('/staff')} className="cursor-pointer group relative overflow-hidden">
            <StatCard title="Recruitment Pipeline" value={appCount} trend={appCount > 0 ? "Candidates Waiting" : "Up to date"} trendUp={appCount === 0} icon={Briefcase} color={appCount > 0 ? "orange" : "blue"} />
            {appCount > 0 && <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>}
        </div>

        <StatCard title={t('dash.critical_actions')} value={kpiData.incidents} trend={t('dash.incidents')} trendUp={kpiData.incidents === 0} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> {t('dash.op_volume')}</h3>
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
                <div onClick={() => navigate('/staff')} className="p-8 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 cursor-pointer group hover:bg-slate-800 transition-all border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="absolute right-0 bottom-0 p-10 opacity-5 rotate-12 scale-150"><ClipboardList size={200} /></div>
                    <div className="flex items-center gap-5 text-center md:text-left relative z-10">
                        <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform"><ClipboardList size={32} /></div>
                        <div><h4 className="text-xl font-bold">{t('staff.run_global_audit')}</h4><p className="text-slate-400 text-sm mt-1">Cross-check all active personnel against regulatory requirements.</p></div>
                    </div>
                    <ChevronRight size={32} className="text-slate-600 group-hover:text-white transition-colors relative z-10" />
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

      {/* QUICK ROSTER MODAL - UPGRADED WITH REGIONAL TABS */}
      {isAdmin && (
          <Modal isOpen={isRosterModalOpen} onClose={() => setIsRosterModalOpen(false)} title="Operational Oversight: Weekly Roster" size="full">
              <div className="flex flex-col h-[85vh] -m-6 bg-slate-100/50">
                  
                  {/* MODAL NAVIGATION & REGION SWITCHER */}
                  <div className="p-8 bg-white border-b border-slate-200 flex flex-col md:flex-row justify-between items-end gap-6 shrink-0 shadow-sm relative z-10">
                      <div>
                          <div className="flex items-center gap-3">
                              <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Week at a Glance</h3>
                              <div className="px-3 py-1 bg-slate-900 text-white rounded-full text-[9px] font-black uppercase tracking-widest animate-pulse">Live Feed</div>
                          </div>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Consolidated Schedule: Operating Coastlines (Spain)</p>
                      </div>

                      <div className="flex p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
                          {[
                              { id: 'All', label: 'Global', icon: Globe },
                              { id: 'Costa del Sol', label: 'Sol', color: 'text-red-500' },
                              { id: 'Costa Blanca', label: 'Blanca', color: 'text-blue-500' },
                              { id: 'Costa Almeria', label: 'Almeria', color: 'text-orange-500' },
                              { id: 'Costa Calida', label: 'Calida', color: 'text-emerald-500' }
                          ].map(r => (
                              <button
                                  key={r.id}
                                  onClick={() => setModalRegion(r.id as any)}
                                  className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                                      modalRegion === r.id 
                                      ? 'bg-white text-slate-950 shadow-xl scale-105 ring-1 ring-black/5' 
                                      : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
                                  }`}
                              >
                                  {r.icon && <r.icon size={14} className={modalRegion === r.id ? 'text-red-500' : ''} />}
                                  {!r.icon && <div className={`w-2 h-2 rounded-full ${r.color?.replace('text-', 'bg-')}`}></div>}
                                  {r.label}
                              </button>
                          ))}
                      </div>
                  </div>

                  {/* GRID AREA */}
                  <div className="flex-1 overflow-x-auto p-10 custom-scrollbar">
                      <div className="grid grid-cols-7 gap-6 min-w-[1600px] h-full">
                          {weekDays.map((day, idx) => {
                              const dateStr = day.toISOString().split('T')[0];
                              const dayShifts = shifts.filter(s => {
                                  if (s.date !== dateStr) return false;
                                  if (s.status === 'Cancelled' || s.status === 'Draft') return false;
                                  if (modalRegion !== 'All') {
                                      const c = clients.find(cl => cl.id === s.clientId);
                                      return c?.region === modalRegion;
                                  }
                                  return true;
                              });
                              
                              const isToday = new Date().toDateString() === day.toDateString();

                              return (
                                  <div key={idx} className="flex flex-col gap-4 h-full">
                                      <div className={`p-5 rounded-[2rem] border-2 text-center transition-all ${isToday ? 'bg-slate-900 text-white border-slate-900 shadow-2xl scale-105' : 'bg-white border-slate-200 text-slate-400 shadow-sm'}`}>
                                          <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isToday ? 'text-red-400' : 'text-slate-400'}`}>
                                              {day.toLocaleDateString('en-GB', { weekday: 'short' })}
                                          </p>
                                          <p className="text-3xl font-black leading-none">{day.getDate()}</p>
                                      </div>
                                      
                                      <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar bg-white/30 rounded-[2.5rem] p-4 border border-white/50 shadow-inner">
                                          {dayShifts.sort((a,b) => a.startTime.localeCompare(b.startTime)).map(shift => {
                                              const client = clients.find(c => c.id === shift.clientId);
                                              const professional = staff.find(s => s.id === shift.staffId);
                                              return (
                                                  <div key={shift.id} className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all relative overflow-hidden group">
                                                      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${getRegionColor(client?.region || '')}`}></div>
                                                      
                                                      <div className="flex justify-between items-start mb-3">
                                                          <div className="flex items-center gap-2">
                                                              <Clock size={12} className="text-slate-300" />
                                                              <span className="text-xs font-black text-slate-900 font-mono tracking-tighter">{shift.startTime} - {shift.endTime}</span>
                                                          </div>
                                                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${shift.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                                              {shift.status === 'Scheduled' ? 'Pending' : shift.status}
                                                          </span>
                                                      </div>

                                                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-tighter truncate mb-4">
                                                          {client?.firstName} {(client?.lastName || '').charAt(0)}.
                                                      </h4>

                                                      <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                                                          <div className="flex items-center gap-2">
                                                              <div className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-sm">
                                                                  {(professional?.firstName || '?')[0]}
                                                              </div>
                                                              <span className="text-[10px] font-bold text-slate-500">{professional?.firstName}</span>
                                                          </div>
                                                          <span className="text-[9px] font-black text-slate-300 uppercase">{shift.type}</span>
                                                      </div>
                                                  </div>
                                              );
                                          })}
                                          {dayShifts.length === 0 && (
                                              <div className="h-full py-20 text-center opacity-20 flex flex-col items-center justify-center">
                                                  <div className="w-16 h-16 bg-slate-200 rounded-[2rem] flex items-center justify-center mb-4">
                                                      <History size={32} strokeWidth={1} />
                                                  </div>
                                                  <span className="text-[10px] font-black uppercase tracking-widest">No Care Active</span>
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>

                  {/* MODAL FOOTER */}
                  <div className="p-8 bg-slate-950 text-white flex flex-col md:flex-row justify-between items-center shrink-0 border-t border-white/5 relative overflow-hidden">
                      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                      
                      <div className="flex flex-wrap gap-12 relative z-10">
                          <div>
                              <p className="text-[9px] font-black text-red-500 uppercase tracking-[0.3em] mb-2">Operational Load</p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black">{shifts.filter(s => s.status !== 'Cancelled').length}</p>
                                <p className="text-xs font-bold text-slate-400">Total Weekly Visits</p>
                              </div>
                          </div>
                          <div className="border-l border-white/10 pl-12">
                              <p className="text-[9px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Personnel Utilization</p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black">{new Set(shifts.map(s => s.staffId).filter(Boolean)).size}</p>
                                <p className="text-xs font-bold text-slate-400">Active Professionals</p>
                              </div>
                          </div>
                          <div className="border-l border-white/10 pl-12 hidden lg:block">
                              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-2">Clinical Completion</p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black">{shifts.filter(s => s.status === 'Completed').length}</p>
                                <p className="text-xs font-bold text-slate-400">Visits Signed Off</p>
                              </div>
                          </div>
                      </div>

                      <div className="flex gap-4 mt-6 md:mt-0 relative z-10">
                          <button 
                            onClick={() => { setIsRosterModalOpen(false); navigate('/schedule'); }}
                            className="bg-red-600 hover:bg-white hover:text-red-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-3xl transition-all flex items-center gap-3 group active:scale-95"
                          >
                              Access Rota Planner <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                          </button>
                      </div>
                  </div>
              </div>
          </Modal>
      )}

      {/* AI INTELLIGENCE MODAL */}
      {isAdmin && (
        <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
            <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                {/* AI LEFT PANEL: Chat Environment */}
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
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-300">
                                <Mic size={20} className="hover:text-purple-600 cursor-pointer transition-colors" />
                            </div>
                            <input 
                                type="text" 
                                value={chatInput} 
                                onChange={e => setChatInput(e.target.value)} 
                                className="w-full pl-12 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 focus:ring-8 focus:ring-purple-500/5 transition-all outline-none" 
                                placeholder={t('ai.chat_placeholder')} 
                            />
                            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all active:scale-95 group-focus-within:bg-purple-600">
                                <SendIcon size={20}/>
                            </button>
                        </form>
                    </div>
                </div>

                {/* AI RIGHT PANEL: Contextual Insights */}
                <div className="w-full lg:w-[350px] p-8 space-y-8 overflow-y-auto custom-scrollbar bg-white">
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                            <BrainCircuit size={14} className="text-purple-600" /> Neural Context
                        </h4>
                        <div className="p-5 bg-purple-50 rounded-[1.8rem] border border-purple-100 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><Users size={18} className="text-purple-600" /></div>
                                <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Active Census</p><p className="text-lg font-black text-purple-900 leading-none">{clients.length} Records</p></div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><ShieldCheck size={18} className="text-emerald-500" /></div>
                                <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Compliance</p><p className="text-lg font-black text-purple-900 leading-none">Vetted</p></div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Suggested Queries</h4>
                        <div className="space-y-2">
                            {[
                                "Analyze today's critical care risks",
                                "Verify staff documentation status",
                                "Spanish Law: Nursing ratios",
                                "Summarize new recruitment pipeline"
                            ].map((q, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setChatInput(q)}
                                    className="w-full p-4 text-left bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-2xl transition-all group"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900">{q}</span>
                                        <ChevronRight size={14} className="text-slate-300 group-hover:text-purple-600" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100 text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                            <Wand2 size={32} className="text-slate-200" />
                        </div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                            Context: RAG Pipeline v2.1<br/>Model: Gemini 3.0 Pro
                        </p>
                    </div>
                </div>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;
