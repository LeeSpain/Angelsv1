
import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '../../types';
import { api } from '../../services/api';
import MessageBubble from './MessageBubble';
import Composer from './Composer';
import { Loader2, Phone, Video, Info, UserCircle, ChevronLeft, ShieldCheck, Clock } from 'lucide-react';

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
            // @ts-ignore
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
        <div className="flex flex-col h-full bg-white relative animate-in fade-in slide-in-from-right-4 duration-300">
            {/* PREMIUM HEADER */}
            <div className="px-6 py-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10 shrink-0">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <button onClick={onBack} className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
                            <ChevronLeft size={24} />
                        </button>
                    )}
                    <div className="relative">
                        <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold border-2 border-white shadow-sm text-lg">
                            {(conversation.title || '?').charAt(0)}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800 text-base leading-none mb-1.5">{conversation.title}</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{conversation.type}</span>
                            {conversation.sensitivity === 'MEDICAL' && (
                                <span className="text-[9px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-bold uppercase border border-red-100">Medical Thread</span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Phone size={18} /></button>
                    <button className="p-2.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"><Info size={18} /></button>
                </div>
            </div>

            {/* MESSAGES AREA */}
            <div 
                className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/30 scroll-smooth custom-scrollbar" 
                ref={scrollRef}
            >
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400">
                        <Loader2 className="animate-spin mb-4 text-red-500" size={32} /> 
                        <p className="text-xs font-bold uppercase tracking-widest">Secure History Sync...</p>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-50">
                        <UserCircle size={48} strokeWidth={1} className="mb-4" />
                        <p className="text-sm font-medium">Channel established. No history found.</p>
                    </div>
                ) : (
                    <>
                        <div className="flex justify-center mb-8">
                            <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-100 px-4 py-1 rounded-full uppercase tracking-[0.2em] shadow-sm">Secure Communication Logs</span>
                        </div>
                        {messages.map((msg, idx) => {
                            const isMe = msg.type === 'USER' && (msg.senderUserId === 'u1' || msg.senderName === 'Me');
                            return <MessageBubble key={msg.id || idx} message={msg} isMe={isMe} />;
                        })}
                    </>
                )}
            </div>

            {/* COMPOSER */}
            <div className="p-4 bg-white border-t border-slate-200">
                <Composer onSend={handleSendMessage} conversationId={conversation.id} />
            </div>
        </div>
    );
};

export default ChatWindow;
