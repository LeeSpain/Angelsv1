
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Calendar, MapPin, Clock, CheckCircle, User, ArrowLeft, 
    LogOut, Bell, ChevronRight, Navigation, Phone, Play, Square,
    Home, Users, FileText, AlertTriangle, ShieldCheck, Search,
    MessageSquare, Briefcase, File, Menu, X, Edit, RotateCcw, Megaphone
} from 'lucide-react';
import { mockStaff, mockClients, mockCompanyDocs, mockAnnouncements } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Shift, Client, StaffAvailability } from '../types';
import Modal from '../components/Modal';

const StaffPortal: React.FC = () => {
    // Simulate logged-in staff (Elena Rodriguez)
    const currentUser = mockStaff.find(s => s.id === 's1') || mockStaff[0];
    
    // --- STATE ---
    const [activeTab, setActiveTab] = useState<'home' | 'schedule' | 'clients' | 'resources' | 'profile'>('home');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [myShifts, setMyShifts] = useState<Shift[]>([]);
    const [announcements, setAnnouncements] = useState(mockAnnouncements);
    
    // Availability State
    const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
    const [availability, setAvailability] = useState<StaffAvailability[]>(currentUser.availability || []);

    // --- SUBSCRIPTION ---
    useEffect(() => {
        const updateMyShifts = () => {
            const shifts = shiftService.getShiftsForStaff(currentUser.id);
            setMyShifts(shifts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        };
        updateMyShifts();
        const unsubscribe = shiftService.subscribe(updateMyShifts);
        return () => unsubscribe();
    }, [currentUser.id]);

    // --- DERIVED DATA ---
    const today = new Date().toISOString().split('T')[0];
    
    // Shifts Logic
    const upcomingShifts = myShifts.filter(s => new Date(s.date) >= new Date(today) && s.status !== 'Completed');
    const activeShift = myShifts.find(s => s.status === 'In Progress');
    const nextShift = upcomingShifts.length > 0 ? upcomingShifts[0] : null;
    
    // Announcements Logic
    const relevantAnnouncements = useMemo(() => {
        return announcements.filter(a => 
            (a.region === 'All' || a.region === currentUser.region) &&
            a.status === 'Open'
        );
    }, [announcements, currentUser.region]);

    // Assigned Clients (Unique clients from roster + direct assignment)
    const assignedClients = useMemo(() => {
        const fromRoster = new Set(myShifts.map(s => s.clientId));
        const directlyAssigned = currentUser.assignedClientIds || [];
        const allIds = Array.from(new Set([...fromRoster, ...directlyAssigned]));
        return mockClients.filter(c => allIds.includes(c.id));
    }, [myShifts, currentUser]);

    // Compliance
    const complianceStatus = currentUser.complianceStatus;

    // --- ACTIONS ---
    const handleStatusChange = (shiftId: string, newStatus: 'In Progress' | 'Completed') => {
        // Optimistic update
        setMyShifts(prev => prev.map(s => s.id === shiftId ? { ...s, status: newStatus } : s));
        
        // Sync via Service
        const shift = shiftService.getShiftById(shiftId);
        if (shift) {
            shiftService.upsertShift({ ...shift, status: newStatus });
        }

        if (newStatus === 'In Progress') {
            alert("Clocked in successfully at " + new Date().toLocaleTimeString());
        } else {
            alert("Clocked out. Shift completed.");
        }
    };

    const handleAcceptOpportunity = (announcementId: string) => {
        const ann = announcements.find(a => a.id === announcementId);
        if (!ann) return;

        if (window.confirm(`Confirm you want to take this: ${ann.title}?`)) {
            // 1. Assign Client to Staff
            if (ann.linkedClientId) {
                // In real app, API call. Here, modify mock.
                const alreadyAssigned = currentUser.assignedClientIds.includes(ann.linkedClientId);
                if (!alreadyAssigned) {
                    currentUser.assignedClientIds.push(ann.linkedClientId);
                }
            }

            // 2. Mark Announcement as Filled
            ann.status = 'Filled';
            ann.acceptedByStaffId = currentUser.id;
            
            // Force re-render
            setAnnouncements([...mockAnnouncements]);
            
            alert("✅ Confirmed! This client has been added to your list. The admin has been notified.");
        }
    };

    const handleCallOffice = () => {
        window.location.href = "tel:+34952000000";
    };

    const updateAvailability = (day: string, field: keyof StaffAvailability, value: any) => {
        setAvailability(prev => prev.map(a => a.day === day ? { ...a, [field]: value } : a));
    };

    const saveAvailability = () => {
        // In real app: API call to save
        // For mock: Update local user object
        const userIndex = mockStaff.findIndex(s => s.id === currentUser.id);
        if (userIndex !== -1) {
            mockStaff[userIndex].availability = availability;
        }
        setIsAvailabilityModalOpen(false);
        alert("Weekly availability pattern updated.");
    };

    // --- SUB-COMPONENTS ---

    const ShiftCard = ({ shift, isToday }: { shift: Shift, isToday?: boolean }) => {
        const client = mockClients.find(c => c.id === shift.clientId);
        return (
            <div className={`p-4 rounded-xl border mb-3 shadow-sm transition-all ${isToday ? 'bg-white border-red-100 shadow-md ring-1 ring-red-50' : 'bg-white border-slate-100'}`}>
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <div className="font-bold text-slate-800 text-lg">{client?.firstName} {client?.lastName}</div>
                        <div className="text-xs text-slate-500 flex items-center mt-1">
                            <MapPin size={12} className="mr-1" /> {client?.city}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className={`text-sm font-mono font-bold ${isToday ? 'text-red-600' : 'text-slate-700'}`}>
                            {shift.startTime}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase font-medium">{shift.type}</div>
                    </div>
                </div>
                
                {isToday && shift.status !== 'Completed' && (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        {shift.status === 'In Progress' ? (
                            <button 
                                onClick={() => handleStatusChange(shift.id, 'Completed')}
                                className="bg-red-600 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center hover:bg-red-700"
                            >
                                <Square size={16} className="mr-2 fill-current" /> Stop Shift
                            </button>
                        ) : (
                            <button 
                                onClick={() => handleStatusChange(shift.id, 'In Progress')}
                                className="bg-emerald-600 text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center hover:bg-emerald-700"
                            >
                                <Play size={16} className="mr-2 fill-current" /> Start Shift
                            </button>
                        )}
                        <button 
                            onClick={() => setSelectedClient(client || null)}
                            className="bg-slate-100 text-slate-700 py-2 rounded-lg text-sm font-bold hover:bg-slate-200"
                        >
                            View Care Plan
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-slate-100 flex justify-center font-sans">
            <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col pb-20">
                
                {/* --- HEADER --- */}
                <div className="bg-slate-900 text-white p-6 pt-8 rounded-b-[2rem] shadow-lg sticky top-0 z-20">
                    <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-sm font-bold border-2 border-white/20">
                                {currentUser.firstName[0]}{currentUser.lastName[0]}
                            </div>
                            <div>
                                <h1 className="font-bold text-lg leading-tight">{currentUser.firstName}</h1>
                                <p className="text-xs text-slate-400">{currentUser.role}</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={handleCallOffice} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                                <Phone size={18} />
                            </button>
                            <button className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors relative">
                                <Bell size={18} />
                                <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border border-slate-900"></span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* --- TAB CONTENT --- */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
                    
                    {/* 1. HOME TAB */}
                    {activeTab === 'home' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            {/* Next Shift Card */}
                            <div>
                                <div className="flex justify-between items-end mb-3 px-1">
                                    <h2 className="font-bold text-slate-800 text-lg">Up Next</h2>
                                    {nextShift && <span className="text-xs text-slate-500">{new Date(nextShift.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</span>}
                                </div>
                                {activeShift ? (
                                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl shadow-sm relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-3 opacity-10"><Clock size={100} /></div>
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-2 mb-2 text-emerald-700 font-bold text-xs uppercase tracking-wide">
                                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Shift in Progress
                                            </div>
                                            <ShiftCard shift={activeShift} isToday={true} />
                                        </div>
                                    </div>
                                ) : nextShift ? (
                                    <ShiftCard shift={nextShift} isToday={nextShift.date === today} />
                                ) : (
                                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center text-slate-400">
                                        <Briefcase size={32} className="mx-auto mb-2 opacity-50" />
                                        <p className="text-sm">No upcoming shifts scheduled.</p>
                                    </div>
                                )}
                            </div>

                            {/* Announcements (Live from Mock Data) */}
                            <div>
                                <h2 className="font-bold text-slate-800 text-lg mb-3 px-1 flex items-center">
                                    <Megaphone size={18} className="mr-2 text-red-500"/> Announcements
                                </h2>
                                <div className="space-y-3">
                                    {relevantAnnouncements.map(ann => (
                                        <div 
                                            key={ann.id} 
                                            className={`p-4 rounded-xl border shadow-sm flex flex-col gap-2 ${
                                                ann.type === 'Opportunity' 
                                                ? 'bg-emerald-50 border-emerald-200 ring-1 ring-emerald-100' 
                                                : 'bg-white border-slate-100'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className={`font-bold text-sm ${ann.type === 'Opportunity' ? 'text-emerald-900' : 'text-slate-800'}`}>{ann.title}</h3>
                                                    <span className="text-[10px] text-slate-400">{ann.date} • {ann.author}</span>
                                                </div>
                                                {ann.type === 'Opportunity' && (
                                                    <span className="bg-emerald-200 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded uppercase">Opportunity</span>
                                                )}
                                            </div>
                                            <p className={`text-xs mt-1 ${ann.type === 'Opportunity' ? 'text-emerald-800' : 'text-slate-500'}`}>{ann.content}</p>
                                            
                                            {/* Location Tag */}
                                            {ann.locationLabel && (
                                                <div className="flex items-center text-xs font-bold text-slate-600 mt-2 bg-white/50 p-1.5 rounded border border-slate-200 w-fit">
                                                    <MapPin size={12} className="mr-1 text-red-500" />
                                                    {ann.locationLabel}
                                                </div>
                                            )}

                                            {/* Accept Button for Opportunities */}
                                            {ann.type === 'Opportunity' && (
                                                <button 
                                                    onClick={() => handleAcceptOpportunity(ann.id)}
                                                    className="mt-2 w-full bg-emerald-600 text-white py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center justify-center shadow-sm transition-colors"
                                                >
                                                    <CheckCircle size={14} className="mr-2" /> I Can Cover This
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {relevantAnnouncements.length === 0 && (
                                        <div className="text-center py-6 text-slate-400 text-xs">No new announcements.</div>
                                    )}
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="grid grid-cols-2 gap-3">
                                <button className="bg-purple-50 p-4 rounded-xl text-center hover:bg-purple-100 transition-colors border border-purple-100">
                                    <Calendar className="mx-auto text-purple-600 mb-2" size={24} />
                                    <span className="text-xs font-bold text-purple-900 block">Request Leave</span>
                                </button>
                                <button className="bg-amber-50 p-4 rounded-xl text-center hover:bg-amber-100 transition-colors border border-amber-100">
                                    <AlertTriangle className="mx-auto text-amber-600 mb-2" size={24} />
                                    <span className="text-xs font-bold text-amber-900 block">Report Incident</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* 2. SCHEDULE TAB */}
                    {activeTab === 'schedule' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            
                            {/* Availability Card */}
                            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="font-bold text-slate-800 text-sm flex items-center"><RotateCcw size={16} className="mr-2 text-blue-600"/> Recurring Availability</h3>
                                    <button onClick={() => setIsAvailabilityModalOpen(true)} className="text-blue-600 text-xs font-bold hover:underline">Edit</button>
                                </div>
                                <div className="space-y-2">
                                    {currentUser.availability.map((a, i) => (
                                        <div key={i} className="flex justify-between items-center text-xs">
                                            <span className="text-slate-500 font-medium w-24">{a.day}</span>
                                            {a.isAvailable ? (
                                                <span className="font-mono font-bold text-slate-700 bg-slate-50 px-2 py-0.5 rounded">{a.startTime} - {a.endTime}</span>
                                            ) : (
                                                <span className="text-slate-400 italic">Off</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <h2 className="font-bold text-slate-800 text-lg px-1">Upcoming Shifts</h2>
                            
                            {/* Date Selector Mock */}
                            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                                {Array.from({length: 7}).map((_, i) => {
                                    const d = new Date(); d.setDate(d.getDate() + i);
                                    const isToday = i === 0;
                                    return (
                                        <div key={i} className={`flex flex-col items-center justify-center min-w-[3.5rem] h-16 rounded-xl border transition-colors ${isToday ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}>
                                            <span className="text-[10px] font-bold uppercase">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                                            <span className="text-lg font-bold">{d.getDate()}</span>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="space-y-4">
                                {upcomingShifts.length > 0 ? upcomingShifts.map(shift => (
                                    <div key={shift.id}>
                                        <div className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider pl-1">
                                            {new Date(shift.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                                        </div>
                                        <ShiftCard shift={shift} isToday={shift.date === today} />
                                    </div>
                                )) : (
                                    <div className="text-center py-10 text-slate-400">
                                        <Calendar size={32} className="mx-auto mb-2 opacity-50" />
                                        <p>No upcoming shifts.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 3. CLIENTS TAB */}
                    {activeTab === 'clients' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                            <h2 className="font-bold text-slate-800 text-lg px-1">Assigned Clients</h2>
                            <div className="space-y-3">
                                {assignedClients.map(client => (
                                    <div 
                                        key={client.id} 
                                        onClick={() => setSelectedClient(client)}
                                        className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between active:scale-95 transition-transform"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-lg">
                                                {client.firstName[0]}{client.lastName[0]}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800">{client.firstName} {client.lastName}</div>
                                                <div className="text-xs text-slate-500">{client.city}</div>
                                            </div>
                                        </div>
                                        <ChevronRight size={20} className="text-slate-300" />
                                    </div>
                                ))}
                                {assignedClients.length === 0 && <p className="text-center text-slate-400 text-sm py-8">No assigned clients.</p>}
                            </div>
                        </div>
                    )}

                    {/* 4. RESOURCES TAB */}
                    {activeTab === 'resources' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <h2 className="font-bold text-slate-800 text-lg px-1">Document Centre</h2>
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                <div className="p-4 border-b border-slate-100 bg-slate-50/50 font-bold text-sm text-slate-700">Staff Handbook & Policies</div>
                                <div className="divide-y divide-slate-100">
                                    {mockCompanyDocs.filter(d => d.visibility === 'Staff' || d.visibility === 'Public').slice(0, 5).map(doc => (
                                        <div key={doc.id} className="p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <FileText size={20} className="text-slate-400 shrink-0" />
                                                <div className="truncate">
                                                    <div className="text-sm font-medium text-slate-800 truncate">{doc.title}</div>
                                                    <div className="text-[10px] text-slate-500">{doc.category}</div>
                                                </div>
                                            </div>
                                            <button className="text-blue-600 font-bold text-xs">View</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 5. PROFILE TAB */}
                    {activeTab === 'profile' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                                <div className="w-24 h-24 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-slate-500 border-4 border-white shadow-lg">
                                    {currentUser.firstName[0]}{currentUser.lastName[0]}
                                </div>
                                <h2 className="text-xl font-bold text-slate-800">{currentUser.firstName} {currentUser.lastName}</h2>
                                <p className="text-slate-500 text-sm">{currentUser.role}</p>
                                <p className="text-slate-400 text-xs mt-1">{currentUser.email}</p>
                            </div>

                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                <div className="p-4 flex items-center justify-between border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <ShieldCheck size={20} className="text-slate-400" />
                                        <span className="text-sm font-medium text-slate-700">Compliance Status</span>
                                    </div>
                                    <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${complianceStatus === 'Compliant' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                        {complianceStatus}
                                    </span>
                                </div>
                                <div className="p-4 flex items-center justify-between border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <Clock size={20} className="text-slate-400" />
                                        <span className="text-sm font-medium text-slate-700">Hours This Month</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-800">142h</span>
                                </div>
                            </div>

                            <button className="w-full bg-slate-200 text-slate-600 py-3 rounded-xl font-bold text-sm flex items-center justify-center hover:bg-slate-300 transition-colors">
                                <LogOut size={18} className="mr-2" /> Sign Out
                            </button>
                            
                            <div className="text-center text-[10px] text-slate-400 pt-4">
                                Version 2.4.0 • Angels Nursing Care S.L.
                            </div>
                        </div>
                    )}
                </div>

                {/* --- BOTTOM NAV --- */}
                <div className="bg-white border-t border-slate-200 fixed bottom-0 w-full max-w-md pb-safe-area shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30">
                    <div className="flex justify-around items-center h-16">
                        {[
                            { id: 'home', icon: Home, label: 'Home' },
                            { id: 'schedule', icon: Calendar, label: 'Schedule' },
                            { id: 'clients', icon: Users, label: 'Clients' },
                            { id: 'resources', icon: FileText, label: 'Docs' },
                            { id: 'profile', icon: User, label: 'Profile' }
                        ].map(item => (
                            <button 
                                key={item.id}
                                onClick={() => setActiveTab(item.id as any)}
                                className={`flex flex-col items-center justify-center w-full h-full transition-all duration-200 ${activeTab === item.id ? 'text-red-600' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} className={`mb-1 transition-transform ${activeTab === item.id ? 'scale-110' : ''}`} />
                                <span className="text-[10px] font-medium">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- MODALS --- */}

                {/* CLIENT BRIEF MODAL */}
                <Modal isOpen={!!selectedClient} onClose={() => setSelectedClient(null)} title="Care Brief" size="full">
                    {selectedClient && (
                        <div className="space-y-6 pb-20">
                            {/* Map / Location Header */}
                            <div className="bg-slate-100 rounded-xl h-32 flex items-center justify-center border border-slate-200 relative overflow-hidden mb-4">
                                <div className="absolute inset-0 opacity-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg')] bg-cover"></div>
                                <div className="z-10 text-center">
                                    <MapPin size={24} className="text-red-600 mx-auto mb-1" />
                                    <p className="text-xs font-bold text-slate-600">Tap to open Maps</p>
                                </div>
                            </div>

                            {/* Key Info */}
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="text-xl font-bold text-slate-800 mb-1">{selectedClient.firstName} {selectedClient.lastName}</h3>
                                <p className="text-sm text-slate-500 mb-4">{selectedClient.address}, {selectedClient.city}</p>
                                
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="text-xs text-slate-400 uppercase font-bold mb-1">Entry Code</div>
                                        <div className="font-mono text-lg font-bold text-slate-800 tracking-widest">{selectedClient.keySafeCode || 'N/A'}</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <div className="text-xs text-slate-400 uppercase font-bold mb-1">DNR Status</div>
                                        <div className={`font-bold ${selectedClient.dnrStatus ? 'text-red-600' : 'text-slate-800'}`}>
                                            {selectedClient.dnrStatus ? 'YES' : 'No'}
                                        </div>
                                    </div>
                                </div>
                                
                                {selectedClient.accessInstructions && (
                                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-800">
                                        <strong>Access Note:</strong> {selectedClient.accessInstructions}
                                    </div>
                                )}
                            </div>

                            {/* Care Tasks */}
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <div className="p-4 border-b border-slate-100 bg-slate-50/50 font-bold text-slate-700">Care Plan Tasks</div>
                                <div className="divide-y divide-slate-100">
                                    {(selectedClient.careTasks || []).map(task => (
                                        <div key={task.id} className="p-4 flex items-start gap-3">
                                            <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center ${task.mandatory ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-300 text-slate-300'}`}>
                                                {task.mandatory && <AlertTriangle size={12} />}
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-slate-800">{task.description}</div>
                                                <div className="text-xs text-slate-500">{task.frequency}</div>
                                            </div>
                                        </div>
                                    ))}
                                    {(selectedClient.careTasks || []).length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No specific tasks listed.</div>}
                                </div>
                            </div>

                            {/* Emergency Contacts */}
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <h4 className="font-bold text-slate-800 mb-3">Emergency Contacts</h4>
                                <div className="space-y-3">
                                    {selectedClient.emergencyContacts.map((ec, i) => (
                                        <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                                            <div>
                                                <div className="font-bold text-sm text-slate-800">{ec.name}</div>
                                                <div className="text-xs text-slate-500">{ec.relationship}</div>
                                            </div>
                                            <a href={`tel:${ec.phone}`} className="bg-white p-2 rounded-full border border-slate-200 text-green-600 shadow-sm">
                                                <Phone size={16} />
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </Modal>

                {/* AVAILABILITY MODAL */}
                <Modal isOpen={isAvailabilityModalOpen} onClose={() => setIsAvailabilityModalOpen(false)} title="My Standard Availability">
                    <div className="space-y-4">
                        <p className="text-xs text-slate-500 mb-4">Set your standard working hours. Toggle days off if you are unavailable.</p>
                        
                        <div className="space-y-3">
                            {availability.map((slot) => (
                                <div key={slot.day} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                                    <div className="flex items-center gap-3">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" checked={slot.isAvailable} onChange={(e) => updateAvailability(slot.day, 'isAvailable', e.target.checked)} />
                                            <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                        </label>
                                        <span className={`text-sm font-bold w-20 ${slot.isAvailable ? 'text-slate-800' : 'text-slate-400'}`}>{slot.day}</span>
                                    </div>
                                    
                                    {slot.isAvailable ? (
                                        <div className="flex gap-2">
                                            <input type="time" className="text-xs border rounded p-1" value={slot.startTime} onChange={(e) => updateAvailability(slot.day, 'startTime', e.target.value)} />
                                            <span className="text-slate-400">-</span>
                                            <input type="time" className="text-xs border rounded p-1" value={slot.endTime} onChange={(e) => updateAvailability(slot.day, 'endTime', e.target.value)} />
                                        </div>
                                    ) : (
                                        <span className="text-xs text-slate-400 font-medium px-4">Unavailable</span>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                            <button onClick={() => setIsAvailabilityModalOpen(false)} className="px-4 py-2 text-sm text-slate-600 font-bold bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                            <button onClick={saveAvailability} className="px-6 py-2 text-sm text-white font-bold bg-blue-600 rounded-lg hover:bg-blue-700">Save Changes</button>
                        </div>
                    </div>
                </Modal>

            </div>
        </div>
    );
};

export default StaffPortal;
