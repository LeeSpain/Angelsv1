
import React, { useState, useEffect } from 'react';
import { Conversation, Staff, Client } from '../types';
import { api } from '../services/api';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';
import ContextPanel from '../components/messages/ContextPanel';
import Modal from '../components/Modal';
import { Loader2, MessageSquare, User, Briefcase } from 'lucide-react';

const Messages: React.FC = () => {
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

    // Pre-load lists for the modal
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
            const data = await api.messages.listConversations(filter);
            setConversations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectConversation = async (conv: Conversation) => {
        setSelectedConversation(conv);
        // Mark as read locally and remotely
        const updated = conversations.map(c => c.id === conv.id ? { ...c, unreadCount: 0, hasUrgentUnread: false } : c);
        setConversations(updated);
        await api.messages.markRead(conv.id);
    };

    const handleCreateChat = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!recipientId) return;

        // 1. Check if conversation already exists (Simple check)
        const existing = conversations.find(c => {
            if (newChatType === 'CLIENT') return c.clientId === recipientId;
            // For DM, finding by title matches roughly for this mock. In real app, check participant IDs.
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

        // 2. Create New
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
                participantIds: [recipientId] // In real app, this maps to user IDs
            });

            // 3. Refresh and Select
            const freshList = await api.messages.listConversations(filter);
            setConversations(freshList);
            const created = freshList.find(c => c.id === newConvo.id);
            if (created) setSelectedConversation(created);
            
            setIsNewChatOpen(false);
            setRecipientId('');
        } catch (error) {
            alert("Failed to create conversation");
        }
    };

    return (
        <div className="h-[calc(100vh-100px)] md:h-[calc(100vh-120px)] flex bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm relative">
            {/* Left Sidebar (Conversation List) */}
            <div className={`
                w-full md:w-80 border-r border-slate-200 flex flex-col shrink-0 bg-white z-10 transition-all absolute md:relative inset-0
                ${selectedConversation ? 'hidden md:flex' : 'flex'}
            `}>
                <ConversationList 
                    conversations={conversations}
                    onSelect={handleSelectConversation}
                    selectedId={selectedConversation?.id}
                    filter={filter}
                    onFilterChange={setFilter}
                    loading={loading}
                    onNewChat={() => setIsNewChatOpen(true)}
                />
            </div>

            {/* Middle Chat Window */}
            <div className={`
                flex-1 flex flex-col bg-slate-50 min-w-0 relative w-full
                ${!selectedConversation ? 'hidden md:flex' : 'flex'}
            `}>
                {selectedConversation ? (
                    <ChatWindow 
                        conversation={selectedConversation} 
                        onBack={() => setSelectedConversation(null)} 
                    />
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 p-6 text-center">
                        <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                            <MessageSquare size={32} className="text-slate-300" />
                        </div>
                        <div className="max-w-xs">
                            <p className="text-lg font-bold text-slate-700 mb-2">Select a Conversation</p>
                            <p className="text-sm">Choose from the list to start chatting with your team or about a client.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Context Panel (Only if Client Thread) - Hidden on Mobile */}
            {selectedConversation && selectedConversation.type === 'CLIENT' && (
                <div className="w-80 border-l border-slate-200 bg-white hidden xl:block shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-20">
                    <ContextPanel conversation={selectedConversation} />
                </div>
            )}

            {/* New Chat Modal */}
            <Modal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} title="New Message">
                <form onSubmit={handleCreateChat} className="space-y-6">
                    {/* Type Selector */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => { setNewChatType('DM'); setRecipientId(''); }}
                            className={`p-4 rounded-xl border-2 text-center transition-all flex flex-col items-center ${
                                newChatType === 'DM' 
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <User size={24} className="mb-2" />
                            <span className="text-sm font-bold">Staff Direct Message</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setNewChatType('CLIENT'); setRecipientId(''); }}
                            className={`p-4 rounded-xl border-2 text-center transition-all flex flex-col items-center ${
                                newChatType === 'CLIENT' 
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <Briefcase size={24} className="mb-2" />
                            <span className="text-sm font-bold">Client Channel</span>
                        </button>
                    </div>

                    {/* Recipient Selector */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                            {newChatType === 'DM' ? 'Select Team Member' : 'Select Client'}
                        </label>
                        <select 
                            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={recipientId}
                            onChange={(e) => setRecipientId(e.target.value)}
                            required
                        >
                            <option value="" disabled>-- Select --</option>
                            {newChatType === 'DM' ? (
                                staffList.map(s => (
                                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.role})</option>
                                ))
                            ) : (
                                clientList.map(c => (
                                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                                ))
                            )}
                        </select>
                    </div>

                    {/* Footer */}
                    <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsNewChatOpen(false)}
                            className="px-4 py-2 text-slate-500 hover:text-slate-700 font-bold text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={!recipientId}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            Start Conversation
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Messages;
