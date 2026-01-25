import React, { useState, useEffect, useMemo } from 'react';
import { 
  Mail, Phone, Search, Plus, MapPin, ChevronRight, User, Calendar, 
  FileText, Briefcase, Clock, ShieldCheck, MessageSquare, 
  Loader2, Trash2, Edit, X, Activity, UserPlus, ArrowLeft, 
  CheckCircle2, AlertTriangle, Star, Banknote, Shield, Filter,
  Save, UserCheck, Hash, CreditCard, Shirt, Building, Link2, Copy,
  ChevronLeft, ClipboardList, RefreshCw, AlertCircle, ExternalLink,
  Check, UserCircle, GraduationCap
} from 'lucide-react';
import { api } from '../services/api';
import { shiftService } from '../services/shiftService';
import { Staff as StaffType, Shift, Conversation, Region } from '../types';
import { usePermissions } from '../hooks/usePermissions';
import { useLanguage } from '../contexts/LanguageContext';
import ContractManager from '../components/ContractManager';
import ChatWindow from '../components/messages/ChatWindow';
import Modal from '../components/Modal';

const Staff: React.FC = () => {
  const { t } = useLanguage();
  const { can } = usePermissions();
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'employment' | 'schedule' | 'documents' | 'recruitment' | 'messages'>('overview');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [admissionStep, setAdmissionStep] = useState(1);
  const [copying, setCopying] = useState(false);
  const [auditTarget, setAuditTarget] = useState<'all' | 'one'>('all');
  const [auditRunning, setAuditRunning] = useState(false);
  
  // Fix: Removed invalid 'contractType' property to fix TypeScript error as it's not present in Staff interface
  const [staffData, setStaffData] = useState<Partial<StaffType>>({
      firstName: '', lastName: '', email: '', role: 'Care Assistant', region: 'Costa del Sol' as Region, phone: '', nif: '', socialSecurityNumber: '', address: '', city: '', startDate: new Date().toISOString().split('T')[0], hourlyRate: 15, status: 'Active', uniformSize: 'M', bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' }, emergencyContact: { name: '', relationship: '', phone: '' }
  });

  const [staffConversation, setStaffConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    loadStaff();
    loadApplications();
  }, []);

  useEffect(() => {
    if (activeTab === 'messages' && selectedStaff) {
      loadStaffConversation();
    }
  }, [activeTab, selectedStaff]);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await api.staff.list();
      setStaffList(data || []);
    } catch (e) {
      // api fallback
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
      try {
          const apps = await api.recruitment.list();
          setApplications(apps || []);
      } catch (e) { console.warn("Could not load applications"); }
  };

  const handleOnboardApplicant = async (appId: string) => {
      if (!window.confirm("Convert this applicant into an active staff record?")) return;
      setIsSubmitting(true);
      try {
          await api.recruitment.onboard(appId);
          await loadStaff();
          await loadApplications();
          setSelectedApp(null);
          setActiveTab('overview');
          alert("Applicant successfully promoted to staff.");
      } catch (e) {
          alert("Onboarding failed.");
      } finally {
          setIsSubmitting(false);
      }
  };

  const resetForm = () => {
      setAdmissionStep(1);
      // Fix: Removed invalid 'contractType' property to fix TypeScript error as it's not present in Staff interface
      setStaffData({ firstName: '', lastName: '', email: '', role: 'Care Assistant', region: 'Costa del Sol', phone: '', nif: '', socialSecurityNumber: '', address: '', city: '', startDate: new Date().toISOString().split('T')[0], hourlyRate: 15, status: 'Active', uniformSize: 'M', bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' }, emergencyContact: { name: '', relationship: '', phone: '' } });
  };

  const filteredStaffList = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(term);
    const matchRegion = regionFilter === 'All' || s.region === regionFilter;
    return matchSearch && matchRegion;
  });

  const loadStaffConversation = async () => {
    if (!selectedStaff) return;
    try {
      const allConvos = await api.messages.listConversations('direct');
      const found = allConvos.find(c => c.title.includes(selectedStaff.firstName));
      if (found) setStaffConversation(found);
    } catch (e) {}
  };

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-bold text-slate-800 placeholder:text-slate-300 shadow-inner";
  const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden -m-4 md:-m-8 bg-slate-50">
      
      {/* LEFT SIDEBAR: DIRECTORY */}
      <div className={`flex-col border-r border-slate-200 bg-white h-full w-full md:w-[400px] shrink-0 shadow-xl z-10 transition-all ${selectedStaff || (activeTab === 'recruitment' && selectedApp) ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800">{t('staff.title')}</h2>
              <button onClick={() => { setAuditTarget('all'); setIsAuditModalOpen(true); }} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><ClipboardList size={20} /></button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setActiveTab('recruitment'); setSelectedStaff(null); }} className={`p-2.5 rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 relative ${activeTab === 'recruitment' ? 'bg-red-600 text-white shadow-red-100' : 'bg-slate-950 text-white shadow-slate-200 hover:bg-slate-800'}`}>
                <Briefcase size={20} />
                {applications.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">{applications.length}</span>}
              </button>
              <button onClick={() => { resetForm(); setIsAddModalOpen(true); }} className="bg-slate-100 hover:bg-red-100 text-red-600 p-2.5 rounded-xl transition-all shadow-sm active:scale-95"><UserPlus size={20} /></button>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
            <input type="text" placeholder={t('common.search')} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 animate-pulse"><Loader2 className="animate-spin mb-2" /><span className="text-[10px] font-bold uppercase tracking-widest">{t('staff.syncing')}</span></div>
          ) : filteredStaffList.map((staff) => (
            <div key={staff.id} onClick={() => { setSelectedStaff(staff); setSelectedApp(null); setActiveTab('overview'); }} className={`group p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${selectedStaff?.id === staff.id ? 'bg-red-50 border-red-200 shadow-md' : 'bg-white border-slate-100 hover:border-red-100'}`}>
              <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${selectedStaff?.id === staff.id ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-red-100 group-hover:text-red-600'}`}>{(staff.firstName?.[0] || '')}{(staff.lastName?.[0] || '')}</div>
                  <div className="flex-1 min-w-0">
                      <span className="font-bold block text-slate-800 truncate text-sm">{staff.firstName} {staff.lastName}</span>
                      <p className="text-[10px] text-slate-400 font-bold uppercase truncate">{staff.role} • {staff.region}</p>
                  </div>
                  <ChevronRight size={16} className={`transition-transform ${selectedStaff?.id === staff.id ? 'text-red-600 translate-x-1' : 'text-slate-300'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 bg-slate-50 relative flex flex-col">
        
        {/* RECRUITMENT PIPELINE VIEW */}
        {activeTab === 'recruitment' ? (
          <div className="flex-1 flex flex-col h-full bg-white overflow-hidden animate-in fade-in duration-500">
            <div className="bg-slate-900 border-b border-slate-800 p-10 shrink-0 text-white flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black tracking-tighter uppercase mb-1">Recruitment Hub</h2>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">Active Pipeline: {applications.length} Candidates</p>
                </div>
                <button onClick={() => setActiveTab('overview')} className="p-3 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-white transition-all"><X size={24}/></button>
            </div>
            
            <div className="flex-1 flex overflow-hidden">
                <div className={`flex-1 overflow-y-auto p-10 custom-scrollbar ${selectedApp ? 'hidden lg:block' : 'block'}`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {applications.map(app => (
                            <div 
                                key={app.id} 
                                onClick={() => setSelectedApp(app)}
                                className={`p-8 bg-white border-2 rounded-[2.5rem] transition-all cursor-pointer hover:shadow-xl hover:-translate-y-1 ${selectedApp?.id === app.id ? 'border-red-600 shadow-2xl ring-4 ring-red-50' : 'border-slate-100 hover:border-red-100'}`}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                        {app.firstName[0]}{app.lastName[0]}
                                    </div>
                                    <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase px-2 py-1 rounded-full border border-emerald-100">NEW APP</span>
                                </div>
                                <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{app.firstName} {app.lastName}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 mb-6">{app.role} • {app.region}</p>
                                <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-6">
                                    <div className="flex items-center gap-2 text-slate-600"><Clock size={14} className="text-slate-300"/><span className="text-[10px] font-bold uppercase">{app.experience}</span></div>
                                    <div className="flex items-center gap-2 text-slate-600"><GraduationCap size={14} className="text-slate-300"/><span className="text-[10px] font-bold uppercase">{app.hasNie === 'Yes' ? 'Valid NIE' : 'Pending'}</span></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* APP INSPECTOR */}
                {selectedApp && (
                    <div className="w-full lg:w-[450px] bg-slate-50 border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-300">
                        <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-white shrink-0">
                            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Candidate File</h3>
                            <button onClick={() => setSelectedApp(null)} className="lg:hidden text-slate-400"><X size={24}/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                            <div className="text-center">
                                <div className="w-24 h-24 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-white text-3xl font-bold shadow-2xl mx-auto mb-6">
                                    {selectedApp.firstName[0]}{selectedApp.lastName[0]}
                                </div>
                                <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900">{selectedApp.firstName} {selectedApp.lastName}</h2>
                                <p className="text-sm font-bold text-red-600 mt-1 uppercase tracking-widest">{selectedApp.role}</p>
                            </div>

                            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
                                <div className="flex items-center gap-4 text-slate-600"><Mail size={16}/><span className="text-xs font-bold">{selectedApp.email}</span></div>
                                <div className="flex items-center gap-4 text-slate-600"><Phone size={16}/><span className="text-xs font-bold">{selectedApp.phone}</span></div>
                                <div className="flex items-center gap-4 text-slate-600"><MapPin size={16}/><span className="text-xs font-bold">{selectedApp.region}</span></div>
                            </div>

                            <div className="space-y-4">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Clinical Background</h5>
                                <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
                                    <p className="text-xs text-slate-600 font-medium leading-loose italic">"{selectedApp.notes || 'No notes provided.'}"</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-8 bg-white border-t border-slate-200 flex gap-4 shrink-0">
                            <button className="p-4 bg-slate-100 rounded-2xl text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={24}/></button>
                            <button onClick={() => handleOnboardApplicant(selectedApp.id)} disabled={isSubmitting} className="flex-1 bg-emerald-600 hover:bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] py-5 rounded-2xl shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3">
                                {isSubmitting ? <Loader2 size={16} className="animate-spin"/> : <UserPlus size={16}/>} Convert to Active Staff
                            </button>
                        </div>
                    </div>
                )}
            </div>
          </div>
        ) : selectedStaff ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
            {/* ... EXISTING STAFF PROFILE RENDER ... */}
            <div className="bg-white border-b border-slate-200 shrink-0 px-10 pt-10">
                <div className="flex justify-between items-start mb-8 gap-6">
                    <div className="flex items-center gap-6">
                        <div className="h-20 w-20 rounded-[2rem] bg-red-100 flex items-center justify-center text-red-600 text-3xl font-bold border-4 border-white shadow-xl shadow-red-100/50">{selectedStaff.firstName?.[0]}{selectedStaff.lastName?.[0]}</div>
                        <div><h2 className="text-3xl font-bold text-slate-900 tracking-tight">{selectedStaff.firstName} {selectedStaff.lastName}</h2><p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">{selectedStaff.role} • {selectedStaff.region}</p></div>
                    </div>
                    <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-900"><X size={24}/></button>
                </div>
                <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
                  {[ { id: 'overview', label: 'Overview', icon: User }, { id: 'employment', label: 'Employment', icon: Briefcase }, { id: 'messages', label: 'Comms', icon: MessageSquare }, { id: 'schedule', label: 'Schedule', icon: Calendar }, { id: 'documents', label: 'Documents', icon: FileText } ].map((tab) => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === tab.id ? 'border-red-600 text-red-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><tab.icon size={16} className={`mr-2.5 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />{tab.label}</button>
                  ))}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-3 gap-8">
                        <div className="col-span-1 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={14} className="text-red-500" /> Contact Info</h3>
                            <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Phone</label><p className="text-sm font-bold text-slate-800">{selectedStaff.phone}</p></div>
                            <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Email</label><p className="text-sm font-bold text-slate-800">{selectedStaff.email}</p></div>
                        </div>
                        <div className="col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-8"><h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Activity size={14} className="text-blue-500" /> Recent Shift Stream</h3><span className="text-[9px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded">LIVE</span></div>
                            <p className="text-center py-20 text-slate-300 text-xs font-bold uppercase tracking-widest italic">Syncing external attendance log...</p>
                        </div>
                    </div>
                )}
                {activeTab === 'messages' && <div className="h-[600px] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl"><ChatWindow conversation={staffConversation!} /></div>}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
              <div className="max-w-sm">
                <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mx-auto mb-10 text-slate-200 border border-slate-100"><User size={52} strokeWidth={1} /></div>
                <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tighter uppercase">Personnel HQ</h3>
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] leading-relaxed">Select a registered staff member or open the <button onClick={() => setActiveTab('recruitment')} className="text-red-600 underline">Recruitment Hub</button> to review new applications.</p>
              </div>
          </div>
        )}
      </div>

      {/* COMPLIANCE AUDIT MODAL */}
      <Modal isOpen={isAuditModalOpen} onClose={() => setIsAuditModalOpen(false)} title="Operational Audit" size="lg">
          <div className="p-4 space-y-6">
              <div className="bg-slate-950 p-8 rounded-[2rem] text-white">
                  <h3 className="text-lg font-black uppercase tracking-tighter">Running Global Audit</h3>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Cross-referencing docs & SSN records</p>
              </div>
              <div className="text-center py-20"><RefreshCw size={32} className="animate-spin mx-auto text-red-500 mb-4"/><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ledger synchronization in progress...</p></div>
          </div>
      </Modal>

      {/* ADD STAFF MODAL */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Staff Entry" size="lg">
          <div className="p-4"><p className="text-center py-10 text-slate-400 font-bold uppercase text-[10px]">Manual Entry Bridge Offline</p></div>
      </Modal>
    </div>
  );
};

export default Staff;