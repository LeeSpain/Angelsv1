import React, { useState, useEffect } from 'react';
import { 
  X, Phone, MapPin, Calendar, Shield, Activity, 
  Pill, AlertOctagon, BrainCircuit, HeartPulse,
  User, ClipboardList, Clock, CheckCircle2, File, Stethoscope,
  ChevronRight, StickyNote, Download, Printer,
  AlertCircle, DollarSign, CreditCard, Users, History, 
  UserCheck, Flag, Save, FileText, Upload, Mail, AlertTriangle,
  Zap, Volume2, Map, Edit, Plus, FileSignature, Share2, Eye, EyeOff, Sparkles, Loader2, Trash2, Key,
  Send, CalendarPlus, Archive, Power, ExternalLink, RefreshCw, MessageSquare, ArrowLeft, Link2, Copy,
  UserPlus, MoreHorizontal, Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Client, CareNote, Document, FamilyMemberAccess, CareTask, Shift, Conversation } from '../types';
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

type TabType = 'overview' | 'clinical' | 'care_plan' | 'schedule' | 'notes' | 'billing' | 'documents' | 'family' | 'messages';

const FormattedClinicalText: React.FC<{ text: string }> = ({ text }) => {
    return (
        <div className="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
            {text.split('\n').map((line, index) => {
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

  // Fix: Added missing state for family member authorization modal and form data
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [newFamilyMember, setNewFamilyMember] = useState({
      name: '',
      email: '',
      relationship: 'Spouse',
      accessLevel: 'View Only'
  });

  // Labels for localization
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
      const updateShifts = () => {
          const shifts = shiftService.getShiftsForClient(client.id);
          setClientShifts(shifts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      };
      updateShifts(); 
      const unsubscribe = shiftService.subscribe(updateShifts);
      return () => unsubscribe();
  }, [client.id]);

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

  const handleAddFamilyMember = (e: React.FormEvent) => {
      e.preventDefault();
      const member: FamilyMemberAccess = {
          id: `fam_${Date.now()}`,
          userId: `u_fam_${Date.now()}`,
          name: newFamilyMember.name || '',
          email: newFamilyMember.email || '',
          relationship: newFamilyMember.relationship || 'Relative',
          /* FIX: Cast the accessLevel string to satisfy the strictly typed union required by FamilyMemberAccess */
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

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<string>('');
  const [isMapsLoading, setIsMapsLoading] = useState(false);

  const handleAiAnalysis = async () => { 
      setIsAiLoading(true); 
      const result = await geminiService.generateCarePlanSummary(client, language); 
      setAiSummary(result); 
      setIsAiLoading(false); 
  };
  
  const handleMapsCheck = async () => { setIsMapsLoading(true); const result = await geminiService.findNearbyMedicalFacilities(client.address + ", " + client.city, language); setNearbyPlaces(result); setIsMapsLoading(false); };
  
  const calculateAge = (dob: string) => { 
      if (!dob) return '?';
      const today = new Date(); const birthDate = new Date(dob); let age = today.getFullYear() - birthDate.getFullYear(); const m = today.getMonth() - birthDate.getMonth(); if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; } return age; 
  };

  const tabs = [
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

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden animate-in fade-in duration-500">
        <div className="bg-white border-b border-slate-200 shrink-0 z-10 sticky top-0 px-6 md:px-10 pt-6 md:pt-10">
            <div className="flex flex-col md:flex-row justify-between items-start mb-8 gap-6">
                <div className="flex items-center gap-6">
                    <div className="relative group shrink-0">
                        <div className="h-20 w-20 rounded-[2rem] bg-red-100 flex items-center justify-center text-red-600 text-3xl font-bold border-4 border-white shadow-xl shadow-red-100/50">
                            {client.firstName?.[0] || ''}{client.lastName?.[0] || ''}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border shadow-sm ${client.status === 'Active' ? 'bg-emerald-50 text-white border-emerald-400' : 'bg-purple-600 text-white border-purple-500'}`}>
                            {client.status}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight">{client.firstName} {client.lastName}</h2>
                        <div className="flex flex-wrap items-center text-slate-400 text-xs font-bold gap-x-4 gap-y-1 mt-2 uppercase tracking-widest">
                            <span className="flex items-center"><MapPin size={12} className="mr-1.5 text-red-500" /> {client.city}</span>
                            {client.dob && <span className="flex items-center"><Calendar size={12} className="mr-1.5 text-blue-500" /> {calculateAge(client.dob)} {L.age_yrs}</span>}
                            <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{client.careLevel} {L.care_upper}</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleCopyOnboardingLink}
                        className={`flex items-center px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 ${copying ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                    >
                        {copying ? <CheckCircle2 size={14} className="mr-2" /> : <Link2 size={14} className="mr-2" />}
                        {copying ? L.link_copied : L.onboarding_link}
                    </button>
                    <button onClick={() => setIsEditModalOpen(true)} className="flex items-center px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95">
                        <Edit size={14} className="mr-2" /> {t('common.edit')}
                    </button>
                    <button onClick={onClose} className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"><X size={24} /></button>
                </div>
            </div>

            {(client.allergies?.length > 0 || client.dnrStatus) && (
                <div className="flex items-center gap-3 bg-red-50/50 border border-red-100 p-4 rounded-2xl mb-8">
                    <AlertOctagon className="text-red-600 shrink-0" size={20} />
                    <div className="flex flex-wrap gap-x-6 gap-y-1">
                        {client.dnrStatus && <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest bg-red-100 px-2 py-0.5 rounded">Critical: {t('clients.form.dnr').toUpperCase()}</span>}
                        {client.allergies?.length > 0 && (
                            <span className="text-xs text-red-800 font-medium">
                                <strong className="text-red-900 uppercase tracking-tighter mr-2">Allergies:</strong> {client.allergies.join(', ')}
                            </span>
                        )}
                    </div>
                </div>
            )}
            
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

        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 bg-slate-50/50 custom-scrollbar">
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-in slide-in-from-bottom-2 duration-500">
                    <div className="space-y-8 xl:col-span-1">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><User size={16} className="mr-2 text-red-500" /> {t('clients.contact')}</h3>
                            <div className="space-y-6">
                                <div><label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{L.phone}</label><p className="text-sm font-bold text-slate-800">{client.phone || t('common.none')}</p></div>
                                <div><label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{L.address}</label><p className="text-sm font-medium text-slate-600 leading-relaxed">{client.address || t('common.none')}, {client.city}</p></div>
                                <div className="pt-4 border-t border-slate-50">
                                    <button onClick={handleMapsCheck} disabled={isMapsLoading} className="w-full bg-slate-900 text-white px-4 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center transition-all hover:bg-red-600 active:scale-95 shadow-lg shadow-slate-200">
                                        {isMapsLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Map size={14} className="mr-2" />} {L.loc_analysis}
                                    </button>
                                    {nearbyPlaces && <div className="mt-4 bg-slate-50 p-4 rounded-xl text-xs text-slate-600 border border-slate-200 whitespace-pre-wrap leading-relaxed shadow-inner">{nearbyPlaces}</div>}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="xl:col-span-2">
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
                                        <p className="text-sm font-medium text-slate-500 mb-6 max-w-md">Generate a secure clinical synthesis based on recent notes, active medications, and localized medical history.</p>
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
                            className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-slate-200 active:scale-95 flex items-center"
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
                                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/[0.01] transition-colors pointer-events-none"></div>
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

            {activeTab === 'clinical' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-bottom-2 duration-500">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><Activity size={18} className="mr-2 text-red-500" /> {L.diagnosed}</h4>
                        <div className="space-y-4">
                            {client.medicalConditions?.map((cond, i) => (
                                <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                                    <span className="font-bold text-slate-800 text-sm">{cond.name}</span>
                                    <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded-md border ${cond.status === 'Active' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>{cond.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center"><Pill size={18} className="mr-2 text-blue-500" /> {L.meds}</h4>
                        <div className="space-y-4">
                            {client.medications?.map((med, i) => (
                                <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                                    <div><div className="font-bold text-slate-800 text-sm">{med.name}</div><div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{med.dosage} • {med.frequency}</div></div>
                                    {med.active && <CheckCircle2 size={16} className="text-emerald-500" />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'messages' && (
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden h-[700px] flex flex-col animate-in fade-in duration-500">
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

            {activeTab === 'schedule' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('dash.scheduled_visits')}</h4>
                        <button className="text-[10px] font-bold uppercase tracking-widest text-red-600 hover:underline">{L.view_cal}</button>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {clientShifts.map(shift => (
                            <div key={shift.id} className="p-6 flex items-center hover:bg-slate-50 transition-colors">
                                <div className="w-20 text-center mr-8 border-r border-slate-100">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">{new Date(shift.date).toLocaleDateString(language === 'es' ? 'es-ES' : 'en-GB', {weekday:'short'})}</div>
                                    <div className="text-2xl font-bold text-slate-800">{new Date(shift.date).getDate()}</div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center mb-1.5"><Clock size={14} className="mr-2 text-slate-300" /><span className="font-bold text-slate-800 text-sm">{shift.startTime} - {shift.endTime}</span></div>
                                    <div className="flex items-center gap-3"><span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{shift.type}</span> <span className="text-xs text-slate-500 font-medium">{L.assigned}: {mockStaff.find(s => s.id === shift.staffId)?.firstName || t('schedule.pending')}</span></div>
                                </div>
                                <ChevronRight size={18} className="text-slate-200" />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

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
                        <input 
                            required 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none transition-all" 
                            value={newFamilyMember.name} 
                            onChange={e => setNewFamilyMember({...newFamilyMember, name: e.target.value})} 
                            placeholder="Sarah Thompson"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                        <input 
                            required 
                            type="email"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none transition-all" 
                            value={newFamilyMember.email} 
                            onChange={e => setNewFamilyMember({...newFamilyMember, email: e.target.value})} 
                            placeholder="name@example.com"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Relationship</label>
                            <select 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none cursor-pointer" 
                                value={newFamilyMember.relationship} 
                                onChange={e => setNewFamilyMember({...newFamilyMember, relationship: e.target.value as any})}
                            >
                                <option value="Spouse">Spouse</option>
                                <option value="Child">Child / Dependent</option>
                                <option value="Sibling">Sibling</option>
                                <option value="Legal Rep">Legal Representative</option>
                                <option value="Other">Other Relative</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Access Level</label>
                            <select 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-red-500/20 outline-none appearance-none cursor-pointer" 
                                value={newFamilyMember.accessLevel} 
                                onChange={e => setNewFamilyMember({...newFamilyMember, accessLevel: e.target.value as any})}
                            >
                                <option value="View Only">View Only</option>
                                <option value="Clinical Access">Clinical Access</option>
                                <option value="Full Access">Full Access (Inc. Billing)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <button type="submit" className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-red-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2">
                        <CheckCircle2 size={18} /> Authorize & Send Invitation
                    </button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default ClientProfile;