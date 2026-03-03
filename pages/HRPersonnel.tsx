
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
import { Staff, Region, ComplianceStatus, HRCase, Training, Contract, StaffDocument, EmploymentType, StaffAvailability, LeaveRequest, IncidentReport } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';
import DashboardPage from '../components/dashboard/DashboardPage';
import { geminiService } from '../services/geminiService';

type HRTab = 'overview' | 'employment' | 'compliance' | 'health' | 'contracts' | 'availability' | 'audit';

const HRPersonnel: React.FC = () => {
    const { t, language } = useLanguage();
    const { can } = usePermissions();
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [activeTab, setActiveTab] = useState<HRTab>('overview');
    
    // Restoration: Deep Editing States
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [editData, setEditData] = useState<Staff | null>(null);

    // Restoration: AI Audit State
    const [isAuditing, setIsAuditing] = useState(false);
    const [auditResult, setAuditResult] = useState<string | null>(null);

    // Leave Requests & Incidents
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [allLeaveRequests, setAllLeaveRequests] = useState<LeaveRequest[]>([]);
    const [recentIncidents, setRecentIncidents] = useState<IncidentReport[]>([]);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRegion, setFilterRegion] = useState<Region | 'All'>('All');
    const [filterCompliance, setFilterCompliance] = useState<ComplianceStatus | 'All'>('All');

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
        api.leaveRequests.list().then(setAllLeaveRequests).catch(() => {});
        api.incidents.list().then(setRecentIncidents).catch(() => {});
    }, []);

    useEffect(() => {
        if (selectedStaff) {
            api.leaveRequests.list(selectedStaff.id).then(setLeaveRequests).catch(() => {});
        }
    }, [selectedStaff?.id]);

    const loadStaff = async () => {
        setLoading(true);
        try {
            const data = await api.staff.list();
            setStaffList(data);
        } catch (e) {
            console.error("HR Personnel Load Failed", e);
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
                    details: 'Manual entry via Personnel CRM Gateway'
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
                user: 'HR Admin',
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
            const matchName = (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase());
            const matchRegion = filterRegion === 'All' || s.region === filterRegion;
            const matchCompliance = filterCompliance === 'All' || s.complianceStatus === filterCompliance;
            return matchName && matchRegion && matchCompliance;
        });
    }, [staffList, searchTerm, filterRegion, filterCompliance]);

    // Dashboard KPIs
    const kpis = useMemo(() => {
        const total = staffList.length;
        const compliant = staffList.filter(s => s.complianceStatus === 'Compliant').length;
        const nonCompliant = staffList.filter(s => s.complianceStatus === 'Non-Compliant').length;
        const expiring = staffList.filter(s => s.complianceStatus === 'Docs Expiring').length;
        const pendingLeave = allLeaveRequests.filter(r => r.status === 'Pending').length;
        const byRegion: Record<string, number> = {};
        staffList.forEach(s => { byRegion[s.region] = (byRegion[s.region] || 0) + 1; });
        const byRole: Record<string, number> = {};
        staffList.forEach(s => { byRole[s.role] = (byRole[s.role] || 0) + 1; });
        return { total, compliant, nonCompliant, expiring, pendingLeave, byRegion, byRole, complianceRate: total > 0 ? Math.round((compliant / total) * 100) : 0 };
    }, [staffList, allLeaveRequests]);

    const getComplianceBadge = (status: ComplianceStatus) => {
        switch(status) {
            case 'Compliant': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest shadow-sm">Compliant</span>;
            case 'Docs Expiring': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-widest shadow-sm">Expiring</span>;
            case 'Non-Compliant': return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-red-50 text-red-600 border-red-100 uppercase tracking-widest shadow-sm">Non-Compliant</span>;
            default: return <span className="px-3 py-1 rounded-full text-[9px] font-black bg-slate-100 text-slate-500 border border-slate-200 uppercase tracking-widest shadow-sm">Unknown</span>;
        }
    };

    const inputClasses = "w-full bg-muted/30 border border-input rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all";
    const editInputClasses = "w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all shadow-sm";
    const labelClasses = "text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 ml-1";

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

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Opening HR Vault...</p>
        </div>
    );

    return (
        <DashboardPage 
            title="HR Personnel" 
            subtitle="Professional Registry • Compliance Control • Dossier Management"
            actions={
                <button onClick={() => setIsAddModalOpen(true)} className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg flex items-center gap-2">
                    <UserPlus size={16} /> New Professional
                </button>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-[2rem] bg-card shadow-2xl overflow-hidden relative border-slate-200">
                
                {/* DIRECTORY SIDEBAR */}
                <div className={`w-full md:w-80 border-r flex flex-col shrink-0 transition-all ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-6 border-b bg-slate-50/50 space-y-3">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                            <input
                                className="w-full pl-11 pr-4 py-3 bg-white border rounded-[1.25rem] text-sm font-bold focus:ring-4 focus:ring-primary/5 outline-none"
                                placeholder="Search identity..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <select value={filterRegion} onChange={e => setFilterRegion(e.target.value as any)} className="flex-1 bg-white border rounded-xl px-2 py-1.5 text-[10px] font-black uppercase tracking-widest outline-none">
                                <option value="All">All Regions</option>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="Costa Almeria">Costa Almeria</option>
                            </select>
                            <select value={filterCompliance} onChange={e => setFilterCompliance(e.target.value as any)} className="flex-1 bg-white border rounded-xl px-2 py-1.5 text-[10px] font-black uppercase tracking-widest outline-none">
                                <option value="All">All Status</option>
                                <option value="Compliant">Compliant</option>
                                <option value="Non-Compliant">Non-Compliant</option>
                                <option value="Docs Expiring">Expiring</option>
                            </select>
                        </div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">{filteredStaff.length} of {staffList.length} records</p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
                        {filteredStaff.map(s => (
                            <button 
                                key={s.id}
                                onClick={() => setSelectedStaff(s)}
                                className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 border-2 ${selectedStaff?.id === s.id ? 'bg-primary/5 border-primary shadow-lg shadow-primary/5' : 'border-transparent hover:bg-slate-50'}`}
                            >
                                <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-xs border ${selectedStaff?.id === s.id ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                                    {s.firstName[0]}{s.lastName[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-slate-900 uppercase truncate">{s.firstName} {s.lastName}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{s.role}</p>
                                </div>
                                <ChevronRight size={14} className={selectedStaff?.id === s.id ? 'text-primary' : 'text-slate-200'} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* DOSSIER WORKSPACE */}
                <div className="flex-1 flex flex-col min-w-0 bg-white relative">
                    {selectedStaff && activeStaff ? (
                        <>
                            {/* CRM HEADER */}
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
                                                <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-lg"><MapPin size={12} className="text-primary"/> {activeStaff.region}</span>
                                                <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-lg"><Briefcase size={12} className="text-primary"/> {activeStaff.role}</span>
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
                                        <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 hover:text-slate-900 transition-all border border-slate-100 shadow-sm"><X size={20} /></button>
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

                            {/* CRM DOSSIER CONTENT */}
                            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                                <div className="max-w-4xl mx-auto space-y-10 pb-20">

                                    {auditResult && (
                                        <div className="mb-8 p-8 bg-slate-950 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden animate-in slide-in-from-top-4 duration-500 border border-white/10">
                                            <div className="absolute top-0 right-0 p-8 opacity-10"><Bot size={120} /></div>
                                            <div className="flex items-center gap-3 mb-6">
                                                <Sparkles className="text-primary" size={20} />
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Intelligence Synthesis</h4>
                                            </div>
                                            <p className="text-sm font-medium leading-relaxed text-slate-300 whitespace-pre-wrap">{auditResult}</p>
                                        </div>
                                    )}

                                    {activeTab === 'overview' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                                            <DetailCard title="Personal Details">
                                                <div className="space-y-6">
                                                    <EditInfoBlock isEditing={isEditing} label="Identity (NIF/NIE)" value={activeStaff.nif || 'Missing'} isAlert={!activeStaff.nif} editContent={<input className={editInputClasses} value={activeStaff.nif} onChange={e => updateField('nif', e.target.value.toUpperCase())} />} />
                                                    <EditInfoBlock isEditing={isEditing} label="Mobile" value={activeStaff.phone} icon={Phone} editContent={<input className={editInputClasses} value={activeStaff.phone} onChange={e => updateField('phone', e.target.value)} />} />
                                                    <EditInfoBlock isEditing={isEditing} label="Email" value={activeStaff.email} icon={Mail} editContent={<input className={editInputClasses} value={activeStaff.email} onChange={e => updateField('email', e.target.value)} />} />
                                                    <EditInfoBlock isEditing={isEditing} label="Residential Address" value={`${activeStaff.address || 'N/A'}`} editContent={<input className={editInputClasses} value={activeStaff.address} onChange={e => updateField('address', e.target.value)} />} />
                                                </div>
                                            </DetailCard>
                                            <DetailCard title="Emergency Liaison">
                                                <div className="space-y-6">
                                                    <EditInfoBlock isEditing={isEditing} label="Next of Kin" value={activeStaff.emergencyContact?.name || 'Not Logged'} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.name} onChange={e => updateField('emergencyContact.name', e.target.value)} />} />
                                                    <EditInfoBlock isEditing={isEditing} label="Relationship" value={activeStaff.emergencyContact?.relationship || 'N/A'} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.relationship} onChange={e => updateField('emergencyContact.relationship', e.target.value)} />} />
                                                    <EditInfoBlock isEditing={isEditing} label="Emergency Phone" value={activeStaff.emergencyContact?.phone || 'N/A'} icon={Phone} editContent={<input className={editInputClasses} value={activeStaff.emergencyContact?.phone} onChange={e => updateField('emergencyContact.phone', e.target.value)} />} />
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'employment' && (
                                        <div className="space-y-8 animate-in fade-in duration-500">
                                            <DetailCard title="Fiscal Range">
                                                <div className="grid grid-cols-2 gap-12">
                                                    <div className="space-y-8">
                                                        <EditInfoBlock isEditing={isEditing} label="Type" value={activeStaff.employmentType} icon={Briefcase} editContent={<select className={editInputClasses} value={activeStaff.employmentType} onChange={e => updateField('employmentType', e.target.value)}><option value="Employee">Employee</option><option value="Autónomo">Autónomo</option></select>} />
                                                        <EditInfoBlock isEditing={isEditing} label="SSN" value={activeStaff.socialSecurityNumber || 'Missing'} editContent={<input className={editInputClasses} value={activeStaff.socialSecurityNumber} onChange={e => updateField('socialSecurityNumber', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="Hourly Rate" value={`€${activeStaff.hourlyRate}`} icon={TrendingUp} editContent={<input type="number" className={editInputClasses} value={activeStaff.hourlyRate} onChange={e => updateField('hourlyRate', parseFloat(e.target.value))} />} />
                                                    </div>
                                                    <div className="bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-100 space-y-6">
                                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Settlement (Bank)</h4>
                                                        <EditInfoBlock isEditing={isEditing} label="IBAN" value={activeStaff.bankDetails?.iban || 'Missing'} isAlert={!activeStaff.bankDetails?.iban} editContent={<input className={editInputClasses} value={activeStaff.bankDetails?.iban} onChange={e => updateField('bankDetails.iban', e.target.value)} />} />
                                                        <EditInfoBlock isEditing={isEditing} label="SWIFT" value={activeStaff.bankDetails?.swift || 'Missing'} editContent={<input className={editInputClasses} value={activeStaff.bankDetails?.swift} onChange={e => updateField('bankDetails.swift', e.target.value)} />} />
                                                    </div>
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'compliance' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                                            <DetailCard title="Regulatory Checklist">
                                                <div className="space-y-4">
                                                    <ComplianceToggle label="PRL Training" checked={activeStaff.complianceChecklist?.prlTraining} isEditing={isEditing} onChange={v => updateField('complianceChecklist.prlTraining', v)} />
                                                    <ComplianceToggle label="Delitos Sexuales" checked={activeStaff.complianceChecklist?.deliitosSexuales} isEditing={isEditing} onChange={v => updateField('complianceChecklist.deliitosSexuales', v)} />
                                                    <ComplianceToggle label="Food Handler Cert" checked={activeStaff.complianceChecklist?.foodHandlerCert} isEditing={isEditing} onChange={v => updateField('complianceChecklist.foodHandlerCert', v)} />
                                                    <ComplianceToggle label="RC Insurance" checked={activeStaff.complianceChecklist?.rcInsurance} isEditing={isEditing} onChange={v => updateField('complianceChecklist.rcInsurance', v)} />
                                                </div>
                                            </DetailCard>
                                            <DetailCard title="Leave Requests">
                                                <div className="space-y-3">
                                                    {leaveRequests.length === 0 ? (
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest text-center py-8">No leave requests</p>
                                                    ) : leaveRequests.map(lr => (
                                                        <div key={lr.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all">
                                                            <div>
                                                                <p className="text-xs font-black text-slate-800 uppercase">{lr.type} Leave</p>
                                                                <p className="text-[10px] text-slate-400 mt-0.5">{lr.startDate} — {lr.endDate}</p>
                                                            </div>
                                                            {lr.status === 'Pending' ? (
                                                                <div className="flex gap-2">
                                                                    <button onClick={async () => {
                                                                        const updated = await api.leaveRequests.updateStatus(lr.id, 'Approved', 'HR Admin');
                                                                        setLeaveRequests(prev => prev.map(r => r.id === lr.id ? (updated || {...r, status: 'Approved'}) : r));
                                                                    }} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase hover:bg-emerald-600 hover:text-white transition-all">Approve</button>
                                                                    <button onClick={async () => {
                                                                        const updated = await api.leaveRequests.updateStatus(lr.id, 'Rejected', 'HR Admin');
                                                                        setLeaveRequests(prev => prev.map(r => r.id === lr.id ? (updated || {...r, status: 'Rejected'}) : r));
                                                                    }} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[9px] font-black uppercase hover:bg-red-600 hover:text-white transition-all">Reject</button>
                                                                </div>
                                                            ) : (
                                                                <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase ${lr.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{lr.status}</span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'health' && (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
                                            <DetailCard title="Clinical Vaccinations">
                                                <div className="space-y-6">
                                                    <VaccineBlock label="COVID-19" checked={activeStaff.vaccinations?.covid} isEditing={isEditing} onChange={v => updateField('vaccinations.covid', v)} />
                                                    <VaccineBlock label="Seasonal Flu" checked={activeStaff.vaccinations?.flu} isEditing={isEditing} onChange={v => updateField('vaccinations.flu', v)} />
                                                    <VaccineBlock label="Hepatitis B" checked={activeStaff.vaccinations?.hepB} isEditing={isEditing} onChange={v => updateField('vaccinations.hepB', v)} />
                                                </div>
                                            </DetailCard>
                                            <DetailCard title="Uniform Sizing">
                                                <div className="grid grid-cols-2 gap-8">
                                                    <EditInfoBlock isEditing={isEditing} label="Tunic Size" value={activeStaff.uniformSize || '-'} editContent={<select className={editInputClasses} value={activeStaff.uniformSize} onChange={e => updateField('uniformSize', e.target.value)}><option value="S">S</option><option value="M">M</option><option value="L">L</option></select>} />
                                                    <EditInfoBlock isEditing={isEditing} label="Trousers Size" value={activeStaff.trousersSize || '-'} editContent={<select className={editInputClasses} value={activeStaff.trousersSize} onChange={e => updateField('trousersSize', e.target.value)}><option value="S">S</option><option value="M">M</option><option value="L">L</option></select>} />
                                                </div>
                                            </DetailCard>
                                        </div>
                                    )}

                                    {activeTab === 'contracts' && (
                                        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm animate-in fade-in duration-500">
                                            <ContractManager staff={activeStaff} contracts={activeStaff.contracts || []} userRole="admin" onUpdate={(c) => updateField('contracts', c)} />
                                        </div>
                                    )}

                                    {activeTab === 'availability' && (
                                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                                            <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
                                                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2"><Clock size={16} className="text-primary" /> Weekly Capacity Matrix</h4>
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
                                                                }} className="w-5 h-5 rounded text-red-600" />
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
                                    )}

                                    {activeTab === 'audit' && (
                                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                                            <div className="p-8 border-b bg-slate-50/50 flex justify-between items-center">
                                                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2"><History size={16} className="text-primary" /> Dossier Audit Trail</h4>
                                            </div>
                                            <div className="p-8 space-y-6 relative">
                                                <div className="absolute left-[45px] top-10 bottom-10 w-0.5 bg-slate-100" />
                                                {(activeStaff?.auditTrail || []).map((log, idx) => (
                                                    <div key={idx} className="flex gap-10 relative z-10">
                                                        <div className="w-10 h-10 rounded-xl bg-white border-2 border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:border-primary group-hover:text-primary transition-all shadow-sm">
                                                            {idx + 1}
                                                        </div>
                                                        <div className="flex-1 bg-slate-50/50 p-6 rounded-[2rem] border border-transparent hover:border-slate-100 hover:bg-white hover:shadow-xl transition-all">
                                                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-2">
                                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{log.action}</p>
                                                                <span className="text-[10px] font-mono text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                                                            </div>
                                                            <p className="text-xs text-slate-500 font-medium leading-relaxed">{log.details}</p>
                                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-4">Authorized: {log.user}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar animate-in fade-in duration-500">
                            <div className="max-w-5xl mx-auto space-y-10">
                                <div>
                                    <h3 className="text-3xl font-black tracking-tighter uppercase text-slate-900">HR Command Centre</h3>
                                    <p className="text-slate-400 mt-2 text-sm font-medium">Workforce analytics and compliance oversight.</p>
                                </div>

                                {/* KPI Cards */}
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600"><Users size={20} /></div>
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total</span>
                                        </div>
                                        <p className="text-3xl font-black text-slate-900">{kpis.total}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Active Staff</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600"><ShieldCheck size={20} /></div>
                                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{kpis.complianceRate}%</span>
                                        </div>
                                        <p className="text-3xl font-black text-emerald-600">{kpis.compliant}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Compliant</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600"><AlertTriangle size={20} /></div>
                                            <span className="text-[9px] font-black text-red-600 uppercase tracking-widest">Action</span>
                                        </div>
                                        <p className="text-3xl font-black text-red-600">{kpis.nonCompliant}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Non-Compliant</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600"><Clock size={20} /></div>
                                            <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">Pending</span>
                                        </div>
                                        <p className="text-3xl font-black text-amber-600">{kpis.pendingLeave}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Leave Requests</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Regional Breakdown */}
                                    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2"><MapPin size={14} className="text-primary" /> Regional Distribution</h4>
                                        <div className="space-y-4">
                                            {Object.entries(kpis.byRegion).sort((a,b) => b[1] - a[1]).map(([region, count]) => (
                                                <div key={region} className="flex items-center justify-between">
                                                    <span className="text-xs font-black text-slate-700 uppercase tracking-tight">{region}</span>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(count / kpis.total) * 100}%` }} />
                                                        </div>
                                                        <span className="text-sm font-black text-slate-900 w-8 text-right">{count}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Role Breakdown */}
                                    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2"><Briefcase size={14} className="text-primary" /> Role Distribution</h4>
                                        <div className="space-y-4">
                                            {Object.entries(kpis.byRole).sort((a,b) => b[1] - a[1]).map(([role, count]) => (
                                                <div key={role} className="flex items-center justify-between">
                                                    <span className="text-xs font-black text-slate-700 uppercase tracking-tight">{role}</span>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${(count / kpis.total) * 100}%` }} />
                                                        </div>
                                                        <span className="text-sm font-black text-slate-900 w-8 text-right">{count}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Pending Leave Requests */}
                                {allLeaveRequests.filter(r => r.status === 'Pending').length > 0 && (
                                    <div className="bg-white rounded-[2rem] border border-amber-200 shadow-sm overflow-hidden">
                                        <div className="p-6 border-b bg-amber-50/50 flex items-center gap-3">
                                            <AlertTriangle size={18} className="text-amber-600" />
                                            <h4 className="text-[10px] font-black text-amber-800 uppercase tracking-widest">Pending Leave Approvals</h4>
                                        </div>
                                        <div className="divide-y divide-amber-50">
                                            {allLeaveRequests.filter(r => r.status === 'Pending').map(lr => (
                                                <div key={lr.id} className="p-5 flex items-center justify-between hover:bg-amber-50/30 transition-all">
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{lr.staffName}</p>
                                                        <p className="text-[10px] text-slate-400 mt-0.5">{lr.type} Leave • {lr.startDate} — {lr.endDate}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button onClick={async () => {
                                                            await api.leaveRequests.updateStatus(lr.id, 'Approved', 'HR Admin');
                                                            setAllLeaveRequests(prev => prev.map(r => r.id === lr.id ? {...r, status: 'Approved' as const} : r));
                                                        }} className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase hover:bg-emerald-600 hover:text-white transition-all">Approve</button>
                                                        <button onClick={async () => {
                                                            await api.leaveRequests.updateStatus(lr.id, 'Rejected', 'HR Admin');
                                                            setAllLeaveRequests(prev => prev.map(r => r.id === lr.id ? {...r, status: 'Rejected' as const} : r));
                                                        }} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[9px] font-black uppercase hover:bg-red-600 hover:text-white transition-all">Reject</button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Recent Incidents */}
                                {recentIncidents.length > 0 && (
                                    <div className="bg-white rounded-[2rem] border border-red-200 shadow-sm overflow-hidden">
                                        <div className="p-6 border-b bg-red-50/50 flex items-center gap-3">
                                            <ShieldAlert size={18} className="text-red-600" />
                                            <h4 className="text-[10px] font-black text-red-800 uppercase tracking-widest">Recent Incident Reports</h4>
                                        </div>
                                        <div className="divide-y divide-red-50">
                                            {recentIncidents.slice(0, 5).map(inc => (
                                                <div key={inc.id} className="p-5 flex items-center justify-between hover:bg-red-50/20 transition-all">
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{inc.category} Incident</p>
                                                        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{inc.description}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase ${inc.severity === 'Critical' ? 'bg-red-600 text-white' : inc.severity === 'High' ? 'bg-red-50 text-red-600' : inc.severity === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>{inc.severity}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Compliance Action Items */}
                                {kpis.nonCompliant > 0 && (
                                    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-2"><AlertCircle size={14} className="text-red-500" /> Non-Compliant Staff — Action Required</h4>
                                        <div className="space-y-3">
                                            {staffList.filter(s => s.complianceStatus === 'Non-Compliant').map(s => (
                                                <button key={s.id} onClick={() => { setSelectedStaff(s); setActiveTab('compliance'); }} className="w-full text-left p-4 rounded-xl border border-red-100 hover:bg-red-50 transition-all flex items-center justify-between group">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-400 flex items-center justify-center font-black text-xs border border-red-100">{s.firstName[0]}{s.lastName[0]}</div>
                                                        <div>
                                                            <p className="text-xs font-black text-slate-900 uppercase">{s.firstName} {s.lastName}</p>
                                                            <p className="text-[9px] text-slate-400 font-bold uppercase">{s.role} • {s.region}</p>
                                                        </div>
                                                    </div>
                                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-red-600 transition-colors" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <p className="text-center text-[9px] font-black text-slate-300 uppercase tracking-widest">Select a staff member from the sidebar to view their full dossier</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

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
                        <label className={labelClasses}>Professional Email</label>
                        <input type="email" required className={inputClasses} value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} placeholder="elena.r@angelsnursing.es" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Role</label>
                            <select className={inputClasses} value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                                <option value="Registered Nurse">Registered Nurse</option>
                                <option value="Lead Nurse">Lead Nurse</option>
                                <option value="Care Assistant">Care Assistant</option>
                                <option value="Senior Carer">Senior Carer</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Region</label>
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

// --- RESTORED INTERNAL COMPONENTS ---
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
            <div className={`flex items-center gap-2 font-black text-sm transition-colors ${isAlert ? 'text-red-500 font-black' : 'text-slate-900 group-hover:text-primary'}`}>
                {Icon && <Icon size={14} className="opacity-50" />}
                {value}
            </div>
        )}
    </div>
);

const ComplianceToggle = ({ label, checked, isEditing, onChange }: any) => (
    <label className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${checked ? 'bg-emerald-50 border-emerald-100 shadow-inner' : 'bg-slate-50 border-slate-100'} ${isEditing ? 'cursor-pointer hover:bg-white hover:border-primary' : ''}`}>
        <span className={`text-[10px] font-black uppercase tracking-tight ${checked ? 'text-emerald-700' : 'text-slate-400'}`}>{label}</span>
        {isEditing ? (
            <input type="checkbox" className="w-6 h-6 rounded-lg text-emerald-600 focus:ring-emerald-500" checked={!!checked} onChange={e => onChange(e.target.checked)} />
        ) : (
            checked ? <CheckCircle2 size={16} className="text-emerald-600" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-200" />
        )}
    </label>
);

const VaccineBlock = ({ label, checked, isEditing, onChange }: any) => (
    <label className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${checked ? 'bg-indigo-50 border-indigo-100 shadow-inner' : 'bg-slate-50 border-slate-100'} ${isEditing ? 'cursor-pointer hover:bg-white' : ''}`}>
        <span className={`text-[10px] font-black uppercase tracking-tight ${checked ? 'text-indigo-700' : 'text-slate-400'}`}>{label}</span>
        {isEditing ? (
            <input type="checkbox" className="w-6 h-6 rounded-lg text-indigo-600 focus:ring-indigo-500" checked={!!checked} onChange={e => onChange(e.target.checked)} />
        ) : (
            checked ? <Check size={16} className="text-indigo-600" /> : <div className="w-4 h-4 rounded-full border-2 border-slate-200" />
        )}
    </label>
);

export default HRPersonnel;
