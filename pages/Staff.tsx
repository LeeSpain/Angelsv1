
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save, Search, 
  Plus, Filter, MapPin, ChevronRight, User, Calendar, FileText, 
  Briefcase, GraduationCap, Clock, Award, Users, CheckCircle,
  Building, CreditCard, Heart, Plane, Upload, File, Download,
  // Added ArrowLeft to imports
  ClipboardList, Star, ShieldCheck, Shirt, Stethoscope, MessageSquare, Check,
  Loader2, Trash2, Edit, X, Clipboard, Activity, BarChart3, AlertTriangle, Paperclip,
  BrainCircuit, Sparkles, Eye, Link as LinkIcon, Send, Copy, FilePlus, ThumbsUp, ThumbsDown,
  UserPlus, ArrowLeft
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

// Mock Applications for UI demonstration
const MOCK_APPLICATIONS = [
    { id: 'app_1', name: 'Maria Lopez', role: 'Registered Nurse', experience: '5+ years', email: 'm.lopez@example.com', phone: '+34 611 222 333', date: '2023-11-05', status: 'Reviewing' },
    { id: 'app_2', name: 'John Doe', role: 'Care Assistant', experience: '1-3 years', email: 'j.doe@example.com', phone: '+34 600 999 888', date: '2023-11-04', status: 'New' }
];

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

const Staff: React.FC = () => {
  const { t } = useLanguage();
  const { can, role: userRole } = usePermissions();
  const [staffList, setStaffList] = useState<StaffType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaff, setSelectedStaff] = useState<StaffType | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'On Leave' | 'Suspended'>('All');
  
  const [activeTab, setActiveTab] = useState<'overview' | 'employment' | 'schedule' | 'documents' | 'recruitment'>('overview');
  const [staffShifts, setStaffShifts] = useState<Shift[]>([]);

  useEffect(() => {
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

  useEffect(() => {
      setLoading(true);
      setTimeout(() => {
          setStaffList(mockStaff);
          setLoading(false);
      }, 500);
  }, []);

  const filteredStaff = staffList.filter(s => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = s.firstName.toLowerCase().includes(term) || s.lastName.toLowerCase().includes(term);
    const matchesRegion = regionFilter === 'All' || s.region === regionFilter;
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesRegion && matchesStatus;
  });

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
               {can('staff:create') && <button onClick={() => setActiveTab('recruitment')} className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 shadow-sm transition-colors" title="Manage Recruitment"><UserPlus size={20} /></button>}
            </div>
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
                <div key={staff.id} onClick={() => { setSelectedStaff(staff); if(activeTab === 'recruitment') setActiveTab('overview'); }} className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${selectedStaff?.id === staff.id ? 'bg-red-50 border-l-4 border-l-red-600' : ''}`}>
                   <div className="flex items-center">
                       <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold mr-3 border border-slate-300">{staff.firstName[0]}{staff.lastName[0]}</div>
                       <div className="flex-1">
                           <div className="flex justify-between"><span className="font-semibold text-sm text-slate-800">{staff.firstName} {staff.lastName}</span></div>
                           <div className="text-xs text-slate-500">{staff.role} • {staff.region}</div>
                       </div>
                   </div>
                </div>
            ))}
         </div>
      </div>

      {/* Right Content */}
      <div className={`flex-1 bg-slate-50 relative transition-all duration-300 flex flex-col ${selectedStaff || activeTab === 'recruitment' ? 'block w-full h-full' : 'hidden md:flex items-center justify-center'}`}>
        
        {/* RECRUITMENT VIEW */}
        {activeTab === 'recruitment' && (
            <div className="flex-1 p-8 animate-in fade-in slide-in-from-right-4 duration-500 overflow-y-auto">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="flex justify-between items-end border-b border-slate-200 pb-6">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900">Recruitment Portal</h2>
                            <p className="text-slate-500">Managing incoming job applications from the public site.</p>
                        </div>
                        {/* Fix: Added missing ArrowLeft import to make this button work */}
                        <button onClick={() => setActiveTab('overview')} className="text-sm font-bold text-slate-400 hover:text-slate-900 flex items-center gap-2"><ArrowLeft size={16}/> Back to Directory</button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">New Leads</p><h3 className="text-2xl font-bold">12</h3></div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Interviewing</p><h3 className="text-2xl font-bold text-blue-600">4</h3></div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pending Docs</p><h3 className="text-2xl font-bold text-amber-600">8</h3></div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-bold">Applicant</th>
                                    <th className="px-6 py-4 font-bold">Role</th>
                                    <th className="px-6 py-4 font-bold">Exp.</th>
                                    <th className="px-6 py-4 font-bold">Applied</th>
                                    <th className="px-6 py-4 font-bold text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {MOCK_APPLICATIONS.map(app => (
                                    <tr key={app.id} className="hover:bg-slate-50 group transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-800">{app.name}</div>
                                            <div className="text-xs text-slate-500">{app.email}</div>
                                        </td>
                                        <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-100 rounded-lg text-[10px] font-bold uppercase">{app.role}</span></td>
                                        <td className="px-6 py-4 text-slate-500">{app.experience}</td>
                                        <td className="px-6 py-4 text-slate-400">{app.date}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="View Details"><Eye size={18}/></button>
                                                <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" title="Promote to Staff"><CheckCircle size={18}/></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {/* STAFF DETAIL VIEW */}
        {selectedStaff && activeTab !== 'recruitment' && (
            <>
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
                        <div className="flex items-start gap-2">
                            <button onClick={() => setSelectedStaff(null)} className="md:hidden p-2"><X /></button>
                        </div>
                    </div>
                    <div className="flex space-x-1 mt-6 border-b border-slate-100 pb-1 overflow-x-auto no-scrollbar">
                        {[
                            { id: 'overview', label: t('staff.tab.overview'), icon: User },
                            { id: 'employment', label: t('staff.tab.employment'), icon: Building },
                            { id: 'schedule', label: t('staff.tab.schedule'), icon: Calendar },
                            { id: 'documents', label: t('staff.tab.documents'), icon: FileText }
                        ].map(tab => (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex items-center px-4 py-2 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${activeTab === tab.id ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'}`}><tab.icon size={16} className={`mr-2 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />{tab.label}</button>
                        ))}
                    </div>
                </div>
                <div className="p-6 flex-1 overflow-y-auto bg-slate-50 scroll-smooth">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-4 flex items-center"><User size={18} className="mr-2 text-red-500" /> {t('staff.personal_details')}</h3>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="text-xs text-slate-400 font-bold uppercase">Phone</label><div className="text-sm font-medium">{selectedStaff.phone || 'N/A'}</div></div>
                                        <div><label className="text-xs text-slate-400 font-bold uppercase">Email</label><div className="text-sm font-medium">{selectedStaff.email}</div></div>
                                    </div>
                                    <div className="pt-4 border-t border-slate-100"><label className="text-xs text-slate-400 font-bold uppercase mb-2 block">{t('staff.emergency_contact')}</label><div className="bg-red-50 p-3 rounded-lg border border-red-100 text-red-900 font-bold text-sm">{selectedStaff.emergencyContact?.name || 'Not set'} - {selectedStaff.emergencyContact?.phone}</div></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </>
        )}

        {!selectedStaff && activeTab !== 'recruitment' && (
            <div className="text-center p-8 text-slate-400 flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4"><User size={32} className="opacity-50" /></div>
                <h3 className="text-lg font-bold text-slate-600">Select a Staff Member</h3>
                <p className="text-sm">View profile, schedule, and compliance details.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Staff;
