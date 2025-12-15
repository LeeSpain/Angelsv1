
import React, { useState, useMemo } from 'react';
import { 
    Search, Plus, Filter, MapPin, ChevronRight, User, Save, 
    Mail, Phone, Clock, LayoutGrid, List, SortAsc, 
    MoreHorizontal, Activity, HeartPulse, UserPlus, FileText, CheckCircle2
} from 'lucide-react';
import { mockClients, mockStaff } from '../services/mockData';
import { Client } from '../types';
import ClientProfile from '../components/ClientProfile';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { useLanguage } from '../contexts/LanguageContext';

// Helper for status grouping
type ClientGroup = 'Active' | 'Leads' | 'Archived' | 'All';

const Clients: React.FC = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Filters & View State
  const [activeTab, setActiveTab] = useState<ClientGroup>('Active');
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'newest'>('name');
  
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

  // --- ACTIONS ---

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
      status: 'Assessment', // Default to Lead/Assessment
      nie: '', 
      dob: '',
      gender: 'Female',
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
    setSelectedClient(client);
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

  // --- FILTER LOGIC ---

  const filteredClients = useMemo(() => {
      let result = clients.filter(c => {
          // 1. Search
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = 
            c.firstName.toLowerCase().includes(searchLower) || 
            c.lastName.toLowerCase().includes(searchLower) ||
            c.nie?.toLowerCase().includes(searchLower) ||
            c.city.toLowerCase().includes(searchLower);
          
          // 2. Region
          const matchesRegion = regionFilter === 'All' || c.region === regionFilter;

          // 3. Tab (Status)
          let matchesTab = true;
          if (activeTab === 'Active') matchesTab = c.status === 'Active' || c.status === 'Hospitalized';
          if (activeTab === 'Leads') matchesTab = c.status === 'Assessment';
          if (activeTab === 'Archived') matchesTab = c.status === 'Inactive';
          
          return matchesSearch && matchesRegion && matchesTab;
      });

      // 4. Sort
      result.sort((a, b) => {
          if (sortBy === 'name') {
              return a.lastName.localeCompare(b.lastName);
          } else {
              // Mock date sort (using ID for mock)
              return b.id.localeCompare(a.id);
          }
      });

      return result;
  }, [clients, searchTerm, regionFilter, activeTab, sortBy]);

  // --- STATS FOR DASHBOARD ---
  const stats = useMemo(() => {
      const active = clients.filter(c => c.status === 'Active');
      const leads = clients.filter(c => c.status === 'Assessment');
      const highCare = active.filter(c => c.careLevel === 'High').length;
      return { totalActive: active.length, totalLeads: leads.length, highCare };
  }, [clients]);

  // Helper for Status UI
  const getStatusColor = (status: string) => {
      switch(status) {
          case 'Active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
          case 'Assessment': return 'bg-purple-100 text-purple-700 border-purple-200';
          case 'Hospitalized': return 'bg-red-100 text-red-700 border-red-200';
          default: return 'bg-slate-100 text-slate-600 border-slate-200';
      }
  };

  const getCareLevelColor = (level: string) => {
      switch(level) {
          case 'High': return 'text-red-600 bg-red-50';
          case 'Medium': return 'text-orange-600 bg-orange-50';
          default: return 'text-blue-600 bg-blue-50';
      }
  };

  const tabKeys: Record<ClientGroup, string> = {
      'Active': 'clients.tab.active',
      'Leads': 'clients.tab.leads',
      'Archived': 'clients.tab.archived',
      'All': 'clients.tab.all'
  };

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8">
      
      {/* LEFT SIDEBAR: CLIENT LIST */}
      <div className={`
        flex-col border-r border-slate-200 bg-white h-full transition-all duration-300 shadow-xl z-20
        w-full md:w-[400px] shrink-0
        ${selectedClient ? 'hidden md:flex' : 'flex'}
      `}>
        {/* Header Section */}
        <div className="p-4 border-b border-slate-200 bg-white z-10 sticky top-0 space-y-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-slate-800">{t('clients.title')}</h2>
             <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-slate-900 text-white p-2 rounded-lg hover:bg-slate-800 shadow-sm transition-colors"
                title={t('clients.add_new')}
             >
                <Plus size={20} />
             </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder={t('common.search')} 
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 text-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filters Row */}
          <div className="flex gap-2">
             <div className="relative flex-1">
                <select 
                  className="w-full appearance-none bg-white border border-slate-200 text-slate-600 py-1.5 pl-2 pr-6 rounded-lg text-xs font-medium focus:outline-none cursor-pointer"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                >
                  <option value="All">{t('common.all_regions')}</option>
                  <option value="Costa del Sol">Costa del Sol</option>
                  <option value="Costa Blanca">Costa Blanca</option>
                  <option value="Costa Almeria">Costa Almeria</option>
                </select>
                <MapPin className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
             </div>
             <div className="relative flex-1">
                <select 
                  className="w-full appearance-none bg-white border border-slate-200 text-slate-600 py-1.5 pl-2 pr-6 rounded-lg text-xs font-medium focus:outline-none cursor-pointer"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                >
                  <option value="name">Name A-Z</option>
                  <option value="newest">Newest First</option>
                </select>
                <SortAsc className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
             </div>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-lg">
              {['Active', 'Leads', 'Archived', 'All'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as ClientGroup)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                        activeTab === tab 
                        ? 'bg-white text-slate-800 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                      {t(tabKeys[tab as ClientGroup])}
                  </button>
              ))}
          </div>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-2 space-y-2">
           {filteredClients.map((client) => (
              <div 
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className={`
                   p-4 rounded-xl cursor-pointer transition-all border group relative
                   ${selectedClient?.id === client.id 
                     ? 'bg-white border-red-500 shadow-md ring-1 ring-red-100' 
                     : 'bg-white border-slate-200 hover:border-red-300 hover:shadow-sm'}
                `}
              >
                 <div className="flex justify-between items-start mb-2">
                    <div>
                        <span className="font-bold text-slate-800 block">{client.firstName} {client.lastName}</span>
                        <span className="text-xs text-slate-500 flex items-center">
                            <MapPin size={10} className="mr-1" /> {client.city}
                        </span>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase tracking-wider ${getStatusColor(client.status)}`}>
                       {client.status === 'Assessment' ? t('clients.status.lead') : client.status}
                    </span>
                 </div>
                 
                 <div className="flex items-center justify-between mt-3">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${getCareLevelColor(client.careLevel)}`}>
                        {client.careLevel} {t('clients.status.care')}
                    </span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {client.phone && <button className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-green-600"><Phone size={12} /></button>}
                        {client.email && <button className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-blue-600"><Mail size={12} /></button>}
                    </div>
                 </div>
              </div>
           ))}
           
           {filteredClients.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                 <User className="mb-2 opacity-20" size={48} />
                 <p className="text-sm font-medium">{t('clients.no_clients')}</p>
                 <p className="text-xs opacity-70">{t('clients.adjust_filters')}</p>
              </div>
           )}
        </div>
      </div>

      {/* RIGHT CONTENT: DETAIL OR DASHBOARD */}
      <div className={`
         flex-1 bg-slate-50 relative transition-all duration-300 flex flex-col
         ${selectedClient ? 'block w-full h-full' : 'hidden md:flex'}
      `}>
        {selectedClient ? (
            <ClientProfile 
              client={selectedClient} 
              onClose={() => setSelectedClient(null)} 
              onUpdate={handleUpdateClient}
              onDelete={handleDeleteClient}
            />
        ) : (
            <div className="flex-1 p-8 flex flex-col h-full overflow-y-auto">
                <div className="max-w-4xl mx-auto w-full space-y-8">
                    {/* Empty State / Dashboard Header */}
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{t('clients.overview')}</h1>
                        <p className="text-slate-500 text-sm">{t('clients.select_prompt')}</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <StatCard 
                            title={t('clients.stats.total_active')} 
                            value={stats.totalActive} 
                            trend={t('clients.trend.receiving_care')} 
                            trendUp={true} 
                            icon={User} 
                            color="green" 
                        />
                        <StatCard 
                            title={t('clients.stats.potential_leads')} 
                            value={stats.totalLeads} 
                            trend={t('clients.trend.pending')} 
                            trendUp={stats.totalLeads > 0} 
                            icon={UserPlus} 
                            color="purple" 
                        />
                        <StatCard 
                            title={t('clients.stats.high_dependency')} 
                            value={stats.highCare} 
                            trend={t('clients.trend.complex')} 
                            trendUp={false} 
                            icon={Activity} 
                            color="red" 
                        />
                    </div>

                    {/* Recent Leads Preview */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800 flex items-center">
                                <UserPlus size={18} className="mr-2 text-purple-600" /> {t('clients.recent_inquiries')}
                            </h3>
                            <button onClick={() => setActiveTab('Leads')} className="text-xs text-purple-600 font-bold hover:underline">{t('clients.view_all_leads')}</button>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {clients.filter(c => c.status === 'Assessment').slice(0, 3).map(lead => (
                                <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedClient(lead)}>
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 font-bold">
                                            {lead.firstName[0]}{lead.lastName[0]}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-slate-800">{lead.firstName} {lead.lastName}</div>
                                            <div className="text-xs text-slate-500">{lead.city} • {lead.primaryCondition}</div>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300" />
                                </div>
                            ))}
                            {clients.filter(c => c.status === 'Assessment').length === 0 && (
                                <div className="p-8 text-center text-slate-400 text-sm">{t('clients.no_recent')}</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Add Client Modal (Intake) */}
      <Modal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title={t('clients.add_new')}
      >
        <form onSubmit={handleAddClient} className="space-y-5">
            <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-xs text-blue-800 flex items-start">
                 <Clock size={14} className="mr-2 mt-0.5 shrink-0" />
                 <div>
                     <strong>{t('clients.quick_intake')}:</strong> This creates a "Potential Lead". You can send the onboarding questionnaire after creation.
                 </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.first_name')} *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
                        value={newClient.firstName}
                        onChange={e => setNewClient({...newClient, firstName: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.last_name')} *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
                        value={newClient.lastName}
                        onChange={e => setNewClient({...newClient, lastName: e.target.value})}
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.email')} *</label>
                    <div className="relative">
                        <input 
                            type="email" required
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 pl-8 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
                            value={newClient.email}
                            onChange={e => setNewClient({...newClient, email: e.target.value})}
                        />
                        <Mail size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.phone')}</label>
                    <div className="relative">
                        <input 
                            type="tel" 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 pl-8 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
                            value={newClient.phone}
                            onChange={e => setNewClient({...newClient, phone: e.target.value})}
                        />
                        <Phone size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('common.region')}</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
                        value={newClient.region}
                        onChange={e => setNewClient({...newClient, region: e.target.value as any})}
                    >
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                        <option value="Costa Almeria">Costa Almeria</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.city')}</label>
                    <input 
                        type="text" 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-slate-800 outline-none"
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
                    {t('common.cancel')}
                </button>
                <button 
                    type="submit" 
                    className="px-6 py-2 text-sm font-bold text-white bg-slate-900 rounded-lg hover:bg-slate-800 flex items-center"
                >
                    <Save size={16} className="mr-2" /> {t('common.save')}
                </button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default Clients;
