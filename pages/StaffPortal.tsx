
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Calendar, MapPin, Clock, CheckCircle, User, ArrowLeft, 
    LogOut, Bell, ChevronRight, Navigation, Phone, Play, Square,
    Home, Users, FileText, AlertTriangle, ShieldCheck, Search,
    MessageSquare, Briefcase, File, Menu, X, Edit, RotateCcw, Megaphone,
    Check, ArrowUpRight, Send, Globe
} from 'lucide-react';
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
    const currentUser = mockStaff.find(s => s.id === 's1') || mockStaff[0];
    const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'clients' | 'messages' | 'resources' | 'profile'>('home');
    const [myShifts, setMyShifts] = useState<Shift[]>([]);
    
    // Workflow State
    const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
    const [changeShiftId, setChangeShiftId] = useState<string | null>(null);
    const [changeReason, setChangeReason] = useState('');

    useEffect(() => {
        const updateMyShifts = () => {
            const shifts = shiftService.getShiftsForStaff(currentUser.id);
            setMyShifts(shifts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        };
        updateMyShifts();
        const unsubscribe = shiftService.subscribe(updateMyShifts);
        return () => unsubscribe();
    }, [currentUser.id]);

    const pendingShifts = useMemo(() => myShifts.filter(s => s.status === 'Sent'), [myShifts]);
    const confirmedUpcoming = useMemo(() => myShifts.filter(s => s.status === 'Confirmed' || s.status === 'In Progress'), [myShifts]);

    const handleConfirmShift = (id: string) => {
        shiftService.updateStatus(id, 'Confirmed', currentUser as any);
        alert("Shift confirmed. It is now on your clinical calendar.");
    };

    const handleRequestChangeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (changeShiftId) {
            shiftService.updateStatus(changeShiftId, 'ChangeRequested', currentUser as any, changeReason);
            setIsChangeModalOpen(false);
            setChangeReason('');
            setChangeShiftId(null);
            alert("Change request submitted to the Lead Nurse.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex justify-center font-sans">
            <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col pb-safe-area">
                
                {/* PORTAL HEADER */}
                <div className="bg-slate-900 text-white p-6 pt-10 rounded-b-[2.5rem] shadow-lg sticky top-0 z-20 overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12"><ShieldCheck size={120}/></div>
                    
                    {/* Top Utility Row */}
                    <div className="flex justify-between items-center mb-6 relative z-10">
                        {/* Restored Language Toggle for Mobile Portal */}
                        <div className="flex p-0.5 bg-white/10 rounded-lg border border-white/10 shadow-sm backdrop-blur-md">
                            <button 
                                onClick={() => setLanguage('en')}
                                className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'}`}
                            >
                                EN
                            </button>
                            <button 
                                onClick={() => setLanguage('es')}
                                className={`px-2 py-1 rounded text-[9px] font-black tracking-widest transition-all ${language === 'es' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-white'}`}
                            >
                                ES
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            {onLogout && (
                                <button onClick={onLogout} className="p-2 bg-white/5 rounded-xl text-white/60 hover:text-white transition-colors">
                                    <LogOut size={18} />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-between items-center relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-lg font-black border-2 border-white/20 shadow-xl">
                                {currentUser.firstName[0]}
                            </div>
                            <div>
                                <h1 className="font-black text-xl leading-tight uppercase tracking-tighter">{currentUser.firstName}</h1>
                                <p className="text-[9px] font-black text-red-400 uppercase tracking-[0.3em]">Licensed Clinical Staff</p>
                            </div>
                        </div>
                        <button className="p-3 bg-white/10 rounded-2xl hover:bg-red-600 transition-all relative">
                            <Bell size={20} />
                            {pendingShifts.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900 animate-ping"></span>}
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-8 pb-24 scroll-smooth custom-scrollbar">
                    
                    {/* ACTIONABLE: PENDING SHIFTS */}
                    {pendingShifts.length > 0 && activeTab === 'home' && (
                        <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
                            <div className="flex justify-between items-end px-2">
                                <h2 className="font-black text-slate-800 uppercase tracking-tighter text-lg">Awaiting Confirmation</h2>
                                <span className="text-[10px] font-bold text-red-600 uppercase">{pendingShifts.length} New</span>
                            </div>
                            {pendingShifts.map(shift => {
                                const client = mockClients.find(c => c.id === shift.clientId);
                                return (
                                    <div key={shift.id} className="bg-slate-900 p-6 rounded-[2rem] shadow-2xl border border-slate-800 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Calendar size={80}/></div>
                                        <div className="relative z-10 space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-white font-black text-lg uppercase tracking-tight">{client?.firstName} {client?.lastName}</h3>
                                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5"><MapPin size={10} className="text-red-500"/> {client?.city}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-red-400 font-mono font-bold text-sm">{shift.startTime}</p>
                                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{new Date(shift.date).toLocaleDateString('en-GB', {day:'numeric', month:'short'})}</p>
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-2 gap-3 pt-2">
                                                <button 
                                                    onClick={() => handleConfirmShift(shift.id)}
                                                    className="bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
                                                >
                                                    <CheckCircle size={14} /> Confirm
                                                </button>
                                                <button 
                                                    onClick={() => { setChangeShiftId(shift.id); setIsChangeModalOpen(true); }}
                                                    className="bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all"
                                                >
                                                    <RotateCcw size={14} /> Reschedule
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* MAIN FEED: CONFIRMED UPCOMING */}
                    {activeTab === 'home' && (
                        <div className="space-y-6 animate-in fade-in duration-700">
                             <div className="flex justify-between items-end px-2">
                                <h2 className="font-black text-slate-800 uppercase tracking-tighter text-lg">My Clinical Schedule</h2>
                                <button onClick={() => setActiveTab('schedule')} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline">Full Calendar</button>
                            </div>
                            
                            <div className="space-y-4">
                                {confirmedUpcoming.length === 0 ? (
                                    <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                                        <Clock size={40} className="mx-auto text-slate-300 mb-4" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No confirmed visits</p>
                                    </div>
                                ) : confirmedUpcoming.slice(0, 5).map(shift => {
                                    const client = mockClients.find(c => c.id === shift.clientId);
                                    return (
                                        <div key={shift.id} className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm flex items-center gap-5 group hover:border-red-100 transition-all">
                                            <div className="w-14 h-14 rounded-2xl bg-slate-50 flex flex-col items-center justify-center border border-slate-100 shrink-0 group-hover:bg-red-50 transition-colors">
                                                <span className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">{new Date(shift.date).toLocaleDateString('en-GB', {weekday:'short'})}</span>
                                                <span className="text-xl font-black text-slate-900 leading-none">{new Date(shift.date).getDate()}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-black text-slate-800 uppercase text-sm truncate">{client?.firstName} {client?.lastName}</h4>
                                                <div className="flex items-center gap-4 mt-1.5">
                                                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Clock size={10} className="text-red-500" /> {shift.startTime}</span>
                                                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${shift.status === 'In Progress' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{shift.status}</span>
                                                </div>
                                            </div>
                                            <ChevronRight size={20} className="text-slate-200 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* MOBILE BOTTOM NAV */}
                <div className="bg-white border-t border-slate-100 fixed bottom-0 w-full max-w-md pb-safe-area shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.05)] z-30">
                    <div className="flex justify-around items-center h-20 px-4">
                        {[
                            { id: 'home', icon: Home, label: 'Feed' }, 
                            { id: 'schedule', icon: Calendar, label: 'Calendar' }, 
                            { id: 'messages', icon: MessageSquare, label: 'Chat' },
                            { id: 'profile', icon: User, label: 'Account' }
                        ].map(item => (
                            <button 
                                key={item.id} 
                                onClick={() => setActiveTab(item.id as any)} 
                                className={`flex flex-col items-center justify-center w-full h-full transition-all duration-300 relative ${activeTab === item.id ? 'text-red-600' : 'text-slate-300'}`}
                            >
                                {activeTab === item.id && <div className="absolute -top-1 w-8 h-1 bg-red-600 rounded-full animate-in fade-in duration-500"></div>}
                                <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} className={`mb-1 transition-transform ${activeTab === item.id ? 'scale-110' : ''}`} />
                                <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* RESCHEDULE REQUEST MODAL */}
                <Modal isOpen={isChangeModalOpen} onClose={() => setIsChangeModalOpen(false)} title="Clinical Change Request">
                    <form onSubmit={handleRequestChangeSubmit} className="space-y-6">
                        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex gap-4">
                            <AlertTriangle size={24} className="text-amber-600 shrink-0" />
                            <div className="space-y-1">
                                <h4 className="text-xs font-black text-amber-900 uppercase">Rescheduling Protocol</h4>
                                <p className="text-[10px] text-amber-700 leading-relaxed font-medium">Please provide a valid clinical or logistical reason. Your request will be reviewed by the Lead Nurse within 4 hours.</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reason for Adjustment</label>
                            <textarea 
                                required
                                value={changeReason}
                                onChange={e => setChangeReason(e.target.value)}
                                className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-bold focus:bg-white focus:border-red-500 transition-all outline-none resize-none shadow-inner"
                                placeholder="e.g. Hospital follow-up scheduled same time, transport failure, illness..."
                            />
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button type="button" onClick={() => setIsChangeModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl text-[10px] uppercase tracking-widest">Back</button>
                            <button type="submit" className="flex-[2] py-4 bg-slate-950 text-white font-black rounded-2xl shadow-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2 active:scale-95 text-[10px] uppercase tracking-widest">
                                <Send size={16} /> Submit Request
                            </button>
                        </div>
                    </form>
                </Modal>
            </div>
        </div>
    );
};

export default StaffPortal;
