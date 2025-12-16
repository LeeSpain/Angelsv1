
import React from 'react';
import { Message } from '../../types';
import { AlertTriangle, FileText, Bot } from 'lucide-react';

interface Props {
    message: Message;
    isMe: boolean;
}

const MessageBubble: React.FC<Props> = ({ message, isMe }) => {
    if (message.type === 'SYSTEM') {
        return (
            <div className="flex justify-center my-4 opacity-70">
                <div className="bg-slate-100 text-slate-500 text-[10px] font-medium px-3 py-1 rounded-full flex items-center border border-slate-200">
                    <Bot size={10} className="mr-1.5" />
                    {message.body}
                </div>
            </div>
        );
    }

    return (
        <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group`}>
            <div className={`flex max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                
                {/* Avatar */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 mb-1 ${
                    isMe ? 'bg-indigo-100 text-indigo-700 hidden' : 'bg-slate-200 text-slate-600'
                }`}>
                    {message.senderName ? message.senderName.charAt(0) : '?'}
                </div>

                <div className="flex flex-col">
                    {!isMe && message.senderName && (
                        <span className="text-[10px] text-slate-400 ml-1 mb-0.5">{message.senderName}</span>
                    )}
                    
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm relative ${
                        isMe 
                        ? 'bg-blue-600 text-white rounded-br-sm' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'
                    } ${message.isUrgent ? 'ring-2 ring-red-400 border-red-400 bg-red-50 text-red-900' : ''}`}>
                        
                        {message.isUrgent && (
                            <div className="flex items-center gap-1 text-[10px] font-bold text-red-600 mb-1 uppercase tracking-wider">
                                <AlertTriangle size={10} /> Urgent
                            </div>
                        )}

                        <div className="whitespace-pre-wrap">{message.body}</div>

                        {message.attachments && message.attachments.length > 0 && (
                            <div className="mt-2 space-y-1">
                                {message.attachments.map(att => (
                                    <div key={att.id} className={`flex items-center p-2 rounded text-xs ${isMe ? 'bg-blue-700/50' : 'bg-slate-50 border border-slate-100'}`}>
                                        <FileText size={14} className="mr-2 opacity-70" />
                                        <span className="truncate max-w-[150px]">{att.filename}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <span className={`text-[9px] text-slate-400 mt-1 ${isMe ? 'text-right mr-1' : 'ml-1'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                        {new Date(message.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
