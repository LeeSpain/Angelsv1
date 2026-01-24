import React from 'react';
import { Conversation } from '../../types';
import { Search, Plus, MessageSquare, Filter } from 'lucide-react';
import ConversationListItem from './ConversationListItem';

interface Props {
    conversations: Conversation[];
    onSelect: (c: Conversation) => void;
    selectedId?: string;
    filter: 'all' | 'client' | 'direct' | 'teams';
    onFilterChange: (f: 'all' | 'client' | 'direct' | 'teams') => void;
    loading: boolean;
}

const ConversationList: React.FC<Props> = ({ conversations, onSelect, selectedId, filter, onFilterChange, loading }) => {
    return (
        <div className="flex flex-col h-full bg-white">
            <div className="p-5 border-b border-slate-100 space-y-4">
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
                    <input 
                        type="text" 
                        placeholder="Search channels..." 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-200 transition-all"
                    />
                </div>
                
                <div className="flex p-1 bg-slate-100 rounded-xl">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'client', label: 'Clients' },
                        { id: 'direct', label: 'Direct' }
                    ].map((f) => (
                        <button
                            key={f.id}
                            onClick={() => onFilterChange(f.id as any)}
                            className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                                filter === f.id 
                                ? 'bg-white text-slate-900 shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                {loading ? (
                    <div className="p-12 text-center text-slate-400 animate-pulse font-bold text-[10px] uppercase tracking-widest">Syncing Channels...</div>
                ) : conversations.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400 opacity-30">
                        <MessageSquare size={32} className="mb-2" />
                        <p className="text-xs font-bold uppercase tracking-widest">No active chats</p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {conversations.map(conv => (
                            <ConversationListItem 
                                key={conv.id} 
                                conversation={conv} 
                                isActive={selectedId === conv.id} 
                                onClick={() => onSelect(conv)} 
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConversationList;