
import React from 'react';
import { Conversation } from '../../types';
import { Search, Plus, MessageSquare } from 'lucide-react';
import ConversationListItem from './ConversationListItem';

interface Props {
    conversations: Conversation[];
    onSelect: (c: Conversation) => void;
    selectedId?: string;
    filter: 'all' | 'client' | 'direct' | 'teams';
    onFilterChange: (f: 'all' | 'client' | 'direct' | 'teams') => void;
    loading: boolean;
    onNewChat?: () => void;
}

const ConversationList: React.FC<Props> = ({ conversations, onSelect, selectedId, filter, onFilterChange, loading, onNewChat }) => {
    return (
        <div className="flex flex-col h-full bg-white">
            <div className="p-4 border-b border-slate-100">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-slate-800 text-lg flex items-center">
                        Messages <span className="ml-2 bg-slate-100 text-slate-500 text-xs px-2 py-0.5 rounded-full">{conversations.length}</span>
                    </h2>
                    {onNewChat && (
                        <button 
                            onClick={onNewChat}
                            className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors"
                            title="New Message"
                        >
                            <Plus size={18} />
                        </button>
                    )}
                </div>
                
                <div className="relative mb-4 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={14} />
                    <input 
                        type="text" 
                        placeholder="Search conversations..." 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all"
                    />
                </div>
                
                <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'client', label: 'Clients' },
                        { id: 'direct', label: 'Direct' },
                        { id: 'teams', label: 'Teams' }
                    ].map((f) => (
                        <button
                            key={f.id}
                            onClick={() => onFilterChange(f.id as any)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize whitespace-nowrap transition-all ${
                                filter === f.id 
                                ? 'bg-slate-900 text-white shadow-sm' 
                                : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="p-8 text-center text-slate-400 text-sm animate-pulse">Loading...</div>
                ) : conversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                        <MessageSquare size={32} className="mb-2 opacity-20" />
                        <p className="text-sm font-medium">No messages found</p>
                    </div>
                ) : (
                    conversations.map(conv => (
                        <ConversationListItem 
                            key={conv.id} 
                            conversation={conv} 
                            isActive={selectedId === conv.id} 
                            onClick={() => onSelect(conv)} 
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default ConversationList;
