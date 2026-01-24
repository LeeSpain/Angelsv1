import React, { useState, useEffect } from 'react';
import { Conversation, Staff, Client } from '../types';
import { api } from '../services/api';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';
import ContextPanel from '../components/messages/ContextPanel';
import Modal from '../components/Modal';
import { Loader2, MessageSquare, User, Briefcase, Plus, Search, Filter, MessageCircle, UserPlus, Info, Send } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Messages: React.FC = () => {
    const { t } = useLanguage();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [filter, setFilter] = useState<'all' | 'client' | 'direct' | 'teams'>('all');
    const [loading, setLoading] = useState(true);

    // New Chat State
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [newChatType, setNewChatType] = useState<'DM' | 'CLIENT'>('DM');
    const [recipientId, setRecipientId] = useState('');
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [clientList, setClientList] = useState<Client[]>([]);

    useEffect(() => {
        loadConversations();
    }, [filter]);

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
        setLoading(true);
        try {
            const data = await api.messages.listConversations(filter === 'all' ? undefined : filter);
            setConversations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectConversation = async (conv: Conversation) => {
        setSelectedConversation(conv);
        const updated = conversations.map(c => c.id === conv.id ? { ...c, unreadCount: 0, hasUrgentUnread: false } : c);
        setConversations(updated);
        await api.messages.markRead(conv.id);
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
                    <p className="text-slate-500 text-sm mt-1">Internal Team & Client Channels</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setIsNewChatOpen(true)}
                        className="bg-red-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center hover:bg-red-700 shadow-md transition-all active:scale-95"
                    >
                        <Plus size={18} className="mr-2" /> New Message
                    </button>
                </div>
            </div>

            {/* MAIN MESSAGING CONTAINER - Sized to match dashboard area */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex h-[calc(100vh-220px)] relative">
                
                {/* LEFT CONVERSATION LIST */}
                <div className={`
                    w-full md:w-[380px] border-r border-slate-200 flex flex-col shrink-0 bg-white z-10 transition-all absolute md:relative inset-0
                    ${selectedConversation ? 'hidden md:flex' : 'flex'}
                `}>
                    <ConversationList 
                        conversations={conversations}
                        onSelect={handleSelectConversation}
                        selectedId={selectedConversation?.id}
                        filter={filter}
                        onFilterChange={setFilter}
                        loading={loading}
                    />
                </div>

                {/* MIDDLE CHAT WINDOW */}
                <div className={`
                    flex-1 flex flex-col bg-slate-50/50 min-w-0 relative w-full
                    ${!selectedConversation ? 'hidden md:flex' : 'flex'}
                `}>
                    {selectedConversation ? (
                        <ChatWindow 
                            conversation={selectedConversation} 
                            onBack={() => setSelectedConversation(null)} 
                        />
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                            <div className="w-20 h-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mb-8 text-slate-200 border border-slate-100">
                                <MessageSquare size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Select a Conversation</h3>
                            <p className="text-slate-500 text-sm max-w-xs leading-relaxed">Choose a team member or client channel to start communicating.</p>
                        </div>
                    )}
                </div>

                {/* RIGHT CONTEXT PANEL */}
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