
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Users, Search, ShieldCheck, MapPin, Briefcase, UserPlus, 
    FileText, Gavel, GraduationCap, History, Loader2, 
    X, Edit, Save, Trash2, ChevronRight, CheckCircle2,
    ShieldAlert, Activity, Sparkles, Filter, Shield, Calendar,
    User, Mail, Phone, Clock
} from 'lucide-react';
import { api } from '../services/api';
import { Staff, Region, ComplianceStatus } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import Modal from '../components/Modal';
import DashboardPage from '../components/dashboard/DashboardPage';
import ContractManager from '../components/ContractManager';

type TabId = 'directory' | 'compliance' | 'cases' | 'templates';

const HRPersonnel: React.FC = () => {
    const { t, language } = useLanguage();
    const { can } = usePermissions();
    const [activeTab, setActiveTab] = useState<TabId>('directory');
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    useEffect(() => { loadStaff(); }, []);

    const loadStaff = async () => {
        setLoading(true);
        try {
            const data = await api.staff.list();
            setStaffList(data);
        } finally { setLoading(false); }
    };

    const filteredStaff = useMemo(() => {
        return staffList.filter(s => (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase()));
    }, [staffList, searchTerm]);

    const getComplianceTag = (status: ComplianceStatus) => {
        const c = status === 'Compliant' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100';
        return <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${c}`}>{status}</span>;
    };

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
            <div className="flex h-[calc(100vh-180px)] border rounded-[2rem] bg-card shadow-2xl overflow-hidden relative">
                
                {/* DIRECTORY SIDEBAR */}
                <div className={`w-80 border-r flex flex-col shrink-0 transition-all ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-6 border-b bg-slate-50/50">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input 
                                className="w-full pl-9 pr-4 py-2 bg-white border rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-primary/5" 
                                placeholder="Search identity..." 
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                        {filteredStaff.map(s => (
                            <button 
                                key={s.id}
                                onClick={() => setSelectedStaff(s)}
                                className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 ${selectedStaff?.id === s.id ? 'bg-primary/5 border border-primary/20 shadow-lg' : 'hover:bg-slate-50'}`}
                            >
                                <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-xs border ${selectedStaff?.id === s.id ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                                    {s.firstName[0]}{s.lastName[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black text-slate-900 uppercase truncate">{s.firstName} {s.lastName}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.role}</p>
                                </div>
                                <ChevronRight size={14} className={selectedStaff?.id === s.id ? 'text-primary' : 'text-slate-200'} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* DOSSIER WORKSPACE */}
                <div className="flex-1 flex flex-col min-w-0 bg-white">
                    {selectedStaff ? (
                        <div className="flex-1 flex flex-col h-full animate-in fade-in duration-500">
                            {/* Profile Header */}
                            <div className="p-10 border-b shrink-0 flex justify-between items-start">
                                <div className="flex items-center gap-8">
                                    <div className="h-20 w-20 rounded-[2rem] bg-slate-900 flex items-center justify-center text-3xl font-black text-white shadow-2xl border-4 border-white ring-8 ring-slate-50">
                                        {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-4">
                                            <h2 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                            {getComplianceTag(selectedStaff.complianceStatus)}
                                        </div>
                                        <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                            <span className="flex items-center gap-1.5"><MapPin size={12} className="text-primary"/> {selectedStaff.region}</span>
                                            <span className="flex items-center gap-1.5"><Briefcase size={12} className="text-primary"/> {selectedStaff.role}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900"><Edit size={18}/></button>
                                    <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900"><X size={18}/></button>
                                </div>
                            </div>
                            
                            {/* Dossier Content */}
                            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                                <div className="max-w-4xl space-y-10">
                                    <div className="grid grid-cols-2 gap-8">
                                        <HrInfoCard title="Personal Details" items={[
                                            { label: 'Identity (NIF)', value: selectedStaff.nif || 'Missing' },
                                            { label: 'Mobile', value: selectedStaff.phone },
                                            { label: 'Email', value: selectedStaff.email },
                                            { label: 'Address', value: selectedStaff.address || 'N/A' }
                                        ]} />
                                        <HrInfoCard title="Compliance Checklist" items={[
                                            { label: 'PRL Training', value: selectedStaff.complianceChecklist?.prlTraining ? 'Complete' : 'Required', status: selectedStaff.complianceChecklist?.prlTraining ? 'ok' : 'err' },
                                            { label: 'Criminal Records', value: selectedStaff.complianceChecklist?.deliitosSexuales ? 'Verified' : 'Required', status: selectedStaff.complianceChecklist?.deliitosSexuales ? 'ok' : 'err' },
                                            { label: 'Food Handler', value: selectedStaff.complianceChecklist?.foodHandlerCert ? 'Verified' : 'Required', status: selectedStaff.complianceChecklist?.foodHandlerCert ? 'ok' : 'err' }
                                        ]} />
                                    </div>

                                    <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 border-b pb-4">Professional Contracts</h3>
                                        <ContractManager staff={selectedStaff} contracts={selectedStaff.contracts || []} userRole="admin" onUpdate={() => {}} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-20 text-center opacity-30">
                            <Users size={64} strokeWidth={1} />
                            <p className="text-xl font-black uppercase tracking-tighter mt-6">Personnel Management</p>
                            <p className="text-sm font-medium mt-2">Select a professional to access their HR dossier.</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardPage>
    );
};

const HrInfoCard = ({ title, items }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 border-b pb-4">{title}</h3>
        <div className="space-y-4">
            {items.map((item: any, i: number) => (
                <div key={i} className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{item.label}</span>
                    <span className={`text-xs font-black uppercase ${item.status === 'err' ? 'text-red-600' : item.status === 'ok' ? 'text-emerald-600' : 'text-slate-800'}`}>{item.value}</span>
                </div>
            ))}
        </div>
    </div>
);

export default HRPersonnel;
