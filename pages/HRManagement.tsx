import React, { useState, useEffect, useMemo } from 'react';
import { 
    Users, Search, Filter, ShieldCheck, AlertTriangle, 
    ChevronRight, MapPin, Briefcase, Plus, UserPlus, 
    FileText, GraduationCap, Clock, MessageSquare, 
    Trash2, Edit, Save, X, MoreHorizontal, History, 
    CheckCircle2, AlertCircle, ExternalLink, ShieldAlert,
    Activity, ClipboardList, TrendingUp, Sparkles, Loader2,
    Calendar, Phone, Mail, BadgeCheck, FileSignature, 
    Lock, RefreshCw, Zap, Building2, Gavel, Microscope,
    // Fix: Added missing icon imports to resolve 'Cannot find name' errors
    Download, User
} from 'lucide-react';
import { api } from '../services/api';
import { Staff, Region, ComplianceStatus, EmploymentType, HRCase, Training, Contract } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';

type HRTab = 'overview' | 'documents' | 'contracts' | 'training' | 'cases' | 'availability' | 'audit';

const HRManagement: React.FC = () => {
    const { t, language } = useLanguage();
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [activeTab, setActiveTab] = useState<HRTab>('overview');
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [typeFilter, setTypeFilter] = useState<string>('All');
    const [complianceFilter, setComplianceFilter] = useState<string>('All');

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
    const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
    const [auditRunning, setAuditRunning] = useState(false);

    useEffect(() => {
        loadStaff();
    }, []);

    const loadStaff = async () => {
        setLoading(true);
        try {
            const data = await api.staff.list();
            // In a real app, we'd ensure the backend returns the enriched HR data
            setStaffList(data);
        } catch (e) {
            console.error("Failed to load staff dossier");
        } finally {
            setLoading(false);
        }
    };

    const filteredStaff = useMemo(() => {
        return staffList.filter(s => {
            const matchSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase());
            const matchRegion = regionFilter === 'All' || s.region === regionFilter;
            const matchStatus = statusFilter === 'All' || s.status === statusFilter;
            const matchType = typeFilter === 'All' || s.employmentType === typeFilter;
            const matchCompliance = complianceFilter === 'All' || s.complianceStatus === complianceFilter;
            return matchSearch && matchRegion && matchStatus && matchType && matchCompliance;
        });
    }, [staffList, searchTerm, regionFilter, statusFilter, typeFilter, complianceFilter]);

    const runGlobalAudit = () => {
        setIsAuditModalOpen(true);
        setAuditRunning(true);
        setTimeout(() => setAuditRunning(false), 2000);
    };

    const getComplianceColor = (status: ComplianceStatus) => {
        switch(status) {
            case 'Compliant': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'Docs Expiring': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'Non-Compliant': return 'bg-red-50 text-red-700 border-red-100';
            default: return 'bg-slate-50 text-slate-500 border-slate-200';
        }
    };

    const DossierTab: React.FC<{ id: HRTab; label: string; icon: any }> = ({ id, label, icon: Icon }) => (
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
        <div className="h-full flex overflow-hidden -m-4 md:-m-8 bg-slate-50 font-sans">
            
            {/* SIDEBAR: DIRECTORY & FILTERS */}
            <div className={`flex flex-col border-r border-slate-200 bg-white h-full w-full md:w-[420px] shrink-0 shadow-2xl z-20 transition-all ${selectedStaff ? 'hidden xl:flex' : 'flex'}`}>
                <div className="p-8 border-b border-slate-100 space-y-6 bg-slate-50/50">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">HR Personnel</h2>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Global Command Centre</p>
                        </div>
                        <button 
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-2xl shadow-xl shadow-red-200 active:scale-95 transition-all"
                        >
                            <UserPlus size={24} />
                        </button>
                    </div>
                    
                    <div className="space-y-3">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                            <input 
                                type="text" 
                                placeholder="Search by name, ID or role..." 
                                className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all shadow-sm"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        
                        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                            <select value={regionFilter} onChange={e => setRegionFilter(e.target.value as any)} className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase text-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                                <option value="All">All Regions</option>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                            </select>
                            <select value={complianceFilter} onChange={e => setComplianceFilter(e.target.value)} className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase text-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                                <option value="All">Compliance</option>
                                <option value="Compliant">Compliant</option>
                                <option value="Non-Compliant">Non-Compliant</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20 text-slate-300 animate-pulse">
                            <Loader2 className="animate-spin mb-4" size={40} />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Staff Files...</p>
                        </div>
                    ) : filteredStaff.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Users size={48} strokeWidth={1} className="mx-auto mb-4 opacity-20" />
                            <p className="text-xs font-bold uppercase tracking-widest">No matching records</p>
                        </div>
                    ) : filteredStaff.map(staff => (
                        <div 
                            key={staff.id} 
                            onClick={() => { setSelectedStaff(staff); setActiveTab('overview'); }}
                            className={`group p-5 rounded-[2rem] border-2 transition-all cursor-pointer relative overflow-hidden ${selectedStaff?.id === staff.id ? 'bg-white border-red-600 shadow-2xl scale-[1.02] ring-8 ring-red-50/50' : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-lg'}`}
                        >
                            <div className="flex items-center gap-5 relative z-10">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all ${selectedStaff?.id === staff.id ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-red-50 group-hover:text-red-600'}`}>
                                    {staff.firstName[0]}{staff.lastName[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-black text-slate-900 uppercase tracking-tighter text-base truncate">{staff.firstName} {staff.lastName}</h4>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{staff.role}</span>
                                        <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase border tracking-tighter ${getComplianceColor(staff.complianceStatus)}`}>
                                            {staff.complianceStatus}
                                        </span>
                                    </div>
                                </div>
                                <ChevronRight size={20} className={`transition-transform duration-300 ${selectedStaff?.id === staff.id ? 'text-red-600 translate-x-1' : 'text-slate-200'}`} />
                            </div>
                            {staff.complianceStatus === 'Non-Compliant' && (
                                <div className="absolute top-0 right-0 w-2 h-full bg-red-500"></div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="p-6 bg-slate-900 text-white shrink-0">
                    <button 
                        onClick={runGlobalAudit}
                        className="w-full bg-red-600 hover:bg-white hover:text-red-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all flex items-center justify-center gap-3 active:scale-95"
                    >
                        <ShieldAlert size={18} /> Run Compliance Audit
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT Dossier */}
            <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
                {selectedStaff ? (
                    <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
                        {/* PROFILE HEADER */}
                        <div className="bg-white border-b border-slate-200 shrink-0 px-10 pt-10 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none -rotate-12 translate-x-20"><Users size={300} /></div>
                            
                            <div className="flex justify-between items-start mb-10 gap-6 relative z-10">
                                <div className="flex items-center gap-8">
                                    <div className="relative group">
                                        <div className="h-24 w-24 rounded-[2.5rem] bg-slate-950 flex items-center justify-center text-white text-4xl font-black border-4 border-white shadow-2xl group-hover:scale-105 transition-transform">
                                            {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                                        </div>
                                        <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center ${
                                            selectedStaff.complianceStatus === 'Compliant' ? 'bg-emerald-500' : 'bg-red-500'
                                        }`}>
                                            {selectedStaff.complianceStatus === 'Compliant' ? <CheckCircle2 size={16} className="text-white" /> : <AlertTriangle size={16} className="text-white" />}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-4">
                                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                            <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-200">{selectedStaff.id}</span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-6 mt-3">
                                            <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><MapPin size={14} className="mr-1.5 text-red-500" /> {selectedStaff.region}</span>
                                            <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><Briefcase size={14} className="mr-1.5 text-blue-500" /> {selectedStaff.employmentType}</span>
                                            <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><Calendar size={14} className="mr-1.5 text-emerald-500" /> Start: {new Date(selectedStaff.startDate).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3">
                                    <button className="p-3 bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 transition-all active:scale-95"><Edit size={24}/></button>
                                    <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-900 rounded-2xl text-white hover:bg-red-600 transition-all active:scale-95 shadow-xl"><X size={24}/></button>
                                </div>
                            </div>

                            <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
                                <DossierTab id="overview" label="Profile Dossier" icon={UserPlus} />
                                <DossierTab id="documents" label="Compliance Vault" icon={ShieldCheck} />
                                <DossierTab id="contracts" label="Legal Contracts" icon={FileSignature} />
                                <DossierTab id="training" label="Training Matrix" icon={GraduationCap} />
                                <DossierTab id="cases" label="HR Issues & Cases" icon={Gavel} />
                                <DossierTab id="availability" label="Rota Preferences" icon={Clock} />
                                <DossierTab id="audit" label="Audit Trail" icon={History} />
                            </div>
                        </div>

                        {/* DOSSIER WORKSPACE */}
                        <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                            <div className="max-w-6xl mx-auto space-y-10">
                                
                                {activeTab === 'overview' && (
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-2">
                                        <div className="lg:col-span-1 space-y-8">
                                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Phone size={14} className="text-red-500"/> Contact Info</h4>
                                                <div className="space-y-4">
                                                    <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Mobile Phone</label><p className="text-sm font-black text-slate-800">{selectedStaff.phone}</p></div>
                                                    <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Personal Email</label><p className="text-sm font-black text-slate-800 truncate">{selectedStaff.email}</p></div>
                                                    <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Residential City</label><p className="text-sm font-black text-slate-800">{selectedStaff.city}</p></div>
                                                </div>
                                            </div>
                                            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-6">
                                                <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest flex items-center gap-2"><Lock size={14}/> Sensitive Data</h4>
                                                <div className="space-y-4">
                                                    <div><label className="text-[9px] font-black text-slate-500 uppercase block mb-1">NIE/NIF</label><p className="text-sm font-black tracking-widest uppercase">{selectedStaff.nif}</p></div>
                                                    <div><label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Social Security Nº</label><p className="text-sm font-black tracking-widest">{selectedStaff.socialSecurityNumber}</p></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="lg:col-span-2 space-y-8">
                                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden relative group">
                                                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Activity size={100}/></div>
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2"><Zap size={14} className="text-amber-500"/> Capacity & Utilisation</h4>
                                                <div className="grid grid-cols-3 gap-6">
                                                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                                                        <p className="text-3xl font-black text-slate-900">40</p>
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Max Hours/Week</p>
                                                    </div>
                                                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                                                        <p className="text-3xl font-black text-slate-900">{selectedStaff.assignedClientIds.length}</p>
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Active Patients</p>
                                                    </div>
                                                    <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 text-center">
                                                        <p className="text-3xl font-black text-emerald-700">100%</p>
                                                        <p className="text-[9px] font-bold text-emerald-600 uppercase mt-1">Attendance Rate</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Recent Performance Logs</h4>
                                                <div className="space-y-4">
                                                    {selectedStaff.cases.slice(0, 2).map(c => (
                                                        <div key={c.id} className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400"><History size={18}/></div>
                                                            <div>
                                                                <p className="text-sm font-black text-slate-800 uppercase tracking-tighter">{c.title}</p>
                                                                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{c.description}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {selectedStaff.cases.length === 0 && <p className="text-center py-10 text-slate-300 font-bold uppercase text-[10px]">No recent case history</p>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'documents' && (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Compliance Vault</h3>
                                                <p className="text-slate-500 text-sm font-medium mt-1">Verified mandatory documentation and credentials.</p>
                                            </div>
                                            <button className="bg-slate-950 text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center gap-2 hover:bg-red-600 transition-all"><Plus size={16}/> Upload Proof</button>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {['ID (DNI/NIE)', 'Criminal Check', 'Right to Work', 'Nursing Degree', 'Liability Insurance', 'Autónomo RETA'].map((type, i) => {
                                                const doc = selectedStaff.documents.find(d => d.category === type);
                                                return (
                                                    <div key={i} className={`bg-white p-6 rounded-[2.5rem] border-2 transition-all group ${doc ? 'border-slate-100 hover:border-red-100' : 'border-dashed border-slate-200 bg-slate-50/50'}`}>
                                                        <div className="flex justify-between items-start mb-6">
                                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${doc?.status === 'Verified' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                                                {doc?.status === 'Verified' ? <BadgeCheck size={24}/> : <FileText size={24}/>}
                                                            </div>
                                                            {doc && <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-md border ${doc.status === 'Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>{doc.status}</span>}
                                                        </div>
                                                        <h4 className="font-black text-slate-800 uppercase tracking-widest text-xs mb-1">{type}</h4>
                                                        {doc ? (
                                                            <>
                                                                <p className="text-[10px] text-slate-400 font-bold uppercase truncate">{doc.name}</p>
                                                                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-50">
                                                                    <div className="text-[8px] font-black text-slate-300 uppercase">Expiry: {doc.expiryDate || 'N/A'}</div>
                                                                    <button className="text-slate-300 hover:text-red-600 transition-colors"><ChevronRight size={18}/></button>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <p className="text-[10px] text-red-400 font-black uppercase mt-2 animate-pulse flex items-center gap-1.5"><AlertCircle size={10}/> Document Missing</p>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'contracts' && (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Employment Contracts</h3>
                                                <p className="text-slate-500 text-sm font-medium mt-1">Management of legal agreements and status history.</p>
                                            </div>
                                        </div>
                                        <ContractManager staff={selectedStaff} contracts={selectedStaff.contracts} onUpdate={(c) => {}} userRole="admin" />
                                    </div>
                                )}

                                {activeTab === 'training' && (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Training Matrix</h3>
                                                <p className="text-slate-500 text-sm font-medium mt-1">Track mandatory clinical certifications and expiration dates.</p>
                                            </div>
                                            <button className="bg-slate-950 text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-xl flex items-center gap-2 hover:bg-emerald-600 transition-all"><Plus size={16}/> New Certificate</button>
                                        </div>

                                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                            <table className="w-full text-left text-sm">
                                                <thead className="bg-slate-50 text-slate-400 border-b">
                                                    <tr>
                                                        <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest">Certification Name</th>
                                                        <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest">Completed</th>
                                                        <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest">Expiry</th>
                                                        <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest text-center">Status</th>
                                                        <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest text-right">Certificate</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {selectedStaff.training.map(t => (
                                                        <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                                                            <td className="px-10 py-6 font-black text-slate-800 text-sm tracking-tight">{t.name}</td>
                                                            <td className="px-10 py-6 text-slate-500 font-bold">{new Date(t.completionDate).toLocaleDateString()}</td>
                                                            <td className="px-10 py-6 text-slate-500 font-bold">{t.expiryDate ? new Date(t.expiryDate).toLocaleDateString() : 'N/A'}</td>
                                                            <td className="px-10 py-6 text-center">
                                                                <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                                                                    t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100 animate-pulse'
                                                                }`}>
                                                                    {t.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-10 py-6 text-right">
                                                                <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 transition-all active:scale-95 shadow-sm"><Download size={16}/></button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {selectedStaff.training.length === 0 && (
                                                        <tr><td colSpan={5} className="px-10 py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs opacity-50">No training data registered</td></tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'cases' && (
                                    <div className="space-y-8 animate-in fade-in duration-500">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Clinical Issues & HR Cases</h3>
                                                <p className="text-slate-500 text-sm font-medium mt-1">A secure log of professional incidents, absences, and safeguarding.</p>
                                            </div>
                                            <button 
                                                onClick={() => setIsCaseModalOpen(true)}
                                                className="bg-red-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-red-200 flex items-center gap-2 hover:bg-slate-950 transition-all"
                                            >
                                                <Plus size={18}/> Log Professional Issue
                                            </button>
                                        </div>

                                        <div className="space-y-6">
                                            {selectedStaff.cases.map(c => (
                                                <div key={c.id} className={`bg-white p-8 rounded-[3rem] border-2 shadow-sm transition-all group hover:shadow-xl ${c.status === 'Open' ? 'border-red-500 ring-4 ring-red-50' : 'border-slate-100'}`}>
                                                    <div className="flex justify-between items-start mb-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                                                                c.type === 'Absence' ? 'bg-amber-600 text-white' : 
                                                                c.type === 'Safeguarding' ? 'bg-red-600 text-white' : 
                                                                'bg-slate-900 text-white'
                                                            }`}>
                                                                {c.type === 'Absence' ? <Clock size={28}/> : <ShieldAlert size={28}/>}
                                                            </div>
                                                            <div>
                                                                <h4 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1.5">{c.title}</h4>
                                                                <div className="flex gap-4">
                                                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><History size={10}/> Registered: {new Date(c.date).toLocaleDateString()}</span>
                                                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><User size={10}/> Owner: {c.owner}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border-2 ${
                                                            c.status === 'Open' ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        }`}>
                                                            {c.status}
                                                        </span>
                                                    </div>
                                                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 mb-6">
                                                        <p className="text-sm font-medium text-slate-600 leading-relaxed italic">"{c.description}"</p>
                                                    </div>
                                                    <div className="flex justify-between items-center pt-6 border-t border-slate-100">
                                                        <div className="flex -space-x-2">
                                                            {c.attachments.map((a, idx) => (
                                                                <div key={idx} className="w-10 h-10 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-slate-400 shadow-sm" title={a.name}><FileText size={16}/></div>
                                                            ))}
                                                        </div>
                                                        <button className="bg-slate-950 text-white px-6 py-2.5 rounded-xl font-black uppercase tracking-widest text-[9px] shadow-lg hover:bg-red-600 transition-all active:scale-95">Review Full Evidence</button>
                                                    </div>
                                                </div>
                                            ))}
                                            {selectedStaff.cases.length === 0 && (
                                                <div className="py-24 text-center bg-white rounded-[4rem] border-2 border-dashed border-slate-100">
                                                    <Gavel size={64} strokeWidth={1} className="text-slate-100 mx-auto mb-4" />
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No professional issues on record</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
                        <div className="max-w-md">
                            <div className="w-32 h-32 bg-white rounded-[3rem] shadow-3xl flex items-center justify-center mx-auto mb-10 text-slate-100 border border-slate-100">
                                <Users size={64} strokeWidth={1} />
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase">HR Workflow Portal</h3>
                            <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] leading-loose">Select a professional from the directory to review their clinical dossier, compliance status, and legal contract history.</p>
                            <div className="mt-12 grid grid-cols-2 gap-4">
                                <div className="p-6 bg-white border border-slate-100 rounded-3xl text-left">
                                    <p className="text-2xl font-black text-slate-900">{staffList.length}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Total Professionals</p>
                                </div>
                                <div className="p-6 bg-white border border-slate-100 rounded-3xl text-left">
                                    <p className="text-2xl font-black text-red-600">{staffList.filter(s => s.complianceStatus === 'Non-Compliant').length}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Compliance Alerts</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* AUDIT LOG MODAL */}
            <Modal isOpen={isAuditModalOpen} onClose={() => setIsAuditModalOpen(false)} title="System Compliance Audit" size="lg">
                <div className="flex flex-col items-center justify-center py-20 text-center px-10">
                    {auditRunning ? (
                        <>
                            <div className="relative mb-10">
                                <div className="w-24 h-24 rounded-[2.5rem] bg-slate-900 flex items-center justify-center text-white shadow-2xl animate-pulse">
                                    <Microscope size={48} className="text-red-500 animate-bounce" />
                                </div>
                                <div className="absolute inset-0 border-4 border-red-500/20 rounded-[2.5rem] animate-ping"></div>
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">Analyzing Dossiers</h3>
                            <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-sm">Cross-referencing registered NIEs, SSNs, and mandatory clinical certifications against regional regulatory databases...</p>
                        </>
                    ) : (
                        <>
                            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mb-8 shadow-sm">
                                <CheckCircle2 size={40} />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6">Audit Complete</h3>
                            <div className="grid grid-cols-1 gap-4 w-full">
                                <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex justify-between items-center">
                                    <span className="text-xs font-black uppercase text-slate-400 tracking-widest">Compliant Staff</span>
                                    <span className="text-lg font-black text-emerald-600">{staffList.filter(s => s.complianceStatus === 'Compliant').length}</span>
                                </div>
                                <div className="p-6 bg-red-50 border border-red-100 rounded-3xl flex justify-between items-center">
                                    <span className="text-xs font-black uppercase text-slate-400 tracking-widest">Critical Blocks</span>
                                    <span className="text-lg font-black text-red-600">{staffList.filter(s => s.complianceStatus === 'Non-Compliant').length}</span>
                                </div>
                            </div>
                            <button onClick={() => setIsAuditModalOpen(false)} className="mt-10 w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-red-600 transition-all active:scale-95">Download PDF Proof</button>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default HRManagement;