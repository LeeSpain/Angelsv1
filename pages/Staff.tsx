import React, { useState, useEffect, useMemo } from 'react';
import { 
  Mail, Phone, Search, Plus, MapPin, ChevronRight, User, Calendar, 
  FileText, Briefcase, Clock, ShieldCheck, MessageSquare, 
  Loader2, Trash2, Edit, X, Activity, UserPlus, ArrowLeft, 
  CheckCircle2, AlertTriangle, Star, Banknote, Shield, Filter,
  Save, UserCheck, Hash, CreditCard, Shirt, Building, Link2, Copy,
  ChevronLeft, ClipboardList, RefreshCw, AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { shiftService } from '../services/shiftService';
import { Staff as StaffType, Shift, Conversation, Region } from '../types';
import { usePermissions } from '../hooks/usePermissions';
import { useLanguage } from '../contexts/LanguageContext';
import ContractManager from '../components/ContractManager';
import ChatWindow from '../components/messages/ChatWindow';
import Modal from '../components/Modal';

const MOCK_APPLICATIONS = [
    { id: 'app_1', name: 'Maria Lopez', role: 'Registered Nurse', experience: '5+ years', email: 'm.lopez@example.com', phone: '+34 611 222 333', date: '2023-11-05', status: 'Reviewing' },
    { id: 'app_2', name: 'John Doe', role: 'Care Assistant', experience: '1-3 years', email: 'j.doe@example.com', phone: '+34 600 999 888', date: '2023-11-04', status: 'New' }
];

const Staff: React.FC = () => {
  const { t } = useLanguage();
  const { can } = usePermissions();
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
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
  
  const [staffData, setStaffData] = useState<Partial<StaffType>>({
      firstName: '',
      lastName: '',
      email: '',
      role: 'Care Assistant',
      region: 'Costa del Sol' as Region,
      phone: '',
      nif: '',
      socialSecurityNumber: '',
      address: '',
      city: '',
      contractType: 'Indefinido',
      startDate: new Date().toISOString().split('T')[0],
      hourlyRate: 15,
      status: 'Active',
      uniformSize: 'M',
      bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' },
      emergencyContact: { name: '', relationship: '', phone: '' }
  });

  const [staffConversation, setStaffConversation] = useState<Conversation | null>(null);

  useEffect(() => {
    loadStaff();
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
      // Handled by api fallback
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      if (admissionStep < 3) {
          setAdmissionStep(prev => prev + 1);
          return;
      }
      setIsSubmitting(true);
      try {
          const created = await api.staff.create({
              ...staffData,
              complianceStatus: 'Non-Compliant',
              qualifications: [],
              leaveRequests: [],
              assignedClientIds: [],
              documents: [],
              availability: [
                  { day: 'Monday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                  { day: 'Tuesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                  { day: 'Wednesday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                  { day: 'Thursday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                  { day: 'Friday', isAvailable: true, startTime: '09:00', endTime: '17:00' },
                  { day: 'Saturday', isAvailable: false, startTime: '09:00', endTime: '17:00' },
                  { day: 'Sunday', isAvailable: false, startTime: '09:00', endTime: '17:00' }
              ]
          });
          setStaffList([created, ...staffList]);
          setIsAddModalOpen(false);
          setSelectedStaff(created);
          setActiveTab('overview');
          resetForm();
      } catch (err) {
          alert("Failed to create staff member.");
      } finally {
          setIsSubmitting(false);
      }
  };

  const handleEditStaff = (staff: StaffType) => {
      setStaffData({ ...staff });
      setIsEditModalOpen(true);
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      setIsSubmitting(true);
      try {
          const updated = await api.staff.update(selectedStaff.id, staffData);
          setStaffList(prev => prev.map(s => s.id === updated.id ? updated : s));
          setSelectedStaff(updated);
          setIsEditModalOpen(false);
          resetForm();
      } catch (err) {
          alert("Failed to update staff member.");
      } finally {
          setIsSubmitting(false);
      }
  };

  const runAudit = (target: 'all' | 'one') => {
      setAuditTarget(target);
      setIsAuditModalOpen(true);
      setAuditRunning(true);
      setTimeout(() => setAuditRunning(false), 2000);
  };

  const resetForm = () => {
      setAdmissionStep(1);
      setStaffData({ 
        firstName: '', lastName: '', email: '', role: 'Care Assistant', region: 'Costa del Sol', 
        phone: '', nif: '', socialSecurityNumber: '', address: '', city: '', 
        contractType: 'Indefinido', startDate: new Date().toISOString().split('T')[0], 
        hourlyRate: 15, status: 'Active', uniformSize: 'M',
        bankDetails: { bankName: '', accountHolder: '', iban: '', swift: '' },
        emergencyContact: { name: '', relationship: '', phone: '' }
      });
  };

  const handleCopyOnboardingLink = (staffId: string) => {
      const link = `${window.location.origin}/#/staff-onboarding/${staffId}`;
      navigator.clipboard.writeText(link);
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
  };

  const loadStaffConversation = async () => {
    if (!selectedStaff) return;
    try {
      const allConvos = await api.messages.listConversations('direct');
      const found = allConvos.find(c => c.title.includes(selectedStaff.firstName));
      if (found) {
        setStaffConversation(found);
      } else {
        const newConvo = await api.messages.createConversation({
          type: 'DM',
          title: `${selectedStaff.firstName} ${selectedStaff.lastName}`,
          participantIds: [selectedStaff.id]
        });
        setStaffConversation(newConvo);
      }
    } catch (e) {
      // Fail silently
    }
  };

  const filteredStaffList = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(term);
    const matchRegion = regionFilter === 'All' || s.region === regionFilter;
    return matchSearch && matchRegion;
  });

  const getMissingComplianceItems = (s: StaffType) => {
      const missing = [];
      if (!s.nif) missing.push("ID (NIF/NIE)");
      if (!s.socialSecurityNumber) missing.push("Social Security Number");
      if (!s.bankDetails?.iban) missing.push("Banking IBAN");
      if (!s.contracts || s.contracts.length === 0) missing.push("Signed Contract");
      return missing;
  };

  const auditResults = useMemo(() => {
      const targets = auditTarget === 'one' && selectedStaff ? [selectedStaff] : staffList;
      return targets.map(s => ({
          staff: s,
          missing: getMissingComplianceItems(s),
          status: getMissingComplianceItems(s).length === 0 ? 'Compliant' : 'Non-Compliant'
      }));
  }, [staffList, selectedStaff, auditTarget]);

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all font-bold text-slate-800 placeholder:text-slate-300 shadow-inner";
  const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden -m-4 md:-m-8 bg-slate-50">
      <div className={`flex-col border-r border-slate-200 bg-white h-full w-full md:w-[400px] shrink-0 shadow-xl z-10 transition-all ${selectedStaff ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800">{t('staff.title')}</h2>
              <button 
                onClick={() => runAudit('all')}
                title={t('staff.compliance_audit')}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              >
                <ClipboardList size={20} />
              </button>
            </div>
            <div className="flex gap-2">
              {can('staff:create') && (
                <button 
                  onClick={() => { resetForm(); setIsAddModalOpen(true); }} 
                  title={t('staff.manual_entry')}
                  className="bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-xl transition-all shadow-lg shadow-red-200 active:scale-95"
                >
                  <UserPlus size={20} />
                </button>
              )}
              <button 
                onClick={() => { setActiveTab('recruitment'); setSelectedStaff(null); }} 
                title={t('staff.tab.recruitment')}
                className="bg-slate-950 hover:bg-slate-800 text-white p-2.5 rounded-xl transition-all shadow-lg shadow-slate-200 active:scale-95"
              >
                <Briefcase size={20} />
              </button>
            </div>
          </div>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder={t('common.search')} 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all" 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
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
                <span className="text-[10px] font-bold uppercase tracking-widest text-center">{t('staff.syncing')}</span>
            </div>
          ) : filteredStaffList.length === 0 ? (
            <div className="text-center py-12 text-slate-400 opacity-40">
                <User size={32} className="mx-auto mb-2" />
                <p className="text-xs font-bold uppercase tracking-widest">{t('staff.no_staff')}</p>
            </div>
          ) : filteredStaffList.map((staff) => (
            <div 
                key={staff.id} 
                onClick={() => { setSelectedStaff(staff); if(activeTab === 'recruitment') setActiveTab('overview'); }} 
                className={`group p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${selectedStaff?.id === staff.id ? 'bg-red-50 border-red-200 shadow-md ring-1 ring-red-100' : 'bg-white border-slate-100 hover:border-red-100 hover:shadow-sm'}`}
            >
              <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${selectedStaff?.id === staff.id ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 group-hover:bg-red-100 group-hover:text-red-600'}`}>
                    {(staff.firstName?.[0] || '')}{(staff.lastName?.[0] || '')}
                  </div>
                  <div className="flex-1 min-w-0">
                      <span className="font-bold block text-slate-800 truncate text-sm">{staff.firstName} {staff.lastName}</span>
                      <div className="flex items-center gap-2 mt-1">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-tighter bg-slate-100 text-slate-500`}>
                              {staff.role}
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center font-medium"><MapPin size={10} className="mr-0.5" /> {staff.region}</span>
                      </div>
                  </div>
                  <ChevronRight size={16} className={`transition-transform duration-300 ${selectedStaff?.id === staff.id ? 'text-red-600 translate-x-1' : 'text-slate-300'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`flex-1 bg-slate-50 relative flex flex-col ${selectedStaff || activeTab === 'recruitment' ? 'block' : 'hidden md:flex flex-col items-center justify-center p-12 text-center'}`}>
        
        {activeTab === 'recruitment' ? (
          <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden animate-in fade-in duration-500">
            <div className="bg-white border-b border-slate-200 p-10 shrink-0">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{t('staff.pipeline')}</h2>
                        <p className="text-slate-500 text-sm mt-1">{t('staff.pipeline_desc')}</p>
                    </div>
                    <button onClick={() => {setActiveTab('overview'); setSelectedStaff(null);}} className="text-sm font-bold text-slate-400 hover:text-red-600 flex items-center gap-2 transition-colors">
                        <ArrowLeft size={16}/> {t('common.back')}
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-10">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-bold text-[11px] uppercase tracking-wider">Applicant</th>
                                    <th className="px-6 py-4 font-bold text-[11px] uppercase tracking-wider">Position</th>
                                    <th className="px-6 py-4 font-bold text-[11px] uppercase tracking-wider">Experience</th>
                                    <th className="px-6 py-4 font-bold text-[11px] uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {MOCK_APPLICATIONS.map(app => (
                                    <tr key={app.id} className="hover:bg-slate-50 group transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-800">{app.name}</div>
                                            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{app.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[9px] font-bold uppercase border border-blue-100">{app.role}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 font-medium">{app.experience}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 text-slate-300 hover:text-red-600 transition-colors">
                                                <ChevronRight size={18}/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
          </div>
        ) : selectedStaff ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
            <div className="bg-white border-b border-slate-200 shrink-0 z-10 sticky top-0 px-6 md:px-10 pt-6 md:pt-10">
                <div className="flex flex-col md:flex-row justify-between items-start mb-8 gap-6">
                    <div className="flex items-center gap-6">
                        <div className="relative group shrink-0">
                            <div className="h-20 w-20 rounded-[2rem] bg-red-100 flex items-center justify-center text-red-600 text-3xl font-bold border-4 border-white shadow-xl shadow-red-100/50">
                                {selectedStaff.firstName?.[0] || ''}{selectedStaff.lastName?.[0] || ''}
                            </div>
                            <div className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border shadow-sm ${selectedStaff.status === 'Active' ? 'bg-emerald-50 text-white border-emerald-400' : 'bg-amber-50 text-white border-amber-400'}`}>
                                {selectedStaff.status}
                            </div>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                            <div className="flex flex-wrap items-center text-slate-400 text-xs font-bold gap-x-4 gap-y-1 mt-2 uppercase tracking-widest">
                                <span className="flex items-center"><Shield size={12} className="mr-1.5 text-red-500" /> {selectedStaff.role}</span>
                                <span className="flex items-center"><MapPin size={12} className="mr-1.5 text-blue-500" /> {selectedStaff.region}</span>
                                <span className={`px-1.5 py-0.5 rounded ${selectedStaff.complianceStatus === 'Compliant' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                    {selectedStaff.complianceStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => runAudit('one')}
                            className="flex items-center px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
                        >
                            <ShieldCheck size={14} className="mr-2" /> {t('staff.audit_one')}
                        </button>
                        <button 
                            onClick={() => handleCopyOnboardingLink(selectedStaff.id)}
                            className={`flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 ${copying ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                        >
                            {copying ? <CheckCircle2 size={14} className="mr-2" /> : <Link2 size={14} className="mr-2" />}
                            {copying ? 'Link Copied' : 'Onboarding Link'}
                        </button>
                        <button 
                            onClick={() => handleEditStaff(selectedStaff)}
                            className="flex items-center px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95"
                        >
                            <Edit size={14} className="mr-2" /> {t('common.edit')}
                        </button>
                        <button onClick={() => setSelectedStaff(null)} className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"><X size={24} /></button>
                    </div>
                </div>

                <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'overview', label: t('staff.tab.overview'), icon: User },
                    { id: 'employment', label: t('staff.tab.employment'), icon: Briefcase },
                    { id: 'messages', label: t('staff.tab.messages'), icon: MessageSquare },
                    { id: 'schedule', label: t('staff.tab.schedule'), icon: Calendar },
                    { id: 'documents', label: t('staff.tab.documents'), icon: FileText }
                  ].map((tab) => (
                    <button 
                        key={tab.id} 
                        onClick={() => setActiveTab(tab.id as any)} 
                        className={`flex items-center px-6 py-4 text-sm font-bold transition-all border-b-2 whitespace-nowrap capitalize ${
                            activeTab === tab.id 
                            ? 'border-red-600 text-red-700' 
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        <tab.icon size={16} className={`mr-2.5 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />
                        {tab.label}
                    </button>
                  ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 bg-slate-50/50 custom-scrollbar">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-in slide-in-from-bottom-2 duration-500">
                        <div className="space-y-8 xl:col-span-1">
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><User size={16} className="mr-2 text-red-500" /> {t('staff.personal_details')}</h3>
                                <div className="space-y-6">
                                    <div><label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('common.phone')}</label><p className="text-sm font-bold text-slate-800">{selectedStaff.phone}</p></div>
                                    <div><label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('common.email')}</label><p className="text-sm font-medium text-slate-600 truncate">{selectedStaff.email}</p></div>
                                    {selectedStaff.nif && (
                                      <div><label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">ID Number (NIF/DNI)</label><p className="text-sm font-bold text-slate-800">{selectedStaff.nif}</p></div>
                                    )}
                                    <div className="pt-4 border-t border-slate-50">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t('staff.emergency_contact')}</label>
                                        <p className="text-sm font-bold text-slate-800">{selectedStaff.emergencyContact?.name || t('common.none')}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{selectedStaff.emergencyContact?.relationship} • {selectedStaff.emergencyContact?.phone}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><ShieldCheck size={16} className="mr-2 text-emerald-500" /> Professional Status</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm"><span className="text-slate-500">{t('staff.contract_type')}</span><span className="font-bold text-slate-800">{selectedStaff.contractType}</span></div>
                                    <div className="flex justify-between items-center text-sm"><span className="text-slate-500">Start Date</span><span className="font-bold text-slate-800">{selectedStaff.startDate}</span></div>
                                    <div className="flex justify-between items-center text-sm"><span className="text-slate-500">{t('staff.hourly_rate')}</span><span className="font-bold text-emerald-600">€{(selectedStaff.hourlyRate || 0).toFixed(2)}/hr</span></div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="xl:col-span-2 space-y-8">
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center"><Activity size={18} className="mr-2 text-blue-500" /> Recent Activity</h3>
                                    <span className="text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-bold">LIVE FEED</span>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 shadow-sm"><CheckCircle2 size={20} /></div>
                                        <div><p className="text-sm font-bold text-slate-800">Shift Completed</p><p className="text-xs text-slate-500">Client: Arthur Thompson • 4h Duration</p></div>
                                        <div className="ml-auto text-[10px] font-bold text-slate-300">{t('common.today').toUpperCase()}</div>
                                    </div>
                                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 shadow-sm"><FileText size={20} /></div>
                                        <div><p className="text-sm font-bold text-slate-800">Clinical Note Filed</p><p className="text-xs text-slate-500">Medical update regarding medication adherence</p></div>
                                        <div className="ml-auto text-[10px] font-bold text-slate-300">YESTERDAY</div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Staff Performance Highlights</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-4">
                                        <div className="text-emerald-600"><Star size={24} fill="currentColor" /></div>
                                        <div><div className="text-2xl font-bold text-emerald-700">4.9</div><div className="text-[10px] font-bold text-emerald-600 uppercase">{t('staff.performance.avg_rating')}</div></div>
                                    </div>
                                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4">
                                        <div className="text-blue-600"><Clock size={24} /></div>
                                        <div><div className="text-2xl font-bold text-blue-700">98%</div><div className="text-[10px] font-bold text-blue-600 uppercase">{t('staff.performance.punctuality')}</div></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'employment' && (
                    <div className="max-w-4xl animate-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div><h3 className="font-bold text-slate-800 text-lg flex items-center"><Banknote size={20} className="mr-2 text-emerald-500"/> Contractual & Legal Framework</h3><p className="text-xs text-slate-500 mt-1">Management of official employment terms and payroll data.</p></div>
                            </div>
                            <div className="p-8">
                                <ContractManager staff={selectedStaff} contracts={selectedStaff.contracts || []} onUpdate={(c) => {}} userRole="admin" />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'messages' && (
                    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden h-[700px] flex flex-col animate-in fade-in duration-500">
                        {staffConversation ? (
                            <ChatWindow conversation={staffConversation} />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50/50">
                                <Loader2 className="animate-spin mb-4 text-red-500" size={32} />
                                <p className="text-[10px] font-bold uppercase tracking-widest">Establishing Secure Channel...</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'schedule' && (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2 duration-500">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Personalised Roster</h4>
                            <button className="text-[10px] font-bold uppercase tracking-widest text-red-600 hover:underline">View Global Calendar</button>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {shiftService.getShiftsForStaff(selectedStaff.id).slice(0, 10).map(shift => (
                                <div key={shift.id} className="p-6 flex items-center hover:bg-slate-50 transition-colors group">
                                    <div className="w-20 text-center mr-8 border-r border-slate-100">
                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">{new Date(shift.date).toLocaleDateString('en-GB', {weekday:'short'})}</div>
                                        <div className="text-2xl font-bold text-slate-800">{new Date(shift.date).getDate()}</div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center mb-1.5"><Clock size={14} className="mr-2 text-slate-300" /><span className="font-bold text-slate-800 text-sm">{shift.startTime} - {shift.endTime}</span></div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{shift.type}</span> 
                                            <span className="text-xs text-slate-500 font-medium">Shift Entry Locked</span>
                                        </div>
                                    </div>
                                    <ChevronRight size={18} className="text-slate-200 group-hover:text-red-500 transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
              <div className="max-w-sm">
                <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-2xl flex items-center justify-center mx-auto mb-10 text-slate-200 border border-slate-100">
                    <User size={52} strokeWidth={1} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">{t('staff.select_prompt')}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{t('staff.select_desc')}</p>
              </div>
          </div>
        )}
      </div>

      {/* COMPLIANCE AUDIT MODAL */}
      <Modal isOpen={isAuditModalOpen} onClose={() => setIsAuditModalOpen(false)} title={t('staff.compliance_audit')} size="lg">
          <div className="flex flex-col h-full space-y-6">
              <div className="bg-slate-900 p-8 rounded-[2rem] text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-10"><Shield size={80} /></div>
                  <div className="relative z-10">
                      <h3 className="text-lg font-bold mb-1">{t('staff.run_global_audit')}</h3>
                      <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Regulatory Health Check v2.1</p>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                  {auditRunning ? (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                          <RefreshCw className="animate-spin mb-4 text-red-500" size={32} />
                          <p className="text-[10px] font-black uppercase tracking-[0.3em]">Scanning Regulatory Ledger...</p>
                      </div>
                  ) : (
                      <div className="space-y-3">
                          {auditResults.map(({ staff, missing, status }) => (
                              <div key={staff.id} className={`p-5 rounded-2xl border transition-all ${status === 'Compliant' ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-slate-100 hover:border-red-100 shadow-sm'}`}>
                                  <div className="flex justify-between items-start mb-3">
                                      <div className="flex items-center gap-3">
                                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${status === 'Compliant' ? 'bg-emerald-200 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                              {staff.firstName[0]}{staff.lastName[0]}
                                          </div>
                                          <div>
                                              <p className="text-sm font-bold text-slate-800">{staff.firstName} {staff.lastName}</p>
                                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{staff.role}</p>
                                          </div>
                                      </div>
                                      <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                                          status === 'Compliant' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-100'
                                      }`}>
                                          {status}
                                      </span>
                                  </div>
                                  
                                  {missing.length > 0 && (
                                      <div className="pl-11 space-y-1.5">
                                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('staff.missing_items')}:</p>
                                          {missing.map((item, i) => (
                                              <div key={i} className="flex items-center text-[10px] text-red-600 font-bold">
                                                  <AlertCircle size={10} className="mr-1.5" /> {item}
                                              </div>
                                          ))}
                                      </div>
                                  )}
                                  
                                  {status === 'Compliant' && (
                                      <div className="pl-11 flex items-center text-[10px] text-emerald-600 font-bold">
                                          <CheckCircle2 size={10} className="mr-1.5" /> {t('staff.all_compliant')}
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button onClick={() => setIsAuditModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">{t('common.close')}</button>
                  <button onClick={() => runAudit('all')} className="flex-[2] py-4 bg-slate-950 text-white font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-xl flex items-center justify-center gap-2">
                      <RefreshCw size={14} className={auditRunning ? 'animate-spin' : ''} /> {t('staff.run_global_audit')}
                  </button>
              </div>
          </div>
      </Modal>

      {/* ADD STAFF MODAL - COMPREHENSIVE WIZARD */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={t('staff.add_new')} size="lg">
          <form onSubmit={handleAddStaff} className="flex flex-col h-full">
              {/* Progress Header */}
              <div className="flex items-center justify-between mb-8 px-2 relative">
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -z-10 -translate-y-1/2"></div>
                  {[
                      { s: 1, icon: User, label: 'Identity' },
                      { s: 2, icon: Briefcase, label: 'Employment' },
                      { s: 3, icon: CreditCard, label: 'HR & Payroll' }
                  ].map(step => (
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
                              {admissionStep > step.s ? <CheckCircle2 size={16} /> : <step.icon size={16} />}
                          </div>
                          <span className={`text-[8px] font-black uppercase tracking-tighter ${admissionStep === step.s ? 'text-red-600' : 'text-slate-400'}`}>
                              {step.label}
                          </span>
                      </button>
                  ))}
              </div>

              <div className="flex-1 overflow-y-auto px-1 space-y-6">
                  {admissionStep === 1 && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>First Name</label><input required className={inputClasses} value={staffData.firstName} onChange={e => setStaffData({...staffData, firstName: e.target.value})} /></div>
                              <div><label className={labelClasses}>Last Name</label><input required className={inputClasses} value={staffData.lastName} onChange={e => setStaffData({...staffData, lastName: e.target.value})} /></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>Personal Email</label><input required type="email" className={inputClasses} value={staffData.email} onChange={e => setStaffData({...staffData, email: e.target.value})} /></div>
                              <div><label className={labelClasses}>Mobile Phone</label><input required type="tel" className={inputClasses} value={staffData.phone} onChange={e => setStaffData({...staffData, phone: e.target.value})} /></div>
                          </div>
                          <div><label className={labelClasses}>Residential Address (Spain)</label><input className={inputClasses} value={staffData.address} onChange={e => setStaffData({...staffData, address: e.target.value})} /></div>
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>City</label><input className={inputClasses} value={staffData.city} onChange={e => setStaffData({...staffData, city: e.target.value})} /></div>
                              <div><label className={labelClasses}>ID Number (NIF/DNI/NIE)</label><input className={inputClasses} placeholder="X1234567Z" value={staffData.nif} onChange={e => setStaffData({...staffData, nif: e.target.value})} /></div>
                          </div>
                      </div>
                  )}

                  {admissionStep === 2 && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>Clinical Role</label>
                                  <select className={inputClasses} value={staffData.role} onChange={e => setStaffData({...staffData, role: e.target.value})}>
                                      <option value="Care Assistant">Care Assistant</option>
                                      <option value="Senior Carer">Senior Carer</option>
                                      <option value="Registered Nurse">Registered Nurse</option>
                                      <option value="Lead Nurse">Lead Nurse</option>
                                  </select>
                              </div>
                              <div><label className={labelClasses}>Operating Region</label>
                                  <select className={inputClasses} value={staffData.region} onChange={e => setStaffData({...staffData, region: e.target.value as any})}>
                                      <option value="Costa del Sol">Costa del Sol</option>
                                      <option value="Costa Blanca">Costa Blanca</option>
                                      <option value="Costa Almeria">Costa Almeria</option>
                                      <option value="Costa Calida">Costa Calida</option>
                                  </select>
                              </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>Contract Type</label>
                                  <select className={inputClasses} value={staffData.contractType} onChange={e => setStaffData({...staffData, contractType: e.target.value})}>
                                      <option value="Indefinido">Indefinido (Permanent)</option>
                                      <option value="Temporal">Temporal (Fixed-Term)</option>
                                      <option value="Autonomo">Autónomo (Freelance)</option>
                                  </select>
                              </div>
                              <div><label className={labelClasses}>Agreed Hourly Rate (€)</label><input type="number" step="0.01" className={inputClasses} value={staffData.hourlyRate} onChange={e => setStaffData({...staffData, hourlyRate: parseFloat(e.target.value)})} /></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                              <div><label className={labelClasses}>Start Date</label><input type="date" className={inputClasses} value={staffData.startDate} onChange={e => setStaffData({...staffData, startDate: e.target.value})} /></div>
                              <div><label className={labelClasses}>Status</label>
                                  <select className={inputClasses} value={staffData.status} onChange={e => setStaffData({...staffData, status: e.target.value as any})}>
                                      <option value="Active">Active</option>
                                      <option value="Suspended">Suspended</option>
                                      <option value="On Leave">On Leave</option>
                                  </select>
                              </div>
                          </div>
                      </div>
                  )}

                  {admissionStep === 3 && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><CreditCard size={14} className="text-emerald-500" /> Bank & SSN</h4>
                              <div className="grid grid-cols-2 gap-4">
                                  <div><label className={labelClasses}>Social Security Number</label><input className={inputClasses} placeholder="29/..." value={staffData.socialSecurityNumber} onChange={e => setStaffData({...staffData, socialSecurityNumber: e.target.value})} /></div>
                                  <div><label className={labelClasses}>Uniform Size</label>
                                      <select className={inputClasses} value={staffData.uniformSize} onChange={e => setStaffData({...staffData, uniformSize: e.target.value})}>
                                          <option value="XS">XS</option><option value="S">S</option><option value="M">M</option>
                                          <option value="L">L</option><option value="XL">XL</option><option value="XXL">XXL</option>
                                      </select>
                                  </div>
                              </div>
                              <div><label className={labelClasses}>IBAN (Account Number)</label><input className={inputClasses} placeholder="ES91..." value={staffData.bankDetails?.iban} onChange={e => setStaffData({...staffData, bankDetails: { ...staffData.bankDetails!, iban: e.target.value }})} /></div>
                          </div>

                          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Phone size={14} className="text-blue-500" /> Emergency Contact</h4>
                              <div className="grid grid-cols-2 gap-4">
                                  <div className="col-span-2"><label className={labelClasses}>Full Name</label><input className={inputClasses} value={staffData.emergencyContact?.name} onChange={e => setStaffData({...staffData, emergencyContact: { ...staffData.emergencyContact!, name: e.target.value }})} /></div>
                                  <div><label className={labelClasses}>Relationship</label><input className={inputClasses} value={staffData.emergencyContact?.relationship} onChange={e => setStaffData({...staffData, emergencyContact: { ...staffData.emergencyContact!, relationship: e.target.value }})} /></div>
                                  <div><label className={labelClasses}>Phone</label><input className={inputClasses} value={staffData.emergencyContact?.phone} onChange={e => setStaffData({...staffData, emergencyContact: { ...staffData.emergencyContact!, phone: e.target.value }})} /></div>
                              </div>
                          </div>
                      </div>
                  )}
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex justify-between items-center bg-white z-10 shrink-0">
                  {admissionStep > 1 ? (
                      <button 
                          type="button" 
                          onClick={() => setAdmissionStep(prev => prev - 1)} 
                          className="px-6 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-800 flex items-center transition-colors"
                      >
                          <ChevronLeft size={16} className="mr-1" /> Back
                      </button>
                  ) : <div />}

                  {admissionStep < 3 ? (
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
                          disabled={isSubmitting}
                          className="bg-emerald-600 text-white px-12 py-4 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-900 transition-all shadow-2xl active:scale-95 flex items-center"
                      >
                          {isSubmitting ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} Finalise & Onboard
                      </button>
                  )}
              </div>
          </form>
      </Modal>

      {/* EDIT STAFF MODAL */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={t('staff.edit')} size="lg">
          <form onSubmit={handleUpdateStaff} className="space-y-6 p-2">
              <div className="grid grid-cols-2 gap-4">
                  <div><label className={labelClasses}>First Name</label><input required className={inputClasses} value={staffData.firstName} onChange={e => setStaffData({...staffData, firstName: e.target.value})} /></div>
                  <div><label className={labelClasses}>Last Name</label><input required className={inputClasses} value={staffData.lastName} onChange={e => setStaffData({...staffData, lastName: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div><label className={labelClasses}>Phone</label><input required type="tel" className={inputClasses} value={staffData.phone} onChange={e => setStaffData({...staffData, phone: e.target.value})} /></div>
                  <div><label className={labelClasses}>Hourly Rate</label><input type="number" step="0.01" className={inputClasses} value={staffData.hourlyRate} onChange={e => setStaffData({...staffData, hourlyRate: parseFloat(e.target.value)})} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div><label className={labelClasses}>Role</label>
                      <select className={inputClasses} value={staffData.role} onChange={e => setStaffData({...staffData, role: e.target.value})}>
                          <option value="Care Assistant">Care Assistant</option>
                          <option value="Senior Carer">Senior Carer</option>
                          <option value="Registered Nurse">Registered Nurse</option>
                          <option value="Lead Nurse">Lead Nurse</option>
                      </select>
                  </div>
                  <div><label className={labelClasses}>Status</label>
                      <select className={inputClasses} value={staffData.status} onChange={e => setStaffData({...staffData, status: e.target.value as any})}>
                          <option value="Active">Active</option>
                          <option value="Suspended">Suspended</option>
                          <option value="On Leave">On Leave</option>
                      </select>
                  </div>
              </div>
              <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-slate-950 text-white font-bold py-4 rounded-2xl hover:bg-red-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                      {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} 
                      {t('common.save')}
                  </button>
              </div>
          </form>
      </Modal>
    </div>
  );
};

export default Staff;