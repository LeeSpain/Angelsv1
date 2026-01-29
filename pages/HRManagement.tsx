
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Users, Search, ShieldCheck, AlertTriangle, 
    ChevronRight, MapPin, Briefcase, UserPlus, 
    FileText, Gavel, GraduationCap, Clock, 
    Trash2, Edit, Save, X, MoreHorizontal, History, 
    ShieldAlert, Activity, Sparkles, Loader2, 
    BadgeCheck, FileSignature, 
    Lock, RefreshCw, Zap, Landmark, Microscope,
    User, Bot, Send as SendIcon, BrainCircuit, Mic, Target,
    BookOpen, Info, Compass, LayoutList, Lightbulb, TrendingUp,
    Phone, Mail, CreditCard, Shirt, Check, Calendar, AlertCircle,
    Eye, Upload, Verified, Pill, HeartPulse, Building2, UserCog, UserCheck,
    ScanLine, ShieldAlert as ShieldIcon, CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';
import { Staff, Region, ComplianceStatus, HRCase, Training, Contract, StaffDocument, EmploymentType, StaffAvailability } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';
import DashboardPage from '../components/dashboard/DashboardPage';
import { geminiService } from '../services/geminiService';

type HRTab = 'overview' | 'employment' | 'compliance' | 'health' | 'contracts' | 'availability' | 'audit';

const HRManagement: React.FC = () => {
    const { t, language } = useLanguage();
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [activeTab, setActiveTab] = useState<HRTab>('overview');
    
    // Deep Editing States
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [editData, setEditData] = useState<Staff | null>(null);

    // AI Audit State
    const [isAuditing, setIsAuditing] = useState(false);
    const [auditResult, setAuditResult] = useState<string | null>(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newStaff, setNewStaff] = useState({
        firstName: '',
        lastName: '',
        role: 'Care Assistant',
        email: '',
        region: 'Costa del Sol' as Region,
        employmentType: 'Employee' as EmploymentType
    });

    useEffect(() => {
        loadStaff();
    }, []);

    const loadStaff = async () => {
        setLoading(true);
        try {
            const data = await api.staff.list();
            setStaffList(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleAddStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.staff.create({
                ...newStaff,
                status: 'Active',
                complianceStatus: 'Non-Compliant',
                startDate: new Date().toISOString().split('T')[0],
                phone: '+34 ',
                assignedClientIds: [],
                availability: [
                    { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                    { day: 'Saturday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
                    { day: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' }
                ],
                documents: [],
                contracts: [],
                training: [],
                cases: [],
                complianceChecklist: {
                    prlTraining: false,
                    deliitosSexuales: false,
                    foodHandlerCert: false,
                    rcInsurance: false
                },
                vaccinations: {
                    covid: false,
                    flu: false,
                    hepB: false
                },
                auditTrail: [{
                    id: `au_${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    user: 'Nicola Wakeman',
                    action: 'Profile Initialized',
                    details: 'Manual entry via HR CRM Gateway'
                }]
            });
            setStaffList([res, ...staffList]);
            setIsAddModalOpen(false);
            setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', email: '', region: 'Costa del Sol', employmentType: 'Employee' });
            setSelectedStaff(res);
        } catch (e) {
            alert("Intake Protocol Failed.");
        }
    };

    const handleRunNeuralAudit = async () => {
        if (!selectedStaff) return;
        setIsAuditing(true);
        setAuditResult(null);
        try {
            const message = `Perform a high-fidelity HR audit for ${selectedStaff.firstName} ${selectedStaff.lastName}. Role: ${selectedStaff.role}. Analyze their compliance Status: ${selectedStaff.complianceStatus}. Document count: ${selectedStaff.documents.length}. Employment: ${selectedStaff.employmentType}. Identify risks related to Spanish labor laws and provide 3 actionable items for the HR manager.`;
            const response = await geminiService.chat(message, language);
            setAuditResult(response.text);
        } catch (e) {
            setAuditResult("Compliance engine synchronization error.");
        } finally {
            setIsAuditing(false);
        }
    };

    const handleEditToggle = () => {
        if (isEditing && editData) {
            setIsEditing(false);
            setEditData(null);
        } else if (selectedStaff) {
            // Create a deep copy for editing
            setEditData(JSON.parse(JSON.stringify(selectedStaff)));
            setIsEditing(true);
        }
    };

    const handleSaveEdit = async () => {
        if (!editData) return;
        try {
            const auditEntry = {
                id: `au_${Date.now()}`,
                timestamp: new Date().toISOString(),
                user: 'Admin HQ',
                action: 'Dossier Synchronized',
                details: `Administrative update to ${activeTab} records.`
            };
            const finalData = {
                ...editData,
                auditTrail: [auditEntry, ...(editData.auditTrail || [])]
            };
            const res = await api.staff.update(editData.id, finalData);
            setStaffList(prev => prev.map(s => s.id === editData.id ? res : s));
            setSelectedStaff(res);
            setIsEditing(false);
            setEditData(null);
        } catch (e) {
            alert("Update Synchronization Failed.");
        }
    };

    const updateField = (path: string, value: any) => {
        if (!editData) return;
        const keys = path.split('.');
        setEditData(prev => {
            if (!prev) return null;
            const updated = { ...prev };
            let current: any = updated;
            for (let i = 0; i < keys.length - 1; i++) {
                current[keys[i]] = { ...current[keys[i]] };
                current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = value;
            return updated;
        });
    };

    const filteredStaff = useMemo(() => {
        return staffList.filter(s => {
            const matchSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase());
            const matchRegion = regionFilter === 'All' || s.region === regionFilter;
            return matchSearch && matchRegion;
        });
    }, [staffList, searchTerm, regionFilter]);

    const getComplianceBadge = (status: ComplianceStatus) => {
        switch(status) {
            case 'Compliant': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest shadow-sm">Compliant</span>;
            case 'Docs Expiring': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-widest shadow-sm">Expiring</span>;
            case 'Non-Compliant': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-red-50 text-red-600 border border-red-100 uppercase tracking-widest shadow-sm">Non-Compliant</span>;
            case 'Missing Docs': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-widest shadow-sm">Missing Items</span>;
            default: return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-muted text-muted-foreground uppercase tracking-widest shadow-sm">Unknown</span>;
        }
    };

    const inputClasses = "w-full bg-muted/30 border border-input rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all";
    const editInputClasses = "w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all shadow-sm";
    const labelClasses = "text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] block mb-2 ml-1";

    const TabButton = ({ id, label, icon: Icon }: { id: HRTab, label: string, icon: any }) => (
        <button 
            onClick={() => { setActiveTab(id); setAuditResult(null); }}
            className={`flex items-center gap-2 px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 whitespace-nowrap ${
                activeTab === id 
                ? 'border-primary text-primary bg-primary/5' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
        >
            <Icon size={14} className={activeTab === id ? 'text-primary' : 'text-slate-400'} /> {label}
        </button>
    );

    const activeStaff = editData || selectedStaff;

    return (
        <DashboardPage 
            title="Personnel & HR" 
            subtitle="Centralized Clinical Dossiers • Regional Roster & Compliance"
            actions={
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select 
                            value={regionFilter} 
                            onChange={(e) => setRegionFilter(e.target.value as any)}
                            className="appearance-none bg-background border rounded-xl pl-9 pr-8 py-2 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm"
                        >
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                    <button onClick={() => setIsAddModalOpen(true)} className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:opacity-90 transition-all flex items-center gap-2 active:scale-95">
                        <UserPlus size={16} /> Add Professional
                    </button>
                </div>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-[2rem] bg-card shadow-2xl overflow-hidden relative border-slate-200">
                {/* DIRECTORY SIDEBAR */}
                <div className={`w-full md:w-80 border-r flex flex-col shrink-0 transition-all ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-6 border-b bg-slate-50/50">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search personnel..." 
                                className="w-full pl-11 pr-4 py-3 bg-white border rounded-[1.25rem] text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all shadow-sm"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
                        {loading ? (
                            <div className="p-12 text-center flex flex-col items-center gap-4">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Personnel...</p>
                            </div>
                        ) : filteredStaff.length === 0 ? (
                            <div className="py-20 text-center text-slate-300">
                                <Users size={48} className="mx-auto mb-4 opacity-20" />
                                <p className="text-xs font-black uppercase tracking-widest">No matching records</p>
                            </div>
                        ) : filteredStaff.map(s => (
                            <button 
                                key={s.id}
                                onClick={() => { setSelectedStaff(s); setActiveTab('overview'); setIsEditing(false); setAuditResult(null); }}
                                className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 border-2 ${selectedStaff?.id === s.id ? 'bg-primary/5 border-primary shadow-lg shadow-primary/5' : 'border-transparent hover:bg-slate-50 hover:border-slate-100'}`}
                            >
                                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center font-black text-sm border shadow-sm shrink-0 transition-transform ${selectedStaff?.id === s.id ? 'bg-primary text-white scale-105' : 'bg-slate-100 text-slate-400'}`}>
                                    {s.firstName[0]}{s.lastName[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-black truncate leading-none mb-1.5 ${selectedStaff?.id === s.id ? 'text-primary' : 'text-slate-900'}`}>{s.firstName} {s.lastName}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest truncate">{s.role}</p>
                                </div>
                                <div className="flex flex-col items-end gap-1.5 shrink-0">
                                    <div className={`w-2 h-2 rounded-full ${s.complianceStatus === 'Compliant' ? 'bg-emerald-500' : 'bg-red-500'} shadow-[0_0_8px_rgba(0,0,0,0.1)]`} />
                                    <ChevronRight size={14} className={selectedStaff?.id === s.id ? 'text-primary' : 'text-slate-200'} />
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* DETAIL WORKSPACE */}
                <div className="flex-1 flex flex-col min-w-0 bg-white relative">
                    {selectedStaff && activeStaff ? (
                        <>
                            {/* Card Header */}
                            <div className="px-10 py-8 border-b bg-white shrink-0">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-8">
                                        <div className="relative group">
                                            <div className="h-24 w-24 rounded-[2.5rem] bg-slate-900 flex items-center justify-center text-4xl font-black text-white shadow-2xl border-4 border-white ring-8 ring-slate-50 transition-transform group-hover:scale-105">
                                                {activeStaff.firstName[0]}{activeStaff.lastName[0]}
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 p-2 bg-emerald-500 text-white rounded-xl shadow-lg border-2 border-white">
                                                <BadgeCheck size={16} />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-4">
                                                {isEditing ? (
                                                    <div className="flex gap-2">
                                                        <input className={`${editInputClasses} !p-2 !text-xl w-32`} value={activeStaff.firstName} onChange={e => updateField('firstName', e.target.value)} />
                                                        <input className={`${editInputClasses} !p-2 !text-xl w-40`} value={activeStaff.lastName} onChange={e => updateField('lastName', e.target.value)} />
                                                    </div>
                                                ) : (
                                                    <h2 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">{activeStaff.firstName} {activeStaff.lastName}</h2>
                                                )}
                                                {getComplianceBadge(activeStaff.complianceStatus)}
                                            </div>
                                            <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                                {isEditing ? (
                                                    <div className="flex gap-4">
                                                        <select className={`${editInputClasses} !p-1.5 !text-[10px]`} value={activeStaff.region} onChange={e => updateField('region', e.target.value)}>
                                                            <option value="Costa del Sol">Costa del Sol</option>
                                                            <option value="Costa Blanca">Costa Blanca</option>
                                                        </select>
                                                        <select className={`${editInputClasses} !p-1.5 !text-[10px]`} value={activeStaff.role} onChange={e => updateField('role', e.target.value)}>
                                                            <option value="Registered Nurse">Registered Nurse</option>
                                                            <option value="Lead Nurse">Lead Nurse</option>
                                                            <option value="Care Assistant">Care Assistant</option>
                                                            <option value="Senior Carer">Senior Carer</option>
                                                        </select>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <span className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600"><MapPin size={12} className="text-primary" /> {activeStaff.region}</span>
                                                        <span className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600"><Briefcase size={12} className="text-primary" /> {activeStaff.role}</span>
                                                        <span className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-600"><History size={12} className="text-primary" /> Member since {new Date(activeStaff.startDate).getFullYear()}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={handleRunNeuralAudit}
                                            disabled={isAuditing}
                                            className="px-4 py-3 bg-red-50 text-red-600 rounded-2xl font-black uppercase tracking-widest text-[9px] hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center gap-2"
                                        >
                                            {isAuditing ? <Loader2 size={14} className="animate-spin" /> : <BrainCircuit size={14} />} 
                                            Neural Audit
                                        </button>
                                        {isEditing ? (
                                            <button onClick={handleSaveEdit} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center gap-2 hover:bg-emerald-700 transition-all"><Save size={16} /> Sync Dossier</button>
                                        ) : (
                                            <button onClick={handleEditToggle} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 hover:text-slate-900 transition-all border border-slate-100 shadow-sm"><Edit size={20} /></button>
                                        )}
                                        <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all border border-slate-100 shadow-sm"><Trash2 size={20} /></button>
                                        <button onClick={() => { setSelectedStaff(null); setIsEditing(false); }} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 hover:text-slate-900 transition-all border border-slate-100 shadow-sm"><X size={20} /></button>
                                    </div>
                                </div>

                                <div className="flex mt-8 border-b-0 overflow-x-auto no-scrollbar gap-1">
                                    <TabButton id="overview" label="Personal" icon={User} />
                                    <TabButton id="employment" label="Employment" icon={Landmark} />
                                    <TabButton id="compliance" label="Compliance" icon={ShieldCheck} />
                                    <TabButton id="health" label="Health & Uniform" icon={HeartPulse} />
                                    <TabButton id="contracts" label="Ledgers" icon={FileSignature} />
                                    <TabButton id="availability" label="Capacity" icon={Clock} />
                                    <TabButton id="audit" label="Log" icon={History} />
                                </div>
                            </div>

                            {/* Card Content Area */}
                            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-slate-50/50">
                                <div className="max-w-5xl mx-auto pb-20">

                                    {/* AI AUDIT RESULT OVERLAY */}
                                    {auditResult && (
                                        <div className="mb-8 p-8 bg-slate-950 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in slide-in-from-top-4 duration-500 border border-white/10 group">
                                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Bot size={120} /></div>
                                            <button onClick={() => setAuditResult(null)} className="absolute top-6 right-6 text-slate-500 hover:text-white"><X size={20}/></button>
                                            <div className="flex items-center gap-3 mb-6">
                                                <Sparkles className="text-primary animate-pulse" size={20} />
                                                <h4 className="text-xs font-black uppercase tracking-[0.4em] text-primary">Intelligence Synthesis</h4>
                                            </div>
                                            <div className="prose prose-invert prose-sm max-w-none">
                                                <p className="text-sm font-medium leading-relaxed text-slate-300 whitespace-pre-wrap">{auditResult}</p>
                                            </div>
                                            <div className="mt-8 flex gap-4 pt-6 border-t border-white/5">
                                                <button className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Download Report</button>
                                                <button className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white">Flag for Clinical Lead</button>
                                            </div>
                                        </div>
                                    )}
                                    
                                    {activeTab === 'overview' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                            <div className="lg:col-span-2 space-y-8">
                                                <DetailCard title="Personal Identity">
                                                    <div className="grid grid-cols-2 gap-8">
                                                        <EditInfoBlock isEditing={isEditing} label="Legal Identity (NIF/NIE)" value={activeStaff.nif || 'Missing'} editContent={<input className={editInputClasses} value={activeStaff.nif} onChange={e => updateField('nif', e.target.value.toUpperCase())} />} isAlert={!activeStaff.nif} />
                                                        <EditInfoBlock isEditing={isEditing} label="Mobile Contact" value={activeStaff.phone} icon={Phone} editContent={<input className={editInputClasses} value={activeStaff.phone} onChange={e => updateField('phone', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Clinical Email" value={activeStaff.email} icon={Mail} editContent={<input className={editInputClasses} value={activeStaff.email} onChange={e => updateField('email', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Start Date" value={new Date(activeStaff.startDate).toLocaleDateString()} icon={Calendar} editContent={<input type="date" className={editInputClasses} value={activeStaff.startDate} onChange={e => updateField('startDate', e.target.value)} />} />
                                                        <div className="col-span-2">
                                                            <EditInfoBlock isEditing={isEditing} label="Residential Address" value={`${activeStaff.address || 'Not Registered'}, ${activeStaff.city || ''}`} editContent={<><input className={editInputClasses} value={activeStaff.address} onChange={e => updateField('address', e.target.value)} placeholder="Address" /><input className={`${editInputClasses} mt-2`} value={activeStaff.city} onChange={e => updateField('city', e.target.value)} placeholder="City" /></>} />
                                                        </div>
                                                    </div>
                                                </DetailCard>

                                                <DetailCard title="Clinical Emergency Liaison">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                        <EditInfoBlock isEditing={isEditing} label="Contact Name" value={activeStaff.emergencyContact?.name || 'N/A'} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.name} onChange={e => updateField('emergencyContact.name', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Relationship" value={activeStaff.emergencyContact?.relationship || 'N/A'} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.relationship} onChange={e => updateField('emergencyContact.relationship', e.target.value)} />} />
                                                        <div className="col-span-2">
                                                            <EditInfoBlock isEditing={isEditing} label="Emergency Phone" value={activeStaff.emergencyContact?.phone || 'N/A'} icon={Phone} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.phone} onChange={e => updateField('emergencyContact.phone', e.target.value)} />} />
                                                        </div>
                                                    </div>
                                                </DetailCard>
                                            </div>

                                            <div className="space-y-8">
                                                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><ShieldCheck size={100} /></div>
                                                    <h3 className="text-xs font-black text-primary uppercase tracking-[0.4em] mb-6">Compliance Score</h3>
                                                    <div className="space-y-6">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-slate-400 text-[10px] font-bold uppercase">Health & Safety Rating</span>
                                                            <span className="text-emerald-400 font-black">94%</span>
                                                        </div>
                                                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                            <div className="h-full bg-emerald-500 w-[94%]" />
                                                        </div>
                                                        <p className="text-xs text-slate-400 leading-relaxed font-medium">Fully vetted for immediate clinical deployment in {activeStaff.region}.</p>
                                                    </div>
                                                </div>
                                                <DetailCard title="Core Stats">
                                                    <div className="space-y-4">
                                                        <div className="flex justify-between text-xs font-bold border-b pb-2"><span className="text-slate-400 uppercase tracking-widest">Active Cases</span><span className="text-slate-900">{(activeStaff.assignedClientIds || []).length}</span></div>
                                                        <div className="flex justify-between text-xs font-bold border-b pb-2"><span className="text-slate-400 uppercase tracking-widest">Status</span><span className="text-emerald-600">{activeStaff.status}</span></div>
                                                        <div className="flex justify-between text-xs font-bold"><span className="text-slate-400 uppercase tracking-widest">Region</span><span className="text-slate-900">{activeStaff.region}</span></div>
                                                    </div>
                                                </DetailCard>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'employment' && (
                                        <div className="space-y-8 animate-in fade-in duration-500">
                                            <DetailCard title="Fiscal Architecture">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                                    <div className="space-y-8">
                                                        <EditInfoBlock isEditing={isEditing} label="Employment Type" value={activeStaff.employmentType} icon={Briefcase} editContent={<select className={editInputClasses} value={activeStaff.employmentType} onChange={e => updateField('employmentType', e.target.value)}><option value="Employee">Employee</option><option value="Autónomo">Autónomo</option></select>} />
                                                        <EditInfoBlock isEditing={isEditing} label="SSN (Seguridad Social)" value={activeStaff.socialSecurityNumber || 'Not Logged'} isAlert={!activeStaff.socialSecurityNumber} editContent={<input className={editInputClasses} value={activeStaff.socialSecurityNumber} onChange={e => updateField('socialSecurityNumber', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Hourly Yield (€)" value={`${activeStaff.hourlyRate}/hr`} icon={TrendingUp} editContent={<input type="number" className={editInputClasses} value={activeStaff.hourlyRate} onChange={e => updateField('hourlyRate', parseFloat(e.target.value))} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Max Weekly Capacity" value={`${activeStaff.maxWeeklyHours || 40}h`} icon={Clock} editContent={<input type="number" className={editInputClasses} value={activeStaff.maxWeeklyHours} onChange={e => updateField('maxWeeklyHours', parseInt(e.target.value))} />} />
                                                    </div>
                                                    <div className="bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100 space-y-8">
                                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2"><CreditCard size={14} className="text-primary" /> Banking & Settlement</h4>
                                                        <div className="space-y-6">
                                                            <EditInfoBlock isEditing={isEditing} label="Bank Identifier" value={activeStaff.bankDetails?.bankName || 'Missing'} editContent={<input className={editInputClasses} value={activeStaff.bankDetails?.bankName} onChange={e => updateField('bankDetails.bankName', e.target.value)} />} />
                                                            <EditInfoBlock isEditing={isEditing} label="IBAN (Account Number)" value={activeStaff.bankDetails?.iban || 'Missing'} isAlert={!activeStaff.bankDetails?.iban} editContent={<input className={editInputClasses} value={activeStaff.bankDetails?.iban} onChange={e => updateField('bankDetails.iban', e.target.value)} />} />
                                                            <EditInfoBlock isEditing={isEditing} label="SWIFT / BIC" value={activeStaff.bankDetails?.swift || 'Missing'} editContent={<input className={editInputClasses} value={activeStaff.bankDetails?.swift} onChange={e => updateField('bankDetails.swift', e.target.value)} />} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'compliance' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                                            <DetailCard title="Compliance Checklist (Spain)">
                                                <div className="space-y-3">
                                                    <ComplianceCheckToggle 
                                                        isEditing={isEditing} label="PRL Training Complete" 
                                                        checked={activeStaff.complianceChecklist?.prlTraining} 
                                                        onChange={v => updateField('complianceChecklist.prlTraining', v)} 
                                                    />
                                                    <ComplianceCheckToggle 
                                                        isEditing={isEditing} label="Criminal Record (Sexual) Verified" 
                                                        checked={activeStaff.complianceChecklist?.deliitosSexuales} 
                                                        onChange={v => updateField('complianceChecklist.deliitosSexuales', v)} 
                                                    />
                                                    <ComplianceCheckToggle 
                                                        isEditing={isEditing} label="Food Handler Certificate" 
                                                        checked={activeStaff.complianceChecklist?.foodHandlerCert} 
                                                        onChange={v => updateField('complianceChecklist.foodHandlerCert', v)} 
                                                    />
                                                    <ComplianceCheckToggle 
                                                        isEditing={isEditing} label="Public Liability (RC) Insurance" 
                                                        checked={activeStaff.complianceChecklist?.rcInsurance} 
                                                        onChange={v => updateField('complianceChecklist.rcInsurance', v)} 
                                                    />
                                                </div>
                                            </DetailCard>
                                            <DetailCard title="Vetting Timeline">
                                                <div className="space-y-4">
                                                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                                        <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center"><Check size={16}/></div><span className="text-xs font-bold uppercase tracking-tight">Identity Verification</span></div>
                                                        <span className="text-[10px] font-mono text-slate-400">PASSED</span>
                                                    </div>
                                                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                                                        <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center"><Check size={16}/></div><span className="text-xs font-bold uppercase tracking-tight">Right to Work (TIE/NIE)</span></div>
                                                        <span className="text-[10px] font-mono text-slate-400">PASSED</span>
                                                    </div>
                                                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between opacity-50">
                                                        <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center"><Clock size={16}/></div><span className="text-xs font-bold uppercase tracking-tight">Professional Interview</span></div>
                                                        <span className="text-[10px] font-mono text-slate-400">PENDING</span>
                                                    </div>
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'health' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                                            <DetailCard title="Clinical Vaccinations">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <VaccineEditBlock isEditing={isEditing} label="COVID-19" checked={activeStaff.vaccinations?.covid} date={activeStaff.vaccinations?.covidDate} onCheckChange={(v:any) => updateField('vaccinations.covid', v)} onDateChange={(d:any) => updateField('vaccinations.covidDate', d)} />
                                                    <VaccineEditBlock isEditing={isEditing} label="Seasonal Flu" checked={activeStaff.vaccinations?.flu} date={activeStaff.vaccinations?.fluDate} onCheckChange={(v:any) => updateField('vaccinations.flu', v)} onDateChange={(d:any) => updateField('vaccinations.fluDate', d)} />
                                                    <VaccineEditBlock isEditing={isEditing} label="Hepatitis B" checked={activeStaff.vaccinations?.hepB} date={activeStaff.vaccinations?.hepBDate} onCheckChange={(v:any) => updateField('vaccinations.hepB', v)} onDateChange={(d:any) => updateField('vaccinations.hepBDate', d)} />
                                                </div>
                                            </DetailCard>
                                            <DetailCard title="Uniform & Kits">
                                                <div className="grid grid-cols-2 gap-8">
                                                    <div>
                                                        <label className={labelClasses}>Tunic / Top Size</label>
                                                        {isEditing ? (
                                                            <select className={editInputClasses} value={activeStaff.uniformSize} onChange={e => updateField('uniformSize', e.target.value)}>
                                                                <option value="XS">XS</option><option value="S">S</option><option value="M">M</option><option value="L">L</option><option value="XL">XL</option><option value="XXL">XXL</option>
                                                            </select>
                                                        ) : (
                                                            <div className="h-12 w-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-black border border-red-100">{activeStaff.uniformSize || '-'}</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className={labelClasses}>Trouser / Scrub Size</label>
                                                        {isEditing ? (
                                                            <select className={editInputClasses} value={activeStaff.trousersSize} onChange={e => updateField('trousersSize', e.target.value)}>
                                                                <option value="XS">XS</option><option value="S">S</option><option value="M">M</option><option value="L">L</option><option value="XL">XL</option><option value="XXL">XXL</option>
                                                            </select>
                                                        ) : (
                                                            <div className="h-12 w-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-black border border-red-100">{activeStaff.trousersSize || '-'}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'contracts' && (
                                        <div className="animate-in fade-in duration-500">
                                            <ContractManager 
                                                staff={activeStaff} 
                                                contracts={activeStaff.contracts || []} 
                                                userRole="admin" 
                                                onUpdate={(c) => updateField('contracts', c)} 
                                            />
                                        </div>
                                    )}

                                    {activeTab === 'availability' && (
                                        <div className="space-y-6 animate-in fade-in duration-500">
                                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                                <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
                                                    <div><h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2"><Clock size={16} className="text-primary" /> Weekly Capacity Matrix</h4><p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Defines deployment windows for the rota engine</p></div>
                                                </div>
                                                <div className="divide-y divide-slate-100">
                                                    {(activeStaff.availability || []).map((slot, idx) => (
                                                        <div key={idx} className={`p-6 flex items-center justify-between transition-all ${slot.isAvailable ? 'bg-white' : 'bg-slate-50/50 opacity-60'}`}>
                                                            <div className="flex items-center gap-6 w-48">
                                                                {isEditing ? (
                                                                    <input type="checkbox" checked={slot.isAvailable} onChange={e => {
                                                                        const newAvail = [...(activeStaff.availability || [])];
                                                                        newAvail[idx] = { ...newAvail[idx], isAvailable: e.target.checked };
                                                                        updateField('availability', newAvail);
                                                                    }} className="w-5 h-5 rounded text-red-600 focus:ring-red-500" />
                                                                ) : (
                                                                    <div className={`w-3 h-3 rounded-full ${slot.isAvailable ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                                )}
                                                                <span className="text-xs font-black uppercase tracking-widest text-slate-800">{slot.day}</span>
                                                            </div>
                                                            {slot.isAvailable ? (
                                                                <div className="flex items-center gap-4">
                                                                    {isEditing ? (
                                                                        <div className="flex items-center gap-2">
                                                                            <input type="time" className={`${editInputClasses} !p-1.5 !text-xs !w-24 font-mono`} value={slot.startTime} onChange={e => {
                                                                                const newAvail = [...(activeStaff.availability || [])];
                                                                                newAvail[idx] = { ...newAvail[idx], startTime: e.target.value };
                                                                                updateField('availability', newAvail);
                                                                            }} />
                                                                            <span className="text-slate-300 font-bold">—</span>
                                                                            <input type="time" className={`${editInputClasses} !p-1.5 !text-xs !w-24 font-mono`} value={slot.endTime} onChange={e => {
                                                                                const newAvail = [...(activeStaff.availability || [])];
                                                                                newAvail[idx] = { ...newAvail[idx], endTime: e.target.value };
                                                                                updateField('availability', newAvail);
                                                                            }} />
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-xs font-black font-mono text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">{slot.startTime} - {slot.endTime}</span>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 italic">Off Duty</span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'audit' && (
                                        <div className="space-y-6 animate-in fade-in duration-500">
                                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                                <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
                                                    <div><h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2"><History size={16} className="text-primary" /> Lifecycle Audit Trail</h4><p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Personnel Immutable Log</p></div>
                                                    <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-all">Export Log</button>
                                                </div>
                                                <div className="p-8 space-y-0 relative">
                                                    <div className="absolute left-[45px] top-10 bottom-10 w-0.5 bg-slate-100" />
                                                    {(activeStaff?.auditTrail || []).length > 0 ? [...activeStaff.auditTrail].map((log, idx) => (
                                                        <div key={log.id || idx} className="flex gap-10 pb-10 last:pb-0 relative group">
                                                            <div className="w-10 h-10 rounded-xl bg-white border-2 border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 z-10 shrink-0 group-hover:border-primary group-hover:text-primary transition-all shadow-sm">
                                                                {idx + 1}
                                                            </div>
                                                            <div className="flex-1 min-w-0 bg-slate-50/50 p-6 rounded-[2rem] border border-transparent hover:border-slate-100 hover:bg-white hover:shadow-xl transition-all">
                                                                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-2 h-2 rounded-full bg-primary" />
                                                                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{log.action}</p>
                                                                    </div>
                                                                    <span className="text-[10px] font-mono text-slate-400 bg-white px-2 py-1 rounded-lg border border-slate-100 uppercase tracking-widest">
                                                                        {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                                                    </span>
                                                                </div>
                                                                <p className="text-xs text-slate-500 font-medium leading-relaxed">{log.details}</p>
                                                                <div className="mt-6 flex items-center gap-2 pt-4 border-t border-slate-50">
                                                                    <div className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center text-[8px] font-black text-white">{log.user[0]}</div>
                                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signed: {log.user}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )) : (
                                                        <div className="py-20 text-center flex flex-col items-center opacity-20">
                                                            <History size={64} strokeWidth={1} />
                                                            <p className="text-xs font-black uppercase tracking-[0.3em] mt-6">No lifecycle data recorded</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-20 text-center animate-in fade-in duration-700">
                            <div className="w-32 h-32 bg-slate-50 rounded-[3rem] flex items-center justify-center text-slate-200 mb-10 shadow-inner">
                                <Users size={64} strokeWidth={1} />
                            </div>
                            <h3 className="text-3xl font-black tracking-tighter uppercase text-slate-900">Personnel Operations</h3>
                            <p className="text-slate-400 max-w-md mt-4 text-lg font-medium leading-relaxed">Select a professional from the master directory to access clinical dossiers, regional rotas, and fiscal records.</p>
                            <div className="mt-12 flex gap-4">
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center min-w-[140px]">
                                    <p className="text-2xl font-black text-slate-900">{staffList.length}</p>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Active Roster</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center min-w-[140px]">
                                    <p className="text-2xl font-black text-emerald-600">{staffList.filter(s => s.complianceStatus === 'Compliant').length}</p>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Fully Vetted</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* NEW STAFF MODAL */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Professional Intake Protocol">
                <form onSubmit={handleAddStaff} className="space-y-8 p-2">
                    <div className="bg-primary/5 border border-primary/10 p-6 rounded-2xl flex gap-5 items-start">
                        <ShieldCheck className="text-primary shrink-0 mt-1" size={24} />
                        <div>
                            <h4 className="text-xs font-black uppercase tracking-widest text-primary">Recruitment Onboarding</h4>
                            <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider leading-relaxed">Initializing a profile creates a secure record. A link will be dispatched to the professional to complete their digital dossier and signed agreements.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>First Name</label>
                            <input required className={inputClasses} value={newStaff.firstName} onChange={e => setNewStaff({...newStaff, firstName: e.target.value})} placeholder="e.g. Elena" />
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Last Name</label>
                            <input required className={inputClasses} value={newStaff.lastName} onChange={e => setNewStaff({...newStaff, lastName: e.target.value})} placeholder="e.g. Rodriguez" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className={labelClasses}>Professional Email Address</label>
                        <input type="email" required className={inputClasses} value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} placeholder="elena.r@angelsnursing.es" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Clinical Placement Role</label>
                            <select className={inputClasses} value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                                <option value="Registered Nurse">Registered Nurse</option>
                                <option value="Lead Nurse">Lead Nurse</option>
                                <option value="Care Assistant">Care Assistant</option>
                                <option value="Senior Carer">Senior Carer</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Regional Assignment</label>
                            <select className={inputClasses} value={newStaff.region} onChange={e => setNewStaff({...newStaff, region: e.target.value as Region})}>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="Costa Almeria">Costa Almeria</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-primary transition-all flex items-center justify-center gap-3 mt-4 active:scale-[0.98]">
                        <UserPlus size={18} /> Initiate Recruitment Cycle
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

const DetailCard = ({ title, children }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-50 pb-4">{title}</h3>
        {children}
    </div>
);

const EditInfoBlock = ({ isEditing, label, value, icon: Icon, isAlert, editContent }: { isEditing: boolean, label: string, value: any, icon?: any, isAlert?: boolean, editContent?: React.ReactNode }) => (
    <div className="space-y-1.5 group">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{label}</label>
        {isEditing && editContent ? (
            <div className="animate-in fade-in duration-300">{editContent}</div>
        ) : (
            <div className={`flex items-center gap-2 font-black text-sm transition-colors ${isAlert ? 'text-red-500' : 'text-slate-900 group-hover:text-primary'}`}>
                {Icon && <Icon size={14} className="opacity-50" />}
                {value}
            </div>
        )}
    </div>
);

const ComplianceCheckToggle = ({ isEditing, label, checked, onChange }: { isEditing: boolean, label: string, checked?: boolean, onChange: (v: boolean) => void }) => (
    <label className={`flex items-center justify-between p-3 rounded-xl border transition-all ${checked ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'} ${isEditing ? 'cursor-pointer hover:bg-white' : ''}`}>
        <span className={`text-[10px] font-bold uppercase tracking-tight ${checked ? 'text-emerald-700' : 'text-slate-400'}`}>{label}</span>
        {isEditing ? (
            <input type="checkbox" className="w-5 h-5 rounded text-red-600 focus:ring-red-500" checked={!!checked} onChange={e => onChange(e.target.checked)} />
        ) : (
            checked ? <Check size={14} className="text-emerald-600" /> : <X size={14} className="text-slate-300" />
        )}
    </label>
);

const VaccineEditBlock = ({ isEditing, label, checked, date, onCheckChange, onDateChange }: any) => (
    <div className={`p-4 rounded-2xl border transition-all ${checked ? 'bg-emerald-50 border-emerald-100 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
        <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{label}</span>
            {isEditing ? (
                <input type="checkbox" className="w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500" checked={!!checked} onChange={e => onCheckChange(e.target.checked)} />
            ) : (
                checked && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            )}
        </div>
        {(checked || isEditing) && (
            <div className="animate-in slide-in-from-top-1 duration-300">
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Batch Date</label>
                {isEditing ? (
                    <input type="date" className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-[10px] font-bold" value={date || ''} onChange={e => onDateChange(e.target.value)} />
                ) : (
                    <p className="text-[10px] font-black text-emerald-600">{date ? new Date(date).toLocaleDateString() : 'Pending'}</p>
                )}
            </div>
        )}
    </div>
);

export default HRManagement;
