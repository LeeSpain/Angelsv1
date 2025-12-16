
import React, { useEffect, useState } from 'react';
import { Conversation, Client } from '../../types';
import { mockClients } from '../../services/mockData';
import { User, MapPin, Phone, FileText } from 'lucide-react';

interface Props {
    conversation: Conversation;
}

const ContextPanel: React.FC<Props> = ({ conversation }) => {
    const [client, setClient] = useState<Client | null>(null);

    useEffect(() => {
        if (conversation.clientId) {
            const found = mockClients.find(c => c.id === conversation.clientId);
            setClient(found || null);
        }
    }, [conversation.clientId]);

    if (!client) return null;

    return (
        <div className="p-6">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Client Context</h3>
            
            <div className="flex flex-col items-center mb-6">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-2xl font-bold text-slate-500 mb-2">
                    {client.firstName[0]}{client.lastName[0]}
                </div>
                <h2 className="font-bold text-slate-800 text-lg">{client.firstName} {client.lastName}</h2>
                <div className="flex items-center text-xs text-slate-500 mt-1">
                    <MapPin size={12} className="mr-1" /> {client.city}
                </div>
            </div>

            <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="text-xs font-bold text-slate-500 mb-1">Status</div>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                        client.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                    }`}>
                        {client.status}
                    </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="text-xs font-bold text-slate-500 mb-1">Condition</div>
                    <div className="text-sm text-slate-700">{client.primaryCondition}</div>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="text-xs font-bold text-slate-500 mb-1">Contact</div>
                    <div className="flex items-center text-sm text-slate-700 mb-1">
                        <Phone size={12} className="mr-2 opacity-50" /> {client.phone || 'N/A'}
                    </div>
                </div>
                
                <button className="w-full py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center">
                    <FileText size={14} className="mr-2" /> View Full Profile
                </button>
            </div>
        </div>
    );
};

export default ContextPanel;
