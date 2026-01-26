
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save, 
  Calendar as CalendarIcon, Filter, User, Users, LayoutGrid, 
  List, AlertCircle, CheckCircle2, MoreHorizontal, X, Search,
  Briefcase, ArrowRight, Copy, Trash2, AlertTriangle, FileText, Repeat,
  Loader2, Zap, Settings, Download, Send, Sparkles, History,
  ShieldAlert, CheckCircle, Compass, Info, BookOpen, BrainCircuit,
  LayoutList, TrendingUp, ShieldCheck, Landmark, Lightbulb, Globe,
  Target
} from 'lucide-react';
import Modal from '../components/Modal';
import { mockClients, mockStaff } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Shift, Staff, Client, Region, ShiftStatus, User as UserType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';

const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); 
  return new Date(d.setDate(diff));
};
const formatDate = (date: Date) => date.toISOString().split('T')[0];
const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const Schedule: React.FC = () => {
  const { t, language } = useLanguage();
  const { role } = usePermissions();
  const [currentUser] = useState<UserType>(() => JSON.parse(localStorage.getItem('angels_platform_user') || '{"id":"u1","name":"Admin","role":"admin"}'));
  
  const [currentDate, setCurrentDate] = useState<Date>(new Date()); 
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Partial<Shift> | null>(null);

  const [aiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
  const [aiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');

  useEffect(() => {
      const unsubscribe = shiftService.subscribe(setShifts);
      setLoading(false);
      return () => unsubscribe();
  }, []);

  const weekStart = formatDate(getStartOfWeek(currentDate));
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(getStartOfWeek(currentDate), i));

  const filteredShifts = useMemo(() => {
      return shifts.filter(s => {
          const client = mockClients.find(c => c.id === s.clientId);
          const regionMatch = selectedRegion === 'All' || client?.region === selectedRegion;
          const weekMatch = s.date >= weekStart && s.date <= formatDate(weekDays[6]);
          return regionMatch && weekMatch;
      });
  }, [shifts, selectedRegion, weekStart]);

  const handleAutoDraft = () => {
      const count = shiftService.generateDraftRota(weekStart, selectedRegion as any, currentUser);
      alert(`${count} unplaced slots generated based on active care plans.`);
  };

  const handlePublish = () => {
      const draftsWithStaff = filteredShifts.filter(s => s.status === 'Draft' && s.staffId);
      if (draftsWithStaff.length === 0) {
          alert("No prepared drafts found. Assign staff to slots before publishing.");
          return;
      }
      if (window.confirm(`Publish ${draftsWithStaff.length} shifts to staff for confirmation?`)) {
          shiftService.publishRota(weekStart, selectedRegion as any, currentUser);
          alert("Rota published. Staff have been notified.");
      }
  };

  const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      {/* HEADER */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
          <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Clinical Roster</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • Rota Planner
                  </span>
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

              <button className="flex items-center gap-3 bg-slate-900 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-800 transition-all group group-hover:scale-[1.02] active:scale-95">
                  <div className="h-10 w-10 rounded-2xl bg-white/5 border border-purple-500/30 flex items-center justify-center overflow-hidden">
                      <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                  </div>
                  <div className="text-left">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                          <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                      </p>
                      <p className="text-xs font-black text-white tracking-tight uppercase">Analyze Roster</p>
                  </div>
              </button>

              <div className="relative">
                  <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner">
                      <option value="All">All Regions</option>
                      <option value="Costa del Sol">Costa del Sol</option>
                      <option value="Costa Blanca">Costa Blanca</option>
                      <option value="Costa Almeria">Costa Almeria</option>
                      <option value="Costa Calida">Costa Calida</option>
                  </select>
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
              </div>
          </div>
      </div>

      {/* ROTA WORKBENCH GRID */}
      <div className="flex-1 overflow-auto p-6 md:p-10 custom-scrollbar">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden min-w-[1200px]">
              <div className="grid grid-cols-8 border-b border-slate-100 bg-slate-50/50">
                  <div className="p-6 border-r border-slate-100 bg-white">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <Users size={12} /> Patient Census
                      </div>
                  </div>
                  {weekDays.map((day, i) => (
                      <div key={i} className={`p-6 border-r border-slate-100 text-center ${formatDate(day) === formatDate(new Date()) ? 'bg-red-50' : ''}`}>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{day.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { weekday: 'short' })}</p>
                          <p className={`text-xl font-black ${formatDate(day) === formatDate(new Date()) ? 'text-red-600' : 'text-slate-900'}`}>{day.getDate()}</p>
                      </div>
                  ))}
              </div>

              {/* Roster Rows */}
              <div className="divide-y divide-slate-100">
                  {mockClients.filter(c => selectedRegion === 'All' || c.region === selectedRegion).map(client => (
                      <div key={client.id} className="grid grid-cols-8 group">
                          <div className="p-6 border-r border-slate-100 bg-white sticky left-0 z-10 group-hover:bg-slate-50 transition-colors">
                              <h4 className="font-black text-slate-900 uppercase text-xs tracking-tight truncate">{client.firstName} {client.lastName}</h4>
                              <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5 tracking-widest">{client.city}</p>
                          </div>
                          {weekDays.map((day, i) => {
                              const dayShifts = filteredShifts.filter(s => s.clientId === client.id && s.date === formatDate(day));
                              return (
                                  <div key={i} className="p-3 border-r border-slate-100 relative min-h-[120px] group-hover:bg-slate-50/30 transition-colors">
                                      <div className="space-y-2">
                                          {dayShifts.map(shift => (
                                              <div 
                                                  key={shift.id}
                                                  onClick={() => { setEditingShift(shift); setIsModalOpen(true); }}
                                                  className={`p-3 rounded-xl border-2 text-[9px] font-black uppercase tracking-tighter cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg shadow-sm ${
                                                      shift.status === 'Confirmed' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                                                      shift.status === 'Sent' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                                                      'bg-white border-slate-200 text-slate-500'
                                                  }`}
                                              >
                                                  <div className="flex justify-between items-start mb-1">
                                                      <span>{shift.startTime} - {shift.endTime}</span>
                                                      {shift.status === 'Draft' && !shift.staffId && <AlertCircle size={10} className="text-red-500 animate-pulse" />}
                                                  </div>
                                                  <div className="truncate text-slate-900">
                                                      {mockStaff.find(s => s.id === shift.staffId)?.firstName || 'UNASSIGNED'}
                                                  </div>
                                              </div>
                                          ))}
                                          <button 
                                              onClick={() => { setEditingShift({ clientId: client.id, date: formatDate(day), status: 'Draft' }); setIsModalOpen(true); }}
                                              className="w-full py-2 border-2 border-dashed border-slate-100 rounded-xl text-slate-300 hover:border-red-200 hover:text-red-400 hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                                          >
                                              <Plus size={14} className="mx-auto" />
                                          </button>
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  ))}
              </div>
          </div>
      </div>

      {/* FOOTER BAR */}
      <div className="bg-white border-t border-slate-100 px-10 py-6 flex justify-between items-center shrink-0">
           <div className="flex items-center gap-8">
               <div className="flex items-center gap-3">
                   <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confirmed Visit</span>
               </div>
               <div className="flex items-center gap-3">
                   <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-200"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Staff</span>
               </div>
               <div className="flex items-center gap-3">
                   <div className="w-3 h-3 rounded-full bg-slate-200 shadow-inner"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Master Draft</span>
               </div>
           </div>
           <div className="flex gap-4">
                <button onClick={handleAutoDraft} className="bg-white border-2 border-slate-100 hover:border-slate-900 text-slate-900 px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 group">
                    <Sparkles size={16} className="text-amber-500 group-hover:rotate-12 transition-transform" /> Auto-Draft Rota
                </button>
                <button onClick={handlePublish} className="bg-red-600 hover:bg-slate-950 text-white px-10 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-red-100 flex items-center transition-all active:scale-95">
                    <Send size={16} className="mr-2" /> Publish Week
                </button>
           </div>
      </div>

      {/* SHIFT EDITOR MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Clinical Assignment Engine">
          {editingShift && (
              <div className="space-y-8">
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 grid grid-cols-2 gap-6 shadow-inner">
                      <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Target Date</label>
                          <p className="font-black text-slate-800 uppercase">{new Date(editingShift.date!).toLocaleDateString()}</p>
                      </div>
                      <div>
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Clinical Requirement</label>
                          <p className="font-black text-slate-800 uppercase">{editingShift.type || 'Standard Visit'}</p>
                      </div>
                  </div>
                  
                  <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assign Registered Staff</label>
                      <select 
                          className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:border-red-500 transition-all shadow-sm"
                          value={editingShift.staffId || ''}
                          onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}
                      >
                          <option value="">-- UNASSIGNED (Lead Nurse Review Required) --</option>
                          {mockStaff.filter(s => s.status === 'Active' && s.region === mockClients.find(c => c.id === editingShift.clientId)?.region).map(s => (
                              <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                          ))}
                      </select>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Arrival Time</label>
                          <input type="time" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-mono font-bold text-slate-800" value={editingShift.startTime || '09:00'} onChange={e => setEditingShift({...editingShift, startTime: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Departure Time</label>
                          <input type="time" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-mono font-bold text-slate-800" value={editingShift.endTime || '11:00'} onChange={e => setEditingShift({...editingShift, endTime: e.target.value})} />
                      </div>
                  </div>

                  <button 
                      onClick={() => {
                          shiftService.upsertShift(editingShift as Shift, currentUser);
                          setIsModalOpen(false);
                      }}
                      className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:bg-emerald-600 transition-all active:scale-95"
                  >
                      Lock Assignment & Sync
                  </button>
              </div>
          )}
      </Modal>
    </div>
  );
};

export default Schedule;
