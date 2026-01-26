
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
    ClipboardList, AlertTriangle, X, CheckCircle2, Compass, BookOpen, Sparkles,
    Target, LayoutList, TrendingUp, Landmark, BrainCircuit, Lightbulb
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';

const Messages: React.FC = () => {
    const { t, language } = useLanguage();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<'inbox' | 'notifications'>('inbox');
    const [aiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    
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

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            
            {/* --- COMMAND HEADER --- */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Communications Hub</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • Secure Messaging
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200 shadow-inner">
                        <button 
                            onClick={() => { setViewMode('inbox'); setSelectedNotification(null); }}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${viewMode === 'inbox' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <MessageSquare size={14} /> Inbox
                        </button>
                        <button 
                            onClick={() => { setViewMode('notifications'); setSelectedConversation(null); }}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 relative ${viewMode === 'notifications' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <Bell size={14} /> Alerts
                            {notifications.filter(n => !n.isRead).length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[8px] flex items-center justify-center rounded-full border-2 border-white font-black">
                                    {notifications.filter(n => !n.isRead).length}
                                </span>
                            )}
                        </button>
                    </div>

                    <button 
                        onClick={() => setIsNewChatOpen(true)}
                        className="bg-red-600 hover:bg-slate-950 text-white px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-red-100 flex items-center transition-all active:scale-95"
                    >
                        <Plus size={16} className="mr-2" /> New Comms
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* LIST PANEL */}
                <div className="w-full md:w-96 border-r border-slate-200 bg-white flex flex-col shrink-0">
                    <ConversationList 
                        conversations={conversations} 
                        onSelect={handleSelectConversation}
                        selectedId={selectedConversation?.id}
                        filter={messageFilter}
                        onFilterChange={setMessageFilter}
                        loading={loadingMessages}
                    />
                </div>

                {/* MAIN CHAT AREA */}
                <div className="flex-1 bg-slate-50/50 flex flex-col min-w-0">
                    {selectedConversation ? (
                        <div className="flex-1 flex overflow-hidden">
                            <div className="flex-1 flex flex-col min-w-0">
                                <ChatWindow 
                                    conversation={selectedConversation} 
                                    onBack={() => setSelectedConversation(null)} 
                                />
                            </div>
                            <div className="hidden xl:block w-80 border-l border-slate-200 bg-white">
                                <ContextPanel conversation={selectedConversation} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                            <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-3xl flex items-center justify-center mb-8 border border-slate-100">
                                <MessageSquare size={48} strokeWidth={1.5} className="text-slate-200" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Command Inbox</h3>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2 max-w-xs leading-loose">
                                Select a clinical thread or team channel from the directory to resume communications.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} title="Initialize Secure Channel">
                <div className="space-y-6">
                    <div className="flex p-1 bg-slate-100 rounded-2xl">
                        <button onClick={() => setNewChatType('DM')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${newChatType === 'DM' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>Direct Message</button>
                        <button onClick={() => setNewChatType('CLIENT')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${newChatType === 'CLIENT' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>Patient Thread</button>
                    </div>
                    
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Recipient Professional</label>
                        <select 
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:border-red-500 transition-all"
                            value={recipientId}
                            onChange={e => setRecipientId(e.target.value)}
                        >
                            <option value="">-- Select Recipient --</option>
                            {newChatType === 'DM' ? staffList.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>) : clientList.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                        </select>
                    </div>

                    <button disabled={!recipientId} className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:bg-red-600 transition-all active:scale-95 disabled:opacity-50">Create Channel & Sync</button>
                </div>
            </Modal>
        </div>
    );
};

export default Messages;
