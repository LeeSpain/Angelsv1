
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
import DashboardPage from '../components/dashboard/DashboardPage';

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

  const getComplianceBadge = (status: ComplianceStatus) => {
    switch(status) {
        case 'Compliant': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-active/10 text-status-active uppercase">Compliant</span>;
        case 'Docs Expiring': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-warning/10 text-status-warning uppercase">Expiring</span>;
        case 'Non-Compliant': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-status-error/10 text-status-error uppercase">Action Required</span>;
        default: return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground uppercase">Unknown</span>;
    }
  };

  const TabBtn: React.FC<{ id: StaffTab; label: string; icon: any }> = ({ id, label, icon: Icon }) => (
    <button 
        onClick={() => setActiveTab(id)}
        className={`flex items-center px-4 py-3 text-sm font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === id 
            ? 'border-primary text-primary' 
            : 'border-transparent text-muted-foreground hover:text-foreground'
        }`}
    >
        <Icon className="h-4 w-4 mr-2" /> {label}
    </button>
  );

  return (
    <DashboardPage 
        title="Personnel & HR" 
        subtitle="Professional Clinical Registry • Compliance Management"
        actions={
            <button onClick={() => setIsAddModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                <UserPlus className="h-4 w-4" /> Add Professional
            </button>
        }
    >
      <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
          {/* DIRECTORY SIDEBAR */}
          <div className={`flex flex-col border-r w-full md:w-80 shrink-0 ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
              <div className="p-4 border-b space-y-4">
                  <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <input 
                        type="text" 
                        placeholder="Search directory..." 
                        className="w-full pl-9 pr-4 py-2 bg-muted/30 border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all" 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                      />
                  </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                  {loading ? (
                    <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" /></div>
                  ) : filteredStaff.map(s => (
                    <button 
                        key={s.id} 
                        onClick={() => { setSelectedStaff(s); setActiveTab('overview'); }} 
                        className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${selectedStaff?.id === s.id ? 'bg-primary/5 border-primary/20 border' : 'hover:bg-muted'}`}
                    >
                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${selectedStaff?.id === s.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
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
          <div className="flex-1 bg-muted/10 relative overflow-hidden flex flex-col">
            {selectedStaff ? (
                <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
                    <div className="bg-card border-b shrink-0 px-8 pt-8">
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex items-center gap-6">
                                <div className="h-20 w-20 rounded-xl bg-muted border flex items-center justify-center text-3xl font-bold text-muted-foreground">
                                    {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-bold tracking-tight text-foreground">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                                        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {selectedStaff.region}</span>
                                        <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {selectedStaff.employmentType}</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => setSelectedStaff(null)} className="p-2 border rounded-lg hover:bg-muted text-muted-foreground transition-all"><X className="h-5 w-5"/></button>
                        </div>
                        <div className="flex space-x-2 border-b overflow-x-auto no-scrollbar">
                            <TabBtn id="overview" label="Profile Dossier" icon={User} />
                            <TabBtn id="employment" label="Employment & Salary" icon={Landmark} />
                            <TabBtn id="documents" label="Compliance Vault" icon={ShieldCheck} />
                            <TabBtn id="training" label="Training Matrix" icon={GraduationCap} />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        <div className="max-w-4xl space-y-6 pb-20">
                            {activeTab === 'overview' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-2 duration-500">
                                    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
                                        <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                                            <User className="h-4 w-4 text-primary"/> Core Identity
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4">
                                            <div><label className="text-xs font-medium text-muted-foreground uppercase block mb-1">Position</label><p className="font-semibold text-foreground">{selectedStaff.role}</p></div>
                                            <div><label className="text-xs font-medium text-muted-foreground uppercase block mb-1">Phone</label><p className="font-semibold text-foreground">{selectedStaff.phone}</p></div>
                                            <div><label className="text-xs font-medium text-muted-foreground uppercase block mb-1">Email</label><p className="font-semibold text-foreground">{selectedStaff.email}</p></div>
                                        </div>
                                    </div>
                                    <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
                                        <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                                            <Shield className="h-4 w-4 text-primary"/> Verification
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4">
                                            <div><label className="text-xs font-medium text-muted-foreground uppercase block mb-1">Compliance Status</label>{getComplianceBadge(selectedStaff.complianceStatus)}</div>
                                            <div><label className="text-xs font-medium text-muted-foreground uppercase block mb-1">Start Date</label><p className="font-semibold text-foreground">{selectedStaff.startDate}</p></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {activeTab === 'training' && (
                                <div className="bg-card border rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-bottom-2 duration-500">
                                    <div className="p-4 border-b bg-muted/10 flex justify-between items-center">
                                        <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Qualification Matrix</h4>
                                        <button className="bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:opacity-90">+ Register Cert</button>
                                    </div>
                                    <div className="divide-y">
                                        {(selectedStaff.training || []).map(cert => (
                                            <div key={cert.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center text-primary border"><GraduationCap className="h-5 w-5" /></div>
                                                    <div>
                                                        <h5 className="font-semibold text-sm text-foreground">{cert.name}</h5>
                                                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Completed: {cert.completionDate}</p>
                                                    </div>
                                                </div>
                                                <button className="p-2 text-muted-foreground hover:text-primary transition-all"><ExternalLink className="h-4 w-4" /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                    <Users className="h-12 w-12 text-muted mb-4" />
                    <h3 className="text-lg font-semibold">Personnel Registry</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mt-2">Select a team member from the directory to review their dossiers and compliance standing.</p>
                </div>
            )}
          </div>
      </div>
    </DashboardPage>
  );
};

export default Staff;
