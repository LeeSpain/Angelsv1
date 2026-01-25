
import React, { useState, useEffect } from 'react';
import { Conversation, Staff, Client, PlatformNotification } from '../types';
import { api } from '../services/api';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';
import ContextPanel from '../components/messages/ContextPanel';
import Modal from '../components/Modal';
import { 
    Loader2, MessageSquare, User, Briefcase, Plus, Search, Filter, 
    MessageCircle, UserPlus, Info, Send, Bell, ChevronRight, 
    Clock, MapPin, Mail, Phone, ExternalLink, ShieldCheck, 
    ClipboardList, AlertTriangle, X, CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

const Messages: React.FC = () => {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<'inbox' | 'notifications'>('inbox');
    
    // Messaging State
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [messageFilter, setMessageFilter] = useState<'all' | 'client' | 'direct' | 'teams'>('all');
    const [loadingMessages, setLoadingMessages] = useState(true);

    // Notifications State
    const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
    const [selectedNotification, setSelectedNotification] = useState<PlatformNotification | null>(null);
    const [loadingNotifications, setLoadingNotifications] = useState(true);

    // New Chat State
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [newChatType, setNewChatType] = useState<'DM' | 'CLIENT'>('DM');
    const [recipientId, setRecipientId] = useState('');
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [clientList, setClientList] = useState<Client[]>([]);

    useEffect(() => {
        loadConversations();
        loadNotifications();
    }, [messageFilter]);

    useEffect(() => {
        if (isNewChatOpen) {
            const loadLists = async () => {
                const s = await api.staff.list();
                const c = await api.clients.list();
                setStaffList(s);
                setClientList(c);
            };
            loadLists();
        }
    }, [isNewChatOpen]);

    const loadConversations = async () => {
        setLoadingMessages(true);
        try {
            const data = await api.messages.listConversations(messageFilter === 'all' ? undefined : messageFilter);
            setConversations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingMessages(false);
        }
    };

    const loadNotifications = async () => {
        setLoadingNotifications(true);
        try {
            const data = await api.notifications.list();
            setNotifications(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingNotifications(false);
        }
    };

    const handleSelectConversation = async (conv: Conversation) => {
        setSelectedConversation(conv);
        setSelectedNotification(null);
        const updated = conversations.map(c => c.id === conv.id ? { ...c, unreadCount: 0, hasUrgentUnread: false } : c);
        setConversations(updated);
        await api.messages.markRead(conv.id);
    };

    const handleSelectNotification = (notif: PlatformNotification) => {
        setSelectedNotification(notif);
        setSelectedConversation(null);
    };

    const handleCreateChat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!recipientId) return;

        const existing = conversations.find(c => {
            if (newChatType === 'CLIENT') return c.clientId === recipientId;
            if (newChatType === 'DM') {
                const staff = staffList.find(s => s.id === recipientId);
                return c.title === `${staff?.firstName} ${staff?.lastName}`;
            }
            return false;
        });

        if (existing) {
            handleSelectConversation(existing);
            setIsNewChatOpen(false);
            setRecipientId('');
            return;
        }

        try {
            let title = 'New Chat';
            let clientId = undefined;
            
            if (newChatType === 'DM') {
                const staff = staffList.find(s => s.id === recipientId);
                title = staff ? `${staff.firstName} ${staff.lastName}` : 'Direct Message';
            } else {
                const client = clientList.find(c => c.id === recipientId);
                title = client ? `${client.firstName} ${client.lastName}` : 'Client Chat';
                clientId = recipientId;
            }

            const newConvo = await api.messages.createConversation({
                type: newChatType,
                title,
                clientId,
                participantIds: [recipientId]
            });

            loadConversations().then(() => {
                const created = conversations.find(c => c.id === newConvo.id);
                if (created) setSelectedConversation(created);
            });
            
            setIsNewChatOpen(false);
            setRecipientId('');
        } catch (error) {
            alert("Failed to create conversation");
        }
    };

    return (
        <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
            {/* STANDARDIZED HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Messages & Comms</h1>
                    <p className="text-slate-500 text-sm mt-1">Unified channel for conversations and platform alerts.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex p-1 bg-slate-200 rounded-xl shadow-inner">
                        <button 
                            onClick={() => { setViewMode('inbox'); setSelectedNotification(null); }}
                            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${viewMode === 'inbox' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <MessageSquare size={14} /> Inbox
                        </button>
                        <button 
                            onClick={() => { setViewMode('notifications'); setSelectedConversation(null); }}
                            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 relative ${viewMode === 'notifications' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <Bell size={14} /> Notifications
                            {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[9px] flex items-center justify-center rounded-full border-2 border-slate-200 font-black">{notifications.length}</span>}
                        </button>
                    </div>
                    <button 
                        onClick={() => setIsNewChatOpen(true)}
                        className="bg-red-600 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center hover:bg-red-700 shadow-md transition-all active:scale-95"
                    >
                        <Plus size={18} className="mr-2" /> New Chat
                    </button>
                </div>
            </div>

            {/* MAIN MESSAGING CONTAINER */}
            <div className="flex-1 bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex h-[calc(100vh-220px)] relative">
                
                {/* LEFT COLUMN: LIST VIEW */}
                <div className={`
                    w-full md:w-[380px] border-r border-slate-200 flex flex-col shrink-0 bg-white z-10 transition-all absolute md:relative inset-0
                    ${(selectedConversation || selectedNotification) ? 'hidden md:flex' : 'flex'}
                `}>
                    {viewMode === 'inbox' ? (
                        <ConversationList 
                            conversations={conversations}
                            onSelect={handleSelectConversation}
                            selectedId={selectedConversation?.id}
                            filter={messageFilter}
                            onFilterChange={setMessageFilter}
                            loading={loadingMessages}
                        />
                    ) : (
                        <div className="flex flex-col h-full bg-white animate-in slide-in-from-left-4">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Bell size={14} className="text-red-500" /> Platform Alerts
                                </h3>
                            </div>
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                                {loadingNotifications ? (
                                    <div className="p-12 text-center text-slate-400 animate-pulse font-bold text-[10px] uppercase tracking-widest">Scanning Network...</div>
                                ) : notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-slate-400 opacity-30">
                                        <ShieldCheck size={32} className="mb-2" />
                                        <p className="text-xs font-black uppercase tracking-widest">Systems Optimal</p>
                                    </div>
                                ) : (
                                    notifications.map(notif => (
                                        <div 
                                            key={notif.id}
                                            onClick={() => handleSelectNotification(notif)}
                                            className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden group ${selectedNotification?.id === notif.id ? 'bg-red-50 border-red-600 shadow-lg -translate-x-1' : 'bg-white border-slate-100 hover:border-red-200'}`}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                                                    notif.type === 'LEAD' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                                                }`}>
                                                    {notif.type}
                                                </span>
                                                <span className="text-[9px] font-bold text-slate-300 uppercase">{notif.priority}</span>
                                            </div>
                                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">{notif.title}</h4>
                                            <p className="text-xs text-slate-500 line-clamp-1 mt-1 font-medium">{notif.description}</p>
                                            <div className="mt-4 flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                <div className="flex items-center gap-1.5"><Clock size={10}/> {new Date(notif.date).toLocaleDateString()}</div>
                                                <ChevronRight size={14} className={`transition-transform ${selectedNotification?.id === notif.id ? 'text-red-600 translate-x-1' : 'text-slate-300'}`} />
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN: DETAIL VIEW */}
                <div className={`
                    flex-1 flex flex-col bg-slate-50/50 min-w-0 relative w-full
                    ${(!selectedConversation && !selectedNotification) ? 'hidden md:flex' : 'flex'}
                `}>
                    {selectedConversation ? (
                        <ChatWindow 
                            conversation={selectedConversation} 
                            onBack={() => setSelectedConversation(null)} 
                        />
                    ) : selectedNotification ? (
                        <div className="flex-1 flex flex-col bg-white overflow-hidden animate-in fade-in slide-in-from-right-4">
                            <div className="p-8 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setSelectedNotification(null)} className="md:hidden p-2 text-slate-400"><X size={24}/></button>
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${selectedNotification.type === 'LEAD' ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'}`}>
                                        {selectedNotification.type === 'LEAD' ? <UserPlus size={28}/> : <Briefcase size={28}/>}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">{selectedNotification.title}</h2>
                                        <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pending Action Required</span></div>
                                    </div>
                                </div>
                                <button className="p-3 bg-slate-100 text-slate-400 rounded-2xl hover:text-red-600 transition-colors"><AlertTriangle size={20}/></button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar bg-slate-50/30">
                                {/* NOTIFICATION SUMMARY CARD */}
                                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck size={120}/></div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <div className="space-y-6">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><User size={14} className="text-red-500"/> Subject Identity</h4>
                                            <div className="space-y-4">
                                                <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Full Legal Name</label><p className="text-lg font-black text-slate-800">{selectedNotification.meta.firstName} {selectedNotification.meta.lastName}</p></div>
                                                <div className="flex gap-10">
                                                    <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Target Region</label><p className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><MapPin size={12} className="text-red-500"/> {selectedNotification.meta.region}</p></div>
                                                    <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Inquiry Date</label><p className="text-sm font-bold text-slate-700">{new Date(selectedNotification.date).toLocaleDateString()}</p></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><Phone size={14} className="text-blue-500"/> Contact Channel</h4>
                                            <div className="space-y-4">
                                                <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Primary Email</label><p className="text-sm font-bold text-slate-800 flex items-center gap-2 truncate"><Mail size={12} className="text-slate-400"/> {selectedNotification.meta.email}</p></div>
                                                <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Direct Phone</label><p className="text-sm font-bold text-slate-800 flex items-center gap-2"><Phone size={12} className="text-slate-400"/> {selectedNotification.meta.phone}</p></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-slate-50">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Submission Context / Cover Letter</h4>
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 italic text-sm text-slate-600 leading-loose">
                                            "{selectedNotification.meta.notes || selectedNotification.meta.message || 'No additional notes provided.'}"
                                        </div>
                                    </div>
                                </div>

                                {/* QUICK ACTIONS FOOTER */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {selectedNotification.type === 'LEAD' ? (
                                        <>
                                            <button 
                                                onClick={() => navigate('/clients')}
                                                className="p-8 bg-emerald-600 rounded-[2.5rem] text-white shadow-2xl hover:bg-slate-900 transition-all group flex items-center justify-between overflow-hidden"
                                            >
                                                <div className="text-left relative z-10">
                                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-200 mb-2">Clinical Pathway</p>
                                                    <h5 className="text-xl font-black uppercase tracking-tighter">Create Patient Record</h5>
                                                </div>
                                                <ChevronRight size={32} className="group-hover:translate-x-2 transition-transform" />
                                            </button>
                                            <button className="p-8 bg-white border border-slate-200 rounded-[2.5rem] text-slate-800 shadow-sm hover:border-red-500 transition-all flex items-center justify-between group">
                                                <div className="text-left">
                                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Coordination</p>
                                                    <h5 className="text-xl font-black uppercase tracking-tighter">Assign to Nurse</h5>
                                                </div>
                                                <ExternalLink size={24} className="text-slate-200 group-hover:text-red-500" />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button 
                                                onClick={() => navigate('/staff')}
                                                className="p-8 bg-indigo-600 rounded-[2.5rem] text-white shadow-2xl hover:bg-slate-900 transition-all group flex items-center justify-between overflow-hidden"
                                            >
                                                <div className="text-left relative z-10">
                                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200 mb-2">Recruitment Pipeline</p>
                                                    <h5 className="text-xl font-black uppercase tracking-tighter">Onboard Professional</h5>
                                                </div>
                                                <ChevronRight size={32} className="group-hover:translate-x-2 transition-transform" />
                                            </button>
                                            <button className="p-8 bg-white border border-slate-200 rounded-[2.5rem] text-slate-800 shadow-sm hover:border-red-500 transition-all flex items-center justify-between group">
                                                <div className="text-left">
                                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">HR Actions</p>
                                                    <h5 className="text-xl font-black uppercase tracking-tighter">Request Interview</h5>
                                                </div>
                                                <ExternalLink size={24} className="text-slate-200 group-hover:text-red-500" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-slate-50/50">
                            <div className="w-20 h-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mb-8 text-slate-200 border border-slate-100">
                                <MessageSquare size={40} />
                            </div>
                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Select a Channel</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2 max-w-xs leading-relaxed">Choose an inbox thread or platform notification to begin command review.</p>
                        </div>
                    )}
                </div>

                {/* RIGHT CONTEXT PANEL: MESSAGES ONLY */}
                {selectedConversation && selectedConversation.type === 'CLIENT' && (
                    <div className="w-80 border-l border-slate-200 bg-white hidden lg:block overflow-y-auto custom-scrollbar">
                        <ContextPanel conversation={selectedConversation} />
                    </div>
                )}
            </div>

            {/* NEW CHAT MODAL */}
            <Modal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} title="Start New Conversation">
                <form onSubmit={handleCreateChat} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => { setNewChatType('DM'); setRecipientId(''); }}
                            className={`p-5 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                                newChatType === 'DM' 
                                ? 'border-red-600 bg-red-50 text-red-700' 
                                : 'border-slate-100 text-slate-400 hover:bg-slate-50'
                            }`}
                        >
                            <User size={24} />
                            <span className="text-xs font-bold uppercase tracking-wider">Direct Message</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setNewChatType('CLIENT'); setRecipientId(''); }}
                            className={`p-5 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-2 ${
                                newChatType === 'CLIENT' 
                                ? 'border-red-600 bg-red-50 text-red-700' 
                                : 'border-slate-100 text-slate-400 hover:bg-slate-50'
                            }`}
                        >
                            <Briefcase size={24} />
                            <span className="text-xs font-bold uppercase tracking-wider">Client Channel</span>
                        </button>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">
                            {newChatType === 'DM' ? 'Select Staff Member' : 'Select Client Record'}
                        </label>
                        <select 
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-red-500/20 outline-none appearance-none"
                            value={recipientId}
                            onChange={(e) => setRecipientId(e.target.value)}
                            required
                        >
                            <option value="" disabled>-- Choose Recipient --</option>
                            {newChatType === 'DM' ? (
                                staffList.map(s => (
                                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                                ))
                            ) : (
                                clientList.map(c => (
                                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.city})</option>
                                ))
                            )}
                        </select>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button type="button" onClick={() => setIsNewChatOpen(false)} className="flex-1 px-4 py-3 text-slate-600 font-bold text-sm bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Cancel</button>
                        <button 
                            type="submit" 
                            disabled={!recipientId}
                            className="flex-[2] bg-red-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-700 disabled:opacity-50 shadow-lg shadow-red-100 flex items-center justify-center gap-2 transition-all"
                        >
                            <Send size={18} /> Initiate Comms
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Messages;
