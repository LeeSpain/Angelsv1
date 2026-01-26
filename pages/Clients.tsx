
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Plus, MapPin, Loader2, ChevronRight, UserCircle, 
    Compass, Info, BookOpen, Target, LayoutList, ShieldCheck, 
    TrendingUp, Landmark, BrainCircuit, Lightbulb, Users, X
} from 'lucide-react';
import { api } from '../services/api';
import { Client, Region } from '../types';
import ClientProfile from '../components/ClientProfile';
import Modal from '../components/Modal';
import { useLanguage } from '../contexts/LanguageContext';

const Clients: React.FC = () => {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [activeTab, setActiveTab] = useState<'Active' | 'Leads' | 'All'>('Active');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await api.clients.list();
      setClients(Array.isArray(data) ? data : []);
    } catch (e) { setClients([]); }
    finally { setLoading(false); }
  };

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
      const nameMatch = fullName.includes(searchTerm.toLowerCase());
      const tabMatch = activeTab === 'All' || 
                       (activeTab === 'Active' && c.status === 'Active') || 
                       (activeTab === 'Leads' && c.status === 'Assessment');
      return nameMatch && tabMatch;
    });
  }, [clients, searchTerm, activeTab]);

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      {/* --- UNIFIED PREMIUM HEADER --- */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
          <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Patient Census</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • Registry Operations
                  </span>
                  <button onClick={() => setIsGuideOpen(true)} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group">
                      <Info size={12} className="group-hover:rotate-12 transition-transform" />
                      Complete Overview
                  </button>
              </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
              <button 
                  onClick={() => setIsGuideOpen(true)}
                  className="flex items-center gap-3 bg-white border-2 border-slate-100 hover:border-red-200 p-2.5 pr-5 rounded-2xl shadow-sm transition-all active:scale-95 group"
              >
                  <div className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                      <BookOpen size={18} />
                  </div>
                  <div className="text-left">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Intelligence</p>
                      <p className="text-xs font-black text-slate-900 uppercase">System Guide</p>
                  </div>
              </button>
              <button onClick={() => setIsAddModalOpen(true)} className="bg-red-600 hover:bg-slate-900 text-white px-8 py-3.5 rounded-2xl shadow-xl shadow-red-200 transition-all active:scale-95 flex items-center gap-2">
                  <Plus size={20} /> <span className="text-[10px] font-black uppercase tracking-widest">New Admission</span>
              </button>
          </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
          {/* CRM SIDEBAR */}
          <div className={`flex flex-col border-r border-slate-200 bg-white h-full w-full md:w-[420px] shrink-0 z-10 shadow-xl transition-all ${selectedClient ? 'hidden xl:flex' : 'flex'}`}>
              <div className="p-8 border-b border-slate-100 space-y-6 bg-slate-50/50">
                  <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                      <input type="text" placeholder="Search clinical records..." className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
                  <div className="flex p-1 bg-slate-100 border border-slate-200 rounded-2xl shadow-inner">
                      {['Active', 'Leads', 'All'].map(tab => (
                          <button key={tab} onClick={() => setActiveTab(tab as any)} className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === tab ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-900'}`}>{tab}</button>
                      ))}
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center p-20 text-slate-300 animate-pulse"><Loader2 className="animate-spin mb-4" size={32} /><p className="text-[10px] font-black uppercase tracking-widest">Syncing Census...</p></div>
                  ) : filteredClients.length === 0 ? (
                    <div className="py-20 text-center text-slate-300 opacity-50">
                        <Users size={48} strokeWidth={1} className="mx-auto mb-4" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No patients identified</p>
                    </div>
                  ) : filteredClients.map(client => (
                    <div key={client.id} onClick={() => setSelectedClient(client)} className={`group p-6 rounded-[2.5rem] border-2 transition-all cursor-pointer relative overflow-hidden ${selectedClient?.id === client.id ? 'bg-white border-red-600 shadow-2xl scale-[1.02] ring-8 ring-red-50/50' : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-lg'}`}>
                      <div className="flex items-center gap-5 relative z-10">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all ${selectedClient?.id === client.id ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-red-50 group-hover:text-red-600'}`}>{client.firstName[0]}{client.lastName[0]}</div>
                          <div className="flex-1 min-w-0">
                              <h4 className="font-black text-slate-900 uppercase tracking-tighter text-base truncate">{client.firstName} {client.lastName}</h4>
                              <div className="flex items-center gap-3 mt-1.5"><span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase border tracking-tighter ${client.careLevel === 'High' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>{client.careLevel} DEPENDENCY</span></div>
                          </div>
                          <ChevronRight size={20} className={`transition-transform duration-300 ${selectedClient?.id === client.id ? 'text-red-600 translate-x-1' : 'text-slate-200'}`} />
                      </div>
                    </div>
                  ))}
              </div>
          </div>

          {/* DETAIL WORKSPACE */}
          <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
            {selectedClient ? (
                <ClientProfile 
                    client={selectedClient} 
                    onClose={() => setSelectedClient(null)} 
                    onUpdate={(updated) => { setClients(prev => prev.map(c => c.id === updated.id ? updated : c)); setSelectedClient(updated); }} 
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
                    <div className="max-w-md">
                        <div className="w-32 h-32 bg-white rounded-[3rem] shadow-3xl flex items-center justify-center mx-auto mb-10 text-slate-100 border border-slate-100"><UserCircle size={64} strokeWidth={1} /></div>
                        <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase">Clinical Intake Hub</h3>
                        <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] leading-loose">Select a patient from the directory to review their medical dossier, care plans, and synchronized schedules.</p>
                    </div>
                </div>
            )}
          </div>
      </div>

      {/* GUIDE MODAL */}
      <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="Patient Census Overview" size="lg">
                <div className="space-y-10 py-6">
                    <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Target size={120} /></div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Registry Mission</h3>
                            <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">Clinical Integrity <br/><span className="text-red-600 italic font-serif lowercase">and</span> Patient Census.</h4>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium">This module tracks the end-to-end clinical journey of every patient, from initial assessment leads to active high-dependency care management.</p>
                        </div>
                    </div>
                    <div className="space-y-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2"><LayoutList size={14} className="text-red-500" /> Administrative Workflow</h3>
                        <div className="space-y-4">
                            {[
                                { step: "01", title: "Triage Assessments", desc: "Monitor the 'Leads' tab for incoming admissions. Convert leads to active status only after successful clinical appraisal.", icon: TrendingUp, color: "text-blue-600 bg-blue-50" },
                                { step: "02", title: "Configure Care Plans", desc: "Define recurring weekly visit patterns. These slots automatically populate the master rota draft.", icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
                                { step: "03", title: "Synchronize Documentation", desc: "Ensure DNR status, medical history, and authorized family member access are validated regularly.", icon: Landmark, color: "text-purple-600 bg-purple-50" },
                                { step: "04", title: "Review Clinical Synthesis", desc: "Use the AI Core on any patient profile to generate a real-time medical summary from recent nursing logs.", icon: BrainCircuit, color: "text-red-600 bg-red-50" }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm transition-all group-hover:scale-110 ${item.color}`}><item.icon size={20} /></div>
                                        {idx < 3 && <div className="w-0.5 h-12 bg-slate-100 my-2" />}
                                    </div>
                                    <div className="pt-1">
                                        <div className="flex items-center gap-3 mb-1.5"><span className="text-[10px] font-black text-slate-300 font-mono">PHASE_{item.step}</span><h5 className="font-black text-slate-900 uppercase tracking-tight text-base">{item.title}</h5></div>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400"><Lightbulb size={20} /></div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-[200px]">Data updated across all regional clinical hubs.</p>
                        </div>
                        <button onClick={() => setIsGuideOpen(false)} className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-red-600 transition-all active:scale-95">Understood • Close Guide</button>
                    </div>
                </div>
            </Modal>
    </div>
  );
};

export default Clients;
