
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, Plus, Save, 
  Calendar as CalendarIcon, Filter, User, Users, LayoutGrid, 
  List, AlertCircle, CheckCircle2, MoreHorizontal, X, Search,
  Briefcase, ArrowRight, Copy, Trash2, AlertTriangle, FileText, Repeat
} from 'lucide-react';
import Modal from '../components/Modal';
import { mockClients, mockStaff } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Shift, Staff, Client, Region } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

// --- UTILS ---
const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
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
  // --- STATE ---
  const [currentDate, setCurrentDate] = useState<Date>(new Date()); 
  const [viewMode, setViewMode] = useState<'week' | 'timeline'>('week');
  
  // Real Global Data
  const [shifts, setShifts] = useState<Shift[]>([]);
  
  // Filters
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('Costa del Sol');
  const [selectedStaffId, setSelectedStaffId] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unassigned' | 'Conflict'>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Partial<Shift> | null>(null);
  const [repeatConfig, setRepeatConfig] = useState<{ weeks: number, enabled: boolean }>({ weeks: 1, enabled: false });

  // --- SUBSCRIPTION ---
  useEffect(() => {
      const unsubscribe = shiftService.subscribe((updatedShifts) => {
          setShifts(updatedShifts);
      });
      return () => unsubscribe();
  }, []);

  // --- COMPUTED DATA ---
  const startOfWeek = getStartOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek, i));
  const weekRangeLabel = `${startOfWeek.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} - ${addDays(startOfWeek, 6).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}`

  // 1. Filter Logic
  const filteredShifts = useMemo(() => {
    return shifts.filter(shift => {
      if (selectedRegion !== 'All') {
        const client = mockClients.find(c => c.id === shift.clientId);
        if (client?.region !== selectedRegion) return false;
      }
      if (selectedStaffId !== 'All') {
        if (shift.staffId !== selectedStaffId) return false;
      }
      if (statusFilter === 'Unassigned') {
        if (shift.staffId) return false;
      }
      return true;
    });
  }, [shifts, selectedRegion, selectedStaffId, statusFilter]);

  // 2. Conflict Detection Logic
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

  // 3. Stats
  const stats = useMemo(() => {
    const total = filteredShifts.length;
    const unassigned = filteredShifts.filter(s => !s.staffId).length;
    const conflicts = shiftsWithConflicts.size;
    const hours = filteredShifts.reduce((acc, s) => {
      const start = parseInt(s.startTime.split(':')[0]);
      const end = parseInt(s.endTime.split(':')[0]);
      let dur = end - start;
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
      // Create new (Check for Repeat)
      const iterations = repeatConfig.enabled ? repeatConfig.weeks : 1;
      const baseDate = new Date(editingShift.date!);
      
      const newShifts: Shift[] = [];
      for (let i = 0; i < iterations; i++) {
          const shiftDate = addDays(baseDate, i * 7); // Weekly repeat
          const newShift = { 
              ...editingShift, 
              id: `sh${Date.now()}_${i}`,
              date: formatDate(shiftDate)
          } as Shift;
          newShifts.push(newShift);
      }
      shiftService.publishRoster(newShifts); // Use publish to batch add
      if (iterations > 1) alert(`Created ${iterations} recurring shifts.`);
    }
    setIsModalOpen(false);
    setEditingShift(null);
  };

  const handleDeleteShift = (id: string) => {
    if (window.confirm("Are you sure you want to delete this shift?")) {
      shiftService.deleteShift(id);
      setIsModalOpen(false);
    }
  };

  const checkCarePlan = (clientId?: string) => {
      if (!clientId) return true;
      const client = mockClients.find(c => c.id === clientId);
      if (!client) return false;
      return client.documents.some(d => d.category === 'Care Plan' && d.status === 'Active');
  };

  // --- RENDER HELPERS ---
  const getShiftColorStyles = (shift: Shift, hasConflict: boolean) => {
    if (hasConflict) return 'bg-red-50 border-red-300 hover:border-red-500';
    if (!shift.staffId) return 'bg-amber-50 border-amber-300 hover:border-amber-500 border-dashed';
    if (shift.status === 'Completed') return 'bg-emerald-50 border-emerald-200 opacity-70';
    switch (shift.type) {
      case 'Live-in': return 'bg-purple-50 border-purple-200 hover:border-purple-400';
      case 'Night Shift': return 'bg-indigo-50 border-indigo-200 hover:border-indigo-400';
      default: return 'bg-white border-slate-200 hover:border-blue-400';
    }
  };

  const ShiftCard: React.FC<{ shift: Shift }> = ({ shift }) => {
    const client = mockClients.find(c => c.id === shift.clientId);
    const staff = mockStaff.find(s => s.id === shift.staffId);
    const hasConflict = shiftsWithConflicts.has(shift.id);
    return (
      <div 
        onClick={(e) => { e.stopPropagation(); handleEditShift(shift); }}
        className={`relative p-2.5 rounded-lg border text-left cursor-pointer transition-all shadow-sm hover:shadow-md mb-2 group min-w-[130px] ${getShiftColorStyles(shift, hasConflict)}`}
      >
        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg ${hasConflict ? 'bg-red-500' : !shift.staffId ? 'bg-amber-400' : shift.type === 'Live-in' ? 'bg-purple-500' : shift.type === 'Night Shift' ? 'bg-indigo-500' : 'bg-blue-500'}`}></div>
        <div className="pl-2">
           <div className="flex justify-between items-center mb-1">
             <span className={`text-xs font-bold ${hasConflict ? 'text-red-700' : 'text-slate-700'}`}>{shift.startTime} - {shift.endTime}</span>
             {hasConflict && <AlertTriangle size={12} className="text-red-600 animate-pulse" />}
             {!shift.staffId && <AlertCircle size={12} className="text-amber-600" />}
           </div>
           <div className="font-bold text-xs text-slate-800 truncate mb-0.5">{client ? `${client.firstName} ${client.lastName}` : 'Unknown Client'}</div>
           <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-black/5">
              <div className="flex items-center text-xs text-slate-600 truncate">
                 {staff ? (<><div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold mr-1.5 shrink-0">{staff.firstName[0]}{staff.lastName[0]}</div><span className="truncate max-w-[80px]">{staff.firstName}</span></>) : (<span className="text-[10px] uppercase font-bold text-amber-600">{t('schedule.stats.unassigned')}</span>)}
              </div>
              <div className="text-[9px] uppercase font-bold text-slate-400">{shift.type === 'Visit' ? 'VIS' : shift.type.substring(0,4)}</div>
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* HEADER */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4 md:space-y-0 md:flex md:justify-between md:items-center">
          <div>
              <div className="flex items-center gap-3 mb-1"><h1 className="text-xl font-bold text-slate-800">{t('schedule.title')}</h1><span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">{selectedRegion}</span></div>
              <div className="flex gap-4 text-xs text-slate-500 overflow-x-auto no-scrollbar whitespace-nowrap">
                 <span className="flex items-center"><Clock size={12} className="mr-1 text-slate-400" /> <strong className="text-slate-700 mr-1">{stats.hours}</strong> hrs</span>
                 <span className={`flex items-center ${stats.unassigned > 0 ? 'text-amber-600 font-bold' : ''}`}><AlertCircle size={12} className="mr-1" /><strong className="mr-1">{stats.unassigned}</strong> {t('schedule.stats.unassigned')}</span>
                 {stats.conflicts > 0 && (<span className="flex items-center text-red-600 font-bold"><AlertTriangle size={12} className="mr-1" /><strong className="mr-1">{stats.conflicts}</strong> {t('schedule.stats.conflicts')}</span>)}
              </div>
          </div>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
             <div className="relative flex-1 md:flex-none">
                 <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="w-full md:w-36 pl-8 pr-4 py-1.5 bg-white border border-slate-200 rounded-md text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"><option value="All">{t('common.all_regions')}</option><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select>
                 <MapPin size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
             </div>
             <div className="w-px h-4 bg-slate-300 hidden md:block"></div>
             <div className="relative flex-1 md:flex-none">
                 <select value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)} className="w-full md:w-36 pl-8 pr-4 py-1.5 bg-white border border-slate-200 rounded-md text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"><option value="All">All Staff</option>{mockStaff.filter(s => selectedRegion === 'All' || s.region === selectedRegion).map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}</select>
                 <User size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
             </div>
             <div className="w-px h-4 bg-slate-300 hidden md:block"></div>
             <button onClick={() => setStatusFilter(statusFilter === 'All' ? 'Unassigned' : 'All')} className={`flex-1 md:flex-none justify-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center ${statusFilter === 'Unassigned' ? 'bg-amber-100 text-amber-700' : 'hover:bg-white text-slate-600'}`}><Filter size={14} className="mr-1.5" /> {statusFilter === 'Unassigned' ? 'Pending' : t('common.filter')}</button>
          </div>
          {/* Actions */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1 md:pb-0 w-full md:w-auto">
             <div className="flex bg-slate-50 rounded-lg p-0.5 border border-slate-200 shrink-0"><button onClick={handlePrevWeek} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-slate-500"><ChevronLeft size={16} /></button><button onClick={handleToday} className="px-3 text-xs font-bold text-slate-700 hover:bg-white hover:shadow-sm rounded-md">{t('common.today')}</button><button onClick={handleNextWeek} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-slate-500"><ChevronRight size={16} /></button></div>
             <div className="text-sm font-bold text-slate-800 min-w-[100px] text-center shrink-0 md:min-w-[140px]">{weekRangeLabel}</div>
             <div className="flex bg-slate-50 rounded-lg p-0.5 border border-slate-200 shrink-0">
                <button onClick={() => setViewMode('week')} className={`p-1.5 rounded-md transition-all ${viewMode === 'week' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400 hover:text-slate-600'}`} title={t('schedule.view.week')}><LayoutGrid size={18} /></button>
                <button onClick={() => setViewMode('timeline')} className={`p-1.5 rounded-md transition-all ${viewMode === 'timeline' ? 'bg-white shadow-sm text-red-600' : 'text-slate-400 hover:text-slate-600'}`} title={t('schedule.view.timeline')}><List size={18} /></button>
             </div>
             <button onClick={() => handleOpenAddModal()} className="bg-red-600 hover:bg-red-700 text-white p-2 md:px-3 md:py-2 rounded-lg text-sm font-bold shadow-sm flex items-center transition-colors shrink-0"><Plus size={16} className="md:mr-2" /> <span className="hidden md:inline">{t('schedule.add_shift')}</span></button>
          </div>
      </div>

      {/* CALENDAR - SCROLLABLE CONTAINER */}
      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col relative">
          <div className="overflow-x-auto flex-1 custom-scrollbar">
              <div className="min-w-[800px] md:min-w-[1000px] h-full flex flex-col">
                  
                  {/* Grid Header */}
                  <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 backdrop-blur sticky top-0 z-10 divide-x divide-slate-200">
                      {weekDays.map((date, i) => {
                          const isToday = new Date().toDateString() === date.toDateString();
                          return (
                              <div key={i} className={`py-3 px-2 text-center ${isToday ? 'bg-red-50/30' : ''}`}>
                                  <span className={`text-xs font-bold uppercase block mb-1 ${isToday ? 'text-red-600' : 'text-slate-400'}`}>{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                                  <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-transform hover:scale-110 cursor-pointer ${isToday ? 'bg-red-600 text-white shadow-md' : 'text-slate-700 hover:bg-slate-200'}`} onClick={() => handleOpenAddModal(formatDate(date))}>{date.getDate()}</div>
                              </div>
                          );
                      })}
                  </div>

                  {/* Grid Body */}
                  {viewMode === 'week' && (
                     <div className="flex-1 bg-slate-50/30">
                         <div className="grid grid-cols-7 min-h-full divide-x divide-slate-200">
                             {weekDays.map((date, dayIdx) => {
                                 const dateStr = formatDate(date);
                                 const dayShifts = filteredShifts.filter(s => s.date === dateStr).sort((a,b) => a.startTime.localeCompare(b.startTime));
                                 return (
                                     <div key={dayIdx} className="p-2 min-h-[500px] group/column relative hover:bg-slate-100/30 transition-colors">
                                         {dayShifts.map((shift, idx) => (<ShiftCard key={shift.id || idx} shift={shift} />))}
                                         {dayShifts.length === 0 && (<div className="h-full flex items-center justify-center opacity-0 group-hover/column:opacity-100 transition-opacity"><button onClick={() => handleOpenAddModal(dateStr)} className="p-2 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 shadow-sm"><Plus size={16} /></button></div>)}
                                     </div>
                                 );
                             })}
                         </div>
                     </div>
                  )}
                  
                  {/* Timeline View */}
                  {viewMode === 'timeline' && (
                     <div className="flex-1 bg-white">
                         {mockStaff.filter(s => selectedRegion === 'All' || s.region === selectedRegion).map(staff => (
                              <div key={staff.id} className="grid grid-cols-7 border-b border-slate-100 min-h-[100px] hover:bg-slate-50 transition-colors">
                                  {weekDays.map((date, dayIdx) => {
                                      const dateStr = formatDate(date);
                                      const staffShifts = filteredShifts.filter(s => s.staffId === staff.id && s.date === dateStr);
                                      return (
                                          <div key={dayIdx} className="p-1 border-r border-slate-100 relative group/cell">
                                              {dayIdx === 0 && (<div className="absolute left-2 top-2 z-10 bg-white/90 px-2 py-1 rounded border border-slate-200 text-xs font-bold text-slate-700 shadow-sm flex items-center gap-2 pointer-events-none sticky left-2"><div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px]">{staff.firstName[0]}</div>{staff.firstName}</div>)}
                                              <div className="h-full flex flex-col gap-1 pt-8 md:pt-1">
                                                  {staffShifts.map(shift => { const client = mockClients.find(c => c.id === shift.clientId); return (<div key={shift.id} onClick={() => handleEditShift(shift)} className={`text-[10px] p-1.5 rounded cursor-pointer border-l-2 truncate shadow-sm hover:shadow-md transition-all ${shift.type === 'Visit' ? 'bg-blue-50 border-blue-400 text-blue-800' : shift.type === 'Live-in' ? 'bg-purple-50 border-purple-400 text-purple-800' : 'bg-indigo-50 border-indigo-400 text-indigo-800'}`}><span className="font-bold">{shift.startTime}</span> {client?.firstName}</div>); })}
                                                  {staffShifts.length === 0 && (<button onClick={() => handleOpenAddModal(dateStr, staff.id)} className="w-full h-full flex items-center justify-center opacity-0 group-hover/cell:opacity-100 text-slate-300 hover:text-red-500 transition-all"><Plus size={14} /></button>)}
                                              </div>
                                          </div>
                                      );
                                  })}
                              </div>
                           ))}
                     </div>
                  )}
              </div>
          </div>
      </div>

      {/* EDIT MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingShift?.id ? "Edit Shift Details" : "New Shift"}>
          {editingShift && (
              <form onSubmit={handleSaveShift} className="space-y-5">
                  {!editingShift.staffId && (<div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-start"><AlertCircle size={16} className="mt-0.5 mr-2 shrink-0" /><div><span className="font-bold">Unassigned Shift</span><p className="text-xs mt-1 opacity-80">This shift is visible in the Unassigned Queue.</p></div></div>)}
                  
                  <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editingShift.date} onChange={e => setEditingShift({...editingShift, date: e.target.value})} /></div>
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('schedule.shift_type')}</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editingShift.type} onChange={e => setEditingShift({...editingShift, type: e.target.value as any})}><option value="Visit">Hourly Visit</option><option value="Live-in">Live-in Care</option><option value="Night Shift">Night Shift</option></select></div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                       <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('schedule.start_time')}</label><div className="relative"><input type="time" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none pl-8" value={editingShift.startTime} onChange={e => setEditingShift({...editingShift, startTime: e.target.value})} /><Clock size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" /></div></div>
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('schedule.end_time')}</label><div className="relative"><input type="time" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none pl-8" value={editingShift.endTime} onChange={e => setEditingShift({...editingShift, endTime: e.target.value})} /><Clock size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" /></div></div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client</label><div className="relative"><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none pl-9" value={editingShift.clientId || ''} onChange={e => setEditingShift({...editingShift, clientId: e.target.value})} required><option value="" disabled>Select Client</option>{mockClients.filter(c => selectedRegion === 'All' || c.region === selectedRegion).map(c => (<option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.city})</option>))}</select><Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /></div></div>
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Assigned Staff</label><div className="relative"><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none pl-9" value={editingShift.staffId || ''} onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}><option value="">-- Unassigned --</option>{mockStaff.filter(s => selectedRegion === 'All' || s.region === selectedRegion).map(s => (<option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>))}</select><User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /></div></div>
                  </div>

                  {/* Recurring Option */}
                  {!editingShift.id && (
                      <div className="flex items-center justify-between p-3 bg-purple-50 border border-purple-100 rounded-lg">
                          <div className="flex items-center"><Repeat size={16} className="text-purple-600 mr-2" /><span className="text-sm text-purple-900 font-medium">{t('schedule.repeat')}</span></div>
                          <div className="flex items-center gap-2">
                              <label className="text-xs text-purple-800">For</label>
                              <select disabled={!repeatConfig.enabled} value={repeatConfig.weeks} onChange={(e) => setRepeatConfig({...repeatConfig, weeks: parseInt(e.target.value)})} className="text-sm border border-purple-200 rounded px-1 py-0.5 bg-white disabled:opacity-50">{[2, 4, 8, 12].map(w => <option key={w} value={w}>{w} weeks</option>)}</select>
                              <input type="checkbox" checked={repeatConfig.enabled} onChange={(e) => setRepeatConfig({...repeatConfig, enabled: e.target.checked})} className="w-4 h-4 text-purple-600 rounded border-purple-300 focus:ring-purple-500" />
                          </div>
                      </div>
                  )}

                  <div className="pt-4 flex justify-between gap-3 border-t border-slate-100 mt-4">
                      {editingShift.id ? (<button type="button" onClick={() => handleDeleteShift(editingShift.id!)} className="text-red-600 text-sm font-medium hover:bg-red-50 px-3 py-2 rounded-lg flex items-center transition-colors"><Trash2 size={16} className="mr-2" /> {t('common.delete')}</button>) : <div></div>}
                      <div className="flex gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200">{t('common.cancel')}</button><button type="submit" className="px-6 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center shadow-lg shadow-red-900/20"><Save size={16} className="mr-2" /> {t('common.save')}</button></div>
                  </div>
              </form>
          )}
      </Modal>
    </div>
  );
};
export default Schedule;
