
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Calendar, MapPin, Clock, CheckCircle, User, ArrowLeft, 
    LogOut, Bell, ChevronRight, Navigation, Phone, Play, Square,
    Home, Users, FileText, AlertTriangle, ShieldCheck, Search,
    MessageSquare, Briefcase, File, Menu, X, Edit, RotateCcw, Megaphone,
    Check, ArrowUpRight, Send as SendIcon, Globe, Award, Activity, Heart,
    LogOut as LogOutIcon, Menu as MenuIcon,
    HeartHandshake, Download, ShieldAlert, BadgeCheck, ExternalLink,
    Landmark
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockStaff, mockClients, mockCompanyDocs } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { api } from '../services/api';
import { Shift, Client, StaffAvailability, Conversation, ShiftStatus, CentralDocument, LeaveRequest, LeaveType, TimesheetEntry } from '../types';
import { displayRegion } from '../config/regions';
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
    
    // Get current logged in user from localStorage or fallback
    const currentUser = useMemo(() => {
        const saved = localStorage.getItem('angels_platform_user');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Match with mock data to get assigned clients/docs
            return mockStaff.find(s => s.email === parsed.email) || mockStaff[0];
        }
        return mockStaff[0];
    }, []);

    const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'clients' | 'messages' | 'resources' | 'profile' | 'leave' | 'timesheet'>('home');
    const [myShifts, setMyShifts] = useState<Shift[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    
    // Workflow State
    const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
    const [changeShiftId, setChangeShiftId] = useState<string | null>(null);
    const [changeReason, setChangeReason] = useState('');

    // Leave Request State
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
    const [newLeave, setNewLeave] = useState({ type: 'Annual' as LeaveType, startDate: '', endDate: '', reason: '' });

    // Timesheet State
    const [timesheetEntries, setTimesheetEntries] = useState<TimesheetEntry[]>([]);

    // Availability Edit State
    const [isEditingAvailability, setIsEditingAvailability] = useState(false);
    const [editAvailability, setEditAvailability] = useState<StaffAvailability[]>(currentUser.availability || []);

    // Notifications State
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        const loadPortalData = async () => {
            // Load Shifts
            const shifts = shiftService.getShiftsForStaff(currentUser.id);
            setMyShifts(shifts.sort((a,b) => new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime()));

            // Load Conversations
            try {
                const convs = await api.messages.listConversations();
                setConversations(convs);
            } catch (e) {
                console.error("Comms failed to sync");
            }

            // Load Leave Requests
            try {
                const lr = await api.leaveRequests.list(currentUser.id);
                setLeaveRequests(lr);
            } catch (e) { /* ignore */ }

            // Load Timesheet
            try {
                const ts = await api.timesheets.list(currentUser.id);
                setTimesheetEntries(ts);
            } catch (e) { /* ignore */ }

            // Load Notifications
            try {
                const notifs = await api.notifications.list();
                setNotifications(notifs);
            } catch (e) { /* ignore */ }
        };

        loadPortalData();
        const unsubscribe = shiftService.subscribe(() => {
            const shifts = shiftService.getShiftsForStaff(currentUser.id);
            setMyShifts(shifts.sort((a,b) => new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime()));
        });
        return () => unsubscribe();
    }, [currentUser.id]);

    const pendingShifts = useMemo(() => myShifts.filter(s => s.status === 'Sent'), [myShifts]);
    const confirmedUpcoming = useMemo(() => myShifts.filter(s => s.status === 'Confirmed' || s.status === 'In Progress' || s.status === 'Scheduled'), [myShifts]);
    const assignedClients = useMemo(() => mockClients.filter(c => currentUser.assignedClientIds?.includes(c.id)), [currentUser]);

    const handleConfirmShift = (id: string) => {
        shiftService.updateStatus(id, 'Confirmed', currentUser as any);
        alert(language === 'es' ? "Turno confirmado." : "Shift confirmed.");
    };

    const handleRequestChangeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (changeShiftId) {
            shiftService.updateStatus(changeShiftId, 'ChangeRequested', currentUser as any, changeReason);
            setIsChangeModalOpen(false);
            setChangeReason('');
            setChangeShiftId(null);
        }
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const shiftsTodayCount = myShifts.filter(s => s.date === todayStr && (s.status === 'Confirmed' || s.status === 'Scheduled' || s.status === 'In Progress')).length;

    // Nav Helper
    const NavItem = ({ id, label, icon: Icon, badge }: { id: typeof activeTab, label: string, icon: any, badge?: number }) => {
        const active = activeTab === id;
        return (
            <button 
                onClick={() => { setActiveTab(id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-tight transition-all ${
                    active 
                    ? 'bg-red-600 text-white shadow-lg shadow-red-200' 
                    : 'text-slate-500 hover:bg-red-50 hover:text-red-700'
                }`}
            >
                <div className="flex items-center gap-3">
                    <Icon size={18} strokeWidth={active ? 3 : 2} className={active ? 'text-white' : 'text-red-600/60'} />
                    <span>{label}</span>
                </div>
                {badge ? (
                    <span className={`${active ? 'bg-white text-red-600' : 'bg-red-600 text-white'} text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm`}>{badge}</span>
                ) : null}
            </button>
        );
    };

    return (
        <div className="min-h-screen bg-red-50/40 flex font-sans antialiased text-slate-900 overflow-hidden">
            
            {/* SIDEBAR - DESKTOP */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-red-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shadow-2xl shadow-red-900/5`}>
                <div className="p-6 border-b border-red-50">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <HeartHandshake className="text-white" size={24} />
                        </div>
                        <div>
                            <h2 className="font-black text-xl leading-none uppercase tracking-tighter text-slate-900">Angels Care</h2>
                            <p className="text-[9px] font-black text-red-600 uppercase tracking-widest mt-1.5">{t('nav.staff_portal')}</p>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-b border-red-50">
                    <div className="flex items-center gap-4 bg-red-50/50 p-4 rounded-2xl border border-red-100 shadow-inner">
                        <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-md border-2 border-white/20 shrink-0">
                            {currentUser.firstName[0]}
                        </div>
                        <div className="min-w-0">
                            <p className="font-black text-xs uppercase tracking-tight truncate text-slate-900">{currentUser.firstName} {currentUser.lastName}</p>
                            <p className="text-[9px] font-bold text-red-500 uppercase tracking-tight truncate mb-2">{currentUser.role}</p>
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tight shadow-sm border ${
                                currentUser.complianceStatus === 'Compliant' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-amber-500 text-white border-amber-100'
                            }`}>
                                {currentUser.complianceStatus}
                            </span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto custom-scrollbar">
                    <NavItem id="home" label={t('nav.dashboard')} icon={Home} badge={pendingShifts.length > 0 ? pendingShifts.length : undefined} />
                    <NavItem id="schedule" label={t('portal.my_schedule')} icon={Calendar} />
                    <NavItem id="timesheet" label="Timesheet" icon={Clock} />
                    <NavItem id="leave" label="Leave" icon={Calendar} badge={leaveRequests.filter(l => l.status === 'Pending').length || undefined} />
                    <NavItem id="clients" label={t('portal.assigned_clients')} icon={Users} />
                    <NavItem id="messages" label={t('nav.messages')} icon={MessageSquare} />
                    <NavItem id="resources" label={t('portal.resources')} icon={FileText} />
                    <NavItem id="profile" label={t('portal.my_profile')} icon={User} />
                </nav>

                <div className="p-4 border-t border-red-50">
                    <button 
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-tight text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    >
                        <LogOutIcon size={18} className="text-red-600/40" />
                        <span>{t('nav.logout')}</span>
                    </button>
                </div>
            </aside>

            {/* MOBILE OVERLAY */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-[45] lg:hidden" onClick={() => setIsSidebarOpen(false)} />
            )}

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 lg:ml-64 flex flex-col h-screen">
                
                {/* STICKY HEADER */}
                <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-red-100 px-8 py-4 flex justify-between items-center shadow-sm shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 lg:hidden text-slate-500 hover:bg-red-50 rounded-xl transition-all"><MenuIcon size={24} /></button>
                        <h1 className="text-xl font-black uppercase tracking-tighter text-slate-800">
                            {activeTab === 'home' && t('nav.dashboard')}
                            {activeTab === 'schedule' && t('portal.my_schedule')}
                            {activeTab === 'timesheet' && 'Timesheet'}
                            {activeTab === 'leave' && 'Leave Requests'}
                            {activeTab === 'clients' && t('portal.assigned_clients')}
                            {activeTab === 'messages' && t('nav.messages')}
                            {activeTab === 'resources' && t('portal.resources')}
                            {activeTab === 'profile' && t('portal.my_profile')}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex p-0.5 bg-slate-100 rounded-lg border border-slate-200">
                            <button onClick={() => setLanguage('en')} className={`px-2.5 py-1 rounded text-[9px] font-black transition-all ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>EN</button>
                            <button onClick={() => setLanguage('es')} className={`px-2.5 py-1 rounded text-[9px] font-black transition-all ${language === 'es' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>ES</button>
                        </div>
                        <div className="relative">
                            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                <Bell size={20} className="text-red-600/40" />
                                {(pendingShifts.length > 0 || notifications.filter(n => !n.isRead).length > 0) && <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-600 rounded-full border-2 border-white animate-pulse"></span>}
                            </button>
                            {showNotifications && (
                                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-red-100 shadow-2xl z-50 overflow-hidden">
                                    <div className="p-4 border-b bg-red-50/30 flex justify-between items-center">
                                        <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Notifications</h4>
                                        <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto divide-y divide-red-50">
                                        {notifications.length === 0 && pendingShifts.length === 0 ? (
                                            <div className="p-6 text-center text-slate-300 text-[10px] font-black uppercase tracking-widest">No notifications</div>
                                        ) : (
                                            <>
                                                {pendingShifts.map(s => (
                                                    <div key={s.id} className="p-4 hover:bg-red-50/30 transition-all cursor-pointer" onClick={() => { setActiveTab('schedule'); setShowNotifications(false); }}>
                                                        <p className="text-xs font-bold text-slate-800">Shift pending confirmation</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">{s.startTime} - {s.endTime} on {s.date}</p>
                                                    </div>
                                                ))}
                                                {notifications.map((n: any) => (
                                                    <div key={n.id} className={`p-4 hover:bg-red-50/30 transition-all ${!n.isRead ? 'bg-red-50/20' : ''}`} onClick={async () => { await api.notifications.markRead(n.id); setNotifications(prev => prev.map(p => p.id === n.id ? {...p, isRead: true} : p)); }}>
                                                        <p className="text-xs font-bold text-slate-800">{n.title}</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">{n.body}</p>
                                                    </div>
                                                ))}
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto custom-scrollbar">
                    {/* DASHBOARD TAB */}
                    {activeTab === 'home' && (
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">{t('portal.welcome_back')}, {currentUser.firstName}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.clinical_overview')}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                <KpiCardStaff title={t('portal.stat.pending')} value={pendingShifts.length} icon={AlertTriangle} variant="warning" />
                                <KpiCardStaff title={t('portal.stat.confirmed')} value={shiftsTodayCount} icon={CheckCircle} variant="active" />
                                <KpiCardStaff title={t('portal.stat.planning')} value={myShifts.filter(s => s.status !== 'Cancelled').length} icon={Calendar} variant="info" />
                                <KpiCardStaff title={t('portal.stat.quality')} value={currentUser.complianceStatus} icon={ShieldCheck} variant="slate" />
                            </div>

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
                                                    <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12 group-hover:scale-110 transition-transform text-red-600"><Calendar size={100}/></div>
                                                    <div className="relative z-10 space-y-6">
                                                        <div>
                                                            <h4 className="font-black text-xl text-slate-900 tracking-tight">{client?.firstName} {client?.lastName}</h4>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{client?.city} • {shift.type}</p>
                                                        </div>
                                                        <div className="bg-red-50/50 rounded-2xl p-4 flex justify-between items-center border border-red-100">
                                                            <div>
                                                                <p className="text-[8px] font-black text-red-400 uppercase tracking-widest">{t('admission.step.logistics')}</p>
                                                                <p className="text-lg font-black text-red-600 font-mono tracking-tight">{shift.startTime} - {shift.endTime}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t('invoice.date')}</p>
                                                                <p className="font-black text-slate-800 uppercase text-xs">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {day:'numeric', month:'short'})}</p>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <button onClick={() => handleConfirmShift(shift.id)} className="bg-red-600 text-white py-3.5 rounded-xl font-black uppercase text-[10px] shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"><CheckCircle size={14} /> {t('common.done')}</button>
                                                            <button onClick={() => { setChangeShiftId(shift.id); setIsChangeModalOpen(true); }} className="bg-slate-100 text-slate-600 py-3.5 rounded-xl font-black uppercase text-[10px] flex items-center justify-center gap-2 transition-all active:scale-95"><RotateCcw size={14} /> {t('common.edit')}</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <div className="bg-white rounded-[2.5rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="p-8 border-b border-red-50 flex justify-between items-center bg-red-50/30">
                                    <h3 className="font-black text-lg uppercase tracking-tight text-slate-800 flex items-center gap-3"><Clock className="text-red-600" size={20} /> {t('portal.confirmed_schedule')}</h3>
                                    <button onClick={() => setActiveTab('schedule')} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline">{t('portal.calendar_view')}</button>
                                </div>
                                <div className="divide-y divide-red-50">
                                    {confirmedUpcoming.length === 0 ? (
                                        <div className="py-24 text-center text-slate-400">
                                            <Calendar className="mx-auto mb-4 opacity-10" size={64} />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">No shifts scheduled</p>
                                        </div>
                                    ) : confirmedUpcoming.map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        const isToday = shift.date === todayStr;
                                        const canStart = isToday && (shift.status === 'Confirmed' || shift.status === 'In Progress');
                                        return (
                                            <div key={shift.id} className="p-8 flex items-center justify-between hover:bg-red-50/20 transition-all group">
                                                <div className="flex items-center gap-8">
                                                    <div className="w-16 h-16 rounded-[1.5rem] bg-red-50 flex flex-col items-center justify-center border border-red-100 group-hover:bg-red-600 group-hover:border-red-600 transition-all">
                                                        <span className="text-[10px] font-black text-red-400 uppercase mb-1 group-hover:text-red-100">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {weekday:'short'})}</span>
                                                        <span className="text-2xl font-black text-red-600 group-hover:text-white">{new Date(String(shift.date)).getDate()}</span>
                                                    </div>
                                                    <div>
                                                        <h4 className="font-black text-xl text-slate-900 tracking-tight leading-none mb-2">{client?.firstName} {client?.lastName}</h4>
                                                        <div className="flex items-center gap-6">
                                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest"><Clock size={12} className="text-red-500" /> {shift.startTime} - {shift.endTime}</div>
                                                            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest"><MapPin size={12} className="text-blue-500" /> {client?.city}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                                {canStart && (
                                                    <button onClick={() => navigate(`/visit/${shift.id}`)} className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-xl shadow-red-200 transition-all active:scale-95">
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
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                             <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.my_schedule')}</h2>
                                <p className="text-slate-500 font-medium text-lg">Grouped clinical visit timeline.</p>
                            </div>

                            <div className="space-y-8">
                                {Array.from(new Set(myShifts.map(s => s.date))).sort().map(date => {
                                    const dayShifts = myShifts.filter(s => s.date === date);
                                    return (
                                        <div key={date} className="bg-white rounded-[2.5rem] border border-red-100 shadow-xl overflow-hidden">
                                            <div className="px-8 py-4 bg-red-50/30 border-b border-red-50 flex justify-between items-center">
                                                <h3 className="font-black text-sm uppercase tracking-widest text-red-600">{new Date(String(date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">{dayShifts.length} {t('nav.schedule')}</span>
                                            </div>
                                            <div className="divide-y divide-red-50">
                                                {dayShifts.map(shift => {
                                                    const client = mockClients.find(c => c.id === shift.clientId);
                                                    return (
                                                        <div key={shift.id} className="p-8 flex items-center justify-between hover:bg-red-50/20 transition-colors">
                                                            <div className="flex items-center gap-8">
                                                                <div className="text-lg font-black font-mono text-red-600 w-28">{shift.startTime} - {shift.endTime}</div>
                                                                <div>
                                                                    <p className="font-black text-slate-900 uppercase tracking-tight">{client?.firstName} {client?.lastName}</p>
                                                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{shift.type}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-4">
                                                                {shift.date === todayStr && (shift.status === 'Confirmed' || shift.status === 'In Progress') && (
                                                                    <button onClick={() => navigate(`/visit/${shift.id}`)} className="bg-red-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95">Start</button>
                                                                )}
                                                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${shift.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500'}`}>{shift.status}</span>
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
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.dossiers')}</h2>
                                <p className="text-slate-500 font-medium text-lg">{t('portal.records_care')}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {assignedClients.map(client => (
                                    <div key={client.id} className="bg-white p-8 rounded-[2.5rem] border border-red-50 shadow-xl hover:shadow-red-900/10 hover:border-red-200 transition-all group">
                                        <div className="flex items-center gap-5 mb-8">
                                            <div className="w-16 h-16 rounded-[1.8rem] bg-red-50 flex items-center justify-center text-2xl font-black text-red-300 border border-red-100 group-hover:bg-red-600 group-hover:text-white transition-all">{client.firstName[0]}{client.lastName[0]}</div>
                                            <div>
                                                <h4 className="font-black text-xl text-slate-900 tracking-tighter uppercase leading-none mb-2">{client.firstName} {client.lastName}</h4>
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><MapPin size={12} className="text-red-500" /> {client.city}</div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100">
                                                <p className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-1.5">{t('clients.form.primary_condition')}</p>
                                                <p className="text-sm font-bold text-slate-700 line-clamp-1">{client.primaryCondition}</p>
                                            </div>
                                            <div className="flex justify-between items-center px-2">
                                                <span className="text-[10px] font-black text-slate-900 uppercase">{client.careLevel} CARE</span>
                                                <button className="text-red-600 font-black text-[10px] uppercase tracking-widest flex items-center hover:underline">{t('portal.view_care_plan')} <ArrowUpRight size={12} className="ml-1" /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* MESSAGES TAB */}
                    {activeTab === 'messages' && (
                        <div className="h-full flex flex-col bg-white animate-in fade-in duration-500">
                            <div className="flex-1 flex overflow-hidden">
                                <div className="w-80 border-r flex flex-col shrink-0 bg-slate-50/30">
                                    <ConversationList 
                                        conversations={conversations} 
                                        onSelect={(c) => setSelectedConversation(c)}
                                        selectedId={selectedConversation?.id}
                                        filter="all"
                                        onFilterChange={() => {}}
                                        loading={false}
                                    />
                                </div>
                                <div className="flex-1 flex flex-col min-w-0">
                                    {selectedConversation ? (
                                        <ChatWindow conversation={selectedConversation} />
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-slate-300 bg-red-50/10">
                                            <MessageSquare size={64} strokeWidth={1} className="mb-4 opacity-20" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">{language === 'es' ? 'Seleccione un diálogo para continuar' : 'Select a thread to resume clinical dialogue'}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TIMESHEET TAB */}
                    {activeTab === 'timesheet' && (
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">Timesheet</h2>
                                <p className="text-slate-500 font-medium text-lg">Hours logged from completed visits.</p>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="p-8 border-b bg-red-50/30 flex justify-between items-center">
                                    <h3 className="font-black text-sm uppercase tracking-widest text-red-600 flex items-center gap-3"><Clock className="text-red-600" size={18} /> Completed Visits</h3>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        Total: {myShifts.filter(s => s.status === 'Completed').reduce((sum, s) => {
                                            const start = s.startTime.split(':').map(Number);
                                            const end = s.endTime.split(':').map(Number);
                                            return sum + ((end[0] * 60 + end[1]) - (start[0] * 60 + start[1])) / 60;
                                        }, 0).toFixed(1)}h
                                    </span>
                                </div>
                                <div className="divide-y divide-red-50">
                                    {myShifts.filter(s => s.status === 'Completed').length === 0 ? (
                                        <div className="py-20 text-center text-slate-300">
                                            <Clock size={48} className="mx-auto mb-4 opacity-20" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">No completed visits yet</p>
                                        </div>
                                    ) : myShifts.filter(s => s.status === 'Completed').map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        const start = shift.startTime.split(':').map(Number);
                                        const end = shift.endTime.split(':').map(Number);
                                        const hours = ((end[0] * 60 + end[1]) - (start[0] * 60 + start[1])) / 60;
                                        return (
                                            <div key={shift.id} className="p-6 flex items-center justify-between hover:bg-red-50/20 transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-400 border border-red-100">
                                                        <CheckCircle size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm text-slate-900 uppercase tracking-tight">{client?.firstName} {client?.lastName}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { day:'numeric', month:'short' })} • {shift.startTime} - {shift.endTime}</p>
                                                    </div>
                                                </div>
                                                <span className="text-lg font-black text-red-600 font-mono">{hours.toFixed(1)}h</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            {/* Also show all upcoming shifts as timesheet preview */}
                            <div className="bg-white rounded-[2.5rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="p-8 border-b bg-slate-50/50">
                                    <h3 className="font-black text-sm uppercase tracking-widest text-slate-600 flex items-center gap-3"><Calendar size={18} className="text-blue-500" /> Scheduled Hours</h3>
                                </div>
                                <div className="divide-y divide-red-50">
                                    {myShifts.filter(s => s.status !== 'Completed' && s.status !== 'Cancelled').map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        const start = shift.startTime.split(':').map(Number);
                                        const end = shift.endTime.split(':').map(Number);
                                        const hours = ((end[0] * 60 + end[1]) - (start[0] * 60 + start[1])) / 60;
                                        return (
                                            <div key={shift.id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 border border-slate-100">
                                                        <Clock size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm text-slate-800 uppercase tracking-tight">{client?.firstName} {client?.lastName}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{new Date(String(shift.date)).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', { day:'numeric', month:'short' })} • {shift.startTime} - {shift.endTime}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-sm font-black text-slate-400 font-mono">{hours.toFixed(1)}h</span>
                                                    <span className={`block text-[9px] font-black uppercase tracking-widest mt-1 ${shift.status === 'Confirmed' ? 'text-emerald-500' : 'text-amber-500'}`}>{shift.status}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* LEAVE REQUESTS TAB */}
                    {activeTab === 'leave' && (
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                            <div className="flex justify-between items-end">
                                <div className="space-y-1">
                                    <h2 className="text-4xl font-black tracking-tight text-slate-900">Leave Requests</h2>
                                    <p className="text-slate-500 font-medium text-lg">Manage your time off requests.</p>
                                </div>
                                <button onClick={() => setIsLeaveModalOpen(true)} className="bg-red-600 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-900 transition-all active:scale-95 flex items-center gap-2">
                                    <Calendar size={16} /> Request Leave
                                </button>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="divide-y divide-red-50">
                                    {leaveRequests.length === 0 ? (
                                        <div className="py-20 text-center text-slate-300">
                                            <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">No leave requests</p>
                                        </div>
                                    ) : leaveRequests.map(lr => (
                                        <div key={lr.id} className="p-6 flex items-center justify-between hover:bg-red-50/20 transition-all">
                                            <div className="flex items-center gap-6">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${lr.status === 'Approved' ? 'bg-emerald-50 text-emerald-500 border-emerald-100' : lr.status === 'Rejected' ? 'bg-red-50 text-red-500 border-red-100' : 'bg-amber-50 text-amber-500 border-amber-100'}`}>
                                                    {lr.status === 'Approved' ? <CheckCircle size={20} /> : lr.status === 'Rejected' ? <X size={20} /> : <Clock size={20} />}
                                                </div>
                                                <div>
                                                    <p className="font-black text-sm text-slate-900 uppercase tracking-tight">{lr.type} Leave</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{new Date(lr.startDate).toLocaleDateString()} — {new Date(lr.endDate).toLocaleDateString()}</p>
                                                    <p className="text-[10px] text-slate-500 mt-1">{lr.reason}</p>
                                                </div>
                                            </div>
                                            <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${lr.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : lr.status === 'Rejected' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>{lr.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* RESOURCES TAB */}
                    {activeTab === 'resources' && (
                        <div className="p-8 space-y-10 animate-in fade-in duration-500">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.resources')}</h2>
                                <p className="text-slate-500 font-medium text-lg">Access clinical procedures, handbooks, and agency forms.</p>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[
                                    { title: 'Clinical Policy 2025', size: '2.4MB', cat: 'Procedures', date: 'Jan 15' },
                                    { title: 'Staff Handbook (ES/EN)', size: '4.1MB', cat: 'HR', date: 'Jan 02' },
                                    { title: 'Uniform & Dress Protocol', size: '1.2MB', cat: 'Policy', date: 'Dec 12' },
                                    { title: 'GDPR Data Compliance', size: '0.8MB', cat: 'Legal', date: 'Nov 20' },
                                    { title: 'Emergency Contact Grid', size: '0.4MB', cat: 'Emergency', date: 'Feb 01' }
                                ].map((doc, idx) => (
                                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-red-100 shadow-xl shadow-red-900/5 hover:shadow-red-900/10 transition-all flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 group-hover:bg-red-600 group-hover:text-white transition-all"><FileText size={20} /></div>
                                            <div>
                                                <h4 className="font-bold text-sm text-slate-800">{doc.title}</h4>
                                                <p className="text-[9px] font-black text-slate-400 uppercase mt-0.5">{doc.cat} • {doc.size}</p>
                                            </div>
                                        </div>
                                        <button className="p-2 text-slate-300 hover:text-red-600 transition-colors"><Download size={18} /></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* PROFILE TAB */}
                    {activeTab === 'profile' && (
                        <div className="p-8 space-y-10 animate-in fade-in duration-500 max-w-5xl">
                            <div className="space-y-1">
                                <h2 className="text-4xl font-black tracking-tight text-slate-900">{t('portal.identity_registry')}</h2>
                                <p className="text-slate-500 font-medium text-lg">Your professional clinical record.</p>
                            </div>

                            <div className="bg-white rounded-[3rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="p-10 bg-slate-900 text-white flex items-center justify-between">
                                    <div className="flex items-center gap-8">
                                        <div className="w-24 h-24 bg-red-600 rounded-[2rem] flex items-center justify-center text-4xl font-black border-4 border-white/10 shadow-2xl">{currentUser.firstName[0]}</div>
                                        <div className="space-y-2">
                                            <h3 className="text-3xl font-black tracking-tight uppercase leading-none">{currentUser.firstName} {currentUser.lastName}</h3>
                                            <p className="text-[10px] font-black text-red-400 uppercase tracking-[0.4em]">{currentUser.role}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="px-4 py-2 bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-600/30 flex items-center gap-2"><BadgeCheck size={14} /> Verified Member</span>
                                    </div>
                                </div>
                                <div className="p-12">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <div className="space-y-8">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b pb-4 flex items-center gap-2"><User size={14} className="text-red-500"/> Core Records</h4>
                                            <div className="grid grid-cols-2 gap-y-8">
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Email</p><p className="font-bold text-slate-800 text-sm">{currentUser.email}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Phone</p><p className="font-bold text-slate-800 text-sm">{currentUser.phone}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Region</p><p className="font-bold text-slate-800 text-sm">{displayRegion(currentUser.region)}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Contract</p><p className="font-bold text-slate-800 text-sm">{currentUser.employmentType}</p></div>
                                            </div>
                                        </div>
                                        <div className="space-y-8">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b pb-4 flex items-center gap-2"><Landmark size={14} className="text-blue-500"/> Fiscal & Compliance</h4>
                                            <div className="grid grid-cols-2 gap-y-8">
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">DNI / NIE</p><p className="font-bold text-slate-800 text-sm uppercase">{currentUser.nif || 'On File'}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Compliance</p><p className={`font-bold text-sm ${currentUser.complianceStatus === 'Compliant' ? 'text-emerald-600' : 'text-amber-600'}`}>{currentUser.complianceStatus}</p></div>
                                                <div><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Bank IBAN</p><p className="font-bold text-slate-800 text-xs font-mono">**** **** **** 1234</p></div>
                                                <div className="flex items-center"><button className="text-[9px] font-black uppercase text-red-600 border border-red-100 bg-red-50 px-2 py-1 rounded hover:bg-red-600 hover:text-white transition-all">Request Update</button></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Availability Editor */}
                            <div className="bg-white rounded-[3rem] border border-red-100 shadow-xl overflow-hidden">
                                <div className="p-8 border-b bg-red-50/30 flex justify-between items-center">
                                    <h3 className="font-black text-sm uppercase tracking-widest text-red-600 flex items-center gap-3"><Clock size={18} /> Weekly Availability</h3>
                                    {isEditingAvailability ? (
                                        <div className="flex items-center gap-2">
                                            <button onClick={async () => {
                                                try {
                                                    await api.staff.update(currentUser.id, { availability: editAvailability });
                                                    setIsEditingAvailability(false);
                                                    alert(language === 'es' ? 'Disponibilidad actualizada.' : 'Availability saved.');
                                                } catch (e) { alert('Failed to save.'); }
                                            }} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2"><Check size={14} /> Save</button>
                                            <button onClick={() => { setEditAvailability(currentUser.availability || []); setIsEditingAvailability(false); }} className="bg-slate-100 text-slate-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Cancel</button>
                                        </div>
                                    ) : (
                                        <button onClick={() => setIsEditingAvailability(true)} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"><Edit size={14} /> Edit</button>
                                    )}
                                </div>
                                <div className="divide-y divide-red-50">
                                    {(isEditingAvailability ? editAvailability : (currentUser.availability || [])).map((slot, idx) => (
                                        <div key={idx} className={`p-5 flex items-center justify-between transition-all ${slot.isAvailable ? 'bg-white' : 'bg-slate-50/50 opacity-60'}`}>
                                            <div className="flex items-center gap-5 w-40">
                                                {isEditingAvailability ? (
                                                    <input type="checkbox" checked={slot.isAvailable} onChange={e => {
                                                        const newAvail = [...editAvailability];
                                                        newAvail[idx] = { ...newAvail[idx], isAvailable: e.target.checked };
                                                        setEditAvailability(newAvail);
                                                    }} className="w-5 h-5 rounded text-red-600" />
                                                ) : (
                                                    <div className={`w-3 h-3 rounded-full ${slot.isAvailable ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                )}
                                                <span className="text-xs font-black uppercase tracking-widest text-slate-800">{slot.day}</span>
                                            </div>
                                            {slot.isAvailable ? (
                                                isEditingAvailability ? (
                                                    <div className="flex items-center gap-2">
                                                        <input type="time" className="bg-slate-50 border rounded-lg px-3 py-1.5 text-xs font-black font-mono" value={slot.startTime} onChange={e => {
                                                            const newAvail = [...editAvailability];
                                                            newAvail[idx] = { ...newAvail[idx], startTime: e.target.value };
                                                            setEditAvailability(newAvail);
                                                        }} />
                                                        <span className="text-slate-300">—</span>
                                                        <input type="time" className="bg-slate-50 border rounded-lg px-3 py-1.5 text-xs font-black font-mono" value={slot.endTime} onChange={e => {
                                                            const newAvail = [...editAvailability];
                                                            newAvail[idx] = { ...newAvail[idx], endTime: e.target.value };
                                                            setEditAvailability(newAvail);
                                                        }} />
                                                    </div>
                                                ) : (
                                                    <span className="text-xs font-black font-mono text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border">{slot.startTime} - {slot.endTime}</span>
                                                )
                                            ) : (
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 italic">Off Duty</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* RESCHEDULE REQUEST MODAL */}
            <Modal isOpen={isChangeModalOpen} onClose={() => setIsChangeModalOpen(false)} title={language === 'es' ? "Solicitud de Cambio" : "Shift Change Request"}>
                <form onSubmit={handleRequestChangeSubmit} className="space-y-6">
                    <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex gap-4">
                        <ShieldAlert size={24} className="text-amber-600 shrink-0" />
                        <div>
                            <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest">Amendment Protocol</h4>
                            <p className="text-[10px] text-amber-700 leading-relaxed font-medium uppercase mt-1">Please provide a valid clinical or logistical reason. Requests are reviewed by management.</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reason for Adjustment</label>
                        <textarea required value={changeReason} onChange={e => setChangeReason(e.target.value)} className="w-full h-32 p-4 bg-red-50/30 border-2 border-red-50 rounded-2xl text-sm font-bold focus:bg-white focus:border-red-500 transition-all outline-none resize-none shadow-inner" placeholder="e.g. Health issue, transport failure, urgent clinical reassignment..." />
                    </div>
                    <div className="flex gap-4">
                        <button type="button" onClick={() => setIsChangeModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-widest">Cancel</button>
                        <button type="submit" className="flex-[2] py-4 bg-red-600 text-white font-black rounded-2xl shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"><SendIcon size={16} /> Sync Request</button>
                    </div>
                </form>
            </Modal>

            {/* LEAVE REQUEST MODAL */}
            <Modal isOpen={isLeaveModalOpen} onClose={() => setIsLeaveModalOpen(false)} title={language === 'es' ? "Solicitar Permiso" : "Request Leave"}>
                <form onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                        const lr = await api.leaveRequests.create({
                            staffId: currentUser.id,
                            staffName: `${currentUser.firstName} ${currentUser.lastName}`,
                            type: newLeave.type,
                            startDate: newLeave.startDate,
                            endDate: newLeave.endDate,
                            reason: newLeave.reason,
                        });
                        setLeaveRequests(prev => [lr, ...prev]);
                        setIsLeaveModalOpen(false);
                        setNewLeave({ type: 'Annual', startDate: '', endDate: '', reason: '' });
                        // Create notification for HR
                        await api.notifications.create({
                            title: 'New Leave Request',
                            body: `${currentUser.firstName} ${currentUser.lastName} requested ${newLeave.type} leave from ${newLeave.startDate} to ${newLeave.endDate}`,
                            type: 'INFO',
                        });
                    } catch (error) {
                        alert('Failed to submit leave request.');
                    }
                }} className="space-y-6">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Leave Type</label>
                        <select className="w-full p-4 bg-red-50/30 border border-red-50 rounded-2xl text-sm font-bold outline-none" value={newLeave.type} onChange={e => setNewLeave({...newLeave, type: e.target.value as LeaveType})}>
                            <option value="Annual">Annual Leave</option>
                            <option value="Sick">Sick Leave</option>
                            <option value="Personal">Personal</option>
                            <option value="Maternity">Maternity/Paternity</option>
                            <option value="Unpaid">Unpaid Leave</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                            <input type="date" required className="w-full p-4 bg-red-50/30 border border-red-50 rounded-2xl text-sm font-bold outline-none" value={newLeave.startDate} onChange={e => setNewLeave({...newLeave, startDate: e.target.value})} />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                            <input type="date" required className="w-full p-4 bg-red-50/30 border border-red-50 rounded-2xl text-sm font-bold outline-none" value={newLeave.endDate} onChange={e => setNewLeave({...newLeave, endDate: e.target.value})} />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reason</label>
                        <textarea required className="w-full h-24 p-4 bg-red-50/30 border border-red-50 rounded-2xl text-sm font-bold outline-none resize-none" value={newLeave.reason} onChange={e => setNewLeave({...newLeave, reason: e.target.value})} placeholder="Brief reason for leave..." />
                    </div>
                    <button type="submit" className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-slate-900 transition-all active:scale-95">Submit Request</button>
                </form>
            </Modal>
        </div>
    );
};

const KpiCardStaff = ({ title, value, icon: Icon, variant }: any) => {
    const variants = {
        active: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        warning: 'bg-red-50 text-red-600 border-red-100',
        info: 'bg-blue-50 text-blue-600 border-blue-100',
        slate: 'bg-slate-50 text-slate-600 border-slate-200',
    };
    
    return (
        <div className={`bg-white p-6 rounded-3xl border border-red-100 shadow-xl shadow-red-900/5 flex flex-col gap-4 relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform"><Icon size={48} /></div>
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${variants[variant as keyof typeof variants]}`}><Icon className="h-5 w-5" /></div>
            <div className="relative z-10">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight mt-1">{value}</h3>
            </div>
        </div>
    );
};

export default StaffPortal;
