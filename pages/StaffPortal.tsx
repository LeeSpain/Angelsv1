
import React, { useState } from 'react';
import { 
    Calendar, MapPin, Clock, CheckCircle, User, ArrowLeft, 
    LogOut, Bell, ChevronRight, Navigation, Phone, Play, Square
} from 'lucide-react';
import { mockStaff, mockShifts, mockClients } from '../services/mockData';
import { Shift } from '../types';

const StaffPortal: React.FC = () => {
    const currentUser = mockStaff.find(s => s.id === 's1') || mockStaff[0];
    const [activeTab, setActiveTab] = useState<'shifts' | 'profile'>('shifts');
    
    // Local state for shifts to simulate updates
    const [myShifts, setMyShifts] = useState<Shift[]>(
        mockShifts.filter(s => s.staffId === currentUser.id)
    );
    
    const upcomingShifts = myShifts.filter(s => s.status === 'Scheduled').sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const activeShift = myShifts.find(s => s.status === 'In Progress');
    const today = new Date().toISOString().split('T')[0];
    const todaysShift = activeShift || upcomingShifts.find(s => s.date === today);

    const handleStatusChange = (shiftId: string, newStatus: 'In Progress' | 'Completed') => {
        // 1. Update local state so UI reflects change
        setMyShifts(prev => prev.map(s => s.id === shiftId ? { ...s, status: newStatus } : s));
        
        // 2. Update Global Mock Data (so Admin sees it in Billing)
        // In a real app, this would be an API call.
        const globalShiftIndex = mockShifts.findIndex(s => s.id === shiftId);
        if (globalShiftIndex !== -1) {
             mockShifts[globalShiftIndex].status = newStatus;
        }

        alert(`Shift marked as ${newStatus}. Syncing with HQ...`);
    };

    return (
        <div className="min-h-screen bg-slate-100 flex justify-center">
            {/* Mobile Container */}
            <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col">
                
                {/* Header */}
                <div className="bg-red-600 text-white p-6 pb-12 rounded-b-[2.5rem] shadow-lg relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-red-100 text-sm">Welcome back,</p>
                            <h1 className="text-2xl font-bold">{currentUser.firstName}</h1>
                        </div>
                        <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm relative">
                            <Bell size={20} />
                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full border-2 border-red-600"></span>
                        </div>
                    </div>
                    
                    {/* Active/Next Shift Card */}
                    {todaysShift ? (
                        <div className="bg-white text-slate-800 p-4 rounded-xl shadow-lg animate-in slide-in-from-bottom-4">
                            <div className="flex justify-between items-center mb-3">
                                <span className={`text-xs font-bold uppercase px-2 py-1 rounded ${todaysShift.status === 'In Progress' ? 'bg-green-100 text-green-700 animate-pulse' : 'bg-red-50 text-red-600'}`}>
                                    {todaysShift.status === 'In Progress' ? '🟢 Live Shift' : 'Next Shift • Today'}
                                </span>
                                <span className="text-xs font-mono text-slate-500">{todaysShift.startTime} - {todaysShift.endTime}</span>
                            </div>
                            <h3 className="font-bold text-lg mb-1">
                                {mockClients.find(c => c.id === todaysShift.clientId)?.firstName} {mockClients.find(c => c.id === todaysShift.clientId)?.lastName}
                            </h3>
                            <div className="flex items-center text-slate-500 text-sm mb-4">
                                <MapPin size={14} className="mr-1" /> 
                                {mockClients.find(c => c.id === todaysShift.clientId)?.city}
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                {todaysShift.status === 'Scheduled' ? (
                                    <button 
                                        onClick={() => handleStatusChange(todaysShift.id, 'In Progress')}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg text-sm font-bold flex items-center justify-center transition-colors shadow-md"
                                    >
                                        <Play size={16} className="mr-2 fill-current" /> Clock In
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => handleStatusChange(todaysShift.id, 'Completed')}
                                        className="bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg text-sm font-bold flex items-center justify-center transition-colors shadow-md"
                                    >
                                        <Square size={16} className="mr-2 fill-current" /> Clock Out
                                    </button>
                                )}
                                
                                <button className="bg-slate-100 text-slate-700 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center hover:bg-slate-200">
                                    <Navigation size={16} className="mr-1" /> Map
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white/10 text-white p-4 rounded-xl border border-white/20">
                            <p className="text-sm">No shifts scheduled for today. Enjoy your day off!</p>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 p-6 space-y-6 -mt-4 overflow-y-auto">
                    {activeTab === 'shifts' && (
                        <>
                            <div>
                                <h2 className="font-bold text-slate-800 mb-3 flex items-center">
                                    <Calendar size={18} className="mr-2 text-red-500" /> This Week
                                </h2>
                                <div className="space-y-3">
                                    {upcomingShifts.map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        return (
                                            <div key={shift.id} className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm flex justify-between items-center">
                                                <div>
                                                    <div className="font-bold text-slate-800">{client?.firstName} {client?.lastName}</div>
                                                    <div className="text-xs text-slate-500 flex items-center mt-1">
                                                        <Clock size={12} className="mr-1" /> {shift.date} • {shift.startTime}
                                                    </div>
                                                </div>
                                                <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-medium">
                                                    {shift.type === 'Visit' ? '1h Visit' : shift.type}
                                                </span>
                                            </div>
                                        );
                                    })}
                                    {upcomingShifts.length === 0 && <p className="text-slate-400 text-sm italic">No upcoming shifts.</p>}
                                </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <h3 className="font-bold text-blue-900 text-sm mb-1">Support</h3>
                                <div className="grid grid-cols-2 gap-3 mt-3">
                                    <button className="bg-white py-3 rounded-lg text-xs font-medium text-blue-700 shadow-sm">Request Leave</button>
                                    <button className="bg-white py-3 rounded-lg text-xs font-medium text-blue-700 shadow-sm">Report Incident</button>
                                </div>
                            </div>
                        </>
                    )}
                    
                    {/* Profile Tab content remains same */}
                    {activeTab === 'profile' && (
                        <div className="space-y-4">
                             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center">
                                 <div className="w-20 h-20 bg-slate-200 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-slate-500">
                                     {currentUser.firstName[0]}{currentUser.lastName[0]}
                                 </div>
                                 <h2 className="font-bold text-lg">{currentUser.firstName} {currentUser.lastName}</h2>
                                 <p className="text-slate-500 text-sm">{currentUser.role}</p>
                             </div>
                             
                             <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                                 <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                                     <span className="text-sm font-medium">Compliance Status</span>
                                     <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-bold">Valid</span>
                                 </div>
                                 <div className="p-4 flex items-center justify-between">
                                     <span className="text-sm font-medium">Total Hours (Oct)</span>
                                     <span className="text-sm font-bold">142h</span>
                                 </div>
                             </div>

                             <button className="w-full bg-slate-200 text-slate-600 py-3 rounded-xl font-medium flex items-center justify-center">
                                 <LogOut size={18} className="mr-2" /> Sign Out
                             </button>
                        </div>
                    )}
                </div>

                {/* Bottom Nav */}
                <div className="bg-white border-t border-slate-200 p-2 grid grid-cols-2 sticky bottom-0 pb-6">
                    <button 
                        onClick={() => setActiveTab('shifts')}
                        className={`flex flex-col items-center p-2 rounded-lg transition-colors ${activeTab === 'shifts' ? 'text-red-600' : 'text-slate-400'}`}
                    >
                        <Calendar size={24} />
                        <span className="text-[10px] font-medium mt-1">Roster</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('profile')}
                        className={`flex flex-col items-center p-2 rounded-lg transition-colors ${activeTab === 'profile' ? 'text-red-600' : 'text-slate-400'}`}
                    >
                        <User size={24} />
                        <span className="text-[10px] font-medium mt-1">Profile</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StaffPortal;
