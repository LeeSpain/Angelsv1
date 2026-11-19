
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, ChevronRight, Clock, MapPin, Plus, 
  Users, AlertCircle, Send, Sparkles, Loader2, Calendar
} from 'lucide-react';
import Modal from '../components/Modal';
import { mockClients, mockStaff } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Shift, Region, User as UserType } from '../types';
import { STAFF_REGIONS, displayRegion } from '../config/regions';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';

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
  const [currentUser] = useState<UserType>(() => JSON.parse(localStorage.getItem('angels_platform_user') || '{"id":"u1","name":"Admin","role":"admin"}'));
  
  const [currentDate, setCurrentDate] = useState<Date>(new Date()); 
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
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
          const regionMatch = selectedRegion === 'All' || displayRegion(client?.region) === selectedRegion;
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
      if (window.confirm(`Publish ${draftsWithStaff.length} shifts to staff?`)) {
          shiftService.publishRota(weekStart, selectedRegion as any, currentUser);
          alert("Rota published.");
      }
  };

  return (
    <DashboardPage 
        title="Clinical Roster" 
        subtitle="Global Command Center • Rota Planner & Regional Logistics"
        actions={
            <div className="flex items-center gap-3">
                <div className="relative">
                    <select 
                        value={selectedRegion} 
                        onChange={(e) => setSelectedRegion(e.target.value as any)} 
                        className="appearance-none bg-background border rounded-lg px-9 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer shadow-sm"
                    >
                        <option value="All">All Regions</option>
                        {STAFF_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                </div>
                <button onClick={handleAutoDraft} className="bg-white border rounded-lg px-4 py-2 text-sm font-semibold hover:bg-muted transition-all flex items-center gap-2 shadow-sm">
                    <Sparkles className="h-4 w-4 text-amber-500" /> Auto-Draft
                </button>
                <button onClick={handlePublish} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                    <Send className="h-4 w-4" /> Publish Week
                </button>
            </div>
        }
    >
        <div className="bg-card border rounded-xl shadow-sm overflow-hidden overflow-x-auto custom-scrollbar">
            <div className="min-w-[1200px]">
                <div className="grid grid-cols-8 border-b bg-muted/30">
                    <div className="p-4 border-r bg-card flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                        <Users className="h-4 w-4" /> Patient
                    </div>
                    {weekDays.map((day, i) => (
                        <div key={i} className={`p-4 border-r text-center ${formatDate(day) === formatDate(new Date()) ? 'bg-primary/5' : ''}`}>
                            <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">{day.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { weekday: 'short' })}</p>
                            <p className={`text-lg font-bold ${formatDate(day) === formatDate(new Date()) ? 'text-primary' : 'text-foreground'}`}>{day.getDate()}</p>
                        </div>
                    ))}
                </div>

                <div className="divide-y">
                    {mockClients.filter(c => selectedRegion === 'All' || displayRegion(c.region) === selectedRegion).map(client => (
                        <div key={client.id} className="grid grid-cols-8 group">
                            <div className="p-4 border-r bg-card sticky left-0 z-10">
                                <h4 className="font-semibold text-sm truncate">{client.firstName} {client.lastName}</h4>
                                <p className="text-[10px] text-muted-foreground uppercase font-bold">{client.city}</p>
                            </div>
                            {weekDays.map((day, i) => {
                                const dayShifts = filteredShifts.filter(s => s.clientId === client.id && s.date === formatDate(day));
                                return (
                                    <div key={i} className="p-2 border-r min-h-[100px] hover:bg-muted/30 transition-colors">
                                        <div className="space-y-1.5">
                                            {dayShifts.map(shift => (
                                                <div 
                                                    key={shift.id}
                                                    onClick={() => { setEditingShift(shift); setIsModalOpen(true); }}
                                                    className={`p-2 rounded border text-[10px] font-bold uppercase cursor-pointer transition-all shadow-sm ${
                                                        shift.status === 'Confirmed' ? 'bg-status-active/10 border-status-active/20 text-status-active' :
                                                        shift.status === 'Sent' ? 'bg-status-warning/10 border-status-warning/20 text-status-warning' :
                                                        'bg-muted/50 border-border text-muted-foreground'
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span>{shift.startTime}</span>
                                                        {shift.status === 'Draft' && !shift.staffId && <AlertCircle className="h-3 w-3 text-status-error animate-pulse" />}
                                                    </div>
                                                    <div className="truncate text-foreground">
                                                        {mockStaff.find(s => s.id === shift.staffId)?.firstName || 'UNASSIGNED'}
                                                    </div>
                                                </div>
                                            ))}
                                            <button 
                                                onClick={() => { setEditingShift({ clientId: client.id, date: formatDate(day), status: 'Draft' }); setIsModalOpen(true); }}
                                                className="w-full py-1.5 border border-dashed rounded text-muted-foreground hover:border-primary hover:text-primary transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <Plus className="h-3 w-3 mx-auto" />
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

        <div className="flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-2">
            <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-status-active" /> Confirmed</div>
            <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-status-warning" /> Pending</div>
            <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-muted" /> Draft</div>
        </div>

        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Clinical Assignment">
            {editingShift && (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-muted/30 rounded-lg border">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Target Date</label>
                            <p className="font-semibold">{new Date(editingShift.date!).toLocaleDateString()}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-lg border">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Service Type</label>
                            <p className="font-semibold">{editingShift.type || 'Standard Visit'}</p>
                        </div>
                    </div>
                    
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Assign Registered Staff</label>
                        <select 
                            className="w-full bg-background border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            value={editingShift.staffId || ''}
                            onChange={e => setEditingShift({...editingShift, staffId: e.target.value})}
                        >
                            <option value="">-- UNASSIGNED --</option>
                            {mockStaff.filter(s => s.status === 'Active').map(s => (
                                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">Arrival Time</label>
                            <input type="time" className="w-full bg-background border rounded-lg p-2.5 text-sm font-mono" value={editingShift.startTime || '09:00'} onChange={e => setEditingShift({...editingShift, startTime: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">Departure Time</label>
                            <input type="time" className="w-full bg-background border rounded-lg p-2.5 text-sm font-mono" value={editingShift.endTime || '11:00'} onChange={e => setEditingShift({...editingShift, endTime: e.target.value})} />
                        </div>
                    </div>

                    <button 
                        onClick={() => { shiftService.upsertShift(editingShift as Shift, currentUser); setIsModalOpen(false); }}
                        className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm shadow-sm hover:opacity-90 transition-all mt-4"
                    >
                        Save Assignment
                    </button>
                </div>
            )}
        </Modal>
    </DashboardPage>
  );
};

export default Schedule;
