
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    ArrowLeft, Phone, ClipboardList, Pill, FileText, CheckCircle, 
    AlertCircle, Clock, Check, X, ShieldAlert, ChevronDown, 
    MessageSquare, Smile, Frown, Meh, Save, Play, Square, User,
    AlertTriangle, Send, MoreHorizontal, Plus, FileSignature
} from 'lucide-react';
import {
    Visit, VisitTaskItem, MAREntry, VisitNote, VisitStatus,
    MARStatus, Client, IncidentSeverity, IncidentCategory, IncidentReport
} from '../types';
import { mockClients } from '../services/mockData';
import { api } from '../services/api';
import Modal from '../components/Modal';

// --- MOCK DATA FOR ACTIVE VISIT ---
const MOCK_TASKS: VisitTaskItem[] = [
    { id: 't1', title: 'Assist with morning wash', category: 'Personal Care', isRequired: true, isCompleted: false },
    { id: 't2', title: 'Help with dressing', category: 'Personal Care', isRequired: true, isCompleted: false },
    { id: 't3', title: 'Administer morning medications', category: 'Medication', isRequired: true, isCompleted: false },
    { id: 't4', title: 'Prepare breakfast', category: 'Nutrition', isRequired: true, isCompleted: false },
    { id: 't5', title: 'Ensure hydration (500ml target)', category: 'Nutrition', isRequired: false, isCompleted: false },
    { id: 't6', title: 'Assist with transfers to lounge', category: 'Mobility', isRequired: true, isCompleted: false },
    { id: 't7', title: 'Light tidying of living area', category: 'Domestic', isRequired: false, isCompleted: false },
    { id: 't8', title: 'Social interaction / Companionship', category: 'Social', isRequired: false, isCompleted: false },
];

const MOCK_MAR: MAREntry[] = [
    { id: 'm1', visitsId: 'v1', medicationId: 'med1', medicationName: 'Donepezil', dosage: '10mg', scheduledTime: '09:00', status: 'Omitted', createdAt: new Date().toISOString() },
    { id: 'm2', visitsId: 'v1', medicationId: 'med2', medicationName: 'Amlodipine', dosage: '5mg', scheduledTime: '09:00', status: 'Omitted', createdAt: new Date().toISOString() }
];

const StaffVisitApp: React.FC = () => {
    const { visitsId } = useParams<{ visitsId: string }>();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'tasks' | 'medications' | 'notes' | 'summary'>('tasks');
    
    // Visit State
    const [visit, setVisit] = useState<Visit | null>(null);
    const [tasks, setTasks] = useState<VisitTaskItem[]>(MOCK_TASKS);
    const [marEntries, setMarEntries] = useState<MAREntry[]>(MOCK_MAR);
    const [notes, setNotes] = useState<VisitNote[]>([]);
    const [moodRating, setMoodRating] = useState<number | null>(null);
    const [clientCondition, setClientCondition] = useState<string>('Stable');
    const [handoverNotes, setHandoverNotes] = useState('');
    const [familyNotified, setFamilyNotified] = useState(true);
    
    // UI State
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [newNote, setNewNote] = useState({ type: 'General' as VisitNote['type'], content: '', isUrgent: false });
    const [newIncident, setNewIncident] = useState({ category: 'Clinical' as IncidentCategory, severity: 'Low' as IncidentSeverity, description: '', actionTaken: '', witnessName: '' });
    const [timer, setTimer] = useState('0h 00m');
    const [startTime] = useState(new Date());
    const [gpsStatus, setGpsStatus] = useState<'pending' | 'acquired' | 'denied' | 'unavailable'>('pending');
    const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);

    // Load Visit Context with GPS check-in
    useEffect(() => {
        const client = mockClients[0];

        // Attempt GPS geolocation for check-in
        let checkInMethod = 'Manual';
        let geoData: { lat?: number; lng?: number } = {};

        const initVisit = (method: string, coords?: { lat: number; lng: number }) => {
            setVisit({
                id: visitsId || 'v1',
                shiftId: 'sh1',
                clientId: client.id,
                staffId: 's1',
                date: new Date().toISOString().split('T')[0],
                scheduledStart: '09:00',
                scheduledEnd: '11:00',
                status: 'In Progress',
                tasks: MOCK_TASKS,
                notes: [],
                marEntries: MOCK_MAR,
                checkIn: {
                    timestamp: new Date().toISOString(),
                    method,
                    ...(coords ? { latitude: coords.lat, longitude: coords.lng } : {})
                } as any
            });
        };

        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
                    setGpsCoords(coords);
                    setGpsStatus('acquired');
                    initVisit('GPS', coords);
                },
                (error) => {
                    setGpsStatus(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable');
                    initVisit('Manual');
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            setGpsStatus('unavailable');
            initVisit('Manual');
        }
    }, [visitsId]);

    // Timer Logic
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const diff = now.getTime() - startTime.getTime();
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            setTimer(`${hours}h ${minutes.toString().padStart(2, '0')}m`);
        }, 60000);
        return () => clearInterval(interval);
    }, [startTime]);

    const client = mockClients[0];

    // Handlers
    const toggleTask = (id: string) => {
        setTasks(prev => prev.map(t => t.id === id ? { 
            ...t, 
            isCompleted: !t.isCompleted, 
            completedAt: !t.isCompleted ? new Date().toISOString() : undefined 
        } : t));
    };

    const updateMarStatus = (id: string, status: MARStatus) => {
        setMarEntries(prev => prev.map(m => m.id === id ? { 
            ...m, 
            status, 
            actualTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            administeredBy: 'Elena Rodriguez'
        } : m));
    };

    const handleAddNote = (e: React.FormEvent) => {
        e.preventDefault();
        const note: VisitNote = {
            id: `vn_${Date.now()}`,
            visitsId: visit?.id || 'v1',
            type: newNote.type,
            content: newNote.content,
            isUrgent: newNote.isUrgent,
            createdBy: 'Elena Rodriguez',
            createdAt: new Date().toISOString()
        };
        setNotes([note, ...notes]);
        setIsNoteModalOpen(false);
        setNewNote({ type: 'General', content: '', isUrgent: false });
    };

    const completedTasksCount = tasks.filter(t => t.isCompleted).length;
    const administeredMedsCount = marEntries.filter(m => m.status !== 'Omitted').length;
    const requiredTasksPending = tasks.some(t => t.isRequired && !t.isCompleted);

    return (
        <div className="flex flex-col h-screen bg-red-50/40 font-sans text-slate-900 overflow-hidden">
            
            {/* STICKY HEADER */}
            <header className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-lg z-50 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/staff-portal')} className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all">
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-lg font-black tracking-tight leading-none uppercase">{client.firstName} {client.lastName}</h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                            {new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })} • 09:00 - 11:00
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${gpsStatus === 'acquired' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : gpsStatus === 'denied' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'}`}>
                        {gpsStatus === 'acquired' ? 'GPS Locked' : gpsStatus === 'denied' ? 'GPS Denied' : 'In Progress'}
                    </div>
                    <button className="w-11 h-11 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/30 animate-pulse active:scale-95">
                        <Phone size={22} fill="currentColor" />
                    </button>
                </div>
            </header>

            {/* TAB NAVIGATION */}
            <nav className="bg-white border-b border-red-100 flex shrink-0 overflow-x-auto no-scrollbar shadow-sm">
                {[
                    { id: 'tasks', label: 'Tasks', icon: ClipboardList, count: `${completedTasksCount}/${tasks.length}` },
                    { id: 'medications', label: 'Meds', icon: Pill, count: `${administeredMedsCount}/${marEntries.length}` },
                    { id: 'notes', label: 'Notes', icon: FileText, count: notes.length },
                    { id: 'summary', label: 'Summary', icon: CheckCircle, count: moodRating ? 'Ready' : '' }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex-1 flex flex-col items-center justify-center py-4 px-2 min-w-[90px] border-b-4 transition-all relative ${
                            activeTab === tab.id 
                            ? 'border-red-600 text-red-600 bg-red-50/50' 
                            : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        <tab.icon size={20} className="mb-1" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
                        {tab.count && (
                            <span className={`absolute top-2 right-2 text-[8px] font-black px-1.5 rounded-full ${activeTab === tab.id ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            {/* CONTENT AREA */}
            <main className="flex-1 overflow-y-auto p-6 custom-scrollbar pb-32">
                
                {/* TASKS VIEW */}
                {activeTab === 'tasks' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="bg-white p-6 rounded-3xl border border-red-100 shadow-xl shadow-red-900/5">
                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Visit Progress</h3>
                                    <p className="text-2xl font-black text-slate-900 tracking-tighter">{Math.round((completedTasksCount / tasks.length) * 100)}% Complete</p>
                                </div>
                                <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{completedTasksCount} of {tasks.length} tasks</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-red-600 transition-all duration-500" 
                                    style={{ width: `${(completedTasksCount / tasks.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Grouped Tasks */}
                        {['Personal Care', 'Medication', 'Nutrition', 'Mobility', 'Domestic', 'Social'].map(category => {
                            const catTasks = tasks.filter(t => t.category === category);
                            if (catTasks.length === 0) return null;
                            return (
                                <div key={category} className="space-y-4">
                                    <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] px-2">{category}</h4>
                                    <div className="space-y-3">
                                        {catTasks.map(task => (
                                            <div key={task.id} className={`bg-white p-5 rounded-3xl border transition-all flex items-center gap-5 group ${task.isCompleted ? 'border-emerald-100 bg-emerald-50/30' : 'border-red-50 shadow-md shadow-red-900/5 active:scale-[0.98]'}`}>
                                                <button 
                                                    onClick={() => toggleTask(task.id)}
                                                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border-2 transition-all ${
                                                        task.isCompleted 
                                                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' 
                                                        : 'bg-slate-50 border-slate-200 text-transparent'
                                                    }`}
                                                >
                                                    <Check size={24} strokeWidth={3} />
                                                </button>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className={`font-bold text-base tracking-tight leading-snug ${task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{task.title}</p>
                                                        {task.isRequired && !task.isCompleted && <span className="text-red-500 font-black text-xl leading-none">*</span>}
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        {task.completedAt && (
                                                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                                                                <Clock size={10} /> {new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        )}
                                                        <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-red-600 transition-colors flex items-center gap-1">
                                                            <MessageSquare size={10} /> Add Note
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* MEDICATIONS VIEW */}
                {activeTab === 'medications' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        {client.allergies && client.allergies.length > 0 && (
                            <div className="bg-red-600 p-5 rounded-[2rem] text-white shadow-xl shadow-red-200 flex gap-4 items-center">
                                <ShieldAlert size={32} className="shrink-0" />
                                <div>
                                    <h4 className="text-xs font-black uppercase tracking-[0.2em] opacity-80">Allergy Warning</h4>
                                    <p className="font-black text-base uppercase">{client.allergies.join(', ')}</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-4">
                            {marEntries.map(med => (
                                <div key={med.id} className="bg-white p-8 rounded-[2.5rem] border border-red-50 shadow-xl shadow-red-900/5 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="min-w-0">
                                            <h3 className="text-2xl font-black text-slate-900 tracking-tighter leading-none">{med.medicationName}</h3>
                                            <p className="text-sm font-bold text-slate-500 mt-1 uppercase tracking-widest">{med.dosage} • {med.scheduledTime} Route</p>
                                        </div>
                                        {med.status !== 'Omitted' && (
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                                med.status === 'Given' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                            }`}>
                                                {med.status}
                                            </span>
                                        )}
                                    </div>

                                    {med.status === 'Omitted' ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <button 
                                                onClick={() => updateMarStatus(med.id, 'Given')}
                                                className="h-14 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all"
                                            >Given</button>
                                            <button 
                                                onClick={() => updateMarStatus(med.id, 'Refused')}
                                                className="h-14 bg-amber-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-amber-100 active:scale-95 transition-all"
                                            >Refused</button>
                                            <button 
                                                onClick={() => updateMarStatus(med.id, 'Not Available')}
                                                className="h-14 bg-slate-400 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-slate-100 active:scale-95 transition-all"
                                            >N/A</button>
                                            <button 
                                                onClick={() => updateMarStatus(med.id, 'Omitted')}
                                                className="h-14 bg-red-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-red-100 active:scale-95 transition-all"
                                            >Skip</button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4 animate-in slide-in-from-top-2">
                                            <textarea 
                                                placeholder="Add administration notes (e.g. taken with water, refused initially...)"
                                                className="w-full p-4 bg-red-50/30 border border-red-50 rounded-2xl text-sm font-medium outline-none focus:ring-4 focus:ring-red-500/5 focus:bg-white transition-all resize-none shadow-inner"
                                                rows={2}
                                            />
                                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                <Clock size={12} /> Recorded at {med.actualTime} by {med.administeredBy}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* NOTES VIEW */}
                {activeTab === 'notes' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => setIsNoteModalOpen(true)}
                                className="p-5 bg-slate-950 text-white rounded-[2rem] font-black uppercase tracking-[0.15em] text-[10px] shadow-2xl hover:bg-red-600 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                <Plus size={18} strokeWidth={3} /> Clinical Note
                            </button>
                            <button
                                onClick={() => setIsIncidentModalOpen(true)}
                                className="p-5 bg-red-600 text-white rounded-[2rem] font-black uppercase tracking-[0.15em] text-[10px] shadow-2xl hover:bg-red-700 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                <AlertTriangle size={18} strokeWidth={3} /> Report Incident
                            </button>
                        </div>

                        <div className="space-y-4">
                            {notes.map(note => (
                                <div key={note.id} className={`p-6 rounded-[2rem] bg-white border-2 shadow-xl shadow-red-900/5 ${note.isUrgent ? 'border-red-500 ring-4 ring-red-500/5' : 'border-red-50'}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 bg-red-50 rounded text-[9px] font-black uppercase tracking-widest text-red-600">{note.type}</span>
                                            {note.isUrgent && <span className="px-2 py-0.5 bg-red-600 rounded text-[9px] font-black uppercase tracking-widest text-white animate-pulse">Urgent</span>}
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p className="text-slate-700 font-medium leading-relaxed italic">"{note.content}"</p>
                                </div>
                            ))}
                            {notes.length === 0 && (
                                <div className="py-24 text-center text-red-200">
                                    <FileText size={56} className="mx-auto mb-4 opacity-20" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">No clinical history recorded</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* SUMMARY VIEW */}
                {activeTab === 'summary' && (
                    <div className="space-y-10 animate-in fade-in duration-300 pb-10">
                        {/* Mood Rating */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] px-2">How is {client.firstName} today?</h4>
                            <div className="flex justify-between bg-white p-5 rounded-[2.5rem] border border-red-50 shadow-xl shadow-red-900/5">
                                {[1, 2, 3, 4, 5].map((rating) => {
                                    const Icons = [Frown, Meh, Smile, Smile, Smile];
                                    const Icon = Icons[rating - 1];
                                    return (
                                        <button 
                                            key={rating}
                                            onClick={() => setMoodRating(rating)}
                                            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                                                moodRating === rating 
                                                ? 'bg-red-600 text-white shadow-xl scale-110' 
                                                : 'bg-red-50/50 text-red-300 hover:bg-red-50 hover:text-red-500'
                                            }`}
                                        >
                                            <Icon size={32} />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Condition Selection */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] px-2">Overall Clinical Condition</h4>
                            <div className="grid grid-cols-2 gap-3">
                                {['Stable', 'Improved', 'Declined', 'Concern'].map(status => (
                                    <button 
                                        key={status}
                                        onClick={() => setClientCondition(status)}
                                        className={`p-5 rounded-[1.8rem] border-2 text-left transition-all ${
                                            clientCondition === status 
                                            ? 'border-red-600 bg-red-50 text-red-900 shadow-xl shadow-red-900/10' 
                                            : 'border-red-50 bg-white text-slate-400 hover:bg-red-50/50'
                                        }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-black uppercase tracking-widest">{status}</span>
                                            {clientCondition === status && <CheckCircle size={16} className="text-red-600" />}
                                        </div>
                                    </button>
                                ))}
                            </div>
                            {clientCondition === 'Concern' && (
                                <textarea 
                                    required
                                    placeholder="Please describe the specific concern for the lead nurse..."
                                    className="w-full p-6 bg-white border-2 border-red-500 rounded-[2rem] text-sm font-medium outline-none focus:ring-8 focus:ring-red-500/5 transition-all animate-in slide-in-from-top-2"
                                    rows={4}
                                />
                            )}
                        </div>

                        {/* Handover Notes */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] px-2">Handover Briefing</h4>
                            <textarea 
                                value={handoverNotes}
                                onChange={e => setHandoverNotes(e.target.value)}
                                placeholder="Any important information for the next professional?"
                                className="w-full p-6 bg-white border border-red-100 rounded-[2.5rem] text-sm font-medium outline-none focus:ring-4 focus:ring-red-500/5 focus:bg-white transition-all shadow-xl shadow-red-900/5 resize-none"
                                rows={4}
                            />
                        </div>

                        {/* Family Notification */}
                        <div className="flex items-center gap-4 bg-white p-6 rounded-[2rem] border border-red-100 shadow-xl shadow-red-900/5">
                            <button 
                                onClick={() => setFamilyNotified(!familyNotified)}
                                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border-2 transition-all ${
                                    familyNotified 
                                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' 
                                    : 'bg-red-50 border-red-100 text-transparent'
                                }`}
                            >
                                <Check size={24} strokeWidth={3} />
                            </button>
                            <div>
                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Family Notification</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Send visit summary to authorized members</p>
                            </div>
                        </div>

                        {/* Signature Placeholder */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] px-2">Validation</h4>
                            <div className="h-40 bg-red-50/50 border-2 border-dashed border-red-200 rounded-[2.5rem] flex flex-col items-center justify-center text-red-300 text-center p-8">
                                <FileSignature size={32} className="mb-2 opacity-30" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Digital Signature Ready</p>
                            </div>
                        </div>

                        <button 
                            onClick={() => setIsCheckoutModalOpen(true)}
                            className="w-full py-6 bg-emerald-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 flex items-center justify-center gap-3 mt-10"
                        >
                            <CheckCircle size={24} /> Complete Clinical Visit
                        </button>
                    </div>
                )}
            </main>

            {/* BOTTOM BAR - FIXED */}
            <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-red-100 p-5 flex items-center justify-between shadow-[0_-10px_40px_-15px_rgba(239,68,68,0.1)] z-50">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-300 border border-red-100">
                        <Clock size={24} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-red-400 uppercase tracking-widest leading-none mb-1">Session Duration</p>
                        <p className="text-xl font-black text-slate-900 font-mono tracking-tighter leading-none">{timer}</p>
                    </div>
                </div>
                <button 
                    onClick={() => setIsCheckoutModalOpen(true)}
                    className="h-14 bg-slate-950 text-white px-10 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-600 transition-all shadow-xl active:scale-95"
                >
                    Check Out
                </button>
            </footer>

            {/* NOTE MODAL */}
            <Modal isOpen={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)} title="New Clinical Entry">
                <form onSubmit={handleAddNote} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Entry Type</label>
                            <select 
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none"
                                value={newNote.type}
                                onChange={e => setNewNote({...newNote, type: e.target.value as any})}
                            >
                                <option value="General">General Update</option>
                                <option value="Clinical">Clinical Obs</option>
                                <option value="Handover">Handover Info</option>
                                <option value="Concern">Concern / Alert</option>
                                <option value="Family Update">Family Comm</option>
                            </select>
                        </div>
                        <div className="pt-8">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={newNote.isUrgent}
                                    onChange={e => setNewNote({...newNote, isUrgent: e.target.checked})}
                                    className="w-6 h-6 rounded-lg text-red-600 focus:ring-red-500 border-slate-300"
                                />
                                <span className="text-xs font-black uppercase text-slate-600 tracking-widest">Urgent Alert</span>
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Observation Content</label>
                        <textarea 
                            required
                            value={newNote.content}
                            onChange={e => setNewNote({...newNote, content: e.target.value})}
                            className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none focus:bg-white transition-all resize-none"
                            placeholder="Enter detailed observations..."
                        />
                    </div>
                    <button type="submit" className="w-full py-4 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-emerald-600 transition-all active:scale-95">
                        <Save size={18} className="inline mr-2" /> Commit Entry to Log
                    </button>
                </form>
            </Modal>

            {/* CHECKOUT CONFIRMATION MODAL */}
            <Modal isOpen={isCheckoutModalOpen} onClose={() => setIsCheckoutModalOpen(false)} title="Finalize Clinical Visit">
                <div className="space-y-8 p-2">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 text-center shadow-inner">
                            <p className="text-[10px] font-black text-red-400 uppercase mb-1">Tasks</p>
                            <p className="text-xl font-black text-slate-900">{completedTasksCount}/{tasks.length}</p>
                        </div>
                        <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 text-center shadow-inner">
                            <p className="text-[10px] font-black text-red-400 uppercase mb-1">Meds</p>
                            <p className="text-xl font-black text-slate-900">{administeredMedsCount}/{marEntries.length}</p>
                        </div>
                        <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 text-center shadow-inner">
                            <p className="text-[10px] font-black text-red-400 uppercase mb-1">Notes</p>
                            <p className="text-xl font-black text-slate-900">{notes.length}</p>
                        </div>
                    </div>

                    {requiredTasksPending && (
                        <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-[2rem] flex gap-4 animate-in shake">
                            <AlertTriangle size={24} className="text-amber-600 shrink-0" />
                            <div>
                                <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest">Protocol Warning</h4>
                                <p className="text-[10px] text-amber-700 leading-relaxed font-bold uppercase mt-1">One or more REQUIRED tasks have not been recorded as completed.</p>
                            </div>
                        </div>
                    )}

                    {!moodRating && (
                        <div className="bg-red-50 border-2 border-red-200 p-6 rounded-[2rem] flex gap-4">
                            <AlertCircle size={24} className="text-red-600 shrink-0" />
                            <div>
                                <h4 className="text-xs font-black text-red-900 uppercase tracking-widest">Missing Metadata</h4>
                                <p className="text-[10px] text-red-700 leading-relaxed font-bold uppercase mt-1">Please provide a mood rating in the summary tab before checkout.</p>
                            </div>
                        </div>
                    )}

                    <div className="space-y-3 pt-4">
                        <button
                            disabled={isSaving}
                            onClick={async () => {
                                setIsSaving(true);
                                try {
                                    const completedVisit = {
                                        ...visit,
                                        status: 'Completed' as VisitStatus,
                                        tasks,
                                        notes,
                                        marEntries,
                                        moodRating,
                                        clientCondition,
                                        handoverNotes,
                                        familyNotified,
                                        checkOut: {
                                            timestamp: new Date().toISOString(),
                                            method: gpsCoords ? 'GPS' : 'Manual',
                                            ...(gpsCoords ? { latitude: gpsCoords.lat, longitude: gpsCoords.lng } : {})
                                        },
                                    };
                                    await api.visits.save(completedVisit);
                                    navigate('/staff-portal');
                                } catch (error) {
                                    console.error('Visit save failed:', error);
                                    alert('Failed to save visit data. Please try again.');
                                } finally {
                                    setIsSaving(false);
                                }
                            }}
                            className="w-full py-5 bg-red-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-red-100 hover:bg-slate-900 transition-all active:scale-95 disabled:opacity-50"
                        >{isSaving ? 'Synchronizing...' : 'Confirm Checkout & Synchronize'}</button>
                        <button
                            onClick={() => setIsCheckoutModalOpen(false)}
                            className="w-full py-5 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-slate-200 transition-all"
                        >Continue Clinical Visit</button>
                    </div>
                </div>
            </Modal>

            {/* INCIDENT REPORT MODAL */}
            <Modal isOpen={isIncidentModalOpen} onClose={() => setIsIncidentModalOpen(false)} title="Incident Report">
                <form onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                        await api.incidents.create({
                            visitId: visit?.id || 'v1',
                            clientId: client.id,
                            staffId: 's1',
                            category: newIncident.category,
                            severity: newIncident.severity,
                            description: newIncident.description,
                            actionTaken: newIncident.actionTaken,
                            witnessName: newIncident.witnessName || undefined,
                        });
                        // Also add as urgent note
                        const note: VisitNote = {
                            id: `vn_${Date.now()}`,
                            visitsId: visit?.id || 'v1',
                            type: 'Concern',
                            content: `[INCIDENT - ${newIncident.severity.toUpperCase()}] ${newIncident.category}: ${newIncident.description}`,
                            isUrgent: newIncident.severity === 'High' || newIncident.severity === 'Critical',
                            createdBy: 'Elena Rodriguez',
                            createdAt: new Date().toISOString()
                        };
                        setNotes([note, ...notes]);
                        setIsIncidentModalOpen(false);
                        setNewIncident({ category: 'Clinical', severity: 'Low', description: '', actionTaken: '', witnessName: '' });
                    } catch (error) {
                        console.error('Incident report failed:', error);
                        alert('Failed to submit incident report.');
                    }
                }} className="space-y-6">
                    <div className="bg-red-50 p-5 rounded-2xl border border-red-100 flex gap-4 items-start">
                        <ShieldAlert size={24} className="text-red-600 shrink-0 mt-0.5" />
                        <p className="text-xs font-bold text-red-900 leading-relaxed">All incidents are logged and escalated per clinical governance protocol.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Category</label>
                            <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" value={newIncident.category} onChange={e => setNewIncident({...newIncident, category: e.target.value as IncidentCategory})}>
                                <option value="Clinical">Clinical</option>
                                <option value="Fall">Fall</option>
                                <option value="Medication">Medication Error</option>
                                <option value="Behavioral">Behavioral</option>
                                <option value="Environmental">Environmental</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Severity</label>
                            <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" value={newIncident.severity} onChange={e => setNewIncident({...newIncident, severity: e.target.value as IncidentSeverity})}>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Critical">Critical</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Description</label>
                        <textarea required value={newIncident.description} onChange={e => setNewIncident({...newIncident, description: e.target.value})} className="w-full h-28 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none resize-none" placeholder="Describe the incident in detail..." />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Action Taken</label>
                        <textarea required value={newIncident.actionTaken} onChange={e => setNewIncident({...newIncident, actionTaken: e.target.value})} className="w-full h-20 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium outline-none resize-none" placeholder="What immediate action was taken?" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Witness (Optional)</label>
                        <input value={newIncident.witnessName} onChange={e => setNewIncident({...newIncident, witnessName: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" placeholder="Name of witness if applicable" />
                    </div>
                    <button type="submit" className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-slate-900 transition-all active:scale-95">
                        <AlertTriangle size={18} className="inline mr-2" /> Submit Incident Report
                    </button>
                </form>
            </Modal>
        </div>
    );
};

export default StaffVisitApp;
