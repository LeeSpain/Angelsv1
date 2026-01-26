
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Mail, Phone, Search, Plus, MapPin, ChevronRight, User, Calendar, 
  FileText, Briefcase, Clock, ShieldCheck, MessageSquare, 
  Loader2, Trash2, Edit, X, Activity, UserPlus, ArrowLeft, 
  CheckCircle2, AlertTriangle, Star, Banknote, Shield, Filter,
  Save, UserCheck, Hash, CreditCard, Shirt, Building, Link2, Copy,
  ChevronLeft, ClipboardList, RefreshCw, AlertCircle, ExternalLink,
  Check, UserCircle, GraduationCap, Users, History, Gavel, ShieldAlert,
  Sparkles, Landmark, Microscope, BrainCircuit, Compass, Info, BookOpen,
  Upload, Target, LayoutList, TrendingUp, Lightbulb
} from 'lucide-react';
import { api } from '../services/api';
import { Staff as StaffType, Region, ComplianceStatus, Contract, Training } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';

type StaffTab = 'overview' | 'employment' | 'documents' | 'training' | 'cases' | 'audit';

const Staff: React.FC = () => {
  const { t, language } = useLanguage();
  const { can } = usePermissions();
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [activeTab, setActiveTab] = useState<StaffTab>('overview');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => { loadStaff(); }, []);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await api.staff.list();
      setStaffList(Array.isArray(data) ? data : []);
    } catch (e) { setStaffList([]); }
    finally { setLoading(false); }
  };

  const filteredStaff = useMemo(() => {
    return staffList.filter(s => {
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      return fullName.includes(searchTerm.toLowerCase());
    });
  }, [staffList, searchTerm]);

  const getComplianceColor = (status: ComplianceStatus) => {
    switch(status) {
        case 'Compliant': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
        case 'Docs Expiring': return 'bg-amber-50 text-amber-700 border-amber-100';
        case 'Non-Compliant': return 'bg-red-50 text-red-700 border-red-100';
        default: return 'bg-slate-50 text-slate-500 border-slate-200';
    }
  };

  const TabBtn: React.FC<{ id: StaffTab; label: string; icon: any }> = ({ id, label, icon: Icon }) => (
    <button 
        onClick={() => setActiveTab(id)}
        className={`flex items-center px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 whitespace-nowrap ${
            activeTab === id 
            ? 'border-red-600 text-red-700 bg-red-50/30' 
            : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'
        }`}
    >
        <Icon size={14} className="mr-2" /> {label}
    </button>
  );

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
          <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Personnel Registry</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • HR Management
                  </span>
              </div>
          </div>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-red-600 hover:bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl shadow-red-100 transition-all active:scale-95 flex items-center gap-2">
              <UserPlus size={20} /> <span className="text-xs font-black uppercase tracking-widest">Add Professional</span>
          </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
          <div className={`flex flex-col border-r border-slate-200 bg-white h-full w-full md:w-[420px] shrink-0 z-20 shadow-xl transition-all ${selectedStaff ? 'hidden xl:flex' : 'flex'}`}>
              <div className="p-8 border-b border-slate-100 space-y-6 bg-slate-50/50">
                  <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                      <input type="text" placeholder="Search directory..." className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                  {loading ? <div className="p-10 text-center animate-pulse text-slate-300 uppercase font-black text-[10px]">Scanning Network...</div> : filteredStaff.map(s => (
                    <div key={s.id} onClick={() => { setSelectedStaff(s); setActiveTab('overview'); }} className={`group p-5 rounded-[2.5rem] border-2 transition-all cursor-pointer ${selectedStaff?.id === s.id ? 'bg-white border-red-600 shadow-2xl' : 'bg-white border-slate-100 hover:border-red-200'}`}>
                      <div className="flex items-center gap-5">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black ${selectedStaff?.id === s.id ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>{s.firstName[0]}{s.lastName[0]}</div>
                          <div className="flex-1 min-w-0">
                              <h4 className="font-black text-slate-900 uppercase tracking-tighter text-base truncate">{s.firstName} {s.lastName}</h4>
                              <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase border tracking-tighter ${getComplianceColor(s.complianceStatus)}`}>{s.complianceStatus}</span>
                          </div>
                      </div>
                    </div>
                  ))}
              </div>
          </div>

          <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
            {selectedStaff ? (
                <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
                    <div className="bg-white border-b border-slate-200 shrink-0 px-10 pt-10 shadow-sm">
                        <div className="flex justify-between items-start mb-10 gap-6">
                            <div className="flex items-center gap-8">
                                <div className="h-24 w-24 rounded-[2.5rem] bg-slate-950 flex items-center justify-center text-white text-4xl font-black border-4 border-white shadow-2xl">{selectedStaff.firstName[0]}{selectedStaff.lastName[0]}</div>
                                <div>
                                    <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                    <div className="flex items-center gap-6 mt-4">
                                        <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><MapPin size={14} className="mr-1.5 text-red-500" /> {selectedStaff.region}</span>
                                        <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><Briefcase size={14} className="mr-1.5 text-blue-500" /> {selectedStaff.employmentType}</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-900 rounded-2xl text-white hover:bg-red-600 transition-all shadow-xl"><X size={24}/></button>
                        </div>
                        <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
                            <TabBtn id="overview" label="Profile Dossier" icon={User} />
                            <TabBtn id="employment" label="Employment & Salary" icon={Landmark} />
                            <TabBtn id="documents" label="Compliance Vault" icon={ShieldCheck} />
                            <TabBtn id="training" label="Training Matrix" icon={GraduationCap} />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                        <div className="max-w-6xl mx-auto space-y-10 pb-24">
                            {activeTab === 'overview' && (
                                <div className="grid grid-cols-2 gap-8 animate-in slide-in-from-bottom-2 duration-500">
                                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2"><User size={14} className="text-red-500"/> Core Identity</h4>
                                        <div className="space-y-6">
                                            <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Position</label><p className="font-black text-slate-800">{selectedStaff.role}</p></div>
                                            <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Phone</label><p className="font-black text-slate-800">{selectedStaff.phone}</p></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {activeTab === 'training' && (
                                <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2 duration-500">
                                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Qualification Matrix</h4>
                                        <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg">+ Register Cert</button>
                                    </div>
                                    <div className="divide-y divide-slate-100">
                                        {(selectedStaff.training || []).map(cert => (
                                            <div key={cert.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm"><GraduationCap size={24} /></div>
                                                    <div>
                                                        <h5 className="font-black text-slate-800 uppercase text-sm tracking-tight">{cert.name}</h5>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Completed: {cert.completionDate}</p>
                                                    </div>
                                                </div>
                                                <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-300 hover:text-blue-600 transition-all shadow-sm"><ExternalLink size={18} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
                    <div className="max-w-md">
                        <div className="w-32 h-32 bg-white rounded-[3rem] shadow-3xl flex items-center justify-center mx-auto mb-10 text-slate-100 border border-slate-100"><Users size={64} strokeWidth={1} /></div>
                        <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase">HR Command Console</h3>
                        <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] leading-loose">Select a clinical professional from the directory to review their dossiers and compliance standing.</p>
                    </div>
                </div>
            )}
          </div>
      </div>
    </div>
  );
};

export default Staff;
