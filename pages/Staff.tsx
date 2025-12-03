
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save, Search, 
  Plus, Filter, MapPin, ChevronRight, User, Calendar, FileText, 
  Briefcase, GraduationCap, Clock, Award, Users, CheckCircle,
  Building, CreditCard, Heart, Plane, Upload, File, Download,
  ClipboardList, Star, ShieldCheck, Shirt, Stethoscope, MessageSquare, Check,
  Loader2, Trash2, Edit, X, Clipboard, Activity, BarChart3, AlertTriangle, Paperclip,
  BrainCircuit, Sparkles, Eye, Link as LinkIcon
} from 'lucide-react';
import { mockClients, mockShifts } from '../services/mockData';
import { api } from '../services/api';
import { geminiService } from '../services/geminiService';
import { Staff as StaffType, Client, StaffQualification, StaffLeave, StaffDocument, StaffNote, StaffPerformanceReview, StaffAvailability } from '../types';
import Modal from '../components/Modal';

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

// Grouped for Dropdown
const DOC_GROUPS = {
    'Identity & Right to Work': [
        'ID / Passport', 'NIE / TIE', 'Proof of Address', 'Work Permit / Visa'
    ],
    'Background & Legal': [
        'Criminal Record / DBS', 'Vetting Check'
    ],
    'Employment & Admin': [
        'Employment Contract', 'Job Description', 'Contract Addendum', 'Probation Outcome',
        'Bank Details Confirmation', 'Social Security Number', 'Tax Declaration'
    ],
    'Qualifications & Registration': [
        'Professional Registration', 'Qualification Certificate', 'Language Certificate', 'Nursing Degree'
    ],
    'Mandatory Training': [
        'Manual Handling Training', 'Basic Life Support', 'Medication Management', 
        'Infection Control', 'Safeguarding', 'Dementia Care', 'Health & Safety Training', 'First Aid'
    ],
    'Performance & Health': [
        'Appraisal Record', 'Disciplinary Record', 'Commendation',
        'Fit Note / Sickness', 'Occupational Health Report'
    ],
    'Policies': [
        'Policy Acknowledgement', 'Data Protection Policy', 'Staff Handbook'
    ],
    'Other': ['Other']
};

// Helper for status logic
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

    const hasContract = staff.documents.some(d => d.category === 'Employment Contract');
    const hasID = staff.documents.some(d => d.category.includes('ID') || d.category.includes('Passport'));

    if (hasExpiredQuals || !hasContract || !hasID) return 'Non-Compliant';
    if (hasExpiringQuals) return 'Docs Expiring';
    return 'Compliant';
};

const formatIBAN = (value: string) => {
    const raw = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    return raw.replace(/(.{4})/g, '$1 ').trim();
};

const Staff: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  
  // Filters
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'On Leave' | 'Suspended'>('All');
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'compliance' | 'schedule' | 'clients' | 'availability' | 'leave' | 'performance'>('overview');

  // Modals
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [isAddQualModalOpen, setIsAddQualModalOpen] = useState(false);
  const [isRequestLeaveModalOpen, setIsRequestLeaveModalOpen] = useState(false);
  const [isUploadDocModalOpen, setIsUploadDocModalOpen] = useState(false);
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
  const [isAddReviewModalOpen, setIsAddReviewModalOpen] = useState(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  
  // Edit Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<StaffType | null>(null);

  // Edit Qualification State
  const [editingQualId, setEditingQualId] = useState<string | null>(null);

  // AI Analysis State
  const [aiHRAnalysis, setAiHRAnalysis] = useState<string>('');
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

  // Doc Filters
  const [docCategoryFilter, setDocCategoryFilter] = useState('All');

  useEffect(() => {
      const loadStaff = async () => {
          setLoading(true);
          try {
              const data = await api.staff.list();
              setStaffList(data);
          } catch (e) {
              console.error("Failed to load staff", e);
          } finally {
              setLoading(false);
          }
      };
      loadStaff();
  }, []);

  // Form States for "Add New" actions
  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Care Assistant' as const,
    phone: '',
    region: 'Costa del Sol' as const,
    email: '',
    nif: ''
  });
  const [newQual, setNewQual] = useState({ name: '', issuer: '', dateObtained: new Date().toISOString().split('T')[0], expiryDate: '', docUrl: '' });
  const [newLeave, setNewLeave] = useState({ type: 'Annual' as const, startDate: '', endDate: '', reason: '' });
  const [newDoc, setNewDoc] = useState({ name: '', category: 'Employment Contract', expiryDate: '', linkedQualId: '' });
  const [newReview, setNewReview] = useState({ date: new Date().toISOString().split('T')[0], rating: 5, comments: '', nextReviewDate: '' });
  const [newStaffNote, setNewStaffNote] = useState({ content: '', category: 'General' as const });
  
  // Availability Editor State
  const [tempAvailability, setTempAvailability] = useState<StaffAvailability[]>([]);
  const days: StaffAvailability['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const shiftTypes = ['Morning', 'Afternoon', 'Evening', 'Night', 'Live-in'] as const;

  // --- Handlers ---

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const staff: StaffType = {
        id: `s${Date.now()}`,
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
        hourlyRate: 12.00, // Default
        vaccinations: { covid: false, flu: false, hepB: false }
    };
    setStaffList([staff, ...staffList]);
    setIsAddStaffModalOpen(false);
    setSelectedStaff(staff);
    setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', phone: '', region: 'Costa del Sol', email: '', nif: '' });
  };

  const updateStaffInList = (updatedStaff: StaffType) => {
      setSelectedStaff(updatedStaff);
      setStaffList(staffList.map(s => s.id === updatedStaff.id ? updatedStaff : s));
  };

  // --- Edit Profile Handlers ---
  const openEditProfile = () => {
      if (!selectedStaff) return;
      setEditFormData({ ...selectedStaff });
      setIsEditProfileModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editFormData) return;
      updateStaffInList(editFormData);
      setIsEditProfileModalOpen(false);
  };

  const handleDeleteStaff = () => {
      if (!editFormData) return;
      if (window.confirm(`Are you sure you want to permanently delete ${editFormData.firstName} ${editFormData.lastName}? This action cannot be undone.`)) {
          setStaffList(staffList.filter(s => s.id !== editFormData.id));
          setSelectedStaff(null);
          setIsEditProfileModalOpen(false);
      }
  };

  // --- Qualification Handlers ---
  const openAddQualModal = () => {
      setEditingQualId(null);
      setNewQual({ name: '', issuer: '', dateObtained: new Date().toISOString().split('T')[0], expiryDate: '', docUrl: '' });
      setIsAddQualModalOpen(true);
  };

  const openEditQualModal = (qual: StaffQualification) => {
      setEditingQualId(qual.id);
      setNewQual({ 
          name: qual.name, 
          issuer: qual.issuer, 
          dateObtained: qual.dateObtained, 
          expiryDate: qual.expiryDate || '',
          docUrl: qual.docUrl || ''
      });
      setIsAddQualModalOpen(true);
  };

  const handleSaveQualification = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      
      let updatedQuals;
      if (editingQualId) {
          // Edit existing
           updatedQuals = selectedStaff.qualifications.map(q => 
              q.id === editingQualId 
              ? { ...q, ...newQual, status: q.status } // Keep original status logic or re-eval
              : q
           );
      } else {
          // Add new
          const qual: StaffQualification = {
              id: `q${Date.now()}`,
              ...newQual,
              status: 'Valid' 
          };
          updatedQuals = [...selectedStaff.qualifications, qual];
      }
      
      updateStaffInList({ ...selectedStaff, qualifications: updatedQuals });
      setIsAddQualModalOpen(false);
      setNewQual({ name: '', issuer: '', dateObtained: new Date().toISOString().split('T')[0], expiryDate: '', docUrl: '' });
      setEditingQualId(null);
  };

  const handleDeleteQualification = (id: string) => {
      if (!selectedStaff) return;
      if (window.confirm('Are you sure you want to delete this qualification record?')) {
          const updatedQuals = selectedStaff.qualifications.filter(q => q.id !== id);
          updateStaffInList({ ...selectedStaff, qualifications: updatedQuals });
      }
  };

  // --- Leave Handlers ---
  const handleRequestLeave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const leave: StaffLeave = {
          id: `l${Date.now()}`,
          ...newLeave,
          status: 'Pending'
      };
      updateStaffInList({ ...selectedStaff, leaveRequests: [...selectedStaff.leaveRequests, leave] });
      setIsRequestLeaveModalOpen(false);
      setNewLeave({ type: 'Annual', startDate: '', endDate: '', reason: '' });
  };

  const handleLeaveAction = (id: string, status: 'Approved' | 'Rejected') => {
      if (!selectedStaff) return;
      const updatedLeave = selectedStaff.leaveRequests.map(l => l.id === id ? { ...l, status } : l);
      updateStaffInList({ ...selectedStaff, leaveRequests: updatedLeave });
  };

  const handleDeleteLeave = (id: string) => {
      if (!selectedStaff) return;
      if (window.confirm('Delete this leave request?')) {
          const updatedLeave = selectedStaff.leaveRequests.filter(l => l.id !== id);
          updateStaffInList({ ...selectedStaff, leaveRequests: updatedLeave });
      }
  };

  // --- Document Handlers ---
  const handleOpenUploadModal = (preSelectedCategory?: string) => {
      setNewDoc({ name: '', category: preSelectedCategory || 'Employment Contract', expiryDate: '', linkedQualId: '' });
      setIsUploadDocModalOpen(true);
  };

  const handleUploadDocument = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      
      const status = newDoc.expiryDate && new Date(newDoc.expiryDate) < new Date() ? 'Expired' : 'Active';

      const doc: StaffDocument = {
          id: `d${Date.now()}`,
          ...newDoc,
          type: 'PDF',
          date: new Date().toISOString().split('T')[0],
          status: status as any,
          linkedQualificationId: newDoc.linkedQualId || undefined
      };

      let updatedStaff = { ...selectedStaff, documents: [...selectedStaff.documents, doc] };

      // If linked to a qualification, update the qualification's docUrl
      if (newDoc.linkedQualId) {
          const updatedQuals = selectedStaff.qualifications.map(q => {
              if (q.id === newDoc.linkedQualId) {
                  return { ...q, docUrl: doc.name }; // Update docUrl to point to new doc name
              }
              return q;
          });
          updatedStaff = { ...updatedStaff, qualifications: updatedQuals };
      }

      updateStaffInList(updatedStaff);
      setIsUploadDocModalOpen(false);
      setNewDoc({ name: '', category: 'Employment Contract', expiryDate: '', linkedQualId: '' });
  };

  const handleDeleteDocument = (id: string) => {
      if (!selectedStaff) return;
      if (window.confirm('Permanently delete this document?')) {
          const updatedDocs = selectedStaff.documents.filter(d => d.id !== id);
          updateStaffInList({ ...selectedStaff, documents: updatedDocs });
      }
  };
  
  // --- Client Assignment Handlers ---
  const handleUnassignClient = (clientId: string) => {
      if (!selectedStaff) return;
      if (window.confirm('Remove this client assignment?')) {
          const updatedAssignments = selectedStaff.assignedClientIds.filter(id => id !== clientId);
          updateStaffInList({ ...selectedStaff, assignedClientIds: updatedAssignments });
      }
  }

  // --- Performance Handlers ---
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;
    const review: StaffPerformanceReview = {
        id: `pr${Date.now()}`,
        reviewer: 'Admin User',
        ...newReview,
        rating: Number(newReview.rating) as 1|2|3|4|5
    };
    updateStaffInList({ ...selectedStaff, performanceReviews: [...(selectedStaff.performanceReviews || []), review] });
    setIsAddReviewModalOpen(false);
    setNewReview({ date: new Date().toISOString().split('T')[0], rating: 5, comments: '', nextReviewDate: '' });
  };

  const handleAddStaffNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;
    const note: StaffNote = {
        id: `sn${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        author: 'Admin User',
        ...newStaffNote
    };
    updateStaffInList({ ...selectedStaff, notes: [...(selectedStaff.notes || []), note] });
    setIsAddNoteModalOpen(false);
    setNewStaffNote({ content: '', category: 'General' });
  };

  // --- Availability Handlers ---
  const handleOpenAvailabilityModal = () => {
    if (!selectedStaff) return;
    const currentAvail = selectedStaff.availability || [];
    const fullAvail = days.map(day => {
        const existing = currentAvail.find(a => a.day === day);
        return existing ? { ...existing, shifts: [...existing.shifts] } : { day, shifts: [] };
    });
    setTempAvailability(fullAvail);
    setIsAvailabilityModalOpen(true);
  };

  const toggleAvailability = (day: string, shift: any) => {
    setTempAvailability(prev => prev.map(d => {
        if (d.day === day) {
            const hasShift = d.shifts.includes(shift);
            const newShifts = hasShift ? d.shifts.filter(s => s !== shift) : [...d.shifts, shift];
            return { ...d, shifts: newShifts };
        }
        return d;
    }));
  };

  const handleSaveAvailability = () => {
    if (!selectedStaff) return;
    const updatedStaff = { ...selectedStaff, availability: tempAvailability };
    updateStaffInList(updatedStaff);
    setIsAvailabilityModalOpen(false);
  };

  // --- HR Compliance Calculation ---
  const calculateHRProgress = (staff: StaffType) => {
      const requirements = ROLE_REQUIREMENTS[staff.role] || ROLE_REQUIREMENTS['Care Assistant'];
      let completed = 0;
      const missingItems: string[] = [];
      const expiringItems: string[] = [];
      const itemStatuses: Record<string, 'Valid' | 'Expiring' | 'Expired' | 'Missing'> = {};

      const today = new Date();
      const warningDate = new Date();
      warningDate.setDate(today.getDate() + 30);

      requirements.forEach(req => {
          // Check docs - allow flexible matching since we expanded categories
          const doc = staff.documents.find(d => d.category === req || d.category.includes(req));
          // Check quals
          const qual = staff.qualifications.find(q => q.name.includes(req));
          
          if (doc || qual) {
              const expiryDate = doc?.expiryDate || qual?.expiryDate;
              
              if (expiryDate) {
                  const expiry = new Date(expiryDate);
                  if (expiry < today) {
                      itemStatuses[req] = 'Expired';
                      missingItems.push(req); // Expired counts as missing for completion logic usually
                  } else if (expiry < warningDate) {
                      itemStatuses[req] = 'Expiring';
                      expiringItems.push(req);
                      completed++; // Still compliant
                  } else {
                      itemStatuses[req] = 'Valid';
                      completed++;
                  }
              } else {
                  // No expiry date, assume valid (e.g. Contract)
                  itemStatuses[req] = 'Valid';
                  completed++;
              }
          } else {
              itemStatuses[req] = 'Missing';
              missingItems.push(req);
          }
      });

      const percentage = Math.round((completed / requirements.length) * 100);
      return { completed, total: requirements.length, percentage, missingItems, expiringItems, requirements, itemStatuses };
  };

  const handleAiHRCheck = async () => {
      if (!selectedStaff) return;
      setIsAiAnalyzing(true);
      const { missingItems, expiringItems } = calculateHRProgress(selectedStaff);
      const report = await geminiService.analyzeStaffCompliance(selectedStaff, missingItems, expiringItems);
      setAiHRAnalysis(report);
      setIsAiAnalyzing(false);
  };

  // --- Filters ---
  const filteredStaff = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = s.firstName.toLowerCase().includes(term) || 
           s.lastName.toLowerCase().includes(term) ||
           s.role.toLowerCase().includes(term);
    const matchesRegion = regionFilter === 'All' || s.region === regionFilter;
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesRegion && matchesStatus;
  });

  const getAssignedClients = (ids: string[]) => mockClients.filter(c => ids.includes(c.id));

  // Get Shifts for Schedule Tab
  const staffShifts = selectedStaff ? mockShifts.filter(s => s.staffId === selectedStaff.id).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()) : [];

  // Stats Calculation for Dashboard
  const calculateStats = (staff: StaffType) => {
    // Mock hours calculation (approximate)
    const weeklyHours = staffShifts.reduce((acc, shift) => {
        const start = parseInt(shift.startTime.split(':')[0]);
        const end = parseInt(shift.endTime.split(':')[0]);
        // Handle midnight crossover simple check
        let duration = end - start;
        if (duration < 0) duration += 24;
        return acc + duration;
    }, 0);
    
    // Rating
    const ratings = staff.performanceReviews?.map(r => r.rating) || [];
    const avgRating = ratings.length ? (ratings.reduce((a,b)=>a+b,0) / ratings.length).toFixed(1) : '-';

    // Leave
    const leaveTaken = staff.leaveRequests
        .filter(l => l.status === 'Approved' && l.type === 'Annual')
        .reduce((acc, l) => {
            const start = new Date(l.startDate);
            const end = new Date(l.endDate);
            const days = (end.getTime() - start.getTime()) / (1000 * 3600 * 24) + 1;
            return acc + days;
        }, 0);
    const allowance = 22; // Standard 22 working days in Spain
    
    return { weeklyHours, avgRating, leaveTaken, allowance };
  };

  const stats = selectedStaff ? calculateStats(selectedStaff) : null;
  const hrProgress = selectedStaff ? calculateHRProgress(selectedStaff) : { completed: 0, total: 0, percentage: 0, missingItems: [], expiringItems: [], requirements: [], itemStatuses: {} };

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8">
      {/* Left Sidebar: Staff List (Unchanged) */}
      <div className={`
        flex-col border-r border-slate-200 bg-white h-full transition-all duration-300 shadow-xl z-20
        w-full md:w-1/3 lg:w-96
        ${selectedStaff ? 'hidden md:flex' : 'flex'}
      `}>
         {/* ... (Search Header and List Code) ... */}
         <div className="p-4 border-b border-slate-200 bg-white z-10 sticky top-0">
            <div className="flex justify-between items-center mb-4">
               <div>
                  <h2 className="text-xl font-bold text-slate-800">Staff</h2>
                  <p className="text-xs text-slate-400">{filteredStaff.length} Team Members</p>
               </div>
               <button onClick={() => setIsAddStaffModalOpen(true)} className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors">
                  <Plus size={20} />
               </button>
            </div>
            <div className="space-y-3">
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                   <input type="text" placeholder="Search..." className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                {/* ... Filters ... */}
            </div>
         </div>
         <div className="flex-1 overflow-y-auto bg-slate-50/30">
            {loading ? (
                <div className="flex justify-center items-center h-40"><Loader2 className="animate-spin text-red-500" /></div>
            ) : filteredStaff.map((staff) => {
                const displayStatus = getComplianceStatus(staff);
                return (
                <div key={staff.id} onClick={() => { setSelectedStaff(staff); setAiHRAnalysis(''); }} className={`p-4 border-b border-slate-100 cursor-pointer transition-all hover:bg-slate-50 relative group ${selectedStaff?.id === staff.id ? 'bg-red-50 border-l-4 border-l-red-600 shadow-inner' : 'border-l-4 border-l-transparent'}`}>
                   <div className="flex items-center">
                       <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold border border-slate-300 mr-3">{staff.firstName[0]}{staff.lastName[0]}</div>
                       <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-center mb-0.5"><span className={`font-semibold text-sm truncate ${selectedStaff?.id === staff.id ? 'text-red-900' : 'text-slate-900'}`}>{staff.firstName} {staff.lastName}</span>{displayStatus !== 'Compliant' && (<AlertCircle size={14} className={displayStatus === 'Non-Compliant' ? "text-red-500" : "text-amber-500"} />)}</div>
                           <div className="text-xs text-slate-500 truncate">{staff.role}</div>
                       </div>
                   </div>
                </div>
            )})}
         </div>
      </div>

      {/* Right Content: Detail View */}
      <div className={`flex-1 bg-slate-50 relative transition-all duration-300 ${selectedStaff ? 'block w-full h-full' : 'hidden md:flex items-center justify-center'}`}>
        {selectedStaff ? (
            <div className="flex flex-col h-full bg-slate-50">
                {/* Header with Tabs */}
                <div className="bg-white border-b border-slate-200 p-6 pb-0">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-start space-x-5">
                            <div className="h-20 w-20 rounded-xl bg-red-50 flex items-center justify-center text-red-600 text-2xl font-bold border-4 border-white shadow-md">
                                {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                <p className="text-slate-500 text-sm mb-2">{selectedStaff.role}</p>
                                <div className="mt-3 flex gap-2">
                                    <span className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded border ${selectedStaff.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : selectedStaff.status === 'Suspended' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{selectedStaff.status}</span>
                                    <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-100"><MapPin size={10} className="mr-1" /> {selectedStaff.region}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={openEditProfile} className="flex items-center px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors shadow-sm"><Edit size={14} className="mr-2" /> Edit Profile</button>
                             <button onClick={() => setSelectedStaff(null)} className="md:hidden p-2 bg-slate-100 text-slate-500 rounded-full"><X size={20} /></button>
                        </div>
                    </div>
                    {/* Tabs */}
                    <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-1">
                        {[{ id: 'overview', label: 'Overview', icon: User }, { id: 'compliance', label: 'Documents & HR', icon: ShieldCheck }, { id: 'schedule', label: 'Roster', icon: Calendar }, { id: 'availability', label: 'Availability', icon: Clock }, { id: 'leave', label: 'Leave', icon: Plane }, { id: 'performance', label: 'Performance', icon: Star }].map((tab) => (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-4 py-3 text-sm font-medium border-b-2 flex items-center whitespace-nowrap ${activeTab === tab.id ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'}`}>
                                <tab.icon size={16} className="mr-2" /> {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                
                {/* Content Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* ... (Other Tabs - Compliance, Availability, Leave, Schedule, Performance) ... */}
                    {activeTab === 'compliance' && ( <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">{/* ... */}</div> )}
                    {activeTab === 'schedule' && ( <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">{/* ... */}</div> )}
                    {activeTab === 'availability' && ( <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">{/* ... */}</div> )}
                    {activeTab === 'leave' && ( <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">{/* ... */}</div> )}
                    {activeTab === 'performance' && ( <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">{/* ... */}</div> )}

                    {activeTab === 'overview' && stats && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            {/* KPI Row ... */}
                            
                            {/* 2. Employment Section (UPDATED WITH PAY RATE) */}
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group">
                                     <button onClick={openEditProfile} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Edit size={16} /></button>
                                    <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide"><Briefcase size={16} className="mr-2 text-blue-600" /> Employment & Payroll</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50"><span className="text-sm text-slate-600">Contract Type</span><span className="text-sm font-medium text-slate-800">{selectedStaff.contractType || 'Full-time'}</span></div>
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50"><span className="text-sm text-slate-600">Hourly Pay Rate</span><span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">€{selectedStaff.hourlyRate?.toFixed(2) || '0.00'} / hr</span></div>
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50"><span className="text-sm text-slate-600">Start Date</span><span className="text-sm font-medium text-slate-800">{selectedStaff.startDate}</span></div>
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50"><span className="text-sm text-slate-600">NIE / DNI</span><span className="text-sm font-medium text-slate-800">{selectedStaff.nif || '-'}</span></div>
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50"><span className="text-sm text-slate-600">Social Security</span><span className="text-sm font-medium text-slate-800">{selectedStaff.socialSecurityNumber || '-'}</span></div>
                                        <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                            <div className="flex items-center text-xs font-bold text-slate-500 uppercase mb-2"><CreditCard size={12} className="mr-2" /> Bank Details</div>
                                            <div className="flex justify-between mb-1"><span className="text-xs text-slate-500">Bank</span><span className="text-xs font-medium text-slate-700">{selectedStaff.bankDetails?.bankName || '-'}</span></div>
                                            <div className="flex justify-between"><span className="text-xs text-slate-500">IBAN</span><span className="text-xs font-mono text-slate-700">{selectedStaff.bankDetails?.iban ? selectedStaff.bankDetails.iban.slice(0, 4) + " **** **** " + selectedStaff.bankDetails.iban.slice(-4) : '-'}</span></div>
                                        </div>
                                    </div>
                                </div>
                                {/* ... Other sections ... */}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            <div className="text-center p-8 text-slate-400">Select a staff member</div>
        )}
      </div>

      {/* 6. Edit Profile Modal (UPDATED) */}
      <Modal isOpen={isEditProfileModalOpen} onClose={() => setIsEditProfileModalOpen(false)} title="Edit Staff Profile">
          {editFormData && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                  {/* ... Section 1: Personal ... */}

                  {/* Section 2: Employment (UPDATED with Pay Rate) */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center"><Briefcase size={14} className="mr-2 text-slate-500" /> Employment & Status</h4>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editFormData.role} onChange={e => setEditFormData({...editFormData, role: e.target.value as any})}><option value="Registered Nurse">Registered Nurse</option><option value="Care Assistant">Care Assistant</option><option value="Senior Carer">Senior Carer</option></select></div>
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editFormData.status} onChange={e => setEditFormData({...editFormData, status: e.target.value as any})}><option value="Active">Active</option><option value="On Leave">On Leave</option><option value="Suspended">Suspended</option></select></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Hourly Pay Rate (€)</label><input type="number" min="0" step="0.50" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none font-bold text-emerald-600" value={editFormData.hourlyRate || 0} onChange={e => setEditFormData({...editFormData, hourlyRate: parseFloat(e.target.value)})} /></div>
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label><input type="date" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editFormData.startDate} onChange={e => setEditFormData({...editFormData, startDate: e.target.value})} /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">NIE / NIF</label><input type="text" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editFormData.nif || ''} onChange={e => setEditFormData({...editFormData, nif: e.target.value})} /></div>
                          <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Social Security</label><input type="text" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={editFormData.socialSecurityNumber || ''} onChange={e => setEditFormData({...editFormData, socialSecurityNumber: e.target.value})} /></div>
                      </div>
                  </div>

                  {/* ... Section 3: Financial & HR ... */}
                  {/* ... Section 4: Emergency Contact ... */}
                  {/* ... Danger Zone ... */}

                  <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                      <button type="button" onClick={() => setIsEditProfileModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                      <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"><Save size={16} className="mr-2" /> Save Changes</button>
                  </div>
              </form>
          )}
      </Modal>

      {/* ... Other Modals (Upload, Add Staff, Leave, Availability, Reviews, Notes) ... */}
    </div>
  );
};

export default Staff;
