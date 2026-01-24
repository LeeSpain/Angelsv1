import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save, 
  Calendar as CalendarIcon, Filter, User, Users, LayoutGrid, 
  List, AlertCircle, CheckCircle2, MoreHorizontal, X, Search,
  Briefcase, ArrowRight, Copy, Trash2, AlertTriangle, FileText, Repeat,
  Loader2, Zap, Settings, Download
} from 'lucide-react';
import Modal from '../components/Modal';
import { mockClients, mockStaff } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Shift, Staff, Client, Region } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';

// --- UTILS ---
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
  const { can } = usePermissions();
  
  // --- STATE ---
  const [currentDate, setCurrentDate] = useState<Date>(new Date()); 
  const [viewMode, setViewMode] = useState<'week' | 'timeline'>('week');
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [selectedStaffId, setSelectedStaffId] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unassigned' | 'Conflict'>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Partial<Shift> | null>(null);
  const [repeatConfig, setRepeatConfig] = useState<{ weeks: number, enabled: boolean }>({ weeks: 1, enabled: false });

  // --- SUBSCRIPTION ---
  useEffect(() => {
      setLoading(true);
      const unsubscribe = shiftService.subscribe((updatedShifts) => {
          setShifts(updatedShifts);
          setLoading(false);
      });
      return () => unsubscribe();
  }, []);

  // --- COMPUTED DATA ---
  const startOfWeek = getStartOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek, i));
  const weekRangeLabel = `${startOfWeek.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} - ${addDays(startOfWeek, 6).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}`

  const filteredShifts = useMemo(() => {
    return shifts.filter(shift => {
      if (selectedRegion !== 'All') {
        const client = mockClients.find(c => c.id === shift.clientId);
        if (client?.region !== selectedRegion) return false;
      }
      if (selectedStaffId !== 'All' && shift.staffId !== selectedStaffId) return false;
      if (statusFilter === 'Unassigned' && shift.staffId) return false;
      return true;
    });
  }, [shifts, selectedRegion, selectedStaffId, statusFilter]);

  const shiftsWithConflicts = useMemo(() => {
    const conflictIds = new Set<string>();
    const staffDayMap = new Map<string, Shift[]>();
    filteredShifts.forEach(s => {
      if (!s.staffId) return;
      const key = `${s.staffId}-${s.date}`;
      if (!staffDayMap.has(key)) staffDayMap.set(key, []);
      staffDayMap.get(key)?.push(s);
    });
    staffDayMap.forEach((dayShifts) => {
      if (dayShifts.length < 2) return;
      for (let i = 0; i < dayShifts.length; i++) {
        for (let j = i + 1; j < dayShifts.length; j++) {
          const s1 = dayShifts[i];
          const s2 = dayShifts[j];
          if (s1.startTime < s2.endTime && s1.endTime > s2.startTime) {
             conflictIds.add(s1.id);
             conflictIds.add(s2.id);
          }
        }
      }
    });
    return conflictIds;
  }, [filteredShifts]);

  const stats = useMemo(() => {
    const total = filteredShifts.length;
    const unassigned = filteredShifts.filter(s => !s.staffId).length;
    const conflicts = shiftsWithConflicts.size;
    const hours = filteredShifts.reduce((acc, s) => {
      const start = parseInt(s.startTime.split(':')[0]);
      const end = parseInt(s.endTime.split(':')[0]);
      let dur = (end - start) || 0;
      if (dur < 0) dur += 24;
      return acc + dur;
    }, 0);
    return { total, unassigned, conflicts, hours };
  }, [filteredShifts, shiftsWithConflicts]);

  // --- HANDLERS ---
  const handlePrevWeek = () => setCurrentDate(addDays(currentDate, -7));
  const handleNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  const handleToday = () => setCurrentDate(new Date());

  const handleOpenAddModal = (dateStr?: string, staffId?: string) => {
    if (!can('staff:view_all')) return; // Basic check for edit perm
    setEditingShift({
      id: '',
      date: dateStr || formatDate(new Date()),
      startTime: '09:00',
      endTime: '11:00',
      type: 'Visit',
      status: 'Scheduled',
      staffId: staffId || (selectedStaffId !== 'All' ? selectedStaffId : ''),
      clientId: ''
    });
    setRepeatConfig({ weeks: 1, enabled: false });
    setIsModalOpen(true);
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift({ ...shift });
    setRepeatConfig({ weeks: 1, enabled: false });
    setIsModalOpen(true);
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShift) return;

    if (editingShift.id) {
      shiftService.upsertShift(editingShift as Shift);
    } else {
      const iterations = repeatConfig.enabled ? repeatConfig.weeks : 1;
      const baseDate = new Date(editingShift.date!);
      const newShifts: Shift[] = [];
      for (let i = 0; i < iterations; i++) {
          const shiftDate = addDays(baseDate, i * 7);
          newShifts.push({ ...editingShift, id: `sh${Date.now()}_${i}`, date: formatDate(shiftDate) } as Shift);
      }
      shiftService.publishRoster(newShifts);
    }
    setIsModalOpen(false);
    setEditingShift(null);
  };

  const handleDeleteShift = (id: string) => {
    if (window.confirm("Permanent removal of this roster entry?")) {
      shiftService.deleteShift(id);
      setIsModalOpen(false);
    }
  };

  // --- RENDER HELPERS ---
  const getShiftColorStyles = (shift: Shift, hasConflict: boolean) => {
    if (hasConflict) return 'bg-red-50 border-red-200 hover:border-red-400 ring-1 ring-red-100';
    if (!shift.staffId) return 'bg-amber-50 border-amber-200 border-dashed hover:border-amber-400';
    if (shift.status === 'Completed') return 'bg-emerald-50 border-emerald-100 opacity-60';
    switch (shift.type) {
      case 'Live-in': return 'bg-purple-50 border-purple-200 hover:border-purple-400';
      case 'Night Shift': return 'bg-slate-900 border-slate-700 text-white';
      default: return 'bg-white border-slate-200 hover:border-red-300 hover:shadow-md';
    }
  };

  const ShiftCard: React.FC<{ shift: Shift }> = ({ shift }) => {
    const client = mockClients.find(c => c.id === shift.clientId);
    const staff = mockStaff.find(s => s.id === shift.staffId);
    const hasConflict = shiftsWithConflicts.has(shift.id);
    const isDark = shift.type === 'Night Shift' && shift.staffId;

    return (
      <div 
        onClick={(e) => { e.stopPropagation(); handleEditShift(shift); }}
        className={`relative p-3 rounded-xl border text-left cursor-pointer transition-all mb-2 group animate-in fade-in zoom-in-95 duration-200 ${getShiftColorStyles(shift, hasConflict)}`}
      >
        <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${hasConflict ? 'bg-red-500' : !shift.staffId ? 'bg-amber-400' : shift.type === 'Live-in' ? 'bg-purple-500' : 'bg-red-500'}`}></div>
        <div className="pl-2">
           <div className="flex justify-between items-center mb-1.5">
             <span className={`text-[10px] font-bold font-mono ${isDark ? 'text-red-400' : hasConflict ? 'text-red-700' : 'text-slate-500'}`}>{shift.startTime} - {shift.endTime}</span>
             {hasConflict && <AlertTriangle size={12} className="text-red-600 animate-pulse" />}
             {!shift.staffId && <AlertCircle size={12} className="text-amber-600" />}
           </div>
           <div className={`font-bold text-xs truncate mb-1 ${isDark ? 'text-white' : 'text-slate-800'}`}>{client ? `${client.firstName} ${client.lastName}` : 'Unmapped Client'}</div>
           <div className={`flex items-center justify-between mt-2 pt-2 border-t ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
              <div className="flex items-center text-[10px] font-bold truncate">
                 {staff ? (
                    <span className={`truncate max-w-[80px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{staff.firstName} {staff.lastName[0]}.</span>
                 ) : (
                    <span className="text-amber-600 uppercase tracking-tighter">Requires Staff</span>
                 )}
              </div>
              <div className={`text-[8px] uppercase font-black px-1.5 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-400'}`}>{shift.type === 'Visit' ? 'VIS' : shift.type.substring(0,3)}</div>
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden">
      {/* HEADER SECTION - Standardized Layout Detail Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
             <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{t('schedule.title')}</h1>
             <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Roster</span>
             </div>
          </div>
          <div className="flex gap-6 mt-1.5">
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Clock size={12} className="mr-1.5 text-blue-500" /> <strong className="text-slate-700 mr-1">{stats.hours}</strong> Total Hours</span>
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Users size={12} className="mr-1.5 text-amber-500" /> <strong className="text-amber-600 mr-1">{stats.unassigned}</strong> Unassigned</span>
             {stats.conflicts > 0 && <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest flex items-center animate-bounce"><AlertTriangle size={12} className="mr-1.5" /> <strong>{stats.conflicts}</strong> Conflicts Detected</span>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
           {/* Filters Control Group - FIXED ALL REGIONS */}
           <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200 shadow-inner">
             <div className="relative">
                <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-200 rounded-lg pl-8 pr-8 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer">
                  <option value="All">{t('common.all_regions')}</option>
                  <option value="Costa del Sol">Costa del Sol</option>
                  <option value="Costa Blanca">Costa Blanca</option>
                  <option value="Costa Almeria">Costa Almeria</option>
                  <option value="Costa Calida">Costa Calida</option>
                </select>
                <MapPin size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-red-500" />
             </div>
             <div className="w-px h-4 bg-slate-300"></div>
             <button onClick={() => setStatusFilter(statusFilter === 'Unassigned' ? 'All' : 'Unassigned')} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${statusFilter === 'Unassigned' ? 'bg-amber-100 text-amber-700 shadow-sm' : 'text-slate-500 hover:bg-white'}`}>
                <Zap size={12} /> Pending
             </button>
           </div>

           {/* Date Controls */}
           <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
             <button onClick={handlePrevWeek} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronLeft size={18} /></button>
             <button onClick={handleToday} className="px-4 py-1.5 text-[10px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg uppercase tracking-widest transition-all">{t('common.today')}</button>
             <button onClick={handleNextWeek} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"><ChevronRight size={18} /></button>
           </div>

           <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
              <button onClick={() => setViewMode('week')} className={`p-2 rounded-lg transition-all ${viewMode === 'week' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400'}`}><LayoutGrid size={18} /></button>
              <button onClick={() => setViewMode('timeline')} className={`p-2 rounded-lg transition-all ${viewMode === 'timeline' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400'}`}><List size={18} /></button>
           </div>

           <button onClick={() => handleOpenAddModal()} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-red-200 flex items-center transition-all active:scale-95">
              <Plus size={16} className="mr-2" /> {t('schedule.add_shift')}
           </button>
        </div>
      </div>

      {/* CALENDAR WORKSPACE */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
          {/* Week Date Label Subheader */}
          <div className="bg-slate-50 px-10 py-3 border-b border-slate-200 flex justify-center">
             <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">{weekRangeLabel}</span>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar bg-slate-50/50">
              <div className="min-w-[1200px] h-full flex flex-col p-6 md:p-10">
                  
                  {/* Grid Header */}
                  <div className="grid grid-cols-7 gap-4 mb-4">
                      {weekDays.map((date, i) => {
                          const isToday = new Date().toDateString() === date.toDateString();
                          return (
                              <div key={i} className="text-center group">
                                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] block mb-2 transition-colors ${isToday ? 'text-red-600' : 'text-slate-400 group-hover:text-slate-600'}`}>{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl text-lg font-bold transition-all cursor-pointer ${isToday ? 'bg-red-600 text-white shadow-xl shadow-red-100 scale-105' : 'bg-white text-slate-700 hover:bg-red-50 hover:text-red-600 border border-slate-200 shadow-sm'}`} onClick={() => handleOpenAddModal(formatDate(date))}>{date.getDate()}</div>
                              </div>
                          );
                      })}
                  </div>

                  {/* View Switching Logic */}
                  {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <Loader2 className="animate-spin mb-4" size={32} />
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Calibrating Roster...</span>
                    </div>
                  ) : viewMode === 'week' ? (
                     <div className="grid grid-cols-7 gap-4 h-full">
                         {weekDays.map((date, dayIdx) => {
                             const dateStr = formatDate(date);
                             const dayShifts = filteredShifts.filter(s => s.date === dateStr).sort((a,b) => a.startTime.localeCompare(b.startTime));
                             return (
                                 <div key={dayIdx} className="space-y-3 min-h-[600px] flex flex-col">
                                     {dayShifts.map((shift, idx) => (<ShiftCard key={shift.id || idx} shift={shift} />))}
                                     <button onClick={() => handleOpenAddModal(dateStr)} className="w-full py-4 rounded-xl border-2 border-dashed border-slate-200 text-slate-300 hover:border-red-200 hover:text-red-400 hover:bg-white transition-all flex items-center justify-center group">
                                         <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                                     </button>
                                 </div>
                             );
                         })}
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {mockStaff.filter(s => selectedRegion === 'All' || s.region === selectedRegion).map(staff => (
                            <div key={staff.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                                <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 font-bold text-xs border border-red-200">{staff.firstName[0]}{staff.lastName[0]}</div>
                                        <span className="font-bold text-sm text-slate-800">{staff.firstName} {staff.lastName}</span>
                                        <span className="text-[9px] font-bold uppercase tracking-widest bg-slate-200 text-slate-500 px-2 py-0.5 rounded">{staff.role}</span>
                                    </div>
                                    <button className="p-1.5 text-slate-300 hover:text-slate-900 transition-colors"><MoreHorizontal size={16}/></button>
                                </div>
                                <div className="grid grid-cols-7 divide-x divide-slate-100">
                                    {weekDays.map((date, dayIdx) => {
                                        const dateStr = formatDate(date);
                                        const staffShifts = filteredShifts.filter(s => s.staffId === staff.id && s.date === dateStr);
                                        return (
                                            <div key={dayIdx} className="p-3 min-h-[120px] bg-white group/cell relative">
                                                {staffShifts.map(shift => (
                                                    <div key={shift.id} onClick={() => handleEditShift(shift)} className="p-2 mb-2 rounded-lg bg-blue-50 border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors">
                                                        <div className="text-[9px] font-bold text-blue-700">{shift.startTime}</div>
                                                        <div className="text-[10px] font-bold text-blue-900 truncate">{mockClients.find(c => c.id === shift.clientId)?.firstName}</div>
                                                    </div>
                                                ))}
                                                {staffShifts.length === 0 && (
                                                    <button onClick={() => handleOpenAddModal(dateStr, staff.id)} className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cell:opacity-100 transition-opacity bg-red-50/20">
                                                        <Plus size={16} className="text-red-400" />
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                     </div>
                  )}
              </div>
          </div>
      </div>

      {/* EDIT MODAL - Redesigned for Premium Clinical Context */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingShift?.id ? "Clinical Shift Log" : "New Roster Entry"}>
          {editingShift && (
              <form onSubmit={handleSaveShift} className="space-y-6 p-1">
                  {!editingShift.staffId && (
                      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl flex gap-4 animate-pulse">
                          <AlertCircle className="shrink-0" size={20} />
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest">Resource Required</p>
                            <p className="text-xs opacity-80 mt-1 font-medium leading-relaxed">This visit is currently unassigned and will appear in the pending operations queue for regional managers.</p>
                          </div>
                      </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Visit Date</label>
                        <input type="date" required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-500/20 outline-none transition-all font-bold text-slate-800" value={editingShift.date} onChange={e => setEditingShift({...editingShift, date: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Procedure Type</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-500/20 outline-none appearance-none cursor-pointer font-bold text-slate-800" value={editingShift.type} onChange={e => setEditingShift({...editingShift, type: e.target.value as any})}>
                            <option value="Visit">Hourly Nursing Visit</option>
                            <option value="Live-in">Residential Live-in</option>
                            <option value="Night Shift">Waking Night Shift</option>
                            <option value="Nursing Procedure">Specialist Procedure</option>
                        </select>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Time</label>
                        <div className="relative"><input type="time" required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 text-sm focus:ring-2 focus:ring-red-500/20 outline-none font-bold text-slate-800" value={editingShift.startTime} onChange={e => setEditingShift({...editingShift, startTime: e.target.value})} /><Clock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /></div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Estimated End</label>
                        <div className="relative"><input type="time" required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 text-sm focus:ring-2 focus:ring-red-500/20 outline-none font-bold text-slate-800" value={editingShift.endTime} onChange={e => setEditingShift({...editingShift, endTime: e.target.value})} /><Clock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /></div>
                      </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-6 shadow-inner">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Assigned Patient</label>
                        <div className="relative">
                            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none" value={editingShift.clientId || ''} onChange={e => setEditingShift({...editingShift, clientId: e.target.value})} required>
                                <option value="" disabled>Search Patient Directory...</option>
                                {mockClients.map(c => (<option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.city})</option>))}
                            </select>
                            <Users size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Clinical Professional</label>
                        <div className="relative">
                            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-10 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none" value={editingShift.staffId || ''} onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}>
                                <option value="">Assign Later (Manual Queue)</option>
                                {mockStaff.map(s => (<option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>))}
                            </select>
                            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-500" />
                        </div>
                      </div>
                  </div>

                  {!editingShift.id && (
                      <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl transition-all">
                          <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-red-600 shadow-sm"><Repeat size={18} /></div>
                              <div><p className="text-xs font-bold text-red-900 uppercase">Recurring Visit</p><p className="text-[10px] text-red-700 font-medium">Automatic duplication for following weeks</p></div>
                          </div>
                          <div className="flex items-center gap-3">
                              <select disabled={!repeatConfig.enabled} value={repeatConfig.weeks} onChange={(e) => setRepeatConfig({...repeatConfig, weeks: parseInt(e.target.value)})} className="text-xs font-bold border-none bg-transparent text-red-900 focus:ring-0 cursor-pointer">{[2, 4, 8, 12].map(w => <option key={w} value={w}>{w} WEEKS</option>)}</select>
                              <input type="checkbox" checked={repeatConfig.enabled} onChange={(e) => setRepeatConfig({...repeatConfig, enabled: e.target.checked})} className="w-5 h-5 text-red-600 rounded-lg border-red-200 focus:ring-red-500 cursor-pointer" />
                          </div>
                      </div>
                  )}

                  <div className="pt-6 flex justify-between gap-4 border-t border-slate-100">
                      {editingShift.id ? (<button type="button" onClick={() => handleDeleteShift(editingShift.id!)} className="text-slate-400 hover:text-red-600 text-xs font-bold uppercase tracking-widest flex items-center px-4 transition-colors"><Trash2 size={16} className="mr-2" /> Delete Entry</button>) : <div></div>}
                      <div className="flex gap-3 flex-1 justify-end">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">{t('common.cancel')}</button>
                        <button type="submit" className="px-10 py-3 text-xs font-bold text-white bg-slate-900 rounded-xl hover:bg-red-600 flex items-center shadow-xl shadow-slate-200 transition-all active:scale-95"><Save size={16} className="mr-2" /> Sync Roster</button>
                      </div>
                  </div>
              </form>
          )}
      </Modal>
    </div>
  );
};
export default Schedule;