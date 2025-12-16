
import React from 'react';
import { Conversation } from '../../types';
import { User, Users, Briefcase, AlertTriangle } from 'lucide-react';

interface Props {
    conversation: Conversation;
    isActive: boolean;
    onClick: () => void;
}

const ConversationListItem: React.FC<Props> = ({ conversation, isActive, onClick }) => {
    const getIcon = () => {
        switch(conversation.type) {
            case 'CLIENT': return <Briefcase size={16} />;
            case 'GROUP': return <Users size={16} />;
            default: return <User size={16} />;
        }
    };

    const formatTime = (dateStr?: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        
        // Less than 1 day
        if (diff < 24 * 60 * 60 * 1000) {
            if (date.getDate() !== now.getDate()) return 'Yesterday';
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div 
            onClick={onClick}
            className={`
                p-4 border-b border-slate-50 cursor-pointer transition-all relative group
                ${isActive ? 'bg-indigo-50/50 border-indigo-100' : 'hover:bg-slate-50'}
            `}
        >
            {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r"></div>}
            
            <div className="flex gap-3">
                {/* Avatar */}
                <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center shrink-0 
                    ${isActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}
                `}>
                    {getIcon()}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                        <span className={`text-sm font-bold truncate pr-2 ${conversation.unreadCount > 0 ? 'text-slate-900' : 'text-slate-700'}`}>
                            {conversation.title}
                        </span>
                        {conversation.lastMessage && (
                            <span className={`text-[10px] whitespace-nowrap ${conversation.unreadCount > 0 ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
                                {formatTime(conversation.lastMessage.createdAt)}
                            </span>
                        )}
                    </div>
                    
                    <div className="flex justify-between items-center">
                        <p className={`text-xs truncate max-w-[160px] ${conversation.unreadCount > 0 ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>
                            {conversation.lastMessage?.senderName && <span className="mr-1">{conversation.lastMessage.senderName}:</span>}
                            {conversation.lastMessage?.body || 'No messages yet'}
                        </p>
                        
                        <div className="flex gap-1.5 items-center">
                            {conversation.hasUrgentUnread && <AlertTriangle size={14} className="text-red-500 animate-pulse" />}
                            {conversation.unreadCount > 0 && (
                                <span className="bg-indigo-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full shadow-sm shadow-indigo-200">
                                    {conversation.unreadCount}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConversationListItem;
