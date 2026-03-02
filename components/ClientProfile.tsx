
import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, Phone, MapPin, Calendar, Shield, Activity, 
  Pill, AlertOctagon, BrainCircuit, HeartPulse,
  User, ClipboardList, Clock, CheckCircle2, File, Stethoscope,
  ChevronRight, StickyNote, Download, Printer,
  AlertCircle, DollarSign, CreditCard, Users, History, 
  UserCheck, Flag, Save, FileText, Upload, Mail, AlertTriangle,
  Zap, Volume2, Map, Edit, Plus, FileSignature, Share2, Eye, EyeOff, Sparkles, Loader2, Trash2, Key,
  Send, CalendarPlus, Archive, Power, ExternalLink, RefreshCw, MessageSquare, ArrowLeft, Link2, Copy,
  UserPlus, MoreHorizontal, Settings, ShieldCheck, FileDigit,
  Home, Briefcase, ChevronDown, Check
} from 'lucide-react';
import { Client, CareNote, Document, FamilyMemberAccess, CareTask, Shift, Conversation, Region, CareNoteCategory, CareSlot } from '../types';
import { geminiService } from '../services/geminiService';
import { shiftService } from '../services/shiftService';
import { api } from '../services/api';
import { mockStaff } from '../services/mockData';
import Modal from './Modal';
import { useLanguage } from '../contexts/LanguageContext';
import ChatWindow from './messages/ChatWindow';

interface ClientProfileProps {
  client: Client;
  onClose: () => void;
  onUpdate?: (client: Client) => void;
  onDelete?: (clientId: string) => void;
}

// Added TabType definition to resolve "Cannot find name 'TabType'" errors
type TabType = 'overview' | 'clinical' | 'care_plan' | 'schedule' | 'messages' | 'notes' | 'billing' | 'documents' | 'family';

const FormattedClinicalText: React.FC<{ text: string }> = ({ text }) => {
    return (
        <div className="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
            {(text || '').split('\n').map((line, index) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={index} className="h-1"></div>;
                if (trimmed.startsWith('**') || trimmed.endsWith('**') || trimmed.startsWith('##')) {
                    const content = trimmed.replace(/\*\*/g, '').replace(/##/g, '').trim();
                    return <h4 key={index} className="font-bold text-slate-900 mt-4 text-sm uppercase tracking-widest border-b border-slate-100 pb-2">{content}</h4>;
                }
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    return (
                        <div key={index} className="flex items-start ml-1 mt-1">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full shrink-0"></span>
                            <span className="flex-1 font-medium">{trimmed.replace(/^[-*]\s*/, '').replace(/\*\*/g, '')}</span>
                        </div>
                    );
                }
                return <p key={index} className="font-medium">{trimmed.replace(/\*\*/g, '')}</p>;
            })}
        </div>
    );
};

const ClientProfile: React.FC<ClientProfileProps> = ({ client, onClose, onUpdate, onDelete }) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [clientShifts, setClientShifts] = useState<Shift[]>([]);
  const [clientConversation, setClientConversation] = useState<Conversation | null>(null);
  const [copying, setCopying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedClient, setEditedClient] = useState<Client>({ 
    ...client,
    careRequirement: client.careRequirement || { serviceType: 'Visit', weeklyPattern: [], startDate: new Date().toISOString().split('T')[0] },
    medications: client.medications || [],
    medicalConditions: client.medicalConditions || [],
    recentNotes: client.recentNotes || []
  });

  // Note creation state
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [newNote, setNewNote] = useState<Partial<CareNote>>({
      category: 'Clinical',
      content: '',
      isFlagged: false
  });

  // Shift addition state
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [newShift, setNewShift] = useState<Partial<Shift>>({
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '11:00',
      type: 'Visit',
      status: 'Draft'
  });

  // Family modal state
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [newFamilyMember, setNewFamilyMember] = useState({
      name: '',
      email: '',
      relationship: 'Spouse',
      accessLevel: 'View Only'
  });

  const L = {
      age_yrs: language === 'es' ? 'AÑOS' : 'YRS',
      care_upper: language === 'es' ? 'CUIDADO' : 'CARE',
      onboarding_link: language === 'es' ? 'Enlace Alta' : 'Onboarding Link',
      link_copied: language === 'es' ? 'Enlace Copiado' : 'Link Copied',
      contact_details: language === 'es' ? 'Detalles de Contacto' : 'Contact Details',
      phone: language === 'es' ? 'Teléfono' : 'Phone Number',
      address: language === 'es' ? 'Dirección Residencial' : 'Residential Address',
      loc_analysis: language === 'es' ? 'Análisis de Ubicación' : 'Location Analysis',
      clinical_intel: language === 'es' ? 'Inteligencia Clínica' : 'Clinical Intelligence',
      real_time: language === 'es' ? 'Síntesis médica en tiempo real' : 'Real-time medical synthesis & safety analysis',
      refresh_brief: language === 'es' ? 'Actualizar Resumen' : 'Refresh Brief',
      synthesize: language === 'es' ? 'Sintetizar Contexto de Cuidado' : 'Synthesize Care Context',
      authorized_family: language === 'es' ? 'Acceso Familiar Autorizado' : 'Authorized Family Portal Access',
      add_member: language === 'es' ? 'Añadir Miembro Autorizado' : 'Add Authorized Member',
      no_family: language === 'es' ? 'Sin familiares autorizados' : 'No family members authorized',
      member_desc: language === 'es' ? 'Los miembros autorizados pueden ver actualizaciones y el calendario.' : 'Authorized members can log in to view clinical updates and schedule changes.',
      diagnosed: language === 'es' ? 'Condiciones Diagnosticadas' : 'Diagnosed Conditions',
      meds: language === 'es' ? 'Medicación Activa' : 'Active Medications',
      view_cal: language === 'es' ? 'Ver Calendario' : 'View Calendar',
      assigned: language === 'es' ? 'Asignado' : 'Assigned',
      new_auth: language === 'es' ? 'Nueva Autorización Familiar' : 'New Family Authorization',
      access_ctrl: language === 'es' ? 'Control de Acceso' : 'Access Control',
      access_desc: language === 'es' ? 'Recibirán una invitación para crear sus propias credenciales seguras.' : 'Authorized family members will receive an invite to create their own secure dashboard credentials linked to this patient.'
  };

  useEffect(() => {
      setEditedClient({ 
        ...client,
        careRequirement: client.careRequirement || { serviceType: 'Visit', weeklyPattern: [], startDate: new Date().toISOString().split('T')[0] },
        medications: client.medications || [],
        medicalConditions: client.medicalConditions || [],
        recentNotes: client.recentNotes || []
      });
      const updateShifts = () => {
          const shifts = shiftService.getShiftsForClient(client.id);
          setClientShifts(shifts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      };
      updateShifts(); 
      const unsubscribe = shiftService.subscribe(updateShifts);
      return () => unsubscribe();
  }, [client.id, client]);

  useEffect(() => {
      if (activeTab === 'messages') {
          loadClientConversation();
      }
  }, [activeTab, client.id]);

  const loadClientConversation = async () => {
      try {
          const allConvos = await api.messages.listConversations('client');
          const found = allConvos.find(c => c.clientId === client.id);
          if (found) {
              setClientConversation(found);
          } else {
              const newConvo = await api.messages.createConversation({
                  type: 'CLIENT',
                  title: `${client.firstName} ${client.lastName} (Thread)`,
                  clientId: client.id,
                  participantIds: []
              });
              setClientConversation(newConvo);
          }
      } catch (e) {
          console.error("Failed to load conversation", e);
      }
  };

  const handleCopyOnboardingLink = () => {
      const link = `${window.location.origin}/#/onboarding/${client.id}`;
      navigator.clipboard.writeText(link);
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
  };

  const handleSaveChanges = async () => {
    try {
        await api.clients.update(client.id, editedClient);
        if (onUpdate) onUpdate(editedClient);
        setIsEditing(false);
    } catch (e) {
        alert("Failed to save changes.");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const note: CareNote = {
        id: `note_${Date.now()}`,
        date: new Date().toISOString(),
        category: newNote.category as CareNoteCategory,
        content: newNote.content || '',
        isFlagged: !!newNote.isFlagged,
        createdBy: 'Admin'
    };
    const updated = { ...client, recentNotes: [note, ...(client.recentNotes || [])] };
    if (onUpdate) onUpdate(updated);
    setIsNoteModalOpen(false);
    setNewNote({ category: 'Clinical', content: '', isFlagged: false });
  };

  const handleAddShift = async (e: React.FormEvent) => {
    e.preventDefault();
    const shift: Shift = {
        ...newShift,
        id: `sh_${Date.now()}`,
        clientId: client.id,
        auditLog: []
    } as Shift;
    
    const user = JSON.parse(localStorage.getItem('angels_platform_user') || '{}');
    shiftService.upsertShift(shift, user);
    setIsShiftModalOpen(false);
  };

  const handleWeeklyPatternUpdate = (day: string, field: keyof CareSlot, value: any) => {
    const pattern = editedClient.careRequirement?.weeklyPattern || [];
    const updatedPattern = pattern.map(slot => {
        if (slot.day === day) return { ...slot, [field]: value };
        return slot;
    });
    setEditedClient({ ...editedClient, careRequirement: { ...editedClient.careRequirement!, weeklyPattern: updatedPattern } });
  };

  const calculateTotalWeeklyHours = (pattern: CareSlot[] | undefined) => {
      if (!pattern) return 0;
      return pattern.reduce((acc, slot) => {
          if (!slot || !slot.isActive) return acc;
          const start = new Date(`1970-01-01T${slot.startTime}:00`);
          const end = new Date(`1970-01-01T${slot.endTime}:00`);
          const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          return acc + (diff > 0 ? diff : diff + 24); 
      }, 0);
  };

  const totalWeeklyHours = useMemo(() => calculateTotalWeeklyHours(editedClient.careRequirement?.weeklyPattern), [editedClient.careRequirement?.weeklyPattern]);

  const handleAddFamilyMember = (e: React.FormEvent) => {
      e.preventDefault();
      const member: FamilyMemberAccess = {
          id: `fam_${Date.now()}`,
          userId: `u_fam_${Date.now()}`,
          name: newFamilyMember.name || '',
          email: newFamilyMember.email || '',
          relationship: (newFamilyMember.relationship || 'Relative') as FamilyMemberAccess['relationship'],
          accessLevel: (newFamilyMember.accessLevel || 'View Only') as any
      };
      
      const updatedClient = {
          ...client,
          familyAccess: [...(client.familyAccess || []), member]
      };
      
      if (onUpdate) onUpdate(updatedClient);
      setIsFamilyModalOpen(false);
      setNewFamilyMember({ name: '', email: '', relationship: 'Spouse', accessLevel: 'View Only' });
  };

  const [nearbyPlaces, setNearbyPlaces] = useState<string>('');
  const [isMapsLoading, setIsMapsLoading] = useState(false);

  const handleAiAnalysis = async () => { 
      setIsAiLoading(true); 
      const result = await geminiService.generateCarePlanSummary(client, language); 
      setAiSummary(result); 
      setIsAiLoading(false); 
  };
  
  const handleMapsCheck = async () => { 
    setIsMapsLoading(true); 
    const result = await geminiService.findNearbyMedicalFacilities((client.address || '') + ", " + (client.city || ''), language); 
    setNearbyPlaces(result); 
    setIsMapsLoading(false); 
  };
  
  const calculateAge = (dob: string) => { 
      if (!dob) return '?';
      const today = new Date(); 
      const birthDate = new Date(dob); 
      let age = today.getFullYear() - birthDate.getFullYear(); 
      const m = today.getMonth() - birthDate.getMonth(); 
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; } return age; 
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
      { id: 'overview', label: t('staff.tab.overview'), icon: User },
      { id: 'clinical', label: t('admission.step.clinical'), icon: Stethoscope },
      { id: 'care_plan', label: t('clients.tab.care_plan'), icon: ClipboardList },
      { id: 'schedule', label: t('staff.tab.schedule'), icon: Calendar },
      { id: 'messages', label: t('nav.messages'), icon: MessageSquare },
      { id: 'notes', label: t('clients.tab.notes'), icon: StickyNote },
      { id: 'billing', label: t('nav.billing'), icon: CreditCard },
      { id: 'documents', label: t('nav.documents'), icon: FileText },
      { id: 'family', label: t('clients.tab.family'), icon: Users },
  ];

  const editInputClasses = "w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold focus:ring-2 focus:ring-red-500/20 outline-none";
  const labelClasses = "text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 ml-1";

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden animate-in fade-in duration-500">
        {/* PROFILE HEADER */}
        <div className="bg-white border-b border-slate-200 shrink-0 z-10 sticky top-0 px-6 md:px-10 pt-6 md:pt-10 pb-4 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-6">
                <div className="flex items-center gap-6 w-full">
                    <div className="relative group shrink-0">
                        <div className="h-20 w-20 rounded-[2rem] bg-red-100 flex items-center justify-center text-red-600 text-3xl font-bold border-4 border-white shadow-xl shadow-red-100/50">
                            {(client.firstName || '?')[0]}{(client.lastName || '')[0]}
                        </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                        {isEditing ? (
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className={labelClasses}>First Name</label>
                                    <input className={editInputClasses} value={editedClient.firstName} onChange={e => setEditedClient({...editedClient, firstName: e.target.value})} />
                                </div>
                                <div className="flex-1">
                                    <label className={labelClasses}>Last Name</label>
                                    <input className={editInputClasses} value={editedClient.lastName} onChange={e => setEditedClient({...editedClient, lastName: e.target.value})} />
                                </div>
                            </div>
                        ) : (
                            <h2 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight truncate">{client.firstName} {client.lastName}</h2>
                        )}
                        
                        <div className="flex flex-wrap items-center text-slate-400 text-xs font-bold gap-x-4 gap-y-1 mt-2 uppercase tracking-widest">
                            {isEditing ? (
                                <>
                                    <div className="w-32">
                                        <label className={labelClasses}>City</label>
                                        <input className={editInputClasses} value={editedClient.city} onChange={e => setEditedClient({...editedClient, city: e.target.value})} />
                                    </div>
                                    <div className="w-32">
                                        <label className={labelClasses}>Region</label>
                                        <select className={editInputClasses} value={editedClient.region} onChange={e => setEditedClient({...editedClient, region: e.target.value as Region})}>
                                            <option value="Costa del Sol">Costa del Sol</option>
                                            <option value="Costa Blanca">Costa Blanca</option>
                                            <option value="Costa Almeria">Costa Almeria</option>
                                            <option value="Costa Calida">Costa Calida</option>
                                        </select>
                                    </div>
                                    <div className="w-32">
                                        <label className={labelClasses}>DOB</label>
                                        <input type="date" className={editInputClasses} value={editedClient.dob} onChange={e => setEditedClient({...editedClient, dob: e.target.value})} />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span className="flex items-center"><MapPin size={12} className="mr-1.5 text-red-500" /> {client.city || 'Location Pending'}</span>
                                    {client.dob && <span className="flex items-center"><Calendar size={12} className="mr-1.5 text-blue-500" /> {calculateAge(client.dob)} {L.age_yrs}</span>}
                                    <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{client.careLevel || 'Pending'} {L.care_upper}</span>
                                    <span className={`px-1.5 py-0.5 rounded border ${client.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-purple-50 text-purple-700 border-purple-100'}`}>{client.status || 'Lead'}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                    {isEditing ? (
                        <>
                            <button onClick={handleSaveChanges} className="flex items-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg active:scale-95">
                                <Save size={14} className="mr-2" /> Save Changes
                            </button>
                            <button onClick={() => setIsEditing(false)} className="flex items-center px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm">
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <button 
                                onClick={handleCopyOnboardingLink}
                                className={`flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 ${copying ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                            >
                                {copying ? <CheckCircle2 size={14} className="mr-2" /> : <Link2 size={14} className="mr-2" />}
                                {copying ? L.link_copied : L.onboarding_link}
                            </button>
                            <button onClick={() => setIsEditing(true)} className="flex items-center px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95">
                                <Edit size={14} className="mr-2" /> {t('common.edit')}
                            </button>
                            <button onClick={onClose} className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"><X size={24} /></button>
                        </>
                    )}
                </div>
            </div>

            <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => (
                <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as TabType)} 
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

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 custom-scrollbar">
            {activeTab === 'care_plan' && (
                <div className="max-w-5xl animate-in slide-in-from-bottom-2 duration-500 space-y-10 pb-20">
                    <div className="flex justify-between items-end">
                        <div>
                            <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Professional Care Requirement</h3>
                            <p className="text-slate-500 text-sm mt-1">Configure the clinical service pattern to synchronize with the regional rota.</p>
                        </div>
                        {!isEditing && (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="bg-slate-950 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:bg-red-600 transition-all flex items-center gap-3 active:scale-95"
                            >
                                <Edit size={16} /> Modify Master Rota Pattern
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        {/* Weekly Pattern Editor */}
                        <div className="xl:col-span-2 space-y-6">
                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                        <Calendar size={14} className="text-red-500" /> Recurring Weekly Pattern
                                    </h4>
                                    <div className="text-xs font-black text-slate-900 uppercase tracking-widest">{totalWeeklyHours.toFixed(1)} hrs/week</div>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {(editedClient.careRequirement?.weeklyPattern || []).map((slot, idx) => (
                                        <div key={slot.day} className={`p-6 flex items-center gap-8 transition-all ${slot.isActive ? 'bg-white' : 'bg-slate-50 opacity-50'}`}>
                                            <div className="w-24 shrink-0">
                                                <div className="flex items-center gap-3">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={slot.isActive} 
                                                        disabled={!isEditing}
                                                        onChange={e => handleWeeklyPatternUpdate(slot.day, 'isActive', e.target.checked)}
                                                        className="w-5 h-5 rounded-lg text-red-600 focus:ring-red-500 border-slate-300"
                                                    />
                                                    <span className={`text-xs font-black uppercase tracking-widest ${slot.isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                                                        {slot.day.slice(0, 3)}
                                                    </span>
                                                </div>
                                            </div>

                                            {slot.isActive ? (
                                                <div className="flex-1 flex items-center gap-4 animate-in fade-in slide-in-from-left-2">
                                                    <div className="flex-1">
                                                        <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">Start Time</label>
                                                        <input 
                                                            type="time" 
                                                            disabled={!isEditing}
                                                            className={`w-full p-2 bg-slate-50 border rounded-lg text-xs font-black font-mono transition-all ${isEditing ? 'border-slate-200 focus:border-red-500 focus:bg-white' : 'border-transparent'}`}
                                                            value={slot.startTime} 
                                                            onChange={e => handleWeeklyPatternUpdate(slot.day, 'startTime', e.target.value)} 
                                                        />
                                                    </div>
                                                    <ChevronRight size={14} className="text-slate-200 mt-4" />
                                                    <div className="flex-1">
                                                        <label className="text-[8px] font-black text-slate-400 uppercase block mb-1">End Time</label>
                                                        <input 
                                                            type="time" 
                                                            disabled={!isEditing}
                                                            className={`w-full p-2 bg-slate-50 border rounded-lg text-xs font-black font-mono transition-all ${isEditing ? 'border-slate-200 focus:border-red-500 focus:bg-white' : 'border-transparent'}`}
                                                            value={slot.endTime} 
                                                            onChange={e => handleWeeklyPatternUpdate(slot.day, 'endTime', e.target.value)} 
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex-1 text-[10px] font-bold text-slate-300 uppercase tracking-widest">No Care Scheduled</div>
                                            )}
                                        </div>
                                    ))}
                                    {(!editedClient.careRequirement?.weeklyPattern || editedClient.careRequirement.weeklyPattern.length === 0) && (
                                        <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                                            No active schedule configuration.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Summary & Activation */}
                        <div className="space-y-8">
                            <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform"><Briefcase size={140} /></div>
                                <div className="relative z-10 space-y-8">
                                    <div>
                                        <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Activation Log</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className={labelClasses}>Contract Start Date</label>
                                                {isEditing ? (
                                                    <input 
                                                        type="date" 
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-black text-white outline-none focus:border-red-500"
                                                        value={editedClient.careRequirement?.startDate || ''}
                                                        onChange={e => setEditedClient({...editedClient, careRequirement: { ...(editedClient.careRequirement || { serviceType: 'Visit', weeklyPattern: [], startDate: '' }), startDate: e.target.value }})}
                                                    />
                                                ) : (
                                                    <p className="text-lg font-black tracking-tight">{client.careRequirement?.startDate ? new Date(client.careRequirement.startDate).toLocaleDateString() : 'Unscheduled'}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className={labelClasses}>Master Service Type</label>
                                                {isEditing ? (
                                                    <select 
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-black text-white outline-none focus:border-red-500 appearance-none"
                                                        value={editedClient.careRequirement?.serviceType || 'Visit'}
                                                        onChange={e => setEditedClient({...editedClient, careRequirement: { ...(editedClient.careRequirement || { serviceType: 'Visit', weeklyPattern: [], startDate: '' }), serviceType: e.target.value as any }})}
                                                    >
                                                        <option value="Visit">Standard Home Visit</option>
                                                        <option value="Night Shift">Overnight Care</option>
                                                        <option value="Live-in">Live-in Residence</option>
                                                        <option value="Nursing Procedure">Nursing / Clinical Procedure</option>
                                                    </select>
                                                ) : (
                                                    <p className="text-lg font-black tracking-tight text-red-500">{client.careRequirement?.serviceType || 'Not Defined'}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-white/10">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">Regional Impact</p>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-4xl font-black tracking-tighter leading-none">{totalWeeklyHours.toFixed(1)}</p>
                                                <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">Rota Hours/Week</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xl font-black tracking-tighter leading-none text-emerald-400">€{(totalWeeklyHours * 35).toLocaleString()}</p>
                                                <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">Est. Weekly Rev</p>
                                            </div>
                                        </div>
                                    </div>

                                    {isEditing && (
                                        <button 
                                            onClick={handleSaveChanges}
                                            className="w-full bg-red-600 hover:bg-white hover:text-red-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3"
                                        >
                                            <Save size={18} /> Update Regional Roster
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Shield size={14} className="text-emerald-500" /> Clinical Logic
                                </h4>
                                <p className="text-xs text-slate-500 leading-loose font-medium">The weekly pattern defined here automatically populates the regional "Auto-Draft" rota. Any unassigned slots within these windows will trigger a critical unassigned shift alert on the Dashboard.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'notes' && (
                <div className="max-w-4xl animate-in slide-in-from-bottom-2 duration-500 space-y-10">
                    <div className="flex justify-between items-end">
                        <div>
                            <h3 className="text-3xl font-bold text-slate-900 tracking-tight">Clinical Interaction Log</h3>
                            <p className="text-slate-500 text-sm mt-1">Audit-ready timeline of clinical events and general patient updates.</p>
                        </div>
                        <button 
                            onClick={() => setIsNoteModalOpen(true)}
                            className="bg-slate-950 text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-2xl active:scale-95 flex items-center group"
                        >
                            <Plus size={18} className="mr-2 group-hover:rotate-90 transition-transform" /> New Clinical Entry
                        </button>
                    </div>

                    <div className="relative space-y-6">
                        <div className="absolute left-10 top-0 bottom-0 w-1 bg-slate-100 -z-10 rounded-full"></div>
                        {(client.recentNotes || []).length > 0 ? (client.recentNotes || []).map((note, i) => (
                            <div key={note.id || i} className="flex gap-8 group">
                                <div className={`w-20 h-20 rounded-[2rem] shrink-0 shadow-lg border-4 border-white flex flex-col items-center justify-center transition-transform group-hover:scale-105 ${
                                    note.category === 'Clinical' ? 'bg-emerald-600 text-white' : 
                                    note.category === 'Emergency' ? 'bg-red-600 text-white' : 
                                    'bg-slate-100 text-slate-400'
                                }`}>
                                    <span className="text-[10px] font-black uppercase opacity-60 leading-none mb-1">{new Date(note.date).toLocaleDateString('en-GB', {month:'short'})}</span>
                                    <span className="text-2xl font-black leading-none">{new Date(note.date).getDate()}</span>
                                </div>
                                <div className={`flex-1 p-8 rounded-[2.5rem] bg-white border-2 border-slate-100 shadow-sm transition-all group-hover:shadow-xl group-hover:border-red-100 relative ${note.isFlagged ? 'ring-2 ring-red-500 border-red-500' : ''}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md border ${
                                                    note.category === 'Clinical' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                                    note.category === 'Emergency' ? 'bg-red-50 text-red-700 border-red-200' : 
                                                    'bg-slate-50 text-slate-500 border-slate-100'
                                                }`}>{note.category}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(note.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {note.isFlagged && <Flag size={14} className="text-red-500 fill-current" />}
                                            <button className="text-slate-300 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                                        </div>
                                    </div>
                                    <p className="text-slate-700 font-medium leading-relaxed italic">"{note.content}"</p>
                                    <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        <span>Entered by: {note.createdBy || 'Lead Nurse'}</span>
                                        <div className="flex gap-4">
                                            <button className="hover:text-slate-900 transition-colors">Audit Detail</button>
                                            <button className="hover:text-slate-900 transition-colors">Reply</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                                <StickyNote size={48} className="text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No clinical logs found</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'schedule' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2 max-w-5xl">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Rota Management</h4>
                            <h3 className="text-xl font-bold text-slate-900">Patient Visit Calendar</h3>
                        </div>
                        <button 
                            onClick={() => setIsShiftModalOpen(true)}
                            className="bg-slate-950 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg active:scale-95 flex items-center group"
                        >
                            <CalendarPlus size={16} className="mr-2 group-hover:rotate-12 transition-transform" /> Add Scheduled Visit
                        </button>
                    </div>
                    <div className="divide-y divide-slate-50 overflow-y-auto max-h-[600px] custom-scrollbar">
                        {clientShifts.length > 0 ? clientShifts.map(shift => (
                            <div key={shift.id} className="p-8 flex items-center hover:bg-red-50/30 transition-all group">
                                <div className="w-20 text-center mr-10 border-r border-slate-100 py-2">
                                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">{new Date(shift.date).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {weekday:'short'})}</div>
                                    <div className="text-3xl font-black text-slate-900 leading-none">{new Date(shift.date).getDate()}</div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Clock size={16} className="text-red-500" />
                                        <span className="font-black text-slate-800 text-lg font-mono tracking-tight">{shift.startTime} - {shift.endTime}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-black uppercase text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0 border border-slate-200">{shift.type}</span>
                                        <div className="flex items-center gap-2 truncate">
                                            <div className="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center text-[9px] font-black text-white">{mockStaff.find(s => s.id === shift.staffId)?.firstName?.[0] || '?'}</div>
                                            <span className="text-xs text-slate-500 font-bold truncate">{L.assigned}: {mockStaff.find(s => s.id === shift.staffId)?.firstName || 'Lead Nurse Review'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 ml-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 shadow-sm transition-all"><Edit size={18}/></button>
                                    <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 shadow-sm transition-all"><Trash2 size={18}/></button>
                                </div>
                            </div>
                        )) : (
                            <div className="py-32 text-center text-slate-300">
                                <Calendar size={56} className="mx-auto mb-4 opacity-10" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em]">No care visits scheduled</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* CLINICAL TAB - DIAGNOSIS & MEDS */}
            {activeTab === 'clinical' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-2 duration-500 max-w-5xl">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10">
                        <div className="flex justify-between items-center mb-10 border-b border-slate-50 pb-6">
                            <h4 className="text-lg font-bold text-slate-900 flex items-center"><Activity size={22} className="mr-3 text-red-500" /> {L.diagnosed}</h4>
                            <button className="px-4 py-2 bg-slate-950 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-600 transition-all active:scale-95 shadow-lg">+ New Entry</button>
                        </div>
                        <div className="space-y-4">
                            {(client.medicalConditions || []).map((cond, i) => (
                                <div key={i} className="flex justify-between items-center p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100 hover:border-red-200 hover:bg-white hover:shadow-md transition-all group">
                                    <span className="font-bold text-slate-800 text-sm tracking-tight">{cond.name}</span>
                                    <div className="flex items-center gap-4">
                                        <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border shadow-sm ${cond.status === 'Active' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{cond.status}</span>
                                        <button className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
                                    </div>
                                </div>
                            ))}
                            {(!client.medicalConditions || client.medicalConditions.length === 0) && (
                                <p className="text-center py-10 text-slate-400 font-bold uppercase tracking-widest text-[10px]">No medical history registered</p>
                            )}
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10">
                        <div className="flex justify-between items-center mb-10 border-b border-slate-50 pb-6">
                            <h4 className="text-lg font-bold text-slate-900 flex items-center"><Pill size={22} className="mr-3 text-blue-500" /> {L.meds}</h4>
                            <button className="px-4 py-2 bg-slate-950 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 transition-all active:scale-95 shadow-lg">+ New RX</button>
                        </div>
                        <div className="space-y-4">
                            {(client.medications || []).map((med, i) => (
                                <div key={i} className="flex justify-between items-center p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100 hover:border-blue-200 hover:bg-white hover:shadow-md transition-all group">
                                    <div className="min-w-0">
                                        <div className="font-bold text-slate-800 text-sm tracking-tight truncate">{med.name}</div>
                                        <div className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">{med.dosage} • {med.frequency}</div>
                                    </div>
                                    <div className="flex items-center gap-4 shrink-0">
                                        {med.active && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>}
                                        <button className="text-slate-300 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100"><Edit size={16}/></button>
                                    </div>
                                </div>
                            ))}
                            {(!client.medications || client.medications.length === 0) && (
                                <p className="text-center py-10 text-slate-400 font-bold uppercase tracking-widest text-[10px]">No active prescriptions</p>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-200 shadow-sm p-10">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 flex items-center"><Stethoscope size={20} className="mr-3 text-indigo-500" /> General Practitioner & Clinical Liaisons</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                            <div className="space-y-1">
                                <label className={labelClasses}>GP Registered Name</label>
                                {isEditing ? <input className={editInputClasses} value={editedClient.gpName} onChange={e => setEditedClient({...editedClient, gpName: e.target.value})} /> : <p className="text-base font-bold text-slate-800">{client.gpName || 'Not Registered'}</p>}
                            </div>
                            <div className="space-y-1">
                                <label className={labelClasses}>Clinical Facility / Clinic</label>
                                {isEditing ? <input className={editInputClasses} value={editedClient.gpClinic} onChange={e => setEditedClient({...editedClient, gpClinic: e.target.value})} /> : <p className="text-base font-bold text-slate-800">{client.gpClinic || 'N/A'}</p>}
                            </div>
                            <div className="space-y-1">
                                <label className={labelClasses}>Primary Medical Contact</label>
                                {isEditing ? <input className={editInputClasses} value={editedClient.gpPhone} onChange={e => setEditedClient({...editedClient, gpPhone: e.target.value})} /> : <p className="text-base font-bold text-slate-800 font-mono tracking-tight">{client.gpPhone || 'N/A'}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* OTHER TABS (OVERVIEW, BILLING, FAMILY, MESSAGES, DOCUMENTS) */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-in slide-in-from-bottom-2 duration-500">
                    <div className="space-y-8 xl:col-span-1">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><User size={16} className="mr-2 text-red-500" /> {t('clients.contact')}</h3>
                            <div className="space-y-6">
                                <div>
                                    <label className={labelClasses}>{L.phone}</label>
                                    {isEditing ? (
                                        <input className={editInputClasses} value={editedClient.phone} onChange={e => setEditedClient({...editedClient, phone: e.target.value})} />
                                    ) : (
                                        <p className="text-sm font-bold text-slate-800">{client.phone || t('common.none')}</p>
                                    )}
                                </div>
                                <div>
                                    <label className={labelClasses}>Primary Email</label>
                                    {isEditing ? (
                                        <input className={editInputClasses} value={editedClient.email} onChange={e => setEditedClient({...editedClient, email: e.target.value})} />
                                    ) : (
                                        <p className="text-sm font-bold text-slate-800">{client.email || t('common.none')}</p>
                                    )}
                                </div>
                                <div>
                                    <label className={labelClasses}>{L.address}</label>
                                    {isEditing ? (
                                        <textarea className={`${editInputClasses} h-20 resize-none`} value={editedClient.address} onChange={e => setEditedClient({...editedClient, address: e.target.value})} />
                                    ) : (
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">{client.address || t('common.none')}, {client.city || ''}</p>
                                    )}
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClasses}>Postal Code</label>
                                        {isEditing ? (
                                            <input className={editInputClasses} value={editedClient.postalCode} onChange={e => setEditedClient({...editedClient, postalCode: e.target.value})} />
                                        ) : (
                                            <p className="text-sm font-bold text-slate-800">{client.postalCode || 'N/A'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Nationality</label>
                                        {isEditing ? (
                                            <input className={editInputClasses} value={editedClient.nationality} onChange={e => setEditedClient({...editedClient, nationality: e.target.value})} />
                                        ) : (
                                            <p className="text-sm font-bold text-slate-800">{client.nationality || 'N/A'}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-50">
                                    <button onClick={handleMapsCheck} disabled={isMapsLoading} className="w-full bg-slate-900 text-white px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center transition-all hover:bg-red-600 active:scale-95 shadow-lg shadow-slate-200">
                                        {isMapsLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Map size={14} className="mr-2" />} {L.loc_analysis}
                                    </button>
                                    {nearbyPlaces && <div className="mt-4 bg-slate-50 p-4 rounded-xl text-xs text-slate-600 border border-slate-200 whitespace-pre-wrap leading-relaxed shadow-inner">{nearbyPlaces}</div>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><Key size={16} className="mr-2 text-amber-500" /> Security & Access</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className={labelClasses}>Key Safe Code</label>
                                    {isEditing ? (
                                        <input className="w-full bg-amber-50 border border-amber-200 rounded-lg p-2 text-lg font-mono font-bold tracking-widest text-amber-900" value={editedClient.keySafeCode} onChange={e => setEditedClient({...editedClient, keySafeCode: e.target.value})} />
                                    ) : (
                                        <p className="text-lg font-mono font-bold tracking-widest text-amber-600 bg-amber-50 px-4 py-2 rounded-lg inline-block border border-amber-100">{client.keySafeCode || 'NONE'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className={labelClasses}>Access Instructions</label>
                                    {isEditing ? (
                                        <textarea className={`${editInputClasses} h-20 resize-none`} value={editedClient.accessInstructions} onChange={e => setEditedClient({...editedClient, accessInstructions: e.target.value})} />
                                    ) : (
                                        <p className="text-xs text-slate-500 italic leading-relaxed">{client.accessInstructions || 'No specific instructions provided.'}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="xl:col-span-2 space-y-8">
                        {/* Clinical Intel Block */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-purple-100 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform"><BrainCircuit size={120} className="text-purple-600" /></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-8 border-b border-slate-50 pb-6">
                                    <div><h3 className="font-bold text-xl text-slate-800 flex items-center"><Sparkles size={20} className="mr-2 text-purple-600" /> {L.clinical_intel}</h3><p className="text-xs text-slate-500 mt-1">{L.real_time}</p></div>
                                    {aiSummary && (
                                        <button onClick={handleAiAnalysis} disabled={isAiLoading} className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-purple-600 flex items-center gap-2 transition-colors">
                                            <RefreshCw size={12} className={isAiLoading ? 'animate-spin' : ''} /> {L.refresh_brief}
                                        </button>
                                    )}
                                </div>
                                
                                {!aiSummary ? (
                                    <div className="text-center py-12 bg-slate-50/50 rounded-[2rem] border border-slate-200 border-dashed flex flex-col items-center">
                                        <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-4 shadow-inner"><Activity size={28}/></div>
                                        <p className="text-sm font-medium text-slate-500 mb-6 max-w-md text-center px-4">Generate a secure clinical synthesis based on recent notes, active medications, and localized medical history.</p>
                                        <button onClick={handleAiAnalysis} disabled={isAiLoading} className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all shadow-xl shadow-purple-100 flex items-center group active:scale-95">
                                            {isAiLoading ? <Loader2 className="animate-spin mr-3 h-4 w-4" /> : <BrainCircuit className="mr-3 h-4 w-4 group-hover:rotate-12 transition-transform" />}
                                            {L.synthesize}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-purple-50/30 rounded-2xl p-6 md:p-8 border border-purple-100 animate-in fade-in duration-500">
                                        <FormattedClinicalText text={aiSummary} />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Clinical Status */}
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><Activity size={18} className="mr-2 text-red-500" /> Administrative Clinical Profile</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className={labelClasses}>Primary Condition</label>
                                    {isEditing ? (
                                        <input className={editInputClasses} value={editedClient.primaryCondition} onChange={e => setEditedClient({...editedClient, primaryCondition: e.target.value})} />
                                    ) : (
                                        <p className="text-sm font-bold text-slate-800">{client.primaryCondition || 'Condition Pending'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className={labelClasses}>Care Level</label>
                                    {isEditing ? (
                                        <select className={editInputClasses} value={editedClient.careLevel} onChange={e => setEditedClient({...editedClient, careLevel: e.target.value as Client['careLevel']})}>
                                            <option value="Low">Low (Companionship)</option>
                                            <option value="Medium">Medium (Personal Care)</option>
                                            <option value="High">High (Nursing/Dementia)</option>
                                        </select>
                                    ) : (
                                        <p className="text-sm font-bold text-slate-800">{client.careLevel || 'Pending Evaluation'}</p>
                                    )}
                                </div>
                                <div className="md:col-span-2">
                                    <div className={`p-4 rounded-xl border ${client.dnrStatus ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-bold text-slate-700 uppercase tracking-widest">{t('clients.form.dnr')}</p>
                                                <p className="text-[10px] text-slate-500 mt-1">Legally binding resuscitation policy.</p>
                                            </div>
                                            {isEditing ? (
                                                <input type="checkbox" className="w-6 h-6 text-red-600 rounded-lg focus:ring-red-500" checked={editedClient.dnrStatus} onChange={e => setEditedClient({...editedClient, dnrStatus: e.target.checked})} />
                                            ) : (
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${client.dnrStatus ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                                                    {client.dnrStatus ? 'ACTIVE DNR' : 'NONE'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'billing' && (
                <div className="max-w-5xl space-y-8 animate-in slide-in-from-bottom-2 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Financial Context</h4>
                            <div className="space-y-6">
                                <div>
                                    <label className={labelClasses}>Billing Type</label>
                                    {isEditing ? (
                                        <div className="grid grid-cols-3 gap-2 mt-2">
                                            {['Private', 'Insurance', 'Subsidized'].map(type => (
                                                <button 
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setEditedClient({...editedClient, billingType: type as any})}
                                                    className={`p-2 rounded-lg border-2 text-[9px] font-black uppercase tracking-widest transition-all ${editedClient.billingType === type ? 'bg-slate-950 text-white border-slate-900 shadow-md' : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'}`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-black uppercase tracking-widest text-slate-600">{client.billingType || 'Private'}</span>
                                            <ShieldCheck size={14} className="text-emerald-500" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Invoicing Identity (NIE/CIF)</p>
                                    {isEditing ? (
                                        <input className={`${editInputClasses} mt-2`} value={editedClient.nie} onChange={e => setEditedClient({...editedClient, nie: e.target.value})} />
                                    ) : (
                                        <p className="text-sm font-bold text-slate-800 mt-1 uppercase">{client.nie || 'Pending Registration'}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden flex flex-col justify-between h-full">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><DollarSign size={100}/></div>
                            <div className="relative z-10">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">Settlement Balance</p>
                                <div className="text-4xl font-black tracking-tighter">€0.00</div>
                                <p className="text-[9px] font-bold text-emerald-400 uppercase mt-2">All accounts settled</p>
                            </div>
                            <button className="relative z-10 w-full bg-white/10 hover:bg-white/20 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all mt-8">View Transaction History</button>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Recent Invoices</h4>
                            <button className="text-[10px] font-bold text-red-600 uppercase tracking-widest hover:underline">+ Generate New</button>
                        </div>
                        <div className="p-12 text-center text-slate-300 opacity-50 flex flex-col items-center">
                            <FileDigit size={32} className="mb-2" />
                            <p className="text-[10px] font-black uppercase tracking-widest">No historic billing data</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'family' && (
                <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500 max-w-5xl mx-auto">
                    <div className="flex justify-between items-end">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">{L.authorized_family}</h3>
                            <p className="text-sm text-slate-500 mt-1">Manage family members and their level of visibility into the clinical profile.</p>
                        </div>
                        <button 
                            onClick={() => setIsFamilyModalOpen(true)}
                            className="bg-slate-950 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-slate-200 active:scale-95 flex items-center"
                        >
                            <UserPlus size={16} className="mr-2" /> {L.add_member}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {(client.familyAccess || []).length > 0 ? (client.familyAccess || []).map(fam => (
                            <div key={fam.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                <div className="flex items-center gap-5 relative z-10">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-red-50 group-hover:text-red-600 transition-colors">
                                        <User size={24} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-slate-800 truncate">{fam.name}</h4>
                                            <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter">{fam.relationship}</span>
                                        </div>
                                        <p className="text-xs text-slate-400 font-medium truncate mt-0.5">{fam.email}</p>
                                        <div className="flex items-center gap-3 mt-3">
                                            <span className={`text-[9px] px-2 py-0.5 rounded border font-black uppercase tracking-widest ${
                                                fam.accessLevel === 'Full Access' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                                            }`}>
                                                {fam.accessLevel}
                                            </span>
                                        </div>
                                    </div>
                                    <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                                        <Settings size={18} />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="md:col-span-2 py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                                <Users size={48} className="text-slate-200 mb-4" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{L.no_family}</p>
                                <p className="text-slate-300 text-xs mt-1 max-w-xs leading-relaxed">{L.member_desc}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'messages' && (
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden h-[700px] flex flex-col animate-in fade-in duration-500 max-w-5xl mx-auto">
                    {clientConversation ? (
                        <ChatWindow conversation={clientConversation} />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-50/50">
                            <Loader2 className="animate-spin mb-4 text-red-500" size={32} />
                            <p className="text-[10px] font-bold uppercase tracking-widest">Initializing Secure Thread...</p>
                        </div>
                    )}
                </div>
            )}
        </div>

        {/* CLINICAL NOTE MODAL */}
        <Modal isOpen={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)} title="New Clinical Entry">
            <form onSubmit={handleAddNote} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClasses}>Category</label>
                        <select className={editInputClasses} value={newNote.category} onChange={e => setNewNote({...newNote, category: e.target.value as any})}>
                            <option value="Clinical">Clinical</option>
                            <option value="General">General</option>
                            <option value="Emergency">Emergency</option>
                            <option value="Administrative">Administrative</option>
                        </select>
                    </div>
                    <div className="flex items-center justify-center pt-6">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-red-600 focus:ring-red-500" checked={newNote.isFlagged} onChange={e => setNewNote({...newNote, isFlagged: e.target.checked})} />
                            <span className="text-xs font-bold text-slate-600 uppercase tracking-widest group-hover:text-red-600 transition-colors">Flag for Follow-up</span>
                        </label>
                    </div>
                </div>
                <div>
                    <label className={labelClasses}>Observation / Note Content</label>
                    <textarea required className="w-full h-40 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-red-500/5 outline-none resize-none" placeholder="Enter clinical observations, medications administered, or general updates..." value={newNote.content} onChange={e => setNewNote({...newNote, content: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-slate-950 text-white font-bold py-4 rounded-2xl hover:bg-rose-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
                    <Save size={18} /> Commit Entry to Log
                </button>
            </form>
        </Modal>

        {/* QUICK SHIFT MODAL */}
        <Modal isOpen={isShiftModalOpen} onClose={() => setIsShiftModalOpen(false)} title="Add Visit to Rota">
            <form onSubmit={handleAddShift} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClasses}>Date of Visit</label>
                        <input type="date" className={editInputClasses} value={newShift.date} onChange={e => setNewShift({...newShift, date: e.target.value})} required />
                    </div>
                    <div>
                        <label className={labelClasses}>Visit Type</label>
                        <select className={editInputClasses} value={newShift.type} onChange={e => setNewShift({...newShift, type: e.target.value as any})}>
                            <option value="Visit">Standard Visit</option>
                            <option value="Night Shift">Night Shift</option>
                            <option value="Nursing Procedure">Nursing Procedure</option>
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClasses}>Start Time</label>
                        <input type="time" className={editInputClasses} value={newShift.startTime} onChange={e => setNewShift({...newShift, startTime: e.target.value})} required />
                    </div>
                    <div>
                        <label className={labelClasses}>End Time</label>
                        <input type="time" className={editInputClasses} value={newShift.endTime} onChange={e => setNewShift({...newShift, endTime: e.target.value})} required />
                    </div>
                </div>
                <button type="submit" className="w-full bg-slate-950 text-white font-bold py-4 rounded-2xl hover:bg-emerald-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 uppercase tracking-[0.2em] text-[10px]">
                    <CalendarPlus size={18} /> Add to Rota Workbench
                </button>
            </form>
        </Modal>

        {/* FAMILY AUTHORIZATION MODAL */}
        <Modal isOpen={isFamilyModalOpen} onClose={() => setIsFamilyModalOpen(false)} title={L.new_auth}>
            <form onSubmit={handleAddFamilyMember} className="space-y-6 p-2">
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex gap-4">
                    <Shield size={24} className="text-slate-400 shrink-0" />
                    <div>
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-widest">{L.access_ctrl}</p>
                        <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{L.access_desc}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                        <input required className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none transition-all" value={newFamilyMember.name} onChange={e => setNewFamilyMember({...newFamilyMember, name: e.target.value})} placeholder="Sarah Thompson" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                        <input required type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none transition-all" value={newFamilyMember.email} onChange={e => setNewFamilyMember({...newFamilyMember, email: e.target.value})} placeholder="name@example.com" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Relationship</label>
                            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none cursor-pointer" value={newFamilyMember.relationship} onChange={e => setNewFamilyMember({...newFamilyMember, relationship: e.target.value as any})}>
                                <option value="Spouse">Spouse</option>
                                <option value="Child">Child / Dependent</option>
                                <option value="Sibling">Sibling</option>
                                <option value="Legal Rep">Legal Representative</option>
                                <option value="Other">Other Relative</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Access Level</label>
                            <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none cursor-pointer" value={newFamilyMember.accessLevel} onChange={e => setNewFamilyMember({...newFamilyMember, accessLevel: e.target.value as any})}>
                                <option value="View Only">View Only</option>
                                <option value="Clinical Access">Clinical Access</option>
                                <option value="Full Access">Full Access (Inc. Billing)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button type="submit" className="w-full bg-slate-950 text-white font-bold py-4 rounded-2xl hover:bg-red-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
                        <CheckCircle2 size={18} /> Authorize & Send Invitation
                    </button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default ClientProfile;
