import React from 'react';
import { Message } from '../../types';
import { AlertTriangle, FileText, Bot, CheckCheck } from 'lucide-react';

interface Props {
    message: Message;
    isMe: boolean;
}

const MessageBubble: React.FC<Props> = ({ message, isMe }) => {
    if (message.type === 'SYSTEM') {
        return (
            <div className="flex justify-center my-6">
                <div className="bg-slate-100/80 backdrop-blur-sm text-slate-500 text-[10px] font-bold uppercase tracking-wider px-4 py-1.5 rounded-full flex items-center border border-slate-200">
                    <Bot size={12} className="mr-2" />
                    {message.body}
                </div>
            </div>
        );
    }

    return (
        <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`flex max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-3`}>
                
                {/* Avatar Column */}
                {!isMe && (
                    <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 shrink-0 mb-1 border border-white shadow-sm">
                        {message.senderName ? message.senderName.charAt(0) : '?'}
                    </div>
                )}

                <div className="flex flex-col">
                    {!isMe && message.senderName && (
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-1.5">{message.senderName}</span>
                    )}
                    
                    <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm relative ${
                        isMe 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'
                    } ${message.isUrgent ? 'ring-2 ring-red-500 border-red-500 bg-red-50 text-red-900' : ''}`}>
                        
                        {message.isUrgent && (
                            <div className="flex items-center gap-1 text-[10px] font-bold text-red-600 mb-2 uppercase tracking-widest">
                                <AlertTriangle size={12} className="animate-pulse" /> Critical Update
                            </div>
                        )}

                        <div className="whitespace-pre-wrap font-medium">{message.body}</div>

                        {message.attachments && message.attachments.length > 0 && (
                            <div className="mt-3 space-y-2">
                                {message.attachments.map(att => (
                                    <div key={att.id} className={`flex items-center p-2.5 rounded-xl text-xs transition-colors cursor-pointer ${isMe ? 'bg-blue-700 hover:bg-blue-800' : 'bg-slate-50 border border-slate-100 hover:bg-slate-100'}`}>
                                        <FileText size={16} className={`mr-2 ${isMe ? 'text-blue-200' : 'text-slate-400'}`} />
                                        <span className="truncate max-w-[200px] font-bold">{att.filename}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className={`flex items-center gap-2 mt-1.5 ${isMe ? 'justify-end mr-1' : 'ml-1'}`}>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">
                            {new Date(message.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        {isMe && <CheckCheck size={12} className="text-blue-400" />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;