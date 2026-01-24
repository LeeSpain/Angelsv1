import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, MapPin, Phone, SortAsc, Activity, UserPlus, Save, Mail, User, Shield, Key, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Client, Region } from '../types';
import ClientProfile from '../components/ClientProfile';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { useLanguage } from '../contexts/LanguageContext';

type ClientGroup = 'Active' | 'Leads' | 'Archived' | 'All';

const Clients: React.FC = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [activeTab, setActiveTab] = useState<ClientGroup>('Active');
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({ firstName: '', lastName: '', email: '', phone: '', region: 'Costa del Sol' as Region, city: '', careLevel: 'Low', status: 'Active' as any });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await api.clients.list();
      setClients(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.clients.create({ ...newClient, address: '', postalCode: '', primaryCondition: 'New Admission', medicalConditions: [], medications: [], allergies: [], dnrStatus: false, emergencyContacts: [], familyAccess: [], recentNotes: [], documents: [], careTasks: [] });
      setClients([created, ...clients]);
      setIsAddModalOpen(false);
      setSelectedClient(created);
    } catch (e) {
      alert("Failed to create client on live backend.");
    }
  };

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const matchSearch = (c.firstName + ' ' + c.lastName).toLowerCase().includes(searchTerm.toLowerCase());
      const matchRegion = regionFilter === 'All' || c.region === regionFilter;
      const matchTab = activeTab === 'All' || (activeTab === 'Active' && c.status === 'Active') || (activeTab === 'Leads' && c.status === 'Assessment');
      return matchSearch && matchRegion && matchTab;
    });
  }, [clients, searchTerm, regionFilter, activeTab]);

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8 bg-white">
      <div className={`flex-col border-r border-slate-200 bg-white h-full w-full md:w-[400px] shrink-0 ${selectedClient ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b space-y-4">
          <div className="flex justify-between items-center"><h2 className="text-xl font-bold">Clients</h2><button onClick={() => setIsAddModalOpen(true)} className="bg-slate-900 text-white p-2 rounded-lg"><Plus size={20} /></button></div>
          <input type="text" placeholder="Search..." className="w-full px-3 py-2 bg-slate-50 border rounded-lg" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          <div className="flex p-1 bg-slate-100 rounded-lg">
            {['Active', 'Leads', 'All'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 py-1.5 text-xs font-bold rounded-md ${activeTab === tab ? 'bg-white shadow-sm' : 'text-slate-500'}`}>{tab}</button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {loading ? <div className="flex justify-center p-8"><Loader2 className="animate-spin text-slate-400" /></div> : filteredClients.map(client => (
            <div key={client.id} onClick={() => setSelectedClient(client)} className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedClient?.id === client.id ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 hover:border-red-200'}`}>
              <span className="font-bold block">{client.firstName} {client.lastName}</span>
              <span className="text-xs text-slate-500">{client.city} • {client.careLevel} Care</span>
            </div>
          ))}
        </div>
      </div>
      <div className={`flex-1 bg-slate-50 ${selectedClient ? 'block' : 'hidden md:flex items-center justify-center'}`}>
        {selectedClient ? <ClientProfile client={selectedClient} onClose={() => setSelectedClient(null)} /> : <div className="text-center text-slate-400 font-bold">Select a client to view profile</div>}
      </div>
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="New Client Admission">
        <form onSubmit={handleAddClient} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <input required placeholder="First Name" className="border p-2 rounded" value={newClient.firstName} onChange={e => setNewClient({...newClient, firstName: e.target.value})} />
                <input required placeholder="Last Name" className="border p-2 rounded" value={newClient.lastName} onChange={e => setNewClient({...newClient, lastName: e.target.value})} />
            </div>
            <input required type="email" placeholder="Email" className="w-full border p-2 rounded" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
            <select className="w-full border p-2 rounded bg-white" value={newClient.region} onChange={e => setNewClient({...newClient, region: e.target.value as any})}><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select>
            <button type="submit" className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition-colors">Register Client</button>
        </form>
      </Modal>
    </div>
  );
};
export default Clients;
