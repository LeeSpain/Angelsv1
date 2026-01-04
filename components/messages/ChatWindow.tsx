
import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '../../types';
import { api } from '../../services/api';
import MessageBubble from './MessageBubble';
import Composer from './Composer';
import { Loader2, Phone, Video, Info, UserCircle, ChevronLeft } from 'lucide-react';

interface Props {
    conversation: Conversation;
    onBack?: () => void;
}

const ChatWindow: React.FC<Props> = ({ conversation, onBack }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadMessages();
    }, [conversation.id]);

    const loadMessages = async () => {
        setLoading(true);
        try {
            const details = await api.messages.getConversation(conversation.id);
            // @ts-ignore - Handle mock API return
            setMessages(details.messages || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (text: string, isUrgent: boolean) => {
        try {
            const newMsg = await api.messages.sendMessage(conversation.id, text, isUrgent);
            setMessages(prev => [...prev, newMsg]);
            scrollToBottom();
        } catch (e) {
            alert("Failed to send");
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        }, 100);
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    return (
        <div className="flex flex-col h-full bg-white relative">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10 shrink-0">
                <div className="flex items-center gap-3">
                    {onBack && (
                        <button onClick={onBack} className="p-1 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
                            <ChevronLeft size={24} />
                        </button>
                    )}
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                            {conversation.title.charAt(0)}
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800 text-sm max-w-[150px] truncate">{conversation.title}</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 capitalize">{conversation.type.toLowerCase()}</span>
                            {conversation.sensitivity === 'MEDICAL' && (
                                <span className="text-[10px] bg-red-100 text-red-600 px-1.5 rounded font-bold uppercase">Medical</span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                        <Phone size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                        <Video size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                        <Info size={18} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div 
                className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50 scroll-smooth" 
                ref={scrollRef}
            >
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 animate-pulse">
                        <Loader2 className="animate-spin mb-2" size={32} /> 
                        <span className="text-xs font-medium">Syncing history...</span>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                            <UserCircle size={32} />
                        </div>
                        <p className="text-sm font-medium">No messages yet</p>
                        <p className="text-xs mt-1">Start the conversation below.</p>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-center my-4">
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 px-3 py-1 rounded-full uppercase tracking-wider">Today</span>
                        </div>
                        {messages.map((msg, idx) => {
                            const isMe = msg.type === 'USER' && (msg.senderUserId === 'u1' || msg.senderName === 'Me');
                            return <MessageBubble key={msg.id || idx} message={msg} isMe={isMe} />;
                        })}
                    </>
                )}
            </div>

            {/* Composer */}
            <div className="p-3 bg-white border-t border-slate-200">
                <Composer onSend={handleSendMessage} conversationId={conversation.id} />
            </div>
        </div>
    );
};

export default ChatWindow;
