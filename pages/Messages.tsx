
import React, { useState, useEffect } from 'react';
import { Conversation } from '../types';
import { api } from '../services/api';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';
import ContextPanel from '../components/messages/ContextPanel';
import { Loader2, MessageSquare } from 'lucide-react';

const Messages: React.FC = () => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [filter, setFilter] = useState<'all' | 'client' | 'direct' | 'teams'>('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadConversations();
    }, [filter]);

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
        // Optimistic selection update
        setSelectedConversation(conv);
        // Mark as read locally and remotely
        const updated = conversations.map(c => c.id === conv.id ? { ...c, unreadCount: 0, hasUrgentUnread: false } : c);
        setConversations(updated);
        await api.messages.markRead(conv.id);
    };

    return (
        <div className="h-[calc(100vh-100px)] flex bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {/* Left Sidebar */}
            <div className="w-80 border-r border-slate-200 flex flex-col shrink-0 bg-white z-10">
                <ConversationList 
                    conversations={conversations}
                    onSelect={handleSelectConversation}
                    selectedId={selectedConversation?.id}
                    filter={filter}
                    onFilterChange={setFilter}
                    loading={loading}
                />
            </div>

            {/* Middle Chat Window */}
            <div className="flex-1 flex flex-col bg-slate-50 min-w-0 relative">
                {selectedConversation ? (
                    <ChatWindow conversation={selectedConversation} />
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                        <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
                            <MessageSquare size={32} className="text-slate-300" />
                        </div>
                        <div className="text-center max-w-xs">
                            <p className="text-lg font-bold text-slate-700 mb-2">Select a Conversation</p>
                            <p className="text-sm">Choose from the list to start chatting with your team or about a client.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Context Panel (Only if Client Thread) */}
            {selectedConversation && selectedConversation.type === 'CLIENT' && (
                <div className="w-80 border-l border-slate-200 bg-white hidden xl:block shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-20">
                    <ContextPanel conversation={selectedConversation} />
                </div>
            )}
        </div>
    );
};

export default Messages;
