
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
import DashboardPage from '../components/dashboard/DashboardPage';

const Messages: React.FC = () => {
    const { t, language } = useLanguage();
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

    return (
        <DashboardPage 
            title="Communications Hub" 
            subtitle="Secure Clinical Messaging & System Alerts"
            actions={
                <div className="flex items-center gap-3">
                    <div className="flex p-1 bg-muted rounded-lg border">
                        <button 
                            onClick={() => { setViewMode('inbox'); setSelectedNotification(null); }}
                            className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${viewMode === 'inbox' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <MessageSquare className="h-3.5 w-3.5" /> Inbox
                        </button>
                        <button 
                            onClick={() => { setViewMode('notifications'); setSelectedConversation(null); }}
                            className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 relative ${viewMode === 'notifications' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <Bell className="h-3.5 w-3.5" /> Alerts
                        </button>
                    </div>

                    <button 
                        onClick={() => setIsNewChatOpen(true)}
                        className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center"
                    >
                        <Plus className="h-4 w-4 mr-2" /> New Comms
                    </button>
                </div>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
                {/* LIST PANEL */}
                <div className="w-full md:w-80 border-r flex flex-col shrink-0">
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
                <div className="flex-1 bg-muted/10 flex flex-col min-w-0">
                    {selectedConversation ? (
                        <div className="flex-1 flex overflow-hidden">
                            <div className="flex-1 flex flex-col min-w-0">
                                <ChatWindow 
                                    conversation={selectedConversation} 
                                    onBack={() => setSelectedConversation(null)} 
                                />
                            </div>
                            <div className="hidden xl:block w-72 border-l bg-card">
                                <ContextPanel conversation={selectedConversation} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                            <MessageSquare className="h-12 w-12 text-muted mb-4" />
                            <h3 className="text-lg font-semibold">Secure Messaging</h3>
                            <p className="text-sm text-muted-foreground max-w-xs mt-2">
                                Select a clinical thread or team channel from the left to resume communications.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} title="Initialize Secure Channel">
                <div className="space-y-6">
                    <div className="flex p-1 bg-muted rounded-lg border">
                        <button onClick={() => setNewChatType('DM')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${newChatType === 'DM' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}>Direct Message</button>
                        <button onClick={() => setNewChatType('CLIENT')} className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${newChatType === 'CLIENT' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}>Patient Thread</button>
                    </div>
                    
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Select Recipient</label>
                        <select 
                            className="w-full bg-background border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            value={recipientId}
                            onChange={e => setRecipientId(e.target.value)}
                        >
                            <option value="">-- Select --</option>
                            {newChatType === 'DM' ? staffList.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>) : clientList.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                        </select>
                    </div>

                    <button
                        disabled={!recipientId}
                        onClick={async () => {
                            if (!recipientId) return;
                            try {
                                const recipient = newChatType === 'DM'
                                    ? staffList.find(s => s.id === recipientId)
                                    : clientList.find(c => c.id === recipientId);
                                const newConv = await api.messages.createConversation({
                                    type: newChatType === 'DM' ? 'DIRECT' : 'CLIENT',
                                    title: recipient ? `${recipient.firstName} ${recipient.lastName}` : 'New Channel',
                                    participantIds: ['u1', recipientId],
                                    sensitivity: 'GENERAL',
                                    unreadCount: 0,
                                    hasUrgentUnread: false,
                                });
                                setConversations(prev => [newConv, ...prev]);
                                setSelectedConversation(newConv);
                                setIsNewChatOpen(false);
                                setRecipientId('');
                            } catch (error) {
                                console.error('Failed to create conversation:', error);
                            }
                        }}
                        className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm shadow-sm hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                    >
                        Create Channel
                    </button>
                </div>
            </Modal>
        </DashboardPage>
    );
};

export default Messages;
