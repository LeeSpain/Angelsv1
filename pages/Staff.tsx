import React, { useState } from 'react';
import { 
  Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save, Search, 
  Plus, Filter, MapPin, ChevronRight, User, Calendar, FileText, 
  Briefcase, GraduationCap, Clock, Award, Users, CheckCircle,
  Building, CreditCard, Heart, Plane, Upload, File, Download,
  ClipboardList, Star, ShieldCheck, Shirt, Stethoscope, MessageSquare, Check
} from 'lucide-react';
import { mockStaff, mockClients } from '../services/mockData';
import { Staff as StaffType, Client, StaffQualification, StaffLeave, StaffDocument, StaffNote, StaffPerformanceReview, StaffAvailability } from '../types';
import Modal from '../components/Modal';

const Staff: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffType[]>(mockStaff);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'compliance' | 'schedule' | 'clients' | 'availability' | 'leave' | 'documents' | 'performance' | 'notes'>('overview');

  // Modals
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [isAddQualModalOpen, setIsAddQualModalOpen] = useState(false);
  const [isRequestLeaveModalOpen, setIsRequestLeaveModalOpen] = useState(false);
  const [isUploadDocModalOpen, setIsUploadDocModalOpen] = useState(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [isAddReviewModalOpen, setIsAddReviewModalOpen] = useState(false);
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);

  // Form States
  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Care Assistant' as const,
    phone: '',
    region: 'Costa del Sol' as const,
    email: '',
    nif: ''
  });

  const [newQual, setNewQual] = useState({
    name: '',
    issuer: '',
    dateObtained: new Date().toISOString().split('T')[0],
    expiryDate: ''
  });

  const [newLeave, setNewLeave] = useState({
    type: 'Annual' as const,
    startDate: '',
    endDate: '',
    reason: ''
  });

  const [newDoc, setNewDoc] = useState({
    name: '',
    category: 'Contract' as const
  });

  const [newNote, setNewNote] = useState({
      category: 'General' as const,
      content: ''
  });

  const [newReview, setNewReview] = useState({
      rating: 5,
      comments: '',
      nextReviewDate: ''
  });

  // Availability Editor State
  const [tempAvailability, setTempAvailability] = useState<StaffAvailability[]>([]);
  const days: StaffAvailability['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const shiftTypes = ['Morning', 'Afternoon', 'Evening', 'Night', 'Live-in'] as const;

  const getComplianceStatus = (staff: StaffType): 'Compliant' | 'Docs Expiring' | 'Non-Compliant' => {
      const today = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      // Check Expiry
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

      // Check Missing Docs (Contract and ID required)
      const hasContract = staff.documents.some(d => d.category === 'Contract');
      const hasID = staff.documents.some(d => d.category === 'ID');

      if (hasExpiredQuals || !hasContract || !hasID) return 'Non-Compliant';
      if (hasExpiringQuals) return 'Docs Expiring';
      return 'Compliant';
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const staff: StaffType = {
        id: `s${Date.now()}`,
        ...newStaff,
        status: 'Active',
        complianceStatus: 'Non-Compliant', // Default until docs uploaded
        startDate: new Date().toISOString().split('T')[0],
        qualifications: [],
        leaveRequests: [],
        assignedClientIds: [],
        documents: [],
        availability: [],
        contractType: 'Full-time' // default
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

  const handleAddQualification = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      
      const status = (!newQual.expiryDate || new Date(newQual.expiryDate) > new Date()) ? 'Valid' : 'Expired';
      
      const qual: StaffQualification = {
          id: `q${Date.now()}`,
          status: status,
          ...newQual
      };
      
      const updatedStaff = { ...selectedStaff, qualifications: [qual, ...selectedStaff.qualifications] };
      // Recalculate compliance
      updatedStaff.complianceStatus = getComplianceStatus(updatedStaff);
      
      updateStaffInList(updatedStaff);
      setIsAddQualModalOpen(false);
      setNewQual({ name: '', issuer: '', dateObtained: new Date().toISOString().split('T')[0], expiryDate: '' });
  };

  const handleRequestLeave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const leave: StaffLeave = {
          id: `l${Date.now()}`,
          status: 'Pending',
          ...newLeave
      };
      const updatedStaff = { ...selectedStaff, leaveRequests: [leave, ...selectedStaff.leaveRequests] };
      updateStaffInList(updatedStaff);
      setIsRequestLeaveModalOpen(false);
      setNewLeave({ type: 'Annual', startDate: '', endDate: '', reason: '' });
  };

  const handleLeaveAction = (leaveId: string, newStatus: 'Approved' | 'Rejected') => {
      if (!selectedStaff) return;
      const updatedLeaves = selectedStaff.leaveRequests.map(l => 
          l.id === leaveId ? { ...l, status: newStatus } : l
      );
      const updatedStaff = { ...selectedStaff, leaveRequests: updatedLeaves };
      updateStaffInList(updatedStaff);
  };

  const handleUploadDocument = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const doc: StaffDocument = {
          id: `sd${Date.now()}`,
          type: 'PDF',
          date: new Date().toISOString().split('T')[0],
          ...newDoc
      };
      const updatedStaff = { ...selectedStaff, documents: [doc, ...selectedStaff.documents] };
      // Recalculate compliance
      updatedStaff.complianceStatus = getComplianceStatus(updatedStaff);
      
      updateStaffInList(updatedStaff);
      setIsUploadDocModalOpen(false);
      setNewDoc({ name: '', category: 'Contract' });
  };

  const handleAddNote = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const note: StaffNote = {
          id: `sn${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          author: 'Admin',
          ...newNote
      };
      const updatedStaff = { ...selectedStaff, notes: [note, ...(selectedStaff.notes || [])] };
      updateStaffInList(updatedStaff);
      setIsAddNoteModalOpen(false);
      setNewNote({ category: 'General', content: '' });
  };

  const handleAddReview = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedStaff) return;
      const review: StaffPerformanceReview = {
          id: `pr${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          reviewer: 'Admin',
          ...newReview,
          rating: newReview.rating as any
      };
      const updatedStaff = { ...selectedStaff, performanceReviews: [review, ...(selectedStaff.performanceReviews || [])] };
      updateStaffInList(updatedStaff);
      setIsAddReviewModalOpen(false);
      setNewReview({ rating: 5, comments: '', nextReviewDate: '' });
  };

  // Availability Handlers
  const handleOpenAvailabilityModal = () => {
    if (!selectedStaff) return;
    const currentAvail = selectedStaff.availability || [];
    // Init with existing or empty for all days to allow easy editing
    const fullAvail = days.map(day => {
        const existing = currentAvail.find(a => a.day === day);
        return existing ? { ...existing, shifts: [...existing.shifts] } : { day, shifts: [] };
    });
    setTempAvailability(fullAvail);
    setIsAvailabilityModalOpen(true);
  };

  const toggleAvailability = (day: string, shift: string) => {
    setTempAvailability(prev => prev.map(d => {
        if (d.day === day) {
            // @ts-ignore
            const hasShift = d.shifts.includes(shift);
            const newShifts = hasShift 
                ? d.shifts.filter(s => s !== shift)
                // @ts-ignore
                : [...d.shifts, shift];
            return { ...d, shifts: newShifts };
        }
        return d;
    }));
  };

  const handleSaveAvailability = () => {
    if (!selectedStaff) return;
    // Save updated availability
    const updatedStaff = { ...selectedStaff, availability: tempAvailability };
    updateStaffInList(updatedStaff);
    setIsAvailabilityModalOpen(false);
  };

  const filteredStaff = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = s.firstName.toLowerCase().includes(term) || 
           s.lastName.toLowerCase().includes(term) ||
           s.role.toLowerCase().includes(term);
    const matchesRegion = regionFilter === 'All' || s.region === regionFilter;
    return matchesSearch && matchesRegion;
  });

  const getAssignedClients = (ids: string[]) => {
      return mockClients.filter(c => ids.includes(c.id));
  };

  return (
    <div className="h-full flex flex-row overflow-hidden -m-4 md:-m-8">
      {/* Left Sidebar: Staff List */}
      <div className={`
        flex-col border-r border-slate-200 bg-white h-full transition-all duration-300 shadow-xl z-20
        w-full md:w-1/3 lg:w-96
        ${selectedStaff ? 'hidden md:flex' : 'flex'}
      `}>
         {/* Search Header */}
         <div className="p-4 border-b border-slate-200 bg-white z-10 sticky top-0">
            <div className="flex justify-between items-center mb-4">
               <div>
                  <h2 className="text-xl font-bold text-slate-800">Staff</h2>
                  <p className="text-xs text-slate-400">{filteredStaff.length} Team Members</p>
               </div>
               <button 
                  onClick={() => setIsAddStaffModalOpen(true)}
                  className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors"
               >
                  <Plus size={20} />
               </button>
            </div>
            <div className="space-y-3">
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                   <input 
                     type="text" 
                     placeholder="Search by name, role..." 
                     className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm transition-all"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                   />
                </div>
                <div className="relative">
                    <select 
                      className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 text-sm cursor-pointer"
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value)}
                    >
                      <option value="All">All Regions</option>
                      <option value="Costa del Sol">Costa del Sol</option>
                      <option value="Costa Blanca">Costa Blanca</option>
                      <option value="Costa Almeria">Costa Almeria</option>
                    </select>
                    <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>
            </div>
         </div>

         {/* List */}
         <div className="flex-1 overflow-y-auto bg-slate-50/30">
            {filteredStaff.map((staff) => {
                // Dynamically calculate status for display to ensure it matches current date
                const displayStatus = getComplianceStatus(staff);
                
                return (
                <div 
                  key={staff.id}
                  onClick={() => setSelectedStaff(staff)}
                  className={`
                     p-4 border-b border-slate-100 cursor-pointer transition-all hover:bg-slate-50 relative group
                     ${selectedStaff?.id === staff.id ? 'bg-red-50 border-l-4 border-l-red-600 shadow-inner' : 'border-l-4 border-l-transparent'}
                  `}
                >
                   <div className="flex items-center">
                       <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold border border-slate-300 mr-3">
                            {staff.firstName[0]}{staff.lastName[0]}
                       </div>
                       <div className="flex-1 min-w-0">
                           <div className="flex justify-between items-center mb-0.5">
                                <span className={`font-semibold text-sm truncate ${selectedStaff?.id === staff.id ? 'text-red-900' : 'text-slate-900'}`}>
                                    {staff.firstName} {staff.lastName}
                                </span>
                                {displayStatus !== 'Compliant' && (
                                    <AlertCircle size={14} className={displayStatus === 'Non-Compliant' ? "text-red-500" : "text-amber-500"} />
                                )}
                           </div>
                           <div className="text-xs text-slate-500 truncate">{staff.role}</div>
                       </div>
                   </div>
                   <div className="mt-2 flex items-center justify-between">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                           staff.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 
                           staff.status === 'On Leave' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                           {staff.status}
                        </span>
                        <div className="flex items-center text-[10px] text-slate-400">
                           <MapPin size={10} className="mr-1" /> {staff.region}
                        </div>
                   </div>
                   <ChevronRight className={`absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity ${selectedStaff?.id === staff.id ? 'opacity-100 text-red-400' : ''}`} size={16} />
                </div>
            )})}
            {filteredStaff.length === 0 && (
              <div className="p-10 text-center text-slate-400 text-sm flex flex-col items-center">
                 <Users className="mb-2 opacity-50" size={32} />
                 <p>No staff found.</p>
              </div>
            )}
         </div>
      </div>

      {/* Right Content: Detail View */}
      <div className={`
         flex-1 bg-slate-50 relative transition-all duration-300
         ${selectedStaff ? 'block w-full h-full' : 'hidden md:flex items-center justify-center'}
      `}>
        {selectedStaff ? (
            <div className="flex flex-col h-full bg-slate-50">
                {/* Header */}
                <div className="bg-white border-b border-slate-200 p-6 pb-0">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-start space-x-5">
                            <div className="h-20 w-20 rounded-xl bg-red-50 flex items-center justify-center text-red-600 text-2xl font-bold border-4 border-white shadow-md">
                                {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                <p className="text-slate-500 text-sm mb-2">{selectedStaff.role} • {selectedStaff.contractType}</p>
                                <div className="flex items-center space-x-4 text-xs text-slate-500">
                                    <span className="flex items-center"><Phone size={12} className="mr-1" /> {selectedStaff.phone}</span>
                                    <span className="flex items-center"><Mail size={12} className="mr-1" /> {selectedStaff.email}</span>
                                    <span className="flex items-center font-semibold text-slate-600">ID: {selectedStaff.nif}</span>
                                </div>
                                {/* Compliance Badge in Header */}
                                <div className="mt-3">
                                    {(() => {
                                        const status = getComplianceStatus(selectedStaff);
                                        return (
                                            <span className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded border ${
                                                status === 'Compliant' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                status === 'Docs Expiring' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                                                'bg-red-50 text-red-700 border-red-100'
                                            }`}>
                                                {status === 'Compliant' ? <ShieldCheck size={12} className="mr-1" /> : <AlertCircle size={12} className="mr-1" />}
                                                {status}
                                            </span>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                        <div className="flex space-x-2">
                             <button onClick={() => setSelectedStaff(null)} className="md:hidden p-2 text-slate-400 hover:text-slate-600">
                                 <Plus size={24} className="rotate-45" />
                             </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-1">
                        {[
                            { id: 'overview', label: 'Overview', icon: User },
                            { id: 'availability', label: 'Availability', icon: Clock },
                            { id: 'schedule', label: 'Roster', icon: Calendar },
                            { id: 'leave', label: 'Leave', icon: Plane },
                            { id: 'performance', label: 'Performance', icon: Award },
                            { id: 'compliance', label: 'Compliance', icon: GraduationCap },
                            { id: 'documents', label: 'HR Docs', icon: FileText },
                            { id: 'notes', label: 'HR Notes', icon: MessageSquare },
                            { id: 'clients', label: 'Clients', icon: Users },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`
                                    flex items-center px-4 py-3 text-sm font-medium transition-all whitespace-nowrap border-b-2
                                    ${activeTab === tab.id
                                    ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'}
                                `}
                            >
                                <tab.icon size={16} className={`mr-2 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Briefcase size={18} className="mr-2 text-slate-500" /> Employment Details</h3>
                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between py-2 border-b border-slate-50">
                                        <span className="text-slate-500">Start Date</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.startDate}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-slate-50">
                                        <span className="text-slate-500">Contract Type</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.contractType}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-slate-50">
                                        <span className="text-slate-500">Region</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.region}</span>
                                    </div>
                                    <div className="flex justify-between py-2 border-b border-slate-50">
                                        <span className="text-slate-500">Social Security</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.socialSecurityNumber || 'Pending'}</span>
                                    </div>
                                    <div className="flex justify-between py-2 pt-2">
                                        <span className="text-slate-500">Languages</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.languages?.join(', ') || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Stethoscope size={18} className="mr-2 text-rose-500" /> Health & Equipment</h3>
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between items-center py-2 border-b border-slate-50">
                                            <div className="flex items-center text-slate-600"><Shirt size={16} className="mr-2 text-slate-400" /> Uniform Size</div>
                                            <span className="font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">{selectedStaff.uniformSize || 'N/A'}</span>
                                        </div>
                                        <div className="pt-2">
                                            <p className="text-slate-500 text-xs font-bold uppercase mb-2">Vaccination Status</p>
                                            <div className="flex gap-2">
                                                {selectedStaff.vaccinations ? (
                                                    <>
                                                        <span className={`px-2 py-1 rounded text-xs border ${selectedStaff.vaccinations.covid ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>COVID-19</span>
                                                        <span className={`px-2 py-1 rounded text-xs border ${selectedStaff.vaccinations.flu ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>Flu</span>
                                                        <span className={`px-2 py-1 rounded text-xs border ${selectedStaff.vaccinations.hepB ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>Hep B</span>
                                                    </>
                                                ) : <span className="text-slate-400 italic">No record</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-800 mb-4 flex items-center"><CreditCard size={18} className="mr-2 text-slate-500" /> Bank & Payroll</h3>
                                    <div className="space-y-3 text-sm">
                                        {selectedStaff.bankDetails ? (
                                            <>
                                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                    <p className="text-xs text-slate-500 mb-1">Bank Name</p>
                                                    <p className="font-medium text-slate-800">{selectedStaff.bankDetails.bankName}</p>
                                                </div>
                                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                                    <p className="text-xs text-slate-500 mb-1">IBAN</p>
                                                    <p className="font-mono text-slate-800">{selectedStaff.bankDetails.iban}</p>
                                                </div>
                                            </>
                                        ) : (
                                            <p className="text-slate-400 italic">No bank details added.</p>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Heart size={18} className="mr-2 text-rose-500" /> Emergency Contact</h3>
                                    {selectedStaff.emergencyContact ? (
                                        <div className="text-sm">
                                            <p className="font-bold text-slate-800">{selectedStaff.emergencyContact.name} ({selectedStaff.emergencyContact.relationship})</p>
                                            <p className="text-slate-500 mt-1">{selectedStaff.emergencyContact.phone}</p>
                                        </div>
                                    ) : (
                                        <p className="text-slate-400 italic text-sm">No emergency contact.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* AVAILABILITY TAB */}
                    {activeTab === 'availability' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="font-bold text-slate-800">Weekly Availability Pattern</h3>
                                    <p className="text-slate-500 text-sm">Standard working hours preference</p>
                                </div>
                                <button 
                                    onClick={handleOpenAvailabilityModal}
                                    className="text-sm bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 font-medium shadow-sm transition-colors"
                                >
                                    Edit Pattern
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                                {days.map(day => {
                                    const dayData = selectedStaff.availability?.find(d => d.day === day);
                                    return (
                                        <div key={day} className={`border rounded-lg p-3 ${dayData && dayData.shifts.length > 0 ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100'}`}>
                                            <p className="font-bold text-sm text-slate-700 mb-2">{day.slice(0, 3)}</p>
                                            <div className="space-y-1">
                                                {dayData && dayData.shifts.length > 0 ? dayData.shifts.map(shift => (
                                                    <span key={shift} className="block text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-center font-medium border border-emerald-200">
                                                        {shift}
                                                    </span>
                                                )) : (
                                                    <span className="block text-xs text-slate-400 text-center italic py-1">Unavailable</span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* LEAVE TAB */}
                    {activeTab === 'leave' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                             <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                                 <div>
                                     <h3 className="font-bold text-slate-800">Leave Management</h3>
                                     <p className="text-xs text-slate-500">Track holiday and sickness</p>
                                 </div>
                                 <button 
                                    onClick={() => setIsRequestLeaveModalOpen(true)}
                                    className="text-xs bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 font-medium flex items-center"
                                 >
                                     <Plus size={14} className="mr-1" /> Request Leave
                                 </button>
                             </div>
                             <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Type</th>
                                            <th className="px-6 py-3 font-medium">Dates</th>
                                            <th className="px-6 py-3 font-medium">Reason</th>
                                            <th className="px-6 py-3 font-medium">Status</th>
                                            <th className="px-6 py-3 font-medium text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {selectedStaff.leaveRequests.map(leave => (
                                            <tr key={leave.id} className="hover:bg-slate-50">
                                                <td className="px-6 py-4 font-medium text-slate-900">{leave.type}</td>
                                                <td className="px-6 py-4 text-slate-600">{leave.startDate} → {leave.endDate}</td>
                                                <td className="px-6 py-4 text-slate-500 italic">{leave.reason || '-'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                        leave.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                                                        leave.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {leave.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {leave.status === 'Pending' && (
                                                        <div className="flex justify-end space-x-2">
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); handleLeaveAction(leave.id, 'Approved'); }}
                                                                className="text-emerald-600 hover:text-emerald-800 font-medium text-xs bg-emerald-50 px-2 py-1 rounded border border-emerald-100"
                                                            >
                                                                Approve
                                                            </button>
                                                            <button 
                                                                onClick={(e) => { e.stopPropagation(); handleLeaveAction(leave.id, 'Rejected'); }}
                                                                className="text-red-600 hover:text-red-800 font-medium text-xs bg-red-50 px-2 py-1 rounded border border-red-100"
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {selectedStaff.leaveRequests.length === 0 && (
                                            <tr><td colSpan={5} className="p-8 text-center text-slate-400 italic">No leave history recorded.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                             </div>
                        </div>
                    )}

                    {/* COMPLIANCE TAB */}
                    {activeTab === 'compliance' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                             <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                                 <div>
                                     <h3 className="font-bold text-slate-800">Qualifications & Certifications</h3>
                                     <p className="text-xs text-slate-500">Manage required training documentation</p>
                                 </div>
                                 <button 
                                    onClick={() => setIsAddQualModalOpen(true)}
                                    className="text-xs bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 font-medium flex items-center"
                                 >
                                     <Plus size={14} className="mr-1" /> Add Qualification
                                 </button>
                             </div>
                             <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">Certification Name</th>
                                            <th className="px-6 py-3 font-medium">Issuer</th>
                                            <th className="px-6 py-3 font-medium">Date Obtained</th>
                                            <th className="px-6 py-3 font-medium">Expiry</th>
                                            <th className="px-6 py-3 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {selectedStaff.qualifications.map(q => {
                                            // Recalculate expiry status for display
                                            let status = q.status;
                                            if (q.expiryDate) {
                                                const today = new Date();
                                                const expiry = new Date(q.expiryDate);
                                                const thirtyDays = new Date();
                                                thirtyDays.setDate(today.getDate() + 30);
                                                if (expiry < today) status = 'Expired';
                                                else if (expiry < thirtyDays) status = 'Expiring Soon';
                                                else status = 'Valid';
                                            }

                                            return (
                                            <tr key={q.id} className="hover:bg-slate-50">
                                                <td className="px-6 py-4 font-medium text-slate-900">{q.name}</td>
                                                <td className="px-6 py-4 text-slate-600">{q.issuer}</td>
                                                <td className="px-6 py-4 text-slate-600">{q.dateObtained}</td>
                                                <td className="px-6 py-4 text-slate-600">{q.expiryDate || 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`flex items-center text-xs font-bold ${
                                                        status === 'Valid' ? 'text-emerald-600' : 
                                                        status === 'Expiring Soon' ? 'text-amber-600' : 'text-red-600'
                                                    }`}>
                                                        {status === 'Valid' ? <CheckCircle size={14} className="mr-1" /> : <AlertCircle size={14} className="mr-1" />}
                                                        {status}
                                                    </span>
                                                </td>
                                            </tr>
                                        )})}
                                        {selectedStaff.qualifications.length === 0 && (
                                            <tr><td colSpan={5} className="p-8 text-center text-slate-400 italic">No qualifications recorded.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                             </div>
                        </div>
                    )}

                    {/* DOCUMENTS TAB */}
                    {activeTab === 'documents' && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h3 className="font-bold text-slate-800">HR Documents</h3>
                                    <p className="text-xs text-slate-500">Contracts, ID, CVs</p>
                                </div>
                                <button 
                                    onClick={() => setIsUploadDocModalOpen(true)}
                                    className="text-xs bg-red-600 text-white font-medium px-3 py-1.5 rounded-lg hover:bg-red-700 flex items-center shadow-sm"
                                >
                                    <Upload size={14} className="mr-1" /> Upload New
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {selectedStaff.documents?.map((doc) => (
                                    <div key={doc.id} className="group p-4 border border-slate-200 rounded-xl hover:shadow-md transition-all cursor-pointer bg-white hover:border-red-300 flex items-start gap-3">
                                        <div className="bg-red-50 p-2.5 rounded-lg border border-red-100 shrink-0 text-red-500 group-hover:bg-red-100 transition-colors">
                                            <FileText size={20} />
                                        </div>
                                        <div className="overflow-hidden flex-1">
                                            <p className="font-bold text-slate-800 text-sm truncate group-hover:text-red-700" title={doc.name}>{doc.name}</p>
                                            <div className="flex items-center text-xs text-slate-500 mt-1">
                                                <span className="capitalize bg-slate-100 px-1.5 rounded">{doc.category}</span>
                                                <span className="mx-2 text-slate-300">|</span>
                                                <span>{doc.date}</span>
                                            </div>
                                        </div>
                                        <button className="text-slate-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Download size={16} />
                                        </button>
                                    </div>
                                ))}
                                {(!selectedStaff.documents || selectedStaff.documents.length === 0) && (
                                    <div className="col-span-full text-center py-10 text-slate-400">
                                        <File className="mx-auto mb-2 opacity-50" size={40} />
                                        <p>No documents uploaded.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* PERFORMANCE TAB */}
                    {activeTab === 'performance' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">Performance Reviews</h3>
                                <button 
                                    onClick={() => setIsAddReviewModalOpen(true)}
                                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm flex items-center"
                                >
                                    <Plus size={16} className="mr-2" /> Log Appraisal
                                </button>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-4">
                                {(selectedStaff.performanceReviews || []).map(review => (
                                    <div key={review.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                                                    <Award className="text-amber-500" size={24} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">Annual Appraisal</p>
                                                    <p className="text-xs text-slate-500">Reviewer: {review.reviewer} • {review.date}</p>
                                                </div>
                                            </div>
                                            <div className="flex text-amber-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={16} fill={i < review.rating ? "currentColor" : "none"} stroke="currentColor" />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-slate-600 text-sm mb-4 bg-slate-50 p-4 rounded-lg italic">
                                            "{review.comments}"
                                        </p>
                                        <div className="flex items-center text-xs text-slate-500 font-medium">
                                            <Calendar size={14} className="mr-2 text-red-500" />
                                            Next Review Due: {review.nextReviewDate}
                                        </div>
                                    </div>
                                ))}
                                {(!selectedStaff.performanceReviews || selectedStaff.performanceReviews.length === 0) && (
                                    <div className="text-center py-10 bg-white rounded-xl border border-slate-200 border-dashed text-slate-400">
                                        <Award className="mx-auto mb-3 opacity-50" size={40} />
                                        <p>No performance reviews recorded yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* NOTES TAB */}
                    {activeTab === 'notes' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">HR Timeline</h3>
                                <button 
                                    onClick={() => setIsAddNoteModalOpen(true)}
                                    className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium shadow-sm flex items-center"
                                >
                                    <Plus size={16} className="mr-2" /> Add Note
                                </button>
                            </div>

                            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pl-8 py-2">
                                {(selectedStaff.notes || []).map((note) => (
                                    <div key={note.id} className="relative group">
                                        <div className={`absolute -left-[41px] top-0 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${
                                            note.category === 'Disciplinary' ? 'bg-red-600' : 
                                            note.category === 'Commendation' ? 'bg-emerald-500' : 
                                            note.category === 'Interview' ? 'bg-purple-500' : 'bg-slate-400'
                                        }`}></div>
                                        
                                        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                                                        note.category === 'Disciplinary' ? 'bg-red-100 text-red-700' : 
                                                        note.category === 'Commendation' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                                    }`}>{note.category}</span>
                                                    <span className="text-xs text-slate-400 font-medium">{note.date}</span>
                                                </div>
                                            </div>
                                            <p className="text-slate-700 text-sm whitespace-pre-line">{note.content}</p>
                                            <div className="mt-2 text-xs text-slate-400">Logged by {note.author}</div>
                                        </div>
                                    </div>
                                ))}
                                {(!selectedStaff.notes || selectedStaff.notes.length === 0) && (
                                     <div className="text-center py-4 text-slate-400 italic text-sm">No notes recorded on timeline.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* CLIENTS TAB */}
                    {activeTab === 'clients' && (
                        <div>
                             <h3 className="font-bold text-slate-800 mb-4">Assigned Key Clients</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 {getAssignedClients(selectedStaff.assignedClientIds).map(client => (
                                     <div key={client.id} className="bg-white p-4 rounded-xl border border-slate-200 hover:shadow-md transition-all cursor-pointer group">
                                         <div className="flex items-center mb-3">
                                             <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold mr-3">
                                                 {client.firstName[0]}{client.lastName[0]}
                                             </div>
                                             <div>
                                                 <h4 className="font-bold text-slate-800 group-hover:text-red-600 transition-colors">{client.firstName} {client.lastName}</h4>
                                                 <p className="text-xs text-slate-500">{client.city}</p>
                                             </div>
                                         </div>
                                         <div className="flex justify-between items-center text-xs bg-slate-50 p-2 rounded">
                                             <span className="text-slate-500">Care Level</span>
                                             <span className="font-bold text-slate-700">{client.careLevel}</span>
                                         </div>
                                     </div>
                                 ))}
                                 {selectedStaff.assignedClientIds.length === 0 && (
                                     <div className="col-span-2 text-center py-10 text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
                                         <Users className="mx-auto mb-2 opacity-50" size={32} />
                                         <p>No key clients assigned.</p>
                                     </div>
                                 )}
                             </div>
                        </div>
                    )}
                    
                    {/* SCHEDULE TAB - Mock View */}
                    {activeTab === 'schedule' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 text-center">
                            <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
                            <h3 className="text-slate-800 font-bold">Weekly Schedule View</h3>
                            <p className="text-slate-500 text-sm mb-6">This staff member has shifts scheduled this week.</p>
                            <div className="grid grid-cols-5 gap-2 text-xs opacity-50">
                                <div className="bg-slate-100 p-2 rounded">Mon</div>
                                <div className="bg-slate-100 p-2 rounded">Tue</div>
                                <div className="bg-slate-100 p-2 rounded">Wed</div>
                                <div className="bg-slate-100 p-2 rounded">Thu</div>
                                <div className="bg-slate-100 p-2 rounded">Fri</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        ) : (
            <div className="text-center p-8 max-w-md mx-auto">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                    <User size={40} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Select Staff Member</h3>
                <p className="text-slate-400 text-sm">
                    Select a team member to view their employment details, compliance status, qualifications, and schedule.
                </p>
            </div>
        )}
      </div>

      {/* --- MODALS --- */}

      {/* Availability Editor Modal */}
      <Modal isOpen={isAvailabilityModalOpen} onClose={() => setIsAvailabilityModalOpen(false)} title="Edit Availability Pattern">
          <div className="space-y-4">
              <p className="text-sm text-slate-500 mb-4">
                  Select the typical shifts {selectedStaff?.firstName} is available to work. 
                  This pattern helps the auto-scheduler suggest appropriate staff.
              </p>
              
              <div className="grid grid-cols-6 gap-2 text-xs">
                  {/* Header Row */}
                  <div className="font-bold text-slate-500 flex items-end pb-1">Day</div>
                  {shiftTypes.map(s => <div key={s} className="font-bold text-center text-slate-600 pb-1">{s}</div>)}
                  
                  {/* Rows */}
                  {tempAvailability.map((dayAvail) => (
                      <React.Fragment key={dayAvail.day}>
                          <div className="font-medium text-slate-700 py-2 flex items-center">{dayAvail.day.slice(0, 3)}</div>
                          {shiftTypes.map(shift => {
                              // @ts-ignore
                              const isSelected = dayAvail.shifts.includes(shift);
                              return (
                                  <div 
                                      key={`${dayAvail.day}-${shift}`} 
                                      onClick={() => toggleAvailability(dayAvail.day, shift)}
                                      className={`
                                          cursor-pointer rounded border flex items-center justify-center h-8 transition-all
                                          ${isSelected ? 'bg-emerald-500 border-emerald-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-300'}
                                      `}
                                  >
                                      {isSelected && <Check size={14} />}
                                  </div>
                              );
                          })}
                      </React.Fragment>
                  ))}
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-4">
                  <button 
                      type="button" 
                      onClick={() => setIsAvailabilityModalOpen(false)}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                      Cancel
                  </button>
                  <button 
                      type="button" 
                      onClick={handleSaveAvailability}
                      className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center shadow-sm"
                  >
                      <Save size={16} className="mr-2" /> Save Pattern
                  </button>
              </div>
          </div>
      </Modal>

      {/* Add Staff Modal */}
      <Modal isOpen={isAddStaffModalOpen} onClose={() => setIsAddStaffModalOpen(false)} title="Onboard New Staff Member">
          <form onSubmit={handleAddStaff} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.firstName}
                        onChange={e => setNewStaff({...newStaff, firstName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.lastName}
                        onChange={e => setNewStaff({...newStaff, lastName: e.target.value})}
                    />
                  </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.role}
                        onChange={e => setNewStaff({...newStaff, role: e.target.value as any})}
                    >
                        <option value="Registered Nurse">Registered Nurse</option>
                        <option value="Senior Carer">Senior Carer</option>
                        <option value="Care Assistant">Care Assistant</option>
                    </select>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Region *</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.region}
                        onChange={e => setNewStaff({...newStaff, region: e.target.value as any})}
                    >
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                        <option value="Costa Almeria">Costa Almeria</option>
                    </select>
                  </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
                    <input 
                        type="tel" required
                        placeholder="+34..."
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.phone}
                        onChange={e => setNewStaff({...newStaff, phone: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">NIF/NIE</label>
                    <input 
                        type="text"
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newStaff.nif}
                        onChange={e => setNewStaff({...newStaff, nif: e.target.value})}
                    />
                 </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input 
                    type="email"
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                    value={newStaff.email}
                    onChange={e => setNewStaff({...newStaff, email: e.target.value})}
                />
              </div>

               <div className="pt-4 flex justify-end gap-3">
                <button 
                    type="button" 
                    onClick={() => setIsAddStaffModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                >
                    <Save size={16} className="mr-2" /> Onboard Staff
                </button>
            </div>
          </form>
      </Modal>

      {/* Add Qualification Modal */}
      <Modal isOpen={isAddQualModalOpen} onClose={() => setIsAddQualModalOpen(false)} title="Add Qualification">
          <form onSubmit={handleAddQualification} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Certification Name *</label>
                  <input 
                      type="text" required
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newQual.name}
                      onChange={e => setNewQual({...newQual, name: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issuing Body *</label>
                  <input 
                      type="text" required
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newQual.issuer}
                      onChange={e => setNewQual({...newQual, issuer: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date Obtained</label>
                  <input 
                      type="date"
                      required
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newQual.dateObtained}
                      onChange={e => setNewQual({...newQual, dateObtained: e.target.value})}
                  />
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date (Optional)</label>
                  <input 
                      type="date"
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newQual.expiryDate}
                      onChange={e => setNewQual({...newQual, expiryDate: e.target.value})}
                  />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddQualModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Add Qualification</button>
              </div>
          </form>
      </Modal>

      {/* Request Leave Modal */}
      <Modal isOpen={isRequestLeaveModalOpen} onClose={() => setIsRequestLeaveModalOpen(false)} title="Request Leave">
          <form onSubmit={handleRequestLeave} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
                  <select 
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newLeave.type}
                      onChange={e => setNewLeave({...newLeave, type: e.target.value as any})}
                  >
                      <option value="Annual">Annual Leave</option>
                      <option value="Sick">Sick Leave</option>
                      <option value="Maternity/Paternity">Maternity/Paternity</option>
                      <option value="Unpaid">Unpaid Leave</option>
                  </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                    <input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newLeave.startDate} onChange={e => setNewLeave({...newLeave, startDate: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                    <input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newLeave.endDate} onChange={e => setNewLeave({...newLeave, endDate: e.target.value})} />
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Reason (Optional)</label>
                  <input type="text" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newLeave.reason} onChange={e => setNewLeave({...newLeave, reason: e.target.value})} />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsRequestLeaveModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Submit Request</button>
              </div>
          </form>
      </Modal>

      {/* Upload Doc Modal */}
      <Modal isOpen={isUploadDocModalOpen} onClose={() => setIsUploadDocModalOpen(false)} title="Upload HR Document">
          <form onSubmit={handleUploadDocument} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Document Name</label>
                  <input type="text" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newDoc.name} onChange={e => setNewDoc({...newDoc, name: e.target.value})} />
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newDoc.category} onChange={e => setNewDoc({...newDoc, category: e.target.value as any})}>
                      <option value="Contract">Contract</option>
                      <option value="ID">ID / Passport / NIE</option>
                      <option value="Payroll">Payroll</option>
                      <option value="CV">CV / Resume</option>
                      <option value="Medical">Medical Certificate</option>
                      <option value="Other">Other</option>
                  </select>
              </div>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-500 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                    <Upload size={32} className="mb-2" />
                    <span className="text-sm">Click to select file</span>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsUploadDocModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Upload</button>
              </div>
          </form>
      </Modal>

      {/* Add Note Modal */}
      <Modal isOpen={isAddNoteModalOpen} onClose={() => setIsAddNoteModalOpen(false)} title="Log HR Note">
          <form onSubmit={handleAddNote} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select 
                      className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                      value={newNote.category}
                      onChange={e => setNewNote({...newNote, category: e.target.value as any})}
                  >
                      <option value="General">General</option>
                      <option value="Interview">Interview</option>
                      <option value="Disciplinary">Disciplinary</option>
                      <option value="Commendation">Commendation</option>
                  </select>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Note Content</label>
                  <textarea 
                    required rows={5}
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                    value={newNote.content}
                    onChange={e => setNewNote({...newNote, content: e.target.value})}
                  ></textarea>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddNoteModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Save Note</button>
              </div>
          </form>
      </Modal>

      {/* Add Appraisal Modal */}
      <Modal isOpen={isAddReviewModalOpen} onClose={() => setIsAddReviewModalOpen(false)} title="Log Performance Appraisal">
          <form onSubmit={handleAddReview} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Overall Rating</label>
                  <div className="flex gap-4">
                      {[1, 2, 3, 4, 5].map(r => (
                          <button 
                            type="button" 
                            key={r}
                            onClick={() => setNewReview({...newReview, rating: r})}
                            className={`p-2 rounded-lg border transition-colors ${newReview.rating === r ? 'bg-amber-100 border-amber-300 text-amber-600' : 'bg-white border-slate-200 text-slate-400'}`}
                          >
                              <Star size={24} fill={newReview.rating >= r ? "currentColor" : "none"} />
                          </button>
                      ))}
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Review Comments</label>
                  <textarea 
                    required rows={4}
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                    value={newReview.comments}
                    onChange={e => setNewReview({...newReview, comments: e.target.value})}
                  ></textarea>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Next Review Date</label>
                  <input 
                    type="date" required
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                    value={newReview.nextReviewDate}
                    onChange={e => setNewReview({...newReview, nextReviewDate: e.target.value})}
                  />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddReviewModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Log Review</button>
              </div>
          </form>
      </Modal>

    </div>
  );
};

export default Staff;