
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Plus, MapPin, Loader2, ChevronRight, UserCircle, 
    Users, X, Stethoscope, Activity, ClipboardList, ShieldCheck, Save
} from 'lucide-react';
import { api } from '../services/api';
import { Client, Region } from '../types';
import ClientProfile from '../components/ClientProfile';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';
import Modal from '../components/Modal';

const Clients: React.FC = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [activeTab, setActiveTab] = useState<'Active' | 'Leads' | 'All'>('Active');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Client Form State
  const [newClient, setNewClient] = useState({
      firstName: '',
      lastName: '',
      region: 'Costa del Sol' as Region,
      city: '',
      careLevel: 'Medium' as Client['careLevel']
  });

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await api.clients.list();
      setClients(Array.isArray(data) ? data : []);
    } catch (e) { 
        console.error("Clinical Registry Access Error:", e);
        setClients([]); 
    }
    finally { setLoading(false); }
  };

  const handleAddClient = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const res = await api.clients.create({
              ...newClient,
              status: 'Assessment',
              careRequirement: {
                  serviceType: 'Visit',
                  startDate: new Date().toISOString().split('T')[0],
                  weeklyPattern: [
                      { day: 'Monday', startTime: '09:00', endTime: '13:00', isActive: true },
                      { day: 'Tuesday', startTime: '09:00', endTime: '13:00', isActive: true },
                      { day: 'Wednesday', startTime: '09:00', endTime: '13:00', isActive: true },
                      { day: 'Thursday', startTime: '09:00', endTime: '13:00', isActive: true },
                      { day: 'Friday', startTime: '09:00', endTime: '13:00', isActive: true },
                      { day: 'Saturday', isActive: false },
                      { day: 'Sunday', isActive: false }
                  ]
              }
          });
          setClients([res, ...clients]);
          setIsAddModalOpen(false);
          setNewClient({ firstName: '', lastName: '', region: 'Costa del Sol' as Region, city: '', careLevel: 'Medium' as Client['careLevel'] });
          setSelectedClient(res);
      } catch (e) {
          alert("Admission Protocol Failed.");
      }
  };

  const filteredClients = useMemo(() => {
    return (clients || []).filter(c => {
      if (!c) return false;
      const fName = c.firstName || '';
      const lName = c.lastName || '';
      const fullName = `${fName} ${lName}`.toLowerCase();
      const nameMatch = fullName.includes(searchTerm.toLowerCase());
      
      const isLead = c.status === 'Assessment' || !c.status; // Default leads to assessment
      const isActive = c.status === 'Active';
      
      const tabMatch = activeTab === 'All' || 
                       (activeTab === 'Active' && isActive) || 
                       (activeTab === 'Leads' && isLead);
      return nameMatch && tabMatch;
    });
  }, [clients, searchTerm, activeTab]);

  const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all";
  const labelClasses = "text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

  return (
    <DashboardPage 
        title="Patient Census" 
        subtitle="Global Command Center • Registry Operations"
        actions={
            <button onClick={() => setIsAddModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                <Plus className="h-4 w-4" /> New Admission
            </button>
        }
    >
      <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
          {/* CRM SIDEBAR */}
          <div className={`flex flex-col border-r w-full md:w-80 shrink-0 ${selectedClient ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b space-y-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <input 
                        type="text" 
                        placeholder="Search clinical records..." 
                        className="w-full pl-9 pr-4 py-2 bg-muted/30 border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                      />
                  </div>
                  <div className="flex p-1 bg-muted rounded-lg border">
                      {['Active', 'Leads', 'All'].map(tab => (
                          <button 
                            key={tab} 
                            onClick={() => setActiveTab(tab as any)} 
                            className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${activeTab === tab ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                          >
                            {tab}
                          </button>
                      ))}
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                  {loading ? (
                    <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" /></div>
                  ) : filteredClients.length === 0 ? (
                    <div className="p-8 text-center opacity-30">
                        <Users className="mx-auto mb-2 h-8 w-8" />
                        <p className="text-[10px] font-bold uppercase">No records found</p>
                    </div>
                  ) : filteredClients.map(client => (
                    <button 
                        key={client.id} 
                        onClick={() => setSelectedClient(client)} 
                        className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${selectedClient?.id === client.id ? 'bg-primary/5 border-primary/20 border' : 'hover:bg-muted'}`}
                    >
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${selectedClient?.id === client.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                            {(client.firstName || '?')[0]}{(client.lastName || '')[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate text-foreground">{client.firstName} {client.lastName}</p>
                            <span className={`text-[9px] font-black uppercase tracking-tighter ${client.careLevel === 'High' ? 'text-status-error' : 'text-primary'}`}>{client.careLevel || 'Standard'} dependency</span>
                        </div>
                        <ChevronRight className={`h-4 w-4 transition-transform ${selectedClient?.id === client.id ? 'text-primary translate-x-1' : 'text-muted'}`} />
                    </button>
                  ))}
              </div>
          </div>

          {/* DETAIL WORKSPACE */}
          <div className="flex-1 flex flex-col min-w-0 bg-muted/10">
            {selectedClient ? (
                <ClientProfile 
                    key={selectedClient.id}
                    client={selectedClient} 
                    onClose={() => setSelectedClient(null)} 
                    onUpdate={(updated) => { setClients(prev => prev.map(c => c.id === updated.id ? updated : c)); setSelectedClient(updated); }} 
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                    <UserCircle className="h-12 w-12 text-muted mb-4" />
                    <h3 className="text-lg font-semibold">Clinical Intake Hub</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mt-2">Select a patient from the directory to review their medical dossier, care plans, and schedules.</p>
                </div>
            )}
          </div>
      </div>

      {/* NEW ADMISSION MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Patient Admission Registry">
          <form onSubmit={handleAddClient} className="space-y-6">
              <div className="bg-primary/5 border border-primary/10 p-5 rounded-xl flex gap-4">
                  <ShieldCheck className="text-primary shrink-0" size={24} />
                  <div>
                      <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Onboarding Protocol</h4>
                      <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">Initializing a record creates a secure lead. The family will receive a digital link to complete medical history and GDPR verification.</p>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                      <label className={labelClasses}>First Name</label>
                      <input required className={inputClasses} value={newClient.firstName} onChange={e => setNewClient({...newClient, firstName: e.target.value})} placeholder="e.g. Arthur" />
                  </div>
                  <div className="space-y-1.5">
                      <label className={labelClasses}>Last Name</label>
                      <input required className={inputClasses} value={newClient.lastName} onChange={e => setNewClient({...newClient, lastName: e.target.value})} placeholder="e.g. Thompson" />
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                      <label className={labelClasses}>Operational Region</label>
                      <select className={inputClasses} value={newClient.region} onChange={e => setNewClient({...newClient, region: e.target.value as Region})}>
                          <option value="Costa del Sol">Costa del Sol</option>
                          <option value="Costa Blanca">Costa Blanca</option>
                          <option value="Costa Almeria">Costa Almeria</option>
                          <option value="Costa Calida">Costa Calida</option>
                      </select>
                  </div>
                  <div className="space-y-1.5">
                      <label className={labelClasses}>Residential City</label>
                      <input required className={inputClasses} value={newClient.city} onChange={e => setNewClient({...newClient, city: e.target.value})} placeholder="e.g. Marbella" />
                  </div>
              </div>

              <div className="space-y-1.5">
                  <label className={labelClasses}>Preliminary Care Level</label>
                  <div className="grid grid-cols-3 gap-2">
                      {['Low', 'Medium', 'High'].map(level => (
                          <button 
                            key={level}
                            type="button"
                            onClick={() => setNewClient({...newClient, careLevel: level as Client['careLevel']})}
                            className={`p-2.5 rounded-lg border-2 text-[10px] font-black uppercase tracking-widest transition-all ${newClient.careLevel === level ? 'bg-primary text-white border-primary shadow-lg' : 'bg-muted/30 text-muted-foreground border-transparent hover:bg-muted'}`}
                          >
                              {level}
                          </button>
                      ))}
                  </div>
              </div>

              <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4">
                  <Save size={18} /> Initialize Patient Record
              </button>
          </form>
      </Modal>
    </DashboardPage>
  );
};

export default Clients;
