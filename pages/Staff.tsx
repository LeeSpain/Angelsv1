import React, { useState } from 'react';
import { 
  Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save, Search, 
  Plus, Filter, MapPin, ChevronRight, User, Calendar, FileText, 
  Briefcase, GraduationCap, Clock, Award, Users, CheckCircle
} from 'lucide-react';
import { mockStaff, mockClients } from '../services/mockData';
import { Staff as StaffType, Client } from '../types';
import Modal from '../components/Modal';

const Staff: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffType[]>(mockStaff);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Care Assistant' as const,
    phone: '',
    region: 'Costa del Sol' as const,
    email: '',
    nif: ''
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'compliance' | 'schedule' | 'clients'>('overview');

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
        contractType: 'Full-time' // default
    };
    setStaffList([staff, ...staffList]);
    setIsModalOpen(false);
    setSelectedStaff(staff);
    setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', phone: '', region: 'Costa del Sol', email: '', nif: '' });
  };

  const filteredStaff = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    return s.firstName.toLowerCase().includes(term) || 
           s.lastName.toLowerCase().includes(term) ||
           s.role.toLowerCase().includes(term);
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
                  onClick={() => setIsModalOpen(true)}
                  className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors"
               >
                  <Plus size={20} />
               </button>
            </div>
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
         </div>

         {/* List */}
         <div className="flex-1 overflow-y-auto bg-slate-50/30">
            {filteredStaff.map((staff) => (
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
                                {staff.complianceStatus !== 'Compliant' && (
                                    <AlertCircle size={14} className="text-amber-500" />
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
            ))}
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
                            <div className="h-20 w-20 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 text-2xl font-bold border-4 border-white shadow-md">
                                {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                <p className="text-slate-500 text-sm">{selectedStaff.role} • {selectedStaff.contractType}</p>
                                <div className="flex items-center mt-2 space-x-4 text-xs text-slate-500">
                                    <span className="flex items-center"><Phone size={12} className="mr-1" /> {selectedStaff.phone}</span>
                                    <span className="flex items-center"><Mail size={12} className="mr-1" /> {selectedStaff.email}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex space-x-2">
                             <button className="text-xs bg-white border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-50 font-medium">Edit Profile</button>
                             <button onClick={() => setSelectedStaff(null)} className="md:hidden p-2 text-slate-400 hover:text-slate-600">
                                 <Plus size={24} className="rotate-45" />
                             </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-6 border-b border-slate-200">
                        {['overview', 'compliance', 'schedule', 'clients'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`pb-3 text-sm font-medium capitalize transition-colors border-b-2 ${
                                    activeTab === tab 
                                    ? 'border-red-600 text-red-700' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                            >
                                {tab}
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
                                        <span className="text-slate-500">NIF / ID</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.nif || 'Pending'}</span>
                                    </div>
                                    <div className="flex justify-between py-2 pt-2">
                                        <span className="text-slate-500">Social Security</span>
                                        <span className="font-medium text-slate-800">{selectedStaff.socialSecurityNumber || 'Pending'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center"><Clock size={18} className="mr-2 text-slate-500" /> Performance & Leave</h3>
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="p-3 bg-slate-50 rounded-lg text-center">
                                        <div className="text-2xl font-bold text-slate-800">38.5</div>
                                        <div className="text-xs text-slate-500">Hrs Worked (This Week)</div>
                                    </div>
                                    <div className="p-3 bg-slate-50 rounded-lg text-center">
                                        <div className="text-2xl font-bold text-emerald-600">98%</div>
                                        <div className="text-xs text-slate-500">Attendance Score</div>
                                    </div>
                                </div>
                                
                                <h4 className="font-bold text-slate-700 text-xs uppercase mb-2">Recent Leave Requests</h4>
                                <div className="space-y-2">
                                    {selectedStaff.leaveRequests.length > 0 ? selectedStaff.leaveRequests.map(leave => (
                                        <div key={leave.id} className="flex justify-between items-center text-sm p-2 border border-slate-100 rounded bg-slate-50">
                                            <div>
                                                <span className="font-medium text-slate-700">{leave.type}</span>
                                                <span className="text-xs text-slate-500 block">{leave.startDate} to {leave.endDate}</span>
                                            </div>
                                            <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${
                                                leave.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                            }`}>{leave.status}</span>
                                        </div>
                                    )) : <div className="text-xs text-slate-400 italic">No recent leave requests.</div>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* COMPLIANCE TAB */}
                    {activeTab === 'compliance' && (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                             <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                                 <div>
                                     <h3 className="font-bold text-slate-800">Qualifications & Certifications</h3>
                                     <p className="text-xs text-slate-500">Manage required documentation</p>
                                 </div>
                                 <button className="text-xs bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 font-medium flex items-center">
                                     <Plus size={14} className="mr-1" /> Add Qualification
                                 </button>
                             </div>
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
                                    {selectedStaff.qualifications.map(q => (
                                        <tr key={q.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 font-medium text-slate-900">{q.name}</td>
                                            <td className="px-6 py-4 text-slate-600">{q.issuer}</td>
                                            <td className="px-6 py-4 text-slate-600">{q.dateObtained}</td>
                                            <td className="px-6 py-4 text-slate-600">{q.expiryDate || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`flex items-center text-xs font-bold ${
                                                    q.status === 'Valid' ? 'text-emerald-600' : 
                                                    q.status === 'Expiring Soon' ? 'text-amber-600' : 'text-red-600'
                                                }`}>
                                                    {q.status === 'Valid' ? <CheckCircle size={14} className="mr-1" /> : <AlertCircle size={14} className="mr-1" />}
                                                    {q.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {selectedStaff.qualifications.length === 0 && (
                                        <tr><td colSpan={5} className="p-8 text-center text-slate-400 italic">No qualifications recorded.</td></tr>
                                    )}
                                </tbody>
                             </table>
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
                            <p className="text-slate-500 text-sm mb-6">This staff member has 5 shifts scheduled this week.</p>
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Onboard New Staff Member"
      >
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
                    onClick={() => setIsModalOpen(false)}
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
    </div>
  );
};

export default Staff;