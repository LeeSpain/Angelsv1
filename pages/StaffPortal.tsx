
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Calendar, MapPin, Clock, CheckCircle, User, ArrowLeft, 
    LogOut, Bell, ChevronRight, Navigation, Phone, Play, Square,
    Home, Users, FileText, AlertTriangle, ShieldCheck, Search,
    MessageSquare, Briefcase, File, Menu, X, Edit, RotateCcw, Megaphone,
    Check, ArrowUpRight, Send, Globe, Award, Activity, Heart,
    LogOut as LogOutIcon, Menu as MenuIcon,
    HeartHandshake
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockStaff, mockClients, mockCompanyDocs } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { api } from '../services/api';
import { Shift, Client, StaffAvailability, Conversation, ShiftStatus } from '../types';
import Modal from '../components/Modal';
import { useLanguage } from '../contexts/LanguageContext';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';

interface StaffPortalProps {
    onLogout?: () => void;
}

const StaffPortal: React.FC<StaffPortalProps> = ({ onLogout }) => {
    const { t, language, setLanguage } = useLanguage();
    const navigate = useNavigate();
    const currentUser = mockStaff.find(s => s.id === 's1') || mockStaff[0];
    const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'clients' | 'messages' | 'resources' | 'profile'>('home');
    const [myShifts, setMyShifts] = useState<Shift[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Workflow State
    const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
    const [changeShiftId, setChangeShiftId] = useState<string | null>(null);
    const [changeReason, setChangeReason] = useState('');

    useEffect(() => {
        const updateMyShifts = () => {
            const shifts = shiftService.getShiftsForStaff(currentUser.id);
            // Fix: Add type safety to shift sorting by ensuring dates are strings and handling potential unknown types
            setMyShifts(shifts.sort((a,b) => new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime()));
        };
        updateMyShifts();
        const unsubscribe = shiftService.subscribe(updateMyShifts);
        return () => unsubscribe();
    }, [currentUser.id]);

    const pendingShifts = useMemo(() => myShifts.filter(s => s.status === 'Sent'), [myShifts]);
    const confirmedUpcoming = useMemo(() => myShifts.filter(s => s.status === 'Confirmed' || s.status === 'In Progress' || s.status === 'Scheduled'), [myShifts]);

    const handleConfirmShift = (id: string) => {
        shiftService.updateStatus(id, 'Confirmed', currentUser as any);
        alert(language === 'es' ? "Turno confirmado. Ya está en tu calendario." : "Shift confirmed. It is now on your clinical calendar.");
    };

    const handleRequestChangeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (changeShiftId) {
            shiftService.updateStatus(changeShiftId, 'ChangeRequested', currentUser as any, changeReason);
            setIsChangeModalOpen(false);
            setChangeReason('');
            setChangeShiftId(null);
            alert(language === 'es' ? "Solicitud enviada a la enfermera jefa." : "Change request submitted to the Lead Nurse.");
        }
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const shiftsToday = myShifts.filter(s => s.date === todayStr && (s.status === 'Confirmed' || s.status === 'Scheduled')).length;

    // Filter assigned clients
    const assignedClients = mockClients.filter(c => currentUser.assignedClientIds?.includes(c.id));

    // Nav Helper
    const NavItem = ({ id, label, icon: Icon, badge }: { id: typeof activeTab, label: string, icon: any, badge?: number }) => {
        const active = activeTab === id;
        return (
            <button 
                onClick={() => { setActiveTab(id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    active 
                    ? 'bg-red-50 text-red-700 border border-red-100 shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
                <div className="flex items-center gap-3">
                    <Icon size={18} strokeWidth={active ? 2.5 : 2} />
                    <span>{label}</span>
                </div>
                {badge ? (
                    <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm">{badge}</span>
                ) : null}
            </button>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-900">
            
            {/* SIDEBAR - DESKTOP */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
                <div className="p-6 border-b">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <HeartHandshake className="text-white" size={24} />
                        </div>
                        <div>
                            <h2 className="font-black text-lg leading-none uppercase tracking-tighter text-slate-900">Angels Care</h2>
                            <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest mt-1">{t('nav.staff_portal')}</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-b">
                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-md border-2 border-white/20 shrink-0">
                            {currentUser.firstName[0]}
                        </div>
                        <div className="min-w-0">
                            <p className="font-black text-sm uppercase tracking-tight truncate">{currentUser.firstName} {currentUser.lastName}</p>
                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest truncate mb-2">{currentUser.role}</p>
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter shadow-sm border ${
                                currentUser.complianceStatus === 'Compliant' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                            }`}>
                                {currentUser.complianceStatus}
                            </span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
                    <NavItem id="home" label={t('nav.dashboard')} icon={Home} badge={pendingShifts.length > 0 ? pendingShifts.length : undefined} />
                    <NavItem id="schedule" label={t('portal.my_schedule')} icon={Calendar} />
                    <NavItem id="clients" label={t('portal.assigned_clients')} icon={Users} />
                    <NavItem id="messages" label={t('nav.messages')} icon={MessageSquare} />
                    <NavItem id="resources" label={t('portal.resources')} icon={FileText} />
                    <NavItem id="profile" label={t('portal.my_profile')} icon={User} />
                </nav>

                <div className="p-4 border-t">
                    <button 
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all"
                    >
                        <LogOutIcon size={18} />
                        <span>{t('nav.logout')}</span>
                    </button>
                </div>
            </aside>

            {/* MOBILE OVERLAY */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[45] lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
                
                {/* STICKY HEADER */}
                <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 -ml-2 lg:hidden text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
                        >
                            <MenuIcon size={24} />
                        </button>
                        <h1 className="text-xl font-black uppercase tracking-tighter text-slate-800">
                            {activeTab === 'home' && t('nav.dashboard')}
                            {activeTab === 'schedule' && t('portal.my_schedule')}
                            {activeTab === 'clients' && t('portal.assigned_clients')}
                            {activeTab === 'messages' && t('nav.messages')}
                            {activeTab === 'resources' && t('portal.resources')}
                            {activeTab === 'profile' && t('portal.my_profile')}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                            <button onClick={() => setLanguage('en')} className={`px-2.5 py-1 rounded text-[10px] font-black transition-all ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>EN</button>
                            <button onClick={() => setLanguage('es')} className={`px-2.5 py-1 rounded text-[10px] font-black transition-all ${language === 'es' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>ES</button>
                        </div>
                        
                        <button className="relative p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                            <Bell size={20} />
                            {pendingShifts.length > 0 && (
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white animate-pulse"></span>
                            )}
                        </button>
                    </div>
                </header>

                {/* SCROLLABLE CONTENT */}
                <main className="flex-1 p-8 overflow-y-auto">
                    
                    {/* HOME / DASHBOARD */}
                    {activeTab === 'home' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.welcome_back')}, {currentUser.firstName}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.clinical_overview')}</p>
                            </div>

                            {/* STAT GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center"><AlertTriangle size={20} /></div>
                                        <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded-md">{t('schedule.pending')}</span>
                                    </div>
                                    <p className="text-3xl font-black text-slate-900">{pendingShifts.length}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{t('portal.stat.pending')}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center"><CheckCircle size={20} /></div>
                                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-md">{t('schedule.live_roster')}</span>
                                    </div>
                                    <p className="text-3xl font-black text-slate-900">{shiftsToday}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{t('portal.stat.confirmed')}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><Calendar size={20} /></div>
                                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md">{t('common.today')}</span>
                                    </div>
                                    <p className="text-3xl font-black text-slate-900">{myShifts.filter(s => s.status !== 'Cancelled').length}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{t('portal.stat.planning')}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center"><ShieldCheck size={20} /></div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">{t('portal.verified_staff')}</span>
                                    </div>
                                    <p className="text-3xl font-black text-slate-900 truncate">{currentUser.complianceStatus}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{t('portal.stat.quality')}</p>
                                </div>
                            </div>

                            {/* ACTION REQUIRED SECTON */}
                            {pendingShifts.length > 0 && (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-2 px-2 text-red-600">
                                        <AlertTriangle size={18} />
                                        <h3 className="font-black text-lg uppercase tracking-tight">{t('portal.action_required')}</h3>
                                    </div>
                                    <div className="flex flex-nowrap overflow-x-auto gap-6 pb-4 no-scrollbar">
                                        {pendingShifts.map(shift => {
                                            const client = mockClients.find(c => c.id === shift.clientId);
                                            return (
                                                <div key={shift.id} className="min-w-[320px] bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-red-50 relative overflow-hidden group hover:border-red-200 transition-all">
                                                    <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12 group-hover:scale-110 transition-transform"><Calendar size={100}/></div>
                                                    <div className="relative z-10 space-y-6">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h4 className="font-black text-xl text-slate-900 tracking-tight">{client?.firstName} {client?.lastName}</h4>
                                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{client?.city} • {shift.type}</p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center border border-slate-100 shadow-inner">
                                                            <div>
                                                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t('admission.step.logistics')}</p>
                                                                <p className="text-lg font-black text-red-600 font-mono tracking-tight">{shift.startTime} - {shift.endTime}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t('invoice.date')}</p>
                                                                {/* Fix: Add type safety to Date constructor by ensuring the value is a string */}
                                                                <p className="font-black text-slate-800 uppercase text-xs">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {day:'numeric', month:'short'})}</p>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-3 pt-2">
                                                            <button 
                                                                onClick={() => handleConfirmShift(shift.id)}
                                                                className="bg-red-600 hover:bg-slate-900 text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
                                                            >
                                                                <CheckCircle size={14} /> {t('common.done')}
                                                            </button>
                                                            <button 
                                                                onClick={() => { setChangeShiftId(shift.id); setIsChangeModalOpen(true); }}
                                                                className="bg-slate-100 hover:bg-slate-200 text-slate-600 py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all active:scale-95"
                                                            >
                                                                <RotateCcw size={14} /> {t('common.edit')}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* UPCOMING VISITS */}
                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                    <div className="flex items-center gap-3 text-slate-800">
                                        <Clock className="text-red-600" size={20} />
                                        <h3 className="font-black text-lg uppercase tracking-tight">{t('portal.confirmed_schedule')}</h3>
                                    </div>
                                    <button onClick={() => setActiveTab('schedule')} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline">{t('portal.calendar_view')}</button>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {confirmedUpcoming.length === 0 ? (
                                        <div className="py-24 text-center text-slate-400">
                                            <Calendar className="mx-auto mb-4 opacity-10" size={64} />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">{language === 'es' ? 'No hay visitas confirmadas' : 'No confirmed visits scheduled'}</p>
                                        </div>
                                    ) : confirmedUpcoming.map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        // Show Start Visit if shift is today AND (Confirmed or In Progress)
                                        const isToday = shift.date === todayStr;
                                        const canStart = isToday && (shift.status === 'Confirmed' || shift.status === 'In Progress');

                                        return (
                                            <div key={shift.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-all group">
                                                <div className="flex items-center gap-8">
                                                    {/* Fix: Add type safety to Date constructor by ensuring the value is a string */}
                                                    <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 flex flex-col items-center justify-center border border-slate-200 group-hover:bg-red-50 group-hover:border-red-100 transition-colors">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1 group-hover:text-red-400">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {weekday:'short'})}</span>
                                                        <span className="text-2xl font-black text-slate-900 leading-none group-hover:text-red-600">{new Date(String(shift.date)).getDate()}</span>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <h4 className="font-black text-xl text-slate-900 tracking-tight leading-none">{client?.firstName} {client?.lastName}</h4>
                                                        <div className="flex items-center gap-6">
                                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                                <Clock size={12} className="text-red-500" /> {shift.startTime} - {shift.endTime}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                                <MapPin size={12} className="text-blue-500" /> {client?.city}
                                                            </div>
                                                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${shift.status === 'In Progress' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                                                                {shift.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                {canStart && (
                                                    <button 
                                                        onClick={() => navigate(`/visit/${shift.id}`)}
                                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95"
                                                    >
                                                        <Play size={14} fill="currentColor" /> {t('portal.start_shift')}
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SCHEDULE TAB */}
                    {activeTab === 'schedule' && (
                        <div className="space-y-10 animate-in fade-in duration-500 max-w-5xl">
                             <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.my_schedule')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{language === 'es' ? 'Calendario clínico detallado.' : 'Detailed clinical visit timeline.'}</p>
                            </div>

                            <div className="space-y-8">
                                {Array.from(new Set(myShifts.map(s => s.date))).sort().map(date => {
                                    const dayShifts = myShifts.filter(s => s.date === date);
                                    return (
                                        <div key={date} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                            <div className="px-8 py-4 bg-slate-50 border-b flex justify-between items-center">
                                                <h3 className="font-black text-sm uppercase tracking-widest text-slate-500">
                                                    {/* Fix: Add type safety to Date constructor by ensuring the value is a string */}
                                                    {new Date(String(date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                </h3>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{dayShifts.length} {language === 'es' ? 'Tareas' : 'Tasks'}</span>
                                            </div>
                                            <div className="divide-y divide-slate-100">
                                                {dayShifts.map(shift => {
                                                    const client = mockClients.find(c => c.id === shift.clientId);
                                                    return (
                                                        <div key={shift.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                                            <div className="flex items-center gap-8">
                                                                <div className="text-lg font-black font-mono text-red-600 w-28 shrink-0">{shift.startTime} - {shift.endTime}</div>
                                                                <div className="space-y-1">
                                                                    <p className="font-black text-slate-900 uppercase tracking-tight">{client?.firstName} {client?.lastName}</p>
                                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{shift.type}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                {(shift.status === 'Confirmed' || shift.status === 'In Progress') && shift.date === todayStr && (
                                                                    <button 
                                                                        onClick={() => navigate(`/visit/${shift.id}`)}
                                                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-all active:scale-95"
                                                                    >
                                                                        <Play size={14} fill="currentColor" /> {t('portal.start_shift')}
                                                                    </button>
                                                                )}
                                                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                                                    shift.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                                                    shift.status === 'Sent' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-slate-100 text-slate-500'
                                                                }`}>
                                                                    {shift.status}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* CLIENTS TAB */}
                    {activeTab === 'clients' && (
                        <div className="space-y-10 animate-in fade-in duration-500 max-w-6xl">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.dossiers')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.records_care')}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {assignedClients.map(client => (
                                    <div key={client.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-red-100 transition-all group">
                                        <div className="flex items-center gap-5 mb-8">
                                            <div className="w-16 h-16 rounded-[1.8rem] bg-slate-100 flex items-center justify-center text-2xl font-black text-slate-400 border border-slate-200 group-hover:bg-red-50 group-hover:text-red-600 transition-colors">
                                                {client.firstName[0]}{client.lastName[0]}
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-black text-xl text-slate-900 tracking-tighter uppercase leading-none mb-2">{client.firstName} {client.lastName}</h4>
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <MapPin size={12} className="text-red-500" /> {client.city}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{t('clients.form.primary_condition')}</p>
                                                <p className="text-sm font-bold text-slate-700 line-clamp-1">{client.primaryCondition}</p>
                                            </div>
                                            <div className="flex justify-between items-center px-2">
                                                <div>
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{t('clients.care_level')}</p>
                                                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{client.careLevel}</span>
                                                </div>
                                                <button className="text-red-600 font-black text-[10px] uppercase tracking-widest flex items-center hover:underline">
                                                    {t('portal.view_care_plan')} <ArrowUpRight size={12} className="ml-1" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* MESSAGES TAB */}
                    {activeTab === 'messages' && (
                        <div className="h-[calc(100vh-180px)] flex flex-col animate-in fade-in duration-500">
                             <div className="space-y-1 mb-8">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.secure_comms')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.comms_desc')}</p>
                            </div>
                            <div className="flex-1 flex border border-slate-200 rounded-[2.5rem] bg-white shadow-xl overflow-hidden">
                                <div className="w-80 border-r shrink-0">
                                    <ConversationList 
                                        conversations={[]} // Would normally be fetched
                                        onSelect={() => {}} 
                                        filter="all" 
                                        onFilterChange={() => {}} 
                                        loading={false} 
                                    />
                                </div>
                                <div className="flex-1 bg-slate-50/30 flex flex-col items-center justify-center text-center p-12 text-slate-300">
                                    <MessageSquare size={64} strokeWidth={1} className="mb-4 opacity-20" />
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">{language === 'es' ? 'Seleccione un hilo para reanudar el diálogo clínico' : 'Select a thread to resume clinical dialogue'}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* RESOURCES TAB */}
                    {activeTab === 'resources' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.resources')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.internal_policies')}</p>
                            </div>
                            
                            <div className="bg-white p-16 rounded-[3rem] border border-slate-200 text-center shadow-inner">
                                <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-slate-100 text-slate-200">
                                    <FileText size={48} />
                                </div>
                                <p className="text-xl font-bold text-slate-800">{t('portal.kb_optimize')}</p>
                                <p className="text-slate-400 font-medium mt-2 max-w-md mx-auto leading-relaxed">
                                    {t('portal.kb_desc')}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* PROFILE TAB */}
                    {activeTab === 'profile' && (
                        <div className="space-y-10 animate-in fade-in duration-500 max-w-4xl">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.identity_registry')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.id_desc')}</p>
                            </div>

                            <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-10 bg-slate-900 text-white flex items-center justify-between">
                                    <div className="flex items-center gap-8">
                                        <div className="w-24 h-24 bg-red-600 rounded-[2rem] flex items-center justify-center text-4xl font-black border-4 border-white/10 shadow-2xl">
                                            {currentUser.firstName[0]}
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-3xl font-black tracking-tight uppercase leading-none">{currentUser.firstName} {currentUser.lastName}</h3>
                                            <p className="text-[10px] font-black text-red-400 uppercase tracking-[0.4em]">{currentUser.role}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="px-4 py-2 bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-600/30">{t('portal.verified_staff')}</span>
                                    </div>
                                </div>
                                <div className="p-12">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-8">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b pb-4 flex items-center gap-2"><User size={14} className="text-red-500"/> {t('portal.core_records')}</h4>
                                            <div className="grid grid-cols-2 gap-y-8">
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('common.email')}</p><p className="font-bold text-slate-800 text-sm">{currentUser.email}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('common.phone')}</p><p className="font-bold text-slate-800 text-sm">{currentUser.phone}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('common.region')}</p><p className="font-bold text-slate-800 text-sm">{currentUser.region}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('staff.contract_type')}</p><p className="font-bold text-slate-800 text-sm">{currentUser.employmentType}</p></div>
                                            </div>
                                        </div>
                                        <div className="space-y-8">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b pb-4 flex items-center gap-2"><Award size={14} className="text-blue-500"/> {t('portal.performance_pay')}</h4>
                                            <div className="grid grid-cols-2 gap-y-8">
                                                {/* Fix: Add type safety to Date constructor by ensuring the value is a string and handling potential unknown types */}
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{language === 'es' ? 'F. Inicio' : 'Join Date'}</p><p className="font-bold text-slate-800 text-sm">{new Date(String(currentUser.startDate || '')).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB')}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('portal.hourly_yield')}</p><p className="font-bold text-emerald-600 text-sm">€{currentUser.hourlyRate || 'Private'}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('nav.documents')}</p><p className="font-bold text-slate-800 text-sm">{(currentUser.documents || []).length} {t('docs.registered')}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('portal.compliance')}</p><p className="font-bold text-slate-800 text-sm">{currentUser.complianceStatus}</p></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* RESCHEDULE REQUEST MODAL */}
            <Modal isOpen={isChangeModalOpen} onClose={() => setIsChangeModalOpen(false)} title={language === 'es' ? "Solicitud de Cambio Clínico" : "Clinical Change Request"}>
                <form onSubmit={handleRequestChangeSubmit} className="space-y-6">
                    <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex gap-4">
                        <AlertTriangle size={24} className="text-amber-600 shrink-0" />
                        <div className="space-y-1">
                            <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest">{t('portal.reschedule_protocol')}</h4>
                            <p className="text-[10px] text-amber-700 leading-relaxed font-medium">{t('portal.reschedule_desc')}</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{language === 'es' ? 'Motivo del Ajuste' : 'Reason for Adjustment'}</label>
                        <textarea 
                            required
                            value={changeReason}
                            onChange={e => setChangeReason(e.target.value)}
                            className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold focus:bg-white focus:border-red-500 transition-all outline-none resize-none shadow-inner"
                            placeholder={language === 'es' ? "ej. Seguimiento hospitalario, fallo de transporte, enfermedad..." : "e.g. Hospital follow-up scheduled same time, transport failure, illness..."}
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button type="button" onClick={() => setIsChangeModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all hover:bg-slate-200">{t('common.cancel')}</button>
                        <button type="submit" className="flex-[2] py-4 bg-slate-950 text-white font-black rounded-2xl shadow-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2 active:scale-95 text-[10px] uppercase tracking-widest">
                            <Send size={16} /> {t('portal.sync_request')}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default StaffPortal;
