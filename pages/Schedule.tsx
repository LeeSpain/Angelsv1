

import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save, 
  Calendar as CalendarIcon, Filter, User, Users, LayoutGrid, 
  List, AlertCircle, CheckCircle2, MoreHorizontal, X, Search,
  Briefcase, ArrowRight, Copy, Trash2, AlertTriangle, FileText, Repeat,
  Loader2, Zap, Settings, Download, Send, Sparkles, History,
  ShieldAlert, CheckCircle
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
  const { t } = useLanguage();
  const { role } = usePermissions();
  const [currentUser] = useState<UserType>(() => JSON.parse(localStorage.getItem('angels_platform_user') || '{"id":"u1","name":"Admin","role":"admin"}'));
  
  const [currentDate, setCurrentDate] = useState<Date>(new Date()); 
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('Costa del Sol');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Partial<Shift> | null>(null);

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

  const unplacedSlots = useMemo(() => {
      return filteredShifts.filter(s => s.status === 'Draft' && !s.staffId);
  }, [filteredShifts]);

  const handleAutoDraft = () => {
      const count = shiftService.generateDraftRota(weekStart, selectedRegion, currentUser);
      alert(`${count} unplaced slots generated based on active care plans.`);
  };

  const handlePublish = () => {
      const draftsWithStaff = filteredShifts.filter(s => s.status === 'Draft' && s.staffId);
      if (draftsWithStaff.length === 0) {
          alert("No prepared drafts found. Assign staff to slots before publishing.");
          return;
      }
      if (window.confirm(`Publish ${draftsWithStaff.length} shifts to staff for confirmation?`)) {
          // Fix: Property 'publishRoster' does not exist on type 'ShiftService'. Changed to publishRota.
          shiftService.publishRota(weekStart, selectedRegion, currentUser);
          alert("Rota published. Staff have been notified.");
      }
  };

  const handleSaveShift = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingShift) return;
      
      const validation = editingShift.staffId ? shiftService.validateAssignment(editingShift, editingShift.staffId) : { blocks: [], warnings: [] };
      
      if (validation.blocks.length > 0) {
          alert(`Cannot assign: \n${validation.blocks.join('\n')}`);
          return;
      }

      shiftService.upsertShift({
          ...editingShift,
          id: editingShift.id || `sh_${Date.now()}`,
          status: editingShift.status || 'Draft',
          warnings: validation.warnings
      } as Shift, currentUser);
      
      setIsModalOpen(false);
  };

  const getStatusStyle = (status: ShiftStatus) => {
      switch(status) {
          case 'Draft': return 'bg-slate-100 border-slate-300 text-slate-500';
          case 'Sent': return 'bg-amber-50 border-amber-200 text-amber-700 ring-1 ring-amber-100';
          case 'Confirmed': return 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm';
          case 'ChangeRequested': return 'bg-red-50 border-red-200 text-red-700 animate-pulse';
          default: return 'bg-white border-slate-200';
      }
  };

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      {/* HEADER */}
      <div className="bg-white border-b border-slate-200 px-10 py-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 shrink-0 z-20 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
             <h1 className="text-2xl font-black text-slate-800 tracking-tighter uppercase">Weekly Rota Planner</h1>
             <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-[9px] font-black uppercase tracking-widest">Workbench Active</span>
             </div>
          </div>
          <div className="flex gap-6 mt-2">
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Briefcase size={12} className="mr-1.5 text-blue-500" /> Draft Slots: <strong className="text-slate-700 ml-1">{unplacedSlots.length}</strong></span>
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Users size={12} className="mr-1.5 text-amber-500" /> Pending Staff: <strong className="text-amber-600 ml-1">{filteredShifts.filter(s => s.status === 'Sent').length}</strong></span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           <div className="relative">
                <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs font-black uppercase tracking-widest text-slate-700 focus:outline-none focus:ring-4 focus:ring-red-500/10 cursor-pointer transition-all">
                  <option value="Costa del Sol">Costa del Sol</option>
                  <option value="Costa Blanca">Costa Blanca</option>
                  <option value="Costa Almeria">Costa Almeria</option>
                  <option value="Costa Calida">Costa Calida</option>
                </select>
                <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" />
           </div>

           <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
             <button onClick={() => setCurrentDate(addDays(currentDate, -7))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronLeft size={18} /></button>
             <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-[10px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg uppercase tracking-widest transition-all">Week of {weekStart}</button>
             <button onClick={() => setCurrentDate(addDays(currentDate, 7))} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronRight size={18} /></button>
           </div>

           <div className="h-10 w-px bg-slate-200 mx-2"></div>

           <button onClick={handleAutoDraft} className="bg-white border-2 border-slate-200 hover:border-slate-900 text-slate-900 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 group">
              <Sparkles size={16} className="text-amber-500 group-hover:rotate-12 transition-transform" /> Auto-Draft
           </button>

           <button onClick={handlePublish} className="bg-red-600 hover:bg-slate-950 text-white px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-red-100 flex items-center transition-all active:scale-95">
              <Send size={16} className="mr-2" /> Publish to Staff
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
          {/* LEFT WORKBENCH: UNPLACED SLOTS */}
          <aside className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0">
             <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <History size={14} className="text-red-500" /> Care Plan Workbench
                 </h3>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                 {unplacedSlots.length === 0 ? (
                    <div className="py-12 text-center text-slate-300">
                        <FileText size={40} strokeWidth={1} className="mx-auto mb-3 opacity-20" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No unplaced slots</p>
                    </div>
                 ) : unplacedSlots.map(slot => (
                    <div 
                        key={slot.id} 
                        onClick={() => { setEditingShift({...slot}); setIsModalOpen(true); }}
                        className="p-4 bg-white border-2 border-slate-100 rounded-2xl cursor-pointer hover:border-red-500 hover:shadow-lg transition-all group"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg uppercase tracking-tighter">{slot.type}</span>
                            <ArrowRight size={14} className="text-slate-200 group-hover:text-red-500 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-800">{mockClients.find(c => c.id === slot.clientId)?.firstName} {mockClients.find(c => c.id === slot.clientId)?.lastName}</h4>
                        <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-slate-400">
                            <Clock size={10} /> Needs Assignment
                        </div>
                    </div>
                 ))}
             </div>
          </aside>

          {/* MAIN GRID */}
          <main className="flex-1 overflow-auto bg-slate-50/50 custom-scrollbar p-10">
              <div className="min-w-[1200px] space-y-6">
                  <div className="grid grid-cols-7 gap-6">
                      {weekDays.map((date, i) => {
                          const dateStr = formatDate(date);
                          const isToday = new Date().toDateString() === date.toDateString();
                          const dayShifts = filteredShifts.filter(s => s.date === dateStr && s.staffId);

                          return (
                              <div key={i} className="flex flex-col gap-4 min-h-[600px]">
                                  <div className="text-center pb-4 border-b border-slate-200">
                                      <span className={`text-[10px] font-black uppercase tracking-widest block mb-2 ${isToday ? 'text-red-600' : 'text-slate-400'}`}>{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                      <span className={`text-2xl font-black ${isToday ? 'text-slate-900' : 'text-slate-400'}`}>{date.getDate()}</span>
                                  </div>
                                  
                                  {dayShifts.sort((a,b) => a.startTime.localeCompare(b.startTime)).map(shift => (
                                      <div 
                                        key={shift.id} 
                                        onClick={() => { setEditingShift(shift); setIsModalOpen(true); }}
                                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all relative overflow-hidden group ${getStatusStyle(shift.status)} hover:shadow-xl hover:-translate-y-1`}
                                      >
                                          <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity"><MoreHorizontal size={14}/></div>
                                          <div className="text-[10px] font-black font-mono mb-2">{shift.startTime} - {shift.endTime}</div>
                                          <div className="font-bold text-sm truncate mb-3">{mockClients.find(c => c.id === shift.clientId)?.firstName}</div>
                                          <div className="flex items-center gap-2 pt-3 border-t border-black/5">
                                              <div className="w-6 h-6 rounded-lg bg-white/50 border border-black/5 flex items-center justify-center text-[10px] font-black">
                                                  {mockStaff.find(s => s.id === shift.staffId)?.firstName[0]}
                                              </div>
                                              <span className="text-[10px] font-black uppercase tracking-tighter truncate">
                                                {mockStaff.find(s => s.id === shift.staffId)?.firstName} {mockStaff.find(s => s.id === shift.staffId)?.lastName[0]}.
                                              </span>
                                          </div>
                                          {shift.warnings && shift.warnings.length > 0 && <AlertTriangle size={12} className="absolute bottom-3 right-3 text-amber-500 animate-pulse" />}
                                      </div>
                                  ))}

                                  <button 
                                    onClick={() => { setEditingShift({ date: dateStr, status: 'Draft', startTime: '09:00', endTime: '11:00', type: 'Visit' }); setIsModalOpen(true); }}
                                    className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-300 hover:border-red-500 hover:text-red-500 transition-all flex items-center justify-center group"
                                  >
                                      <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                                  </button>
                              </div>
                          );
                      })}
                  </div>
              </div>
          </main>
      </div>

      {/* ASSIGNMENT MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Operational Logic: Assign Staff" size="lg">
          {editingShift && (
              <form onSubmit={handleSaveShift} className="space-y-8 p-1">
                  <div className="bg-slate-900 p-6 rounded-[2rem] text-white flex justify-between items-center relative overflow-hidden">
                      <div className="relative z-10">
                          <h4 className="text-xl font-black uppercase tracking-tighter">{mockClients.find(c => c.id === editingShift.clientId)?.firstName} {mockClients.find(c => c.id === editingShift.clientId)?.lastName}</h4>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Care Req: {editingShift.type}</p>
                      </div>
                      <div className="text-right relative z-10">
                          <p className="text-2xl font-black font-mono leading-none">{editingShift.startTime}</p>
                          <p className="text-[9px] font-black text-slate-400 uppercase mt-1 tracking-widest">{editingShift.date}</p>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-tr from-red-600/20 to-transparent"></div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Staff Professional</label>
                          <select 
                            required
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-sm font-black text-slate-800 outline-none focus:border-red-500 transition-all shadow-inner"
                            value={editingShift.staffId || ''}
                            onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}
                          >
                              <option value="">-- Choose Staff Member --</option>
                              {mockStaff.filter(s => s.region === selectedRegion).map(s => (
                                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                              ))}
                          </select>
                      </div>
                      <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Shift Timing</label>
                          <div className="flex gap-2">
                              <input type="time" className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 text-sm font-black" value={editingShift.startTime} onChange={e => setEditingShift({...editingShift, startTime: e.target.value})} />
                              <input type="time" className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl p-3 text-sm font-black" value={editingShift.endTime} onChange={e => setEditingShift({...editingShift, endTime: e.target.value})} />
                          </div>
                      </div>
                  </div>

                  {editingShift.staffId && (
                      <div className="space-y-4">
                          <div className="flex items-center justify-between px-2">
                              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compliance & Logic Check</h5>
                              {shiftService.validateAssignment(editingShift, editingShift.staffId!).blocks.length === 0 ? (
                                  <span className="flex items-center gap-1.5 text-[9px] font-black text-emerald-600 uppercase tracking-widest"><CheckCircle size={12}/> Clear to Assign</span>
                              ) : (
                                  <span className="flex items-center gap-1.5 text-[9px] font-black text-red-600 uppercase tracking-widest"><ShieldAlert size={12}/> Hard Block Detected</span>
                              )}
                          </div>
                          
                          <div className="space-y-2">
                              {shiftService.validateAssignment(editingShift, editingShift.staffId!).blocks.map((b, i) => (
                                  <div key={i} className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 text-xs font-bold text-red-700">
                                      <X size={16} className="shrink-0" /> {b}
                                  </div>
                              ))}
                              {shiftService.validateAssignment(editingShift, editingShift.staffId!).warnings.map((w, i) => (
                                  <div key={i} className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3 text-xs font-bold text-amber-700">
                                      <AlertTriangle size={16} className="shrink-0" /> {w}
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  <div className="pt-6 border-t border-slate-100 flex gap-4">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]">Cancel</button>
                      <button 
                        type="submit" 
                        disabled={editingShift.staffId ? shiftService.validateAssignment(editingShift, editingShift.staffId!).blocks.length > 0 : false}
                        className="flex-[2] py-4 bg-slate-950 text-white font-black rounded-2xl hover:bg-red-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-[10px]"
                      >
                        <Save size={18} /> Update Workbench
                      </button>
                  </div>
              </form>
          )}
      </Modal>
    </div>
  );
};

export default Schedule;
