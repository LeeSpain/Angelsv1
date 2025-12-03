
import React, { useState } from 'react';
import { Search, Plus, Filter, MapPin, ChevronRight, User, Save, Mail, Phone, Clock } from 'lucide-react';
import { mockClients } from '../services/mockData';
import { Client } from '../types';
import ClientProfile from '../components/ClientProfile';
import Modal from '../components/Modal';

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    region: 'Costa del Sol' as const,
    city: ''
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    const client: Client = {
      id: `c${Date.now()}`,
      firstName: newClient.firstName,
      lastName: newClient.lastName,
      email: newClient.email,
      phone: newClient.phone,
      region: newClient.region,
      city: newClient.city,
      status: 'Assessment', // Starts in Assessment/Onboarding phase
      nie: '', 
      dob: '',
      gender: 'Female', // Default, updated later
      nationality: '',
      address: '',
      postalCode: '',
      careLevel: 'Low',
      primaryCondition: 'Pending Assessment',
      medicalConditions: [],
      medications: [],
      allergies: [],
      dnrStatus: false,
      emergencyContacts: [],
      familyAccess: [],
      recentNotes: [],
      documents: [],
      careTasks: [],
      billingType: 'Private',
      invoices: []
    };
    
    setClients([client, ...clients]);
    setIsAddModalOpen(false);
    setSelectedClient(client); // Open profile immediately
    setNewClient({ firstName: '', lastName: '', email: '', phone: '', region: 'Costa del Sol', city: '' });
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prevClients => prevClients.map(c => c.id === updatedClient.id ? updatedClient : c));
    setSelectedClient(updatedClient);
  };

  const handleDeleteClient = (clientId: string) => {
      if (window.confirm('Are you sure you want to permanently delete this client? This action cannot be undone.')) {
          setClients(prev => prev.filter(c => c.id !== clientId));
          setSelectedClient(null);
      }
  };

  const filteredClients = clients.filter(c => {
    const matchesSearch = 
      c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.nie.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = regionFilter === 'All' || c.region === regionFilter;
    return matchesSearch && matchesRegion;
  });

  // Helper for Status Badge
  const getStatusColor = (status: string) => {
      switch(status) {
          case 'Active': return 'bg-emerald-100 text-emerald-700';
          case 'Assessment': return 'bg-purple-100 text-purple-700';
          case 'Hospitalized': return 'bg-red-100 text-red-700';
          default: return 'bg-slate-100 text-slate-600';
      }
  };

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8">
      {/* Left Sidebar: Client List */}
      <div className={`
        flex-col border-r border-slate-200 bg-white h-full transition-all duration-300 shadow-xl z-20
        w-full md:w-1/3 lg:w-96
        ${selectedClient ? 'hidden md:flex' : 'flex'}
      `}>
        {/* Search Header */}
        <div className="p-4 border-b border-slate-200 bg-white z-10 sticky top-0">
          <div className="flex justify-between items-center mb-4">
             <div>
                <h2 className="text-xl font-bold text-slate-800">Clients</h2>
                <p className="text-xs text-slate-400">{filteredClients.length} Records</p>
             </div>
             <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors text-xs font-bold flex items-center"
             >
                <Plus size={16} className="mr-1" /> New Intake
             </button>
          </div>
          <div className="space-y-3">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search name, NIE..." 
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <div className="relative">
                <select 
                  className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 text-sm cursor-pointer"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  <option value="All">All Regions</option>
                  <option value="Costa del Sol">Costa del Sol</option>
                  <option value="Costa Blanca">Costa Blanca</option>
                  <option value="Costa Almeria">Costa Almeria</option>
                </select>
                <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
             </div>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto bg-slate-50/30">
           {filteredClients.map((client) => (
              <div 
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className={`
                   p-4 border-b border-slate-100 cursor-pointer transition-all hover:bg-slate-50 relative group
                   ${selectedClient?.id === client.id ? 'bg-red-50 border-l-4 border-l-red-600 shadow-inner' : 'border-l-4 border-l-transparent'}
                `}
              >
                 <div className="flex justify-between items-start mb-1">
                    <span className={`font-semibold text-sm ${selectedClient?.id === client.id ? 'text-red-900' : 'text-slate-900'}`}>
                        {client.firstName} {client.lastName}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${getStatusColor(client.status)}`}>
                       {client.status}
                    </span>
                 </div>
                 <div className="text-xs text-slate-500 mb-2 truncate font-medium">{client.primaryCondition}</div>
                 <div className="flex items-center text-xs text-slate-400">
                    <MapPin size={12} className="mr-1" />
                    {client.city || 'Unknown City'}
                 </div>
                 <ChevronRight className={`absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity ${selectedClient?.id === client.id ? 'opacity-100 text-red-400' : ''}`} size={16} />
              </div>
           ))}
           {filteredClients.length === 0 && (
              <div className="p-10 text-center text-slate-400 text-sm flex flex-col items-center">
                 <User className="mb-2 opacity-50" size={32} />
                 <p>No clients found.</p>
              </div>
           )}
        </div>
      </div>

      {/* Right Content: Detail View */}
      <div className={`
         flex-1 bg-slate-50 relative transition-all duration-300
         ${selectedClient ? 'block w-full h-full' : 'hidden md:flex items-center justify-center'}
      `}>
        {selectedClient ? (
            <ClientProfile 
              client={selectedClient} 
              onClose={() => setSelectedClient(null)} 
              onUpdate={handleUpdateClient}
              onDelete={handleDeleteClient}
            />
        ) : (
            <div className="text-center p-8 max-w-md mx-auto">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                    <User size={40} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Client Management</h3>
                <p className="text-slate-400 text-sm">
                    Select a client to view their profile or start a new intake by clicking "New Intake".
                </p>
            </div>
        )}
      </div>

      {/* Add Client Modal (Intake) */}
      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title="New Client Intake"
      >
        <form onSubmit={handleAddClient} className="space-y-5">
            <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-xs text-blue-800 flex items-start">
                 <Clock size={14} className="mr-2 mt-0.5 shrink-0" />
                 <div>
                     <strong>Quick Intake:</strong> Enter basic contact details to create a record. You can then send the onboarding questionnaire to auto-fill the rest.
                 </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">First Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newClient.firstName}
                        onChange={e => setNewClient({...newClient, firstName: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Last Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newClient.lastName}
                        onChange={e => setNewClient({...newClient, lastName: e.target.value})}
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email (For Onboarding) *</label>
                    <div className="relative">
                        <input 
                            type="email" required
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 pl-8 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newClient.email}
                            onChange={e => setNewClient({...newClient, email: e.target.value})}
                        />
                        <Mail size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                    <div className="relative">
                        <input 
                            type="tel" 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 pl-8 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newClient.phone}
                            onChange={e => setNewClient({...newClient, phone: e.target.value})}
                        />
                        <Phone size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Region</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newClient.region}
                        onChange={e => setNewClient({...newClient, region: e.target.value as any})}
                    >
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                        <option value="Costa Almeria">Costa Almeria</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                    <input 
                        type="text" 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newClient.city}
                        onChange={e => setNewClient({...newClient, city: e.target.value})}
                    />
                </div>
            </div>
            
            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-2">
                <button 
                    type="button" 
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="px-6 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                >
                    <Save size={16} className="mr-2" /> Create Lead
                </button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default Clients;
