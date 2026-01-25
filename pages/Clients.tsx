import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Plus, MapPin, Activity, UserPlus, Save, Mail, User, 
    Shield, Key, Loader2, Filter, ChevronRight, CheckCircle, Info, 
    Link2, ArrowRight, ChevronLeft, Stethoscope, CreditCard, Phone,
    AlertTriangle, HeartPulse, ClipboardList
} from 'lucide-react';
import { api } from '../services/api';
import { Client, Region } from '../types';
import ClientProfile from '../components/ClientProfile';
import Modal from '../components/Modal';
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
  
  // Admission Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [admissionStep, setAdmissionStep] = useState(1);
  const [newClient, setNewClient] = useState<Partial<Client>>({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      region: 'Costa del Sol' as Region,
      city: '',
      address: '',
      postalCode: '',
      dob: '',
      gender: 'Female',
      nationality: '',
      nie: '',
      careLevel: 'Medium',
      status: 'Active',
      primaryCondition: '',
      dnrStatus: false,
      keySafeCode: '',
      accessInstructions: '',
      billingType: 'Private',
      gpName: '',
      gpClinic: '',
      gpPhone: ''
  });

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
    
    // Only proceed with creation if we are on the final step
    if (admissionStep < 4) {
        setAdmissionStep(prev => prev + 1);
        return;
    }
    
    try {
      const created = await api.clients.create({ 
        ...newClient,
        medicalConditions: [], 
        medications: [], 
        allergies: [], 
        emergencyContacts: [], 
        familyAccess: [], 
        recentNotes: [], 
        documents: [], 
        careTasks: [] 
      } as Client);
      
      setClients([created, ...clients]);
      setIsAddModalOpen(false);
      setAdmissionStep(1);
      setSelectedClient(created);
      // Reset form
      setNewClient({ firstName: '', lastName: '', email: '', phone: '', region: 'Costa del Sol', city: '', status: 'Active', careLevel: 'Medium' });
    } catch (e) {
      alert("Failed to create client.");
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

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-bold text-slate-800 placeholder:text-slate-300 shadow-inner";
  const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

  const admissionSteps = [
    { s: 1, icon: User, label: t('admission.step.identity') },
    { s: 2, icon: MapPin, label: t('admission.step.logistics') },
    { s: 3, icon: HeartPulse, label: t('admission.step.clinical') },
    { s: 4, icon: CreditCard, label: t('admission.step.billing') }
  ];

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden -m-4 md:-m-8 bg-slate-50">
      {/* Left Sidebar List */}
      <div className={`flex-col border-r border-slate-200 bg-white h-full w-full md:w-[400px] shrink-0 shadow-xl z-10 transition-all ${selectedClient ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">{t('clients.title')}</h2>
            <button 
                onClick={() => { setAdmissionStep(1); setIsAddModalOpen(true); }} 
                className="bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-xl transition-all shadow-lg shadow-red-200 active:scale-95"
            >
                <UserPlus size={20} />
            </button>
          </div>
          
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
            <input 
                type="text" 
                placeholder={t('common.search')} 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all" 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
            />
          </div>

          <div className="flex p-1 bg-slate-100 rounded-xl">
            {['Active', 'Leads', 'All'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab as any)} 
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {t(`clients.tab.${tab.toLowerCase()}`)}
              </button>
            ))}
          </div>

          <div className="relative">
            <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/10 appearance-none cursor-pointer">
              <option value="All">{t('common.all_regions')}</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <Filter size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 animate-pulse">
                <Loader2 className="animate-spin mb-2" />
                <span className="text-[10px] font-bold uppercase tracking-widest">{t('clients.syncing')}</span>
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12 text-slate-400 opacity-40">
                <User size={32} className="mx-auto mb-2" />
                <p className="text-xs font-bold uppercase tracking-widest">{t('clients.no_clients')}</p>
            </div>
          ) : filteredClients.map(client => (
            <div 
                key={client.id} 
                onClick={() => setSelectedClient(client)} 
                className={`group p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${selectedClient?.id === client.id ? 'bg-red-50 border-red-200 shadow-md ring-1 ring-red-100' : 'bg-white border-slate-100 hover:border-red-100 hover:shadow-sm'}`}
            >
              <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${selectedClient?.id === client.id ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 group-hover:bg-red-100 group-hover:text-red-600'}`}>
                      {client.firstName[0]}{client.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                      <span className="font-bold block text-slate-800 truncate text-sm">{client.firstName} {client.lastName}</span>
                      <div className="flex items-center gap-2 mt-1">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tighter ${client.careLevel === 'High' ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-blue-100 text-blue-600 border border-blue-200'}`}>
                              {client.careLevel}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center font-medium"><MapPin size={10} className="mr-0.5" /> {client.city}</span>
                      </div>
                  </div>
                  <ChevronRight size={16} className={`transition-transform duration-300 ${selectedClient?.id === client.id ? 'text-red-600 translate-x-1' : 'text-slate-300'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Profile Area */}
      <div className={`flex-1 bg-slate-50 relative ${selectedClient ? 'block' : 'hidden md:flex flex-col items-center justify-center p-12 text-center'}`}>
        {selectedClient ? (
            <ClientProfile 
              client={selectedClient} 
              onClose={() => setSelectedClient(null)} 
              onUpdate={(updated) => {
                setClients(prev => prev.map(c => c.id === updated.id ? updated : c));
                setSelectedClient(updated);
              }}
            />
        ) : (
            <div className="max-w-sm animate-in fade-in zoom-in-95 duration-700">
                <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto mb-8 text-slate-200 border border-slate-100">
                    <User size={48} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{t('clients.select_prompt')}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{t('clients.select_desc')}</p>
            </div>
        )}
      </div>

      {/* NEW COMPREHENSIVE ADMISSION MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={t('clients.quick_intake')} size="lg">
        <form onSubmit={handleAddClient} className="flex flex-col h-full">
            {/* Progress Header - Now with direct click navigation */}
            <div className="flex items-center justify-between mb-8 px-2 relative">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -z-10 -translate-y-1/2"></div>
                {admissionSteps.map(step => (
                    <button 
                        key={step.s} 
                        type="button"
                        onClick={() => setAdmissionStep(step.s)}
                        className="flex flex-col items-center gap-2 group outline-none"
                    >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                            admissionStep === step.s 
                            ? 'bg-red-600 text-white shadow-lg scale-110' 
                            : admissionStep > step.s 
                                ? 'bg-emerald-50 text-white' 
                                : 'bg-white border border-slate-200 text-slate-300 group-hover:border-red-300'
                        }`}>
                            {admissionStep > step.s ? <CheckCircle size={16} /> : <step.icon size={16} />}
                        </div>
                        <span className={`text-[8px] font-black uppercase tracking-tighter ${admissionStep === step.s ? 'text-red-600' : 'text-slate-400'}`}>
                            {step.label}
                        </span>
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto px-1">
                {/* STEP 1: IDENTITY */}
                {admissionStep === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className={labelClasses}>{t('clients.form.first_name')}</label><input required className={inputClasses} value={newClient.firstName} onChange={e => setNewClient({...newClient, firstName: e.target.value})} /></div>
                            <div><label className={labelClasses}>{t('clients.form.last_name')}</label><input required className={inputClasses} value={newClient.lastName} onChange={e => setNewClient({...newClient, lastName: e.target.value})} /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className={labelClasses}>{t('clients.form.dob')}</label><input type="date" required className={inputClasses} value={newClient.dob} onChange={e => setNewClient({...newClient, dob: e.target.value})} /></div>
                            <div><label className={labelClasses}>{t('clients.form.nie')}</label><input className={inputClasses} placeholder="X1234567Z" value={newClient.nie} onChange={e => setNewClient({...newClient, nie: e.target.value})} /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            {/* FIX: Cast string to gender union type to resolve TypeScript error */}
                            <div><label className={labelClasses}>{t('clients.form.gender')}</label><select className={inputClasses} value={newClient.gender} onChange={e => setNewClient({...newClient, gender: e.target.value as any})}><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></div>
                            <div><label className={labelClasses}>{t('clients.form.nationality')}</label><input className={inputClasses} placeholder="e.g. British" value={newClient.nationality} onChange={e => setNewClient({...newClient, nationality: e.target.value})} /></div>
                        </div>
                    </div>
                )}

                {/* STEP 2: LOGISTICS */}
                {admissionStep === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className={labelClasses}>{t('clients.form.email')}</label><input required type="email" className={inputClasses} value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} /></div>
                            <div><label className={labelClasses}>{t('clients.form.phone')}</label><input required type="tel" className={inputClasses} value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} /></div>
                        </div>
                        <div><label className={labelClasses}>{t('clients.form.address')}</label><input required className={inputClasses} value={newClient.address} onChange={e => setNewClient({...newClient, address: e.target.value})} /></div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-1"><label className={labelClasses}>{t('clients.form.postal')}</label><input className={inputClasses} value={newClient.postalCode} onChange={e => setNewClient({...newClient, postalCode: e.target.value})} /></div>
                            <div className="col-span-1"><label className={labelClasses}>{t('clients.form.city')}</label><input required className={inputClasses} value={newClient.city} onChange={e => setNewClient({...newClient, city: e.target.value})} /></div>
                            <div className="col-span-1"><label className={labelClasses}>{t('clients.form.region')}</label>
                                <select className={inputClasses} value={newClient.region} onChange={e => setNewClient({...newClient, region: e.target.value as Region})}>
                                    <option value="Costa del Sol">Costa del Sol</option>
                                    <option value="Costa Blanca">Costa Blanca</option>
                                    <option value="Costa Almeria">Costa Almeria</option>
                                    <option value="Costa Calida">Costa Calida</option>
                                </select>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex gap-4">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 shrink-0"><Key size={18} /></div>
                            <div className="flex-1">
                                <label className={labelClasses}>{t('clients.form.keysafe')}</label>
                                <input className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-mono tracking-widest font-bold" value={newClient.keySafeCode} onChange={e => setNewClient({...newClient, keySafeCode: e.target.value})} placeholder="XXXX" />
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 3: CLINICAL */}
                {admissionStep === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className={labelClasses}>{t('clients.care_level')}</label>
                                <select className={inputClasses} value={newClient.careLevel} onChange={e => setNewClient({...newClient, careLevel: e.target.value})}>
                                    <option value="Low">Low (Companionship)</option>
                                    <option value="Medium">Medium (Personal Care)</option>
                                    <option value="High">High (Nursing/Dementia)</option>
                                </select>
                            </div>
                            <div><label className={labelClasses}>{t('staff.status')}</label>
                                <select className={inputClasses} value={newClient.status} onChange={e => setNewClient({...newClient, status: e.target.value as any})}>
                                    <option value="Active">Active Care</option>
                                    <option value="Assessment">Initial Assessment</option>
                                    <option value="Hospitalized">Hospitalized</option>
                                </select>
                            </div>
                        </div>
                        {/* Fix: Replaced handleInputChange with setNewClient to resolve 'Cannot find name' error */}
                        <div><label className={labelClasses}>{t('clients.form.primary_condition')}</label><textarea className={`${inputClasses} h-20 pt-3`} placeholder="e.g. Early-stage Dementia, Post-hip replacement..." value={newClient.primaryCondition} onChange={e => setNewClient({...newClient, primaryCondition: e.target.value})} /></div>
                        <div><label className={labelClasses}>{t('clients.form.access_instr')}</label><textarea className={`${inputClasses} h-20 pt-3`} placeholder="Parking details, pet info, or security gate codes..." value={newClient.accessInstructions} onChange={e => setNewClient({...newClient, accessInstructions: e.target.value})} /></div>
                        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <AlertTriangle className="text-red-600" size={20} />
                                <div><p className="text-xs font-bold text-red-900 uppercase tracking-widest">{t('clients.form.dnr')}</p><p className="text-[10px] text-red-600">{t('clients.form.dnr_desc')}</p></div>
                            </div>
                            <input type="checkbox" className="w-6 h-6 text-red-600 rounded-lg border-red-200 focus:ring-red-500" checked={newClient.dnrStatus} onChange={e => setNewClient({...newClient, dnrStatus: e.target.checked})} />
                        </div>
                    </div>
                )}

                {/* STEP 4: BILLING & MD */}
                {admissionStep === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 space-y-5">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Stethoscope size={14} className="text-red-500" /> {t('docs.sub.care_plans')}</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className={labelClasses}>{t('clients.form.gp_name')}</label><input className={inputClasses} value={newClient.gpName} onChange={e => setNewClient({...newClient, gpName: e.target.value})} /></div>
                                <div><label className={labelClasses}>{t('clients.form.gp_clinic')}</label><input className={inputClasses} value={newClient.gpClinic} onChange={e => setNewClient({...newClient, gpClinic: e.target.value})} /></div>
                                <div className="col-span-2"><label className={labelClasses}>{t('clients.form.gp_phone')}</label><input type="tel" className={inputClasses} value={newClient.gpPhone} onChange={e => setNewClient({...newClient, gpPhone: e.target.value})} /></div>
                            </div>
                        </div>

                        <div><label className={labelClasses}>{t('clients.form.billing_type')}</label>
                            <div className="grid grid-cols-3 gap-3">
                                {['Private', 'Insurance', 'Subsidized'].map(type => (
                                    <button 
                                        key={type}
                                        type="button"
                                        onClick={() => setNewClient({...newClient, billingType: type as any})}
                                        className={`p-3 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${newClient.billingType === type ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'}`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex gap-3">
                            <Info size={18} className="text-emerald-600 shrink-0" />
                            <p className="text-[10px] text-emerald-800 font-medium leading-relaxed">
                                {t('clients.onboarding_note')}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Footer Controls - Corrected Back button logic */}
            <div className="pt-6 mt-6 border-t border-slate-100 flex justify-between items-center bg-white z-10 shrink-0">
                {admissionStep > 1 ? (
                    <button 
                        type="button" 
                        onClick={() => setAdmissionStep(prev => prev - 1)} 
                        className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-800 flex items-center transition-colors"
                    >
                        <ChevronLeft size={16} className="mr-1" /> {t('common.back')}
                    </button>
                ) : <div />}

                {admissionStep < 4 ? (
                    <button 
                        type="button" 
                        onClick={() => setAdmissionStep(prev => prev + 1)} 
                        className="bg-slate-900 text-white px-10 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-xl active:scale-95 flex items-center"
                    >
                        {t('common.continue')} <ChevronRight size={16} className="ml-2" />
                    </button>
                ) : (
                    <button 
                        type="submit" 
                        className="bg-emerald-600 text-white px-12 py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-2xl active:scale-95 flex items-center"
                    >
                        <Save size={16} className="mr-2" /> {t('common.finalize')}
                    </button>
                )}
            </div>
        </form>
      </Modal>
    </div>
  );
};
export default Clients;