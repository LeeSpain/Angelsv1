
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
    BookOpen, Info, Compass, LayoutList, Lightbulb, TrendingUp
} from 'lucide-react';
import { api } from '../services/api';
import { Staff, Region, ComplianceStatus, HRCase, Training, Contract } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';
import DashboardPage from '../components/dashboard/DashboardPage';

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

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newStaff, setNewStaff] = useState({
        firstName: '',
        lastName: '',
        role: 'Care Assistant',
        email: '',
        region: 'Costa del Sol' as Region,
        employmentType: 'Employee'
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
                phone: '+34 '
            });
            setStaffList([res, ...staffList]);
            setIsAddModalOpen(false);
            setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', email: '', region: 'Costa del Sol', employmentType: 'Employee' });
            setSelectedStaff(res);
        } catch (e) {
            alert("Intake Protocol Failed.");
        }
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
            case 'Compliant': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-active/10 text-status-active border-0 uppercase">Compliant</span>;
            case 'Docs Expiring': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-warning/10 text-status-warning border-0 uppercase">Expiring</span>;
            case 'Non-Compliant': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-error/10 text-status-error border-0 uppercase">Error</span>;
            default: return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground border-0 uppercase">Unknown</span>;
        }
    };

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all";
    const labelClasses = "text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    return (
        <DashboardPage 
            title="Personnel & HR" 
            subtitle="Centralized Clinical Dossiers & Compliance Management"
            actions={
                <button onClick={() => setIsAddModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                    <UserPlus className="h-4 w-4" /> Add Professional
                </button>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
                {/* DIRECTORY SIDEBAR */}
                <div className={`w-full md:w-80 border-r flex flex-col shrink-0 ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <input 
                                type="text" 
                                placeholder="Search personnel..." 
                                className="w-full pl-9 pr-4 py-2 bg-muted/30 border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                        {loading ? (
                            <div className="p-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" /></div>
                        ) : filteredStaff.map(s => (
                            <button 
                                key={s.id}
                                onClick={() => setSelectedStaff(s)}
                                className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${selectedStaff?.id === s.id ? 'bg-primary/5 border-primary/20 border' : 'hover:bg-muted'}`}
                            >
                                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground text-sm border">
                                    {s.firstName[0]}{s.lastName[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold truncate text-foreground">{s.firstName} {s.lastName}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{s.role}</p>
                                </div>
                                {getComplianceBadge(s.complianceStatus)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* DETAIL WORKSPACE */}
                <div className="flex-1 flex flex-col min-w-0 bg-muted/10">
                    {selectedStaff ? (
                        <>
                            <div className="p-8 border-b bg-card">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-6">
                                        <div className="h-20 w-20 rounded-xl bg-muted border flex items-center justify-center text-3xl font-bold text-muted-foreground">
                                            {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                                        </div>
                                        <div className="space-y-1">
                                            <h2 className="text-2xl font-bold tracking-tight">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                            <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                                                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {selectedStaff.region}</span>
                                                <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {selectedStaff.employmentType}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button className="p-2 border rounded-lg hover:bg-muted text-muted-foreground transition-all"><MoreHorizontal className="h-5 w-5" /></button>
                                        <button onClick={() => setSelectedStaff(null)} className="p-2 border rounded-lg hover:bg-muted text-muted-foreground transition-all"><X className="h-5 w-5" /></button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                                <div className="max-w-4xl space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <DetailCard title="Contact Info">
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Email</p>
                                                    <p className="text-sm font-semibold">{selectedStaff.email}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Phone</p>
                                                    <p className="text-sm font-semibold">{selectedStaff.phone}</p>
                                                </div>
                                            </div>
                                        </DetailCard>
                                        <DetailCard title="Clinical Standing">
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Compliance Status</p>
                                                    <div className="mt-1">{getComplianceBadge(selectedStaff.complianceStatus)}</div>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">Onboarding Protocol</p>
                                                    <button 
                                                        onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/#/staff-onboarding/${selectedStaff.id}`); alert("Copied!"); }}
                                                        className="text-[10px] font-black uppercase text-primary hover:underline"
                                                    >
                                                        Copy Portal Invite Link
                                                    </button>
                                                </div>
                                            </div>
                                        </DetailCard>
                                    </div>

                                    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
                                        <h3 className="text-lg font-semibold">Employment Contracts</h3>
                                        <ContractManager staff={selectedStaff} contracts={selectedStaff.contracts || []} onUpdate={() => {}} userRole="admin" />
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                            <Users className="h-12 w-12 text-muted mb-4" />
                            <h3 className="text-lg font-semibold">Personnel Directory</h3>
                            <p className="text-sm text-muted-foreground max-w-xs mt-2">Select a professional from the left to view their complete clinical dossier.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* NEW STAFF MODAL */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Professional Intake Hub">
                <form onSubmit={handleAddStaff} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>First Name</label>
                            <input required className={inputClasses} value={newStaff.firstName} onChange={e => setNewStaff({...newStaff, firstName: e.target.value})} placeholder="Elena" />
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Last Name</label>
                            <input required className={inputClasses} value={newStaff.lastName} onChange={e => setNewStaff({...newStaff, lastName: e.target.value})} placeholder="Rodriguez" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className={labelClasses}>Professional Email</label>
                        <input type="email" required className={inputClasses} value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} placeholder="elena.r@angelsnursing.es" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Clinical Role</label>
                            <select className={inputClasses} value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                                <option value="Registered Nurse">Registered Nurse</option>
                                <option value="Lead Nurse">Lead Nurse</option>
                                <option value="Care Assistant">Care Assistant</option>
                                <option value="Senior Carer">Senior Carer</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Operational Region</label>
                            <select className={inputClasses} value={newStaff.region} onChange={e => setNewStaff({...newStaff, region: e.target.value as Region})}>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="Costa Almeria">Costa Almeria</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className={labelClasses}>Employment Type</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['Employee', 'Autónomo'].map(type => (
                                <button 
                                    key={type}
                                    type="button"
                                    onClick={() => setNewStaff({...newStaff, employmentType: type as any})}
                                    className={`p-2.5 rounded-lg border-2 text-[10px] font-black uppercase tracking-widest transition-all ${newStaff.employmentType === type ? 'bg-primary text-white border-primary' : 'bg-muted/30 text-muted-foreground border-transparent'}`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4">
                        <UserPlus size={18} /> Initiate Recruitment Profile
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

const DetailCard = ({ title, children }: any) => (
    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b pb-2">{title}</h3>
        {children}
    </div>
);

export default HRManagement;
