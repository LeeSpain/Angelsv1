
import React, { useState } from 'react';
import { Send, Paperclip, AlertTriangle, Smile } from 'lucide-react';

interface Props {
    onSend: (text: string, isUrgent: boolean) => void;
    conversationId: string;
}

const Composer: React.FC<Props> = ({ onSend }) => {
    const [text, setText] = useState('');
    const [isUrgent, setIsUrgent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSend(text, isUrgent);
        setText('');
        setIsUrgent(false);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="relative flex items-end gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all shadow-inner">
                <button type="button" className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <Paperclip size={18} />
                </button>
                <textarea 
                    value={text}
                    onChange={e => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(e);
                        }
                    }}
                    placeholder="Type a message..." 
                    className="flex-1 bg-transparent border-none text-sm focus:ring-0 text-slate-800 placeholder:text-slate-400 max-h-32 min-h-[40px] py-2 resize-none"
                    rows={1}
                />
                <button type="button" className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <Smile size={18} />
                </button>
            </div>
            
            <div className="flex justify-between items-center">
                <button 
                    type="button" 
                    onClick={() => setIsUrgent(!isUrgent)}
                    className={`flex items-center text-xs font-bold px-3 py-1.5 rounded-full transition-colors border ${
                        isUrgent ? 'bg-red-50 text-red-600 border-red-200' : 'text-slate-400 border-transparent hover:bg-slate-50'
                    }`}
                >
                    <AlertTriangle size={12} className={`mr-1.5 ${isUrgent ? 'fill-current' : ''}`} />
                    Mark as Urgent
                </button>
                <button 
                    type="submit" 
                    disabled={!text.trim()}
                    className="bg-indigo-600 text-white p-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
                >
                    <Send size={16} />
                </button>
            </div>
        </form>
    );
};

export default Composer;
