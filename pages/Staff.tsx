
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save, Search, 
  Plus, Filter, MapPin, ChevronRight, User, Calendar, FileText, 
  Briefcase, GraduationCap, Clock, Award, Users, CheckCircle,
  Building, CreditCard, Heart, Plane, Upload, File, Download,
  ClipboardList, Star, ShieldCheck, Shirt, Stethoscope, MessageSquare, Check,
  Loader2, Trash2, Edit, X, Clipboard, Activity, BarChart3, AlertTriangle, Paperclip,
  BrainCircuit, Sparkles, Eye, Link as LinkIcon, Send, Copy, FilePlus, ThumbsUp, ThumbsDown
} from 'lucide-react';
import { mockClients, mockShifts, mockStaff } from '../services/mockData';
import { api } from '../services/api';
import { geminiService } from '../services/geminiService';
import { shiftService } from '../services/shiftService';
import { Staff as StaffType, Client, StaffQualification, StaffLeave, StaffDocument, StaffNote, StaffPerformanceReview, StaffAvailability, CentralDocument, Shift } from '../types';
import Modal from '../components/Modal';
import { usePermissions } from '../hooks/usePermissions';
import ContractManager from '../components/ContractManager';
import { useLanguage } from '../contexts/LanguageContext';

// --- HELPER: Formatted Report Text ---
const FormattedReportText: React.FC<{ text: string }> = ({ text }) => {
    const lines = text.split('\n');
    return (
        <div className="space-y-2 text-sm text-slate-200 leading-relaxed font-sans">
            {lines.map((line, index) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={index} className="h-1"></div>;
                
                if (trimmed.startsWith('**') || trimmed.endsWith('**') || trimmed.startsWith('##')) {
                    const content = trimmed.replace(/\*\*/g, '').replace(/##/g, '').trim();
                    return <h4 key={index} className="font-bold text-white mt-3 mb-1">{content}</h4>;
                }
                
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    return (
                        <div key={index} className="flex items-start ml-2">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full shrink-0"></span>
                            <span>{trimmed.replace(/^[-*]\s*/, '').replace(/\*\*/g, '')}</span>
                        </div>
                    );
                }
                
                return <p key={index}>{trimmed.replace(/\*\*/g, '')}</p>;
            })}
        </div>
    );
};

// --- HR CONSTANTS (SPAIN COMPLIANT) ---
const ROLE_REQUIREMENTS: Record<string, string[]> = {
    'Registered Nurse': [
        'ID / Passport', 'NIE / TIE', 'Criminal Record / DBS', 
        'Employment Contract', 'Social Security Number',
        'Professional Registration', 'Nursing Degree',
        'Manual Handling Training', 'Basic Life Support', 
        'Medication Management', 'Infection Control', 'Data Protection Policy'
    ],
    'Senior Carer': [
        'ID / Passport', 'NIE / TIE', 'Criminal Record / DBS',
        'Employment Contract', 'Social Security Number',
        'Manual Handling Training', 'Basic Life Support', 
        'Medication Management', 'Safeguarding', 'Data Protection Policy'
    ],
    'Care Assistant': [
        'ID / Passport', 'NIE / TIE', 'Criminal Record / DBS',
        'Employment Contract', 'Social Security Number',
        'Manual Handling Training', 'Basic Life Support', 'Data Protection Policy'
    ]
};

const getComplianceStatus = (staff: StaffType): 'Compliant' | 'Docs Expiring' | 'Non-Compliant' => {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const hasExpiringQuals = staff.qualifications.some(q => {
        if (!q.expiryDate) return false;
        const expiry = new Date(q.expiryDate);
        return expiry > today && expiry <= thirtyDaysFromNow;
    });
    
    const hasExpiredQuals = staff.qualifications.some(q => {
        if (!q.expiryDate) return false;
        const expiry = new Date(q.expiryDate);
        return expiry < today;
    });

    const hasContract = staff.documents.some(d => d.category === 'Employment Contract' || d.category === 'Contract');
    const hasID = staff.documents.some(d => d.category.includes('ID') || d.category.includes('Passport'));

    if (hasExpiredQuals || !hasContract || !hasID) return 'Non-Compliant';
    if (hasExpiringQuals) return 'Docs Expiring';
    return 'Compliant';
};

const Staff: React.FC = () => {
  const { t } = useLanguage();
  const { can, role: userRole } = usePermissions();
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'On Leave' | 'Suspended'>('All');
  
  // Real-time Staff Shifts
  const [staffShifts, setStaffShifts] = useState<Shift[]>([]);

  useEffect(() => {
      // Sync shifts when staff changes
      if (selectedStaff) {
          const update = () => {
              const shifts = shiftService.getShiftsForStaff(selectedStaff.id);
              setStaffShifts(shifts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
          };
          update();
          const unsubscribe = shiftService.subscribe(update);
          return () => unsubscribe();
      }
  }, [selectedStaff]);

  // TABS
  const [activeTab, setActiveTab] = useState<'overview' | 'employment' | 'schedule' | 'clients' | 'documents' | 'leave' | 'performance'>('overview');

  // Modals
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  
  // AI Analysis State
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Edit Data
  const [editFormData, setEditFormData] = useState<StaffType | null>(null);

  // ADD STAFF STATE
  const [addMode, setAddMode] = useState<'manual' | 'invite'>('invite'); 
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Care Assistant' as const,
    phone: '',
    region: 'Costa del Sol' as const,
    email: '',
    nif: ''
  });

  // Leave Form State
  const [newLeave, setNewLeave] = useState<Partial<StaffLeave>>({
      type: 'Annual',
      startDate: '',
      endDate: '',
      reason: '',
      status: 'Pending'
  });

  // Review Form State
  const [newReview, setNewReview] = useState<Partial<StaffPerformanceReview>>({
      date: new Date().toISOString().split('T')[0],
      reviewer: 'Admin', // Default to current user in real app
      rating: 3,
      comments: '',
      nextReviewDate: ''
  });

  useEffect(() => {
      // Mock API load
      const loadStaff = async () => {
          setLoading(true);
          try {
              // const data = await api.staff.list(); // In real app
              setStaffList(mockStaff);
          } finally {
              setLoading(false);
          }
      };
      loadStaff();
  }, []);

  // --- Handlers ---

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `s_${Date.now()}`;

    if (addMode === 'invite') {
        const staff: StaffType = {
            id: newId,
            firstName: newStaff.firstName,
            lastName: newStaff.lastName,
            email: newStaff.email,
            role: newStaff.role,
            region: newStaff.region,
            status: 'Suspended', // Used as "Pending" here visually
            complianceStatus: 'Non-Compliant',
            phone: '', nif: '', contractType: 'Full-time', startDate: '',
            qualifications: [], leaveRequests: [], assignedClientIds: [], documents: [], availability: [],
            hourlyRate: 0,
            vaccinations: { covid: false, flu: false, hepB: false }
        };
        setStaffList([staff, ...staffList]);
        mockStaff.push(staff);
        const link = `${window.location.origin}/#/staff-onboarding/${newId}`;
        setInviteLink(link);
        return;
    } 
    
    // Manual Mode
    const staff: StaffType = {
        id: newId,
        ...newStaff,
        status: 'Active',
        complianceStatus: 'Non-Compliant',
        startDate: new Date().toISOString().split('T')[0],
        qualifications: [],
        leaveRequests: [],
        assignedClientIds: [],
        documents: [],
        availability: [],
        contractType: 'Full-time',
        hourlyRate: 12.00,
        vaccinations: { covid: false, flu: false, hepB: false }
    };
    setStaffList([staff, ...staffList]);
    mockStaff.push(staff);
    setIsAddStaffModalOpen(false);
    setSelectedStaff(staff);
    setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', phone: '', region: 'Costa del Sol', email: '', nif: '' });
  };

  const copyInviteLink = () => {
      if (inviteLink) {
          navigator.clipboard.writeText(inviteLink);
          alert("Link copied to clipboard!");
          setIsAddStaffModalOpen(false);
          setInviteLink(null);
          setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', phone: '', region: 'Costa del Sol', email: '', nif: '' });
      }
  };

  const updateStaffInList = (updatedStaff: StaffType) => {
      setSelectedStaff(updatedStaff);
      setStaffList(staffList.map(s => s.id === updatedStaff.id ? updatedStaff : s));
  };
  
  const openEditProfile = () => { if(selectedStaff) { setEditFormData({...selectedStaff}); setIsEditProfileModalOpen(true); }};
  const handleSaveProfile = (e: React.FormEvent) => { e.preventDefault(); if(editFormData) { updateStaffInList(editFormData); setIsEditProfileModalOpen(false); }};

  // Leave Handlers
  const handleAddLeave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const leaveRequest: StaffLeave = {
          id: `l_${Date.now()}`,
          ...newLeave as StaffLeave
      };
      const updatedStaff = {
          ...selectedStaff,
          leaveRequests: [leaveRequest, ...selectedStaff.leaveRequests]
      };
      updateStaffInList(updatedStaff);
      setIsLeaveModalOpen(false);
      setNewLeave({ type: 'Annual', startDate: '', endDate: '', reason: '', status: 'Pending' });
  };

  const handleLeaveAction = (leaveId: string, status: 'Approved' | 'Rejected') => {
      if (!selectedStaff) return;
      const updatedStaff = {
          ...selectedStaff,
          leaveRequests: selectedStaff.leaveRequests.map(l => l.id === leaveId ? { ...l, status } : l)
      };
      updateStaffInList(updatedStaff);
  };

  // Performance Review Handlers
  const handleAddReview = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const review: StaffPerformanceReview = {
          id: `pr_${Date.now()}`,
          ...newReview as StaffPerformanceReview
      };
      const updatedStaff = {
          ...selectedStaff,
          performanceReviews: [review, ...(selectedStaff.performanceReviews || [])]
      };
      updateStaffInList(updatedStaff);
      setIsReviewModalOpen(false);
      setNewReview({ date: new Date().toISOString().split('T')[0], reviewer: 'Admin', rating: 3, comments: '', nextReviewDate: '' });
  };

  // Document Analysis
  const handleAnalyzeDocument = async (doc: StaffDocument) => {
      setIsAnalyzing(true);
      setAiAnalysisResult(null);
      // Map to CentralDocument for compatibility
      const centralDoc: CentralDocument = {
          id: doc.id,
          name: doc.name,
          date: doc.date,
          title: doc.name,
          category: doc.category,
          department: 'HR',
          type: doc.type as any,
          linkedEntityType: 'Staff',
          linkedEntityName: selectedStaff ? `${selectedStaff.firstName} ${selectedStaff.lastName}` : 'Unknown',
          region: selectedStaff?.region || 'All',
          visibility: 'Internal',
          status: doc.status || 'Active',
          uploadDate: doc.date,
          expiryDate: doc.expiryDate,
          version: 1
      };
      
      const result = await geminiService.performLegalReview(centralDoc);
      setAiAnalysisResult(result);
      setIsAnalyzing(false);
  };

  const filteredStaff = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = s.firstName.toLowerCase().includes(term) || s.lastName.toLowerCase().includes(term);
    const matchesRegion = regionFilter === 'All' || s.region === regionFilter;
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesRegion && matchesStatus;
  });

  const tabKeys = {
      'overview': 'staff.tab.overview',
      'employment': 'staff.tab.employment',
      'schedule': 'staff.tab.schedule',
      'clients': 'staff.tab.clients',
      'documents': 'staff.tab.documents',
      'leave': 'staff.tab.leave',
      'performance': 'staff.tab.performance',
  };

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8">
      {/* Left Sidebar */}
      <div className={`
        flex-col border-r border-slate-200 bg-white h-full transition-all duration-300 shadow-xl z-20
        w-full md:w-1/3 lg:w-96
        ${selectedStaff ? 'hidden md:flex' : 'flex'}
      `}>
         <div className="p-4 border-b border-slate-200 bg-white z-10 sticky top-0">
            <div className="flex justify-between items-center mb-4">
               <div><h2 className="text-xl font-bold text-slate-800">{t('staff.title')}</h2><p className="text-xs text-slate-400">{filteredStaff.length} {t('staff.members_count')}</p></div>
               {can('staff:create') && <button onClick={() => { setIsAddStaffModalOpen(true); setInviteLink(null); }} className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors"><Plus size={20} /></button>}
            </div>
            {/* Search & Filters */}
            <div className="space-y-3">
                <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} /><input type="text" placeholder={t('common.search')} className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                <div className="flex gap-2">
                    <select className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-2 rounded-lg text-xs" value={regionFilter} onChange={e => setRegionFilter(e.target.value)}><option value="All">{t('common.all_regions')}</option><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select>
                    <select className="flex-1 bg-slate-50 border border-slate-200 text-slate-700 py-1.5 px-2 rounded-lg text-xs" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}><option value="All">All Status</option><option value="Active">Active</option><option value="Suspended">Pending</option></select>
                </div>
            </div>
         </div>
         <div className="flex-1 overflow-y-auto bg-slate-50/30">
            {loading ? <div className="flex justify-center p-8"><Loader2 className="animate-spin text-red-500"/></div> : filteredStaff.map((staff) => (
                <div key={staff.id} onClick={() => setSelectedStaff(staff)} className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${selectedStaff?.id === staff.id ? 'bg-red-50 border-l-4 border-l-red-600' : ''}`}>
                   <div className="flex items-center">
                       <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold mr-3 border border-slate-300">{staff.firstName[0]}{staff.lastName[0]}</div>
                       <div className="flex-1">
                           <div className="flex justify-between"><span className="font-semibold text-sm text-slate-800">{staff.firstName} {staff.lastName}</span>{getComplianceStatus(staff) !== 'Compliant' && <AlertCircle size={14} className="text-amber-500"/>}</div>
                           <div className="text-xs text-slate-500">{staff.role} • {staff.region}</div>
                       </div>
                   </div>
                </div>
            ))}
         </div>
      </div>

      {/* Right Content */}
      <div className={`flex-1 bg-slate-50 relative transition-all duration-300 flex flex-col ${selectedStaff ? 'block w-full h-full' : 'hidden md:flex items-center justify-center'}`}>
        {selectedStaff ? (
            <>
                {/* Header Profile Card */}
                <div className="bg-white border-b border-slate-200 p-6 shrink-0 shadow-sm z-10">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center text-2xl font-bold text-red-600 border-4 border-white shadow-md">{selectedStaff.firstName[0]}{selectedStaff.lastName[0]}</div>
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-800">
                                    {selectedStaff.firstName} {selectedStaff.lastName}
                                    <span className={`px-2 py-0.5 rounded text-xs text-white font-bold uppercase tracking-wider ${selectedStaff.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}>{selectedStaff.status}</span>
                                </h2>
                                <div className="flex gap-4 mt-1 text-sm text-slate-500">
                                    <span className="flex items-center"><Briefcase size={14} className="mr-1" /> {selectedStaff.role}</span>
                                    <span className="flex items-center"><MapPin size={14} className="mr-1" /> {selectedStaff.region}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {can('staff:edit_clinical') && (
                                <button onClick={openEditProfile} className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center shadow-sm"><Edit size={14} className="mr-1" /> {t('common.edit')}</button>
                            )}
                            <button onClick={() => setSelectedStaff(null)} className="md:hidden p-2"><X /></button>
                        </div>
                    </div>
                    {/* Navigation Tabs */}
                    <div className="flex space-x-1 mt-6 border-b border-slate-100 pb-1 overflow-x-auto no-scrollbar">
                        {[
                            { id: 'overview', label: t('staff.tab.overview'), icon: User },
                            { id: 'employment', label: t('staff.tab.employment'), icon: Building },
                            { id: 'schedule', label: t('staff.tab.schedule'), icon: Calendar },
                            { id: 'clients', label: t('staff.tab.clients'), icon: Users },
                            { id: 'documents', label: t('staff.tab.documents'), icon: FileText },
                            { id: 'leave', label: t('staff.tab.leave'), icon: Plane },
                            { id: 'performance', label: t('staff.tab.performance'), icon: Star }
                        ].map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center px-4 py-2 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${activeTab === tab.id ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'}`}
                            >
                                <tab.icon size={16} className={`mr-2 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                
                {/* Scrollable Body */}
                <div className="p-6 flex-1 overflow-y-auto bg-slate-50 scroll-smooth">
                    
                    {/* 1. OVERVIEW */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center"><User size={18} className="mr-2 text-red-500" /> {t('staff.personal_details')}</h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="text-xs text-slate-400 font-bold uppercase">Phone</label><div className="text-sm font-medium">{selectedStaff.phone || 'N/A'}</div></div>
                                        <div><label className="text-xs text-slate-400 font-bold uppercase">Email</label><div className="text-sm font-medium">{selectedStaff.email}</div></div>
                                    </div>
                                    <div><label className="text-xs text-slate-400 font-bold uppercase">Address</label><div className="text-sm font-medium">{selectedStaff.address || 'N/A'}</div><div className="text-xs text-slate-500">{selectedStaff.city}</div></div>
                                    <div className="pt-4 border-t border-slate-100">
                                        <label className="text-xs text-slate-400 font-bold uppercase mb-2 block">{t('staff.emergency_contact')}</label>
                                        <div className="flex items-center justify-between bg-red-50 p-3 rounded-lg border border-red-100">
                                            <div>
                                                <div className="font-bold text-red-900">{selectedStaff.emergencyContact?.name || 'Not set'}</div>
                                                <div className="text-xs text-red-700">{selectedStaff.emergencyContact?.relationship}</div>
                                            </div>
                                            <div className="font-mono text-sm text-red-800 font-bold">{selectedStaff.emergencyContact?.phone}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Shirt size={18} className="mr-2 text-purple-500" /> {t('staff.health_equipment')}</h3>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                                            <div className="text-xs text-slate-500 uppercase font-bold">{t('staff.uniform')}</div>
                                            <div className="text-lg font-bold text-slate-800">{selectedStaff.uniformSize || '-'}</div>
                                        </div>
                                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                                            <div className="text-xs text-slate-500 uppercase font-bold">{t('staff.vaccinations')}</div>
                                            <div className="text-lg font-bold text-slate-800">{selectedStaff.vaccinations?.covid ? 'Yes' : 'No'}</div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm"><span className="text-slate-600">COVID-19</span>{selectedStaff.vaccinations?.covid ? <CheckCircle size={16} className="text-emerald-500" /> : <X size={16} className="text-slate-300" />}</div>
                                        <div className="flex items-center justify-between text-sm"><span className="text-slate-600">Flu Jab</span>{selectedStaff.vaccinations?.flu ? <CheckCircle size={16} className="text-emerald-500" /> : <X size={16} className="text-slate-300" />}</div>
                                        <div className="flex items-center justify-between text-sm"><span className="text-slate-600">Hepatitis B</span>{selectedStaff.vaccinations?.hepB ? <CheckCircle size={16} className="text-emerald-500" /> : <X size={16} className="text-slate-300" />}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 2. EMPLOYMENT */}
                    {activeTab === 'employment' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-6 flex items-center"><Building size={18} className="mr-2 text-blue-600" /> {t('staff.employment_details')}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">{t('staff.contract_type')}</div>
                                        <div className="font-bold text-slate-800">{selectedStaff.contractType || 'Unknown'}</div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">Start Date</div>
                                        <div className="font-bold text-slate-800">{selectedStaff.startDate || 'Unknown'}</div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">NIE / DNI</div>
                                        <div className="font-bold text-slate-800 font-mono">{selectedStaff.nif || 'Missing'}</div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">Social Security</div>
                                        <div className="font-bold text-slate-800 font-mono">{selectedStaff.socialSecurityNumber || 'Missing'}</div>
                                    </div>
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">{t('staff.hourly_rate')}</div>
                                        <div className="font-bold text-emerald-700 font-mono">
                                            {can('staff:view_salary') ? `€${selectedStaff.hourlyRate?.toFixed(2) || '0.00'}/hr` : '******'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contract Manager Integration for HR */}
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center"><FileText size={18} className="mr-2 text-slate-500" /> {t('staff.contracts')}</h3>
                                <ContractManager 
                                    staff={selectedStaff} 
                                    contracts={selectedStaff.contracts || []} 
                                    onUpdate={(updated) => updateStaffInList({...selectedStaff, contracts: updated})}
                                    userRole={userRole === 'hr_finance' || userRole === 'admin' ? 'admin' : 'staff'} 
                                />
                            </div>

                            {can('staff:view_salary') && (
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-slate-800 flex items-center"><CreditCard size={18} className="mr-2 text-slate-600" /> {t('staff.bank_details_card')}</h3>
                                        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">Private</span>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-sm space-y-2">
                                        <div className="flex justify-between"><span className="text-slate-500">Bank:</span> <span className="font-bold text-slate-800">{selectedStaff.bankDetails?.bankName || 'N/A'}</span></div>
                                        <div className="flex justify-between"><span className="text-slate-500">Holder:</span> <span className="font-bold text-slate-800">{selectedStaff.bankDetails?.accountHolder || 'N/A'}</span></div>
                                        <div className="flex justify-between pt-2 border-t border-slate-200"><span className="text-slate-500">IBAN:</span> <span className="font-bold text-slate-900">{selectedStaff.bankDetails?.iban || 'N/A'}</span></div>
                                        {selectedStaff.bankDetails?.swift && <div className="flex justify-between"><span className="text-slate-500">SWIFT:</span> <span className="font-bold text-slate-800">{selectedStaff.bankDetails.swift}</span></div>}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 3. DOCUMENTS / COMPLIANCE */}
                    {activeTab === 'documents' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                {/* Compliance Checklist */}
                                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-fit">
                                    <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-slate-700 flex justify-between items-center">
                                        <span className="flex items-center"><ShieldCheck size={18} className="mr-2 text-slate-500" /> {t('staff.compliance_status')}</span>
                                        <span className={`text-[10px] px-2 py-1 rounded-full uppercase ${getComplianceStatus(selectedStaff) === 'Compliant' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{getComplianceStatus(selectedStaff)}</span>
                                    </div>
                                    <div className="divide-y divide-slate-100">
                                        {(ROLE_REQUIREMENTS[selectedStaff.role] || ROLE_REQUIREMENTS['Care Assistant']).map(req => {
                                            const doc = selectedStaff.documents.find(d => d.category === req || d.name.includes(req));
                                            return (
                                                <div key={req} className="p-3 flex justify-between items-center hover:bg-slate-50">
                                                    <div className="flex items-center gap-3">
                                                        {doc ? <CheckCircle size={18} className="text-emerald-500" /> : <AlertCircle size={18} className="text-red-400" />}
                                                        <span className={`text-sm ${doc ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>{req}</span>
                                                    </div>
                                                    {doc && <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500">{doc.date}</span>}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* General File Repository */}
                                <div className="space-y-6">
                                    {aiAnalysisResult && (
                                        <div className="bg-slate-800 text-white p-4 rounded-xl shadow-lg border border-slate-700 relative animate-in fade-in">
                                            <h4 className="font-bold flex items-center mb-2"><BrainCircuit size={16} className="mr-2 text-purple-400" /> AI Document Review</h4>
                                            <FormattedReportText text={aiAnalysisResult} />
                                            <button onClick={() => setAiAnalysisResult(null)} className="absolute top-2 right-2 text-slate-400 hover:text-white"><X size={16} /></button>
                                        </div>
                                    )}

                                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                            <span className="font-bold text-slate-700 flex items-center"><FileText size={18} className="mr-2 text-slate-500" /> {t('staff.documents_files')}</span>
                                            {can('contract:upload') && <button className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded hover:bg-slate-700 flex items-center"><Upload size={12} className="mr-1"/> {t('common.upload')}</button>}
                                        </div>
                                        <div className="divide-y divide-slate-100">
                                            {selectedStaff.documents.map((doc, idx) => (
                                                <div key={idx} className="p-4 hover:bg-slate-50 flex justify-between items-center group">
                                                    <div className="flex items-center">
                                                        <FileText className="text-slate-400 mr-3" size={20} />
                                                        <div>
                                                            <div className="text-sm font-bold text-slate-800">{doc.name}</div>
                                                            <div className="text-xs text-slate-500">{doc.category} • {doc.date}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => handleAnalyzeDocument(doc)} 
                                                            disabled={isAnalyzing}
                                                            className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded hover:bg-purple-100 flex items-center border border-purple-200"
                                                            title="Run AI Compliance Check"
                                                        >
                                                            {isAnalyzing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} className="mr-1" />} Check
                                                        </button>
                                                        <button className="text-slate-400 hover:text-blue-600"><Download size={16} /></button>
                                                    </div>
                                                </div>
                                            ))}
                                            {selectedStaff.documents.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">{t('staff.no_docs')}</div>}
                                        </div>
                                    </div>

                                    {/* Qualifications */}
                                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                        <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-slate-700">{t('staff.qualifications')}</div>
                                        <div className="divide-y divide-slate-100">
                                            {selectedStaff.qualifications.map(q => (
                                                <div key={q.id} className="p-4 hover:bg-slate-50">
                                                    <div className="flex justify-between mb-1">
                                                        <span className="font-bold text-slate-800 text-sm">{q.name}</span>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${q.status === 'Valid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{q.status}</span>
                                                    </div>
                                                    <div className="text-xs text-slate-500 flex justify-between">
                                                        <span>{q.issuer}</span>
                                                        <span>Expires: {q.expiryDate || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            ))}
                                            {selectedStaff.qualifications.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No qualifications recorded.</div>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 4. SCHEDULE - UPDATED */}
                    {activeTab === 'schedule' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            {/* Availability Summary Card */}
                            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                                <h3 className="font-bold text-slate-800 mb-3 flex items-center">
                                    <Clock size={18} className="mr-2 text-slate-500"/> {t('staff.recurring_availability')}
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                                    {(selectedStaff.availability || []).map((slot, i) => (
                                        <div key={i} className={`p-2 rounded border text-center ${slot.isAvailable ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                                            <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">{slot.day.substring(0,3)}</div>
                                            {slot.isAvailable ? (
                                                <div className="text-xs font-bold text-emerald-700">{slot.startTime}<br/>{slot.endTime}</div>
                                            ) : (
                                                <div className="text-xs font-bold text-slate-400">OFF</div>
                                            )}
                                        </div>
                                    ))}
                                    {(!selectedStaff.availability || selectedStaff.availability.length === 0) && (
                                        <div className="col-span-full text-center text-slate-400 text-sm italic py-2">No availability pattern set.</div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-slate-700">{t('staff.upcoming_shifts')}</div>
                                <div className="divide-y divide-slate-100">
                                    {staffShifts.filter(s => s.status !== 'Completed').map(shift => {
                                        const client = mockClients.find(c => c.id === shift.clientId);
                                        return (
                                            <div key={shift.id} className="p-4 flex items-center hover:bg-slate-50">
                                                <div className="w-14 text-center mr-4 bg-slate-100 rounded-lg p-1">
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase">{new Date(shift.date).toLocaleDateString('en-GB', {weekday: 'short'})}</div>
                                                    <div className="text-lg font-bold text-slate-800">{new Date(shift.date).getDate()}</div>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-sm font-bold text-slate-800">{shift.startTime} - {shift.endTime}</div>
                                                    <div className="text-xs text-slate-500">{client?.firstName} {client?.lastName} • {client?.city}</div>
                                                </div>
                                                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded font-medium">{shift.type}</span>
                                            </div>
                                        );
                                    })}
                                    {staffShifts.filter(s => s.status !== 'Completed').length === 0 && <div className="p-8 text-center text-slate-400">{t('staff.no_shifts')}</div>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 5. CLIENTS */}
                    {activeTab === 'clients' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-2">
                            {mockClients.filter(c => selectedStaff.assignedClientIds.includes(c.id)).map(client => (
                                <div key={client.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{client.firstName} {client.lastName}</h4>
                                            <p className="text-xs text-slate-500">{client.city}</p>
                                        </div>
                                        <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${client.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{client.status}</span>
                                    </div>
                                    <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                                        <span className="font-bold">Condition:</span> {client.primaryCondition}
                                    </div>
                                </div>
                            ))}
                            {mockClients.filter(c => selectedStaff.assignedClientIds.includes(c.id)).length === 0 && (
                                <div className="col-span-full p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
                                    {t('staff.no_clients')}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 6. LEAVE */}
                    {activeTab === 'leave' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">{t('staff.leave_history')}</h3>
                                <button onClick={() => setIsLeaveModalOpen(true)} className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded font-bold hover:bg-slate-700 flex items-center gap-1"><Plus size={14}/> {t('staff.request_leave')}</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {selectedStaff.leaveRequests.map(leave => (
                                    <div key={leave.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                                        <div>
                                            <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                {leave.type} Leave
                                                {leave.status === 'Pending' && can('staff:edit_clinical') && (
                                                    <div className="flex gap-1 ml-2">
                                                        <button onClick={() => handleLeaveAction(leave.id, 'Approved')} className="p-1 bg-emerald-100 text-emerald-600 rounded hover:bg-emerald-200" title="Approve"><ThumbsUp size={12}/></button>
                                                        <button onClick={() => handleLeaveAction(leave.id, 'Rejected')} className="p-1 bg-red-100 text-red-600 rounded hover:bg-red-200" title="Reject"><ThumbsDown size={12}/></button>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-500">{leave.startDate} to {leave.endDate} {leave.reason && `• Reason: ${leave.reason}`}</div>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${leave.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : leave.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{leave.status}</span>
                                    </div>
                                ))}
                                {selectedStaff.leaveRequests.length === 0 && <div className="p-8 text-center text-slate-400">{t('staff.no_leaves')}</div>}
                            </div>
                        </div>
                    )}

                    {/* 7. PERFORMANCE */}
                    {activeTab === 'performance' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">{t('staff.performance_reviews')}</h3>
                                {can('staff:edit_clinical') && <button onClick={() => setIsReviewModalOpen(true)} className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded font-bold hover:bg-slate-700 flex items-center gap-1"><Plus size={14}/> {t('staff.add_review')}</button>}
                            </div>
                            
                            {selectedStaff.performanceReviews?.map(review => (
                                <div key={review.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-amber-100 text-amber-700 p-1.5 rounded-lg"><Star size={16} /></div>
                                            <div>
                                                <h4 className="font-bold text-slate-800 text-sm">Performance Review</h4>
                                                <div className="text-xs text-slate-500">{review.date} • by {review.reviewer}</div>
                                            </div>
                                        </div>
                                        <div className="text-lg font-bold text-amber-500 flex items-center">{review.rating}/5 <Star size={14} className="ml-1 fill-current" /></div>
                                    </div>
                                    <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">"{review.comments}"</p>
                                    <div className="mt-3 text-xs text-right text-slate-400 font-medium">Next Review: {review.nextReviewDate}</div>
                                </div>
                            ))}
                            {selectedStaff.notes?.map(note => (
                                <div key={note.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-3">
                                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg h-fit"><MessageSquare size={16} /></div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{note.category}</span>
                                            <span className="text-xs text-slate-400">{note.date}</span>
                                        </div>
                                        <p className="text-sm text-slate-700">{note.content}</p>
                                    </div>
                                </div>
                            ))}
                            {(!selectedStaff.performanceReviews?.length && !selectedStaff.notes?.length) && (
                                <div className="p-8 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                                    No performance records or notes available.
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </>
        ) : (
            <div className="text-center p-8 text-slate-400 flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <User size={32} className="opacity-50" />
                </div>
                <h3 className="text-lg font-bold text-slate-600">Select a Staff Member</h3>
                <p className="text-sm">View full profile, schedule, and compliance details.</p>
            </div>
        )}
      </div>

      {/* Add Staff Modal - Updated */}
      <Modal isOpen={isAddStaffModalOpen} onClose={() => setIsAddStaffModalOpen(false)} title={t('staff.add_new')}>
          {inviteLink ? (
              <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-4">
                      <CheckCircle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">{t('staff.invite_generated')}</h3>
                  <p className="text-sm text-slate-500 px-4">Send this link to the new staff member. They will complete their profile, upload documents, and sign contracts.</p>
                  
                  <div className="bg-slate-100 p-3 rounded-lg flex items-center justify-between mx-4 border border-slate-200">
                      <code className="text-xs text-slate-600 truncate mr-2">{inviteLink}</code>
                      <button onClick={copyInviteLink} className="text-blue-600 text-xs font-bold hover:underline">Copy</button>
                  </div>
                  
                  <button onClick={copyInviteLink} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-emerald-700 mt-4">
                      {t('common.done')}
                  </button>
              </div>
          ) : (
              <form onSubmit={handleAddStaff} className="space-y-4">
                  {/* Mode Toggle */}
                  <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
                      <button type="button" onClick={() => setAddMode('invite')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${addMode === 'invite' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>{t('staff.send_invite')} (Recommended)</button>
                      <button type="button" onClick={() => setAddMode('manual')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${addMode === 'manual' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>{t('staff.manual_entry')}</button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.first_name')}</label><input type="text" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.firstName} onChange={e => setNewStaff({...newStaff, firstName: e.target.value})} /></div>
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.last_name')}</label><input type="text" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.lastName} onChange={e => setNewStaff({...newStaff, lastName: e.target.value})} /></div>
                  </div>
                  
                  <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.email')} (Required for Invite)</label><input type="email" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} /></div>

                  <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('staff.role')}</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value as any})}><option value="Registered Nurse">Registered Nurse</option><option value="Care Assistant">Care Assistant</option><option value="Senior Carer">Senior Carer</option></select></div>
                      <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('common.region')}</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.region} onChange={e => setNewStaff({...newStaff, region: e.target.value as any})}><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select></div>
                  </div>

                  {/* Manual Mode Extra Fields */}
                  {addMode === 'manual' && (
                      <div className="space-y-4 animate-in fade-in">
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('clients.form.phone')}</label><input type="tel" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} /></div>
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">NIE / DNI</label><input type="text" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newStaff.nif} onChange={e => setNewStaff({...newStaff, nif: e.target.value})} /></div>
                      </div>
                  )}

                  <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-2">
                      <button type="button" onClick={() => setIsAddStaffModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200">{t('common.cancel')}</button>
                      <button type="submit" className="px-6 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center">
                          {addMode === 'invite' ? <><Send size={16} className="mr-2" /> {t('staff.send_invite')}</> : <><Save size={16} className="mr-2" /> {t('staff.create_staff')}</>}
                      </button>
                  </div>
              </form>
          )}
      </Modal>

      {/* Edit Profile Modal */}
      <Modal isOpen={isEditProfileModalOpen} onClose={() => setIsEditProfileModalOpen(false)} title={t('staff.edit_profile')}>
          {editFormData && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="grid grid-cols-2 gap-4 mb-4">
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('staff.role')}</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={editFormData.role} onChange={e => setEditFormData({...editFormData, role: e.target.value as any})}><option value="Registered Nurse">Registered Nurse</option><option value="Care Assistant">Care Assistant</option></select></div>
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('staff.status')}</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={editFormData.status} onChange={e => setEditFormData({...editFormData, status: e.target.value as any})}><option value="Active">Active</option><option value="Suspended">Suspended</option></select></div>
                      </div>
                  </div>
                  <div className="pt-4 flex justify-end gap-3"><button type="button" onClick={() => setIsEditProfileModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">{t('common.cancel')}</button><button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">{t('common.save')}</button></div>
              </form>
          )}
      </Modal>

      {/* Add Leave Modal */}
      <Modal isOpen={isLeaveModalOpen} onClose={() => setIsLeaveModalOpen(false)} title={t('staff.request_leave')}>
          <form onSubmit={handleAddLeave} className="space-y-4">
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label><select required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newLeave.type} onChange={e => setNewLeave({...newLeave, type: e.target.value as any})}><option value="Annual">Annual Leave</option><option value="Sick">Sick Leave</option><option value="Unpaid">Unpaid Leave</option><option value="Maternity/Paternity">Maternity/Paternity</option></select></div>
              <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newLeave.startDate} onChange={e => setNewLeave({...newLeave, startDate: e.target.value})} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">End Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newLeave.endDate} onChange={e => setNewLeave({...newLeave, endDate: e.target.value})} /></div>
              </div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Reason (Optional)</label><textarea className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" rows={2} value={newLeave.reason} onChange={e => setNewLeave({...newLeave, reason: e.target.value})} /></div>
              <div className="pt-4 flex justify-end gap-3"><button type="button" onClick={() => setIsLeaveModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">{t('common.cancel')}</button><button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">{t('common.submit')}</button></div>
          </form>
      </Modal>

      {/* Add Performance Review Modal */}
      <Modal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} title={t('staff.add_review')}>
          <form onSubmit={handleAddReview} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Review Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newReview.date} onChange={e => setNewReview({...newReview, date: e.target.value})} /></div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Reviewer</label><input type="text" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newReview.reviewer} onChange={e => setNewReview({...newReview, reviewer: e.target.value})} /></div>
              </div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Rating (1-5)</label><input type="number" min="1" max="5" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newReview.rating} onChange={e => setNewReview({...newReview, rating: parseInt(e.target.value) as any})} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Comments</label><textarea required rows={4} className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newReview.comments} onChange={e => setNewReview({...newReview, comments: e.target.value})} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Next Review Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={newReview.nextReviewDate} onChange={e => setNewReview({...newReview, nextReviewDate: e.target.value})} /></div>
              <div className="pt-4 flex justify-end gap-3"><button type="button" onClick={() => setIsReviewModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">{t('common.cancel')}</button><button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">{t('common.save')}</button></div>
          </form>
      </Modal>
    </div>
  );
};

export default Staff;
