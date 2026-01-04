
import React, { useState, useEffect } from 'react';
import { 
  X, Phone, MapPin, Calendar, Shield, Activity, 
  Pill, AlertOctagon, BrainCircuit, HeartPulse,
  User, ClipboardList, Clock, CheckCircle2, File, Stethoscope,
  ChevronRight, StickyNote, Download, Printer,
  AlertCircle, DollarSign, CreditCard, Users, History, 
  UserCheck, Flag, Save, FileText, Upload, Mail, AlertTriangle,
  Zap, Volume2, Map, Edit, Plus, FileSignature, Share2, Eye, EyeOff, Sparkles, Loader2, Trash2, Key,
  Send, CalendarPlus, Archive, Power, ExternalLink, RefreshCw, MessageSquare, ArrowLeft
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
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed font-sans">
            {text.split('\n').map((line, index) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={index} className="h-1"></div>;
                
                // Headers (Bold)
                if (trimmed.startsWith('**') || trimmed.endsWith('**') || trimmed.startsWith('##')) {
                    const content = trimmed.replace(/\*\*/g, '').replace(/##/g, '').trim();
                    return <h4 key={index} className="font-bold text-slate-900 mt-2 text-md border-b border-slate-100 pb-1">{content}</h4>;
                }
                
                // Lists
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    return (
                        <div key={index} className="flex items-start ml-1">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-purple-500 rounded-full shrink-0"></span>
                            <span className="flex-1">{trimmed.replace(/^[-*]\s*/, '').replace(/\*\*/g, '')}</span>
                        </div>
                    );
                }
                
                return <p key={index}>{trimmed.replace(/\*\*/g, '')}</p>;
            })}
        </div>
    );
};

const ClientProfile: React.FC<ClientProfileProps> = ({ client, onClose, onUpdate, onDelete }) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Real-time Shifts
  const [clientShifts, setClientShifts] = useState<Shift[]>([]);
  
  // Messaging
  const [clientConversation, setClientConversation] = useState<Conversation | null>(null);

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
              // Optionally create one if missing
              const newConvo = await api.messages.createConversation({
                  type: 'CLIENT',
                  title: `${client.firstName} ${client.lastName}`,
                  clientId: client.id,
                  participantIds: [] // Admin added by default in backend logic if we updated it, or we handle here
              });
              setClientConversation(newConvo);
          }
      } catch (e) {
          console.error("Failed to load conversation", e);
      }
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
  
  const calculateAge = (dob: string) => { const today = new Date(); const birthDate = new Date(dob); let age = today.getFullYear() - birthDate.getFullYear(); const m = today.getMonth() - birthDate.getMonth(); if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; } return age; };

  const tabs = [
      { id: 'overview', label: t('staff.tab.overview'), icon: User },
      { id: 'clinical', label: 'Clinical', icon: Stethoscope },
      { id: 'care_plan', label: t('clients.tab.care_plan'), icon: ClipboardList },
      { id: 'schedule', label: t('staff.tab.schedule'), icon: Calendar },
      { id: 'messages', label: 'Messages', icon: MessageSquare },
      { id: 'notes', label: t('clients.tab.notes'), icon: StickyNote },
      { id: 'billing', label: t('nav.billing'), icon: CreditCard },
      { id: 'documents', label: t('nav.documents'), icon: FileText },
      { id: 'family', label: t('clients.tab.family'), icon: Users },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200 overflow-hidden shadow-2xl animate-in slide-in-from-right duration-300">
        {/* HEADER */}
        <div className="bg-white border-b border-slate-200 shrink-0 z-10 sticky top-0">
          <div className="p-4 md:p-6 pb-0">
            {/* Mobile Back Button & Actions */}
            <div className="flex justify-between items-start mb-4 md:mb-6">
              <div className="flex items-center gap-3 md:gap-5">
                <button onClick={onClose} className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
                    <ArrowLeft size={24} />
                </button>
                <div className="relative group shrink-0">
                    <div className="h-14 w-14 md:h-20 md:w-20 rounded-xl bg-red-100 flex items-center justify-center text-red-600 text-xl md:text-2xl font-bold border-2 md:border-4 border-white shadow-md">
                        {client.firstName[0]}{client.lastName[0]}
                    </div>
                    <div className={`absolute -bottom-2 -right-2 px-1.5 py-0.5 rounded text-[9px] md:text-[10px] font-bold uppercase tracking-wider border shadow-sm cursor-pointer transition-all hover:scale-105 ${client.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-purple-100 text-purple-700 border-purple-200'}`}>
                        {client.status}
                    </div>
                </div>
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex flex-col md:flex-row md:items-center gap-1 md:gap-2 leading-tight">
                        <span>{client.firstName} {client.lastName}</span>
                    </h2>
                    <div className="flex flex-wrap items-center text-slate-500 text-xs gap-x-3 gap-y-1 mt-1">
                        <span className="flex items-center"><MapPin size={12} className="mr-1 text-slate-400" /> {client.city}</span>
                        {client.dob && <span className="flex items-center"><Calendar size={12} className="mr-1 text-slate-400" /> {calculateAge(client.dob)} yrs</span>}
                    </div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                 <button onClick={() => setIsEditModalOpen(true)} className="flex items-center px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors shadow-sm">
                    <Edit size={14} className="mr-0 md:mr-2" /> <span className="hidden md:inline">{t('common.edit')}</span>
                 </button>
                <button onClick={onClose} className="hidden md:block p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
              </div>
            </div>

            {(client.allergies.length > 0 || client.dnrStatus) && (
                <div className="flex items-center gap-3 bg-rose-50 border border-rose-100 p-3 rounded-lg mb-4 text-xs md:text-sm">
                    <AlertOctagon className="text-rose-600 shrink-0" size={18} />
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {client.dnrStatus && <span className="font-bold text-rose-700 flex items-center bg-rose-100 px-2 py-0.5 rounded">DO NOT RESUSCITATE</span>}
                        {client.allergies.length > 0 && <span className="text-rose-800"><strong className="text-rose-900">Allergies:</strong> {client.allergies.join(', ')}</span>}
                    </div>
                </div>
            )}
            
            <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
              {tabs.map((tab) => (
                <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as TabType)} 
                    className={`flex items-center px-4 py-3 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${
                        activeTab === tab.id 
                        ? 'border-red-600 text-red-700 bg-red-50/50 rounded-t-lg' 
                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-t-lg'
                    }`}
                >
                    <tab.icon size={16} className={`mr-2 ${activeTab === tab.id ? 'text-red-600' : 'text-slate-400'}`} />
                    {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-slate-50/50 pb-20 md:pb-8">
            
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    <div className="space-y-6 xl:col-span-1">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide"><User size={16} className="mr-2 text-red-500" /> {t('clients.contact')}</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex items-center"><Phone size={16} className="text-slate-400 mr-3" /> <span className="text-slate-700 font-medium">{client.phone || 'Not set'}</span></div>
                                <div className="flex items-start"><MapPin size={16} className="text-slate-400 mr-3 mt-0.5" /> <div><span className="text-slate-700 block">{client.address || 'No address'}</span><span className="text-slate-500 text-xs">{client.city}</span></div></div>
                                <div className="border-t border-slate-100 pt-3 mt-2"><button onClick={handleMapsCheck} disabled={isMapsLoading} className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors">{isMapsLoading ? <Activity className="animate-spin mr-2 h-3 w-3" /> : <Map size={14} className="mr-2" />} Nearby Services</button>{nearbyPlaces && <div className="mt-3 bg-slate-50 p-3 rounded-lg text-xs text-slate-600 border border-slate-200 whitespace-pre-wrap">{nearbyPlaces}</div>}</div>
                            </div>
                        </div>
                    </div>
                    
                    {/* UPGRADED AI CLINICAL ANALYSIS SECTION */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><BrainCircuit size={100} className="text-purple-600" /></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-lg flex items-center text-slate-800">
                                        <Sparkles size={18} className="mr-2 text-purple-600" /> Clinical Intelligence
                                    </h3>
                                    {aiSummary && (
                                        <button 
                                            onClick={handleAiAnalysis} 
                                            disabled={isAiLoading}
                                            className="text-xs flex items-center text-slate-500 hover:text-purple-600 transition-colors bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg shadow-sm disabled:opacity-50"
                                        >
                                            <RefreshCw size={12} className={`mr-1.5 ${isAiLoading ? 'animate-spin' : ''}`} /> Update Analysis
                                        </button>
                                    )}
                                </div>
                                
                                {!aiSummary ? (
                                    <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-slate-200 border-dashed flex flex-col items-center">
                                        <p className="text-sm text-slate-500 mb-4 max-w-md">Generate a real-time clinical synthesis based on recent notes, active medications, and medical history.</p>
                                        <button 
                                            onClick={handleAiAnalysis} 
                                            disabled={isAiLoading} 
                                            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-md shadow-purple-200 flex items-center"
                                        >
                                            {isAiLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                                            Generate Clinical Brief
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-purple-50/30 rounded-xl p-5 border border-purple-100 animate-in fade-in">
                                        {isAiLoading ? (
                                            <div className="flex items-center justify-center py-12 text-purple-600">
                                                <Loader2 className="animate-spin mr-2" size={24} /> Updating analysis...
                                            </div>
                                        ) : (
                                            <FormattedClinicalText text={aiSummary} />
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'messages' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[600px] flex flex-col">
                    {clientConversation ? (
                        <ChatWindow conversation={clientConversation} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-400">
                            <Loader2 className="animate-spin mr-2" /> Loading conversation...
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'clinical' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                        <h4 className="font-bold text-slate-800 mb-4 flex items-center"><Activity size={18} className="mr-2 text-red-500" /> Medical Conditions</h4>
                        <div className="space-y-3">
                            {client.medicalConditions.map((cond, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <span className="font-bold text-slate-700">{cond.name}</span>
                                    <span className="text-xs bg-white border px-2 py-1 rounded text-slate-500">{cond.status}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                        <h4 className="font-bold text-slate-800 mb-4 flex items-center"><Pill size={18} className="mr-2 text-blue-500" /> Medications</h4>
                        <div className="space-y-3">
                            {client.medications.map((med, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <div><div className="font-bold text-slate-700">{med.name}</div><div className="text-xs text-slate-500">{med.dosage} • {med.frequency}</div></div>
                                    {med.active && <CheckCircle2 size={16} className="text-emerald-500" />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'care_plan' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h4 className="font-bold text-slate-800 mb-4 flex items-center"><ClipboardList size={18} className="mr-2 text-purple-600" /> {t('clients.profile.tasks')}</h4>
                    <div className="divide-y divide-slate-100">
                        {client.careTasks.map(task => (
                            <div key={task.id} className="py-4 flex items-start gap-4">
                                <div className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center ${task.mandatory ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                                    {task.mandatory && <AlertCircle size={12} />}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-sm">{task.description}</p>
                                    <p className="text-xs text-slate-500">{task.frequency}</p>
                                </div>
                            </div>
                        ))}
                        {client.careTasks.length === 0 && <p className="text-slate-400 text-sm italic">No tasks defined.</p>}
                    </div>
                </div>
            )}
            
            {activeTab === 'schedule' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"><div className="p-4 border-b border-slate-200 bg-slate-50/50"><h4 className="font-bold text-slate-800">{t('dash.scheduled_visits')}</h4></div><div className="divide-y divide-slate-100">{clientShifts.map(shift => (<div key={shift.id} className="p-4 flex items-center hover:bg-slate-50"><div className="w-16 text-center mr-4"><div className="text-xs font-bold text-slate-400 uppercase">{new Date(shift.date).toLocaleDateString('en-GB', {weekday:'short'})}</div><div className="text-xl font-bold text-slate-800">{new Date(shift.date).getDate()}</div></div><div className="flex-1"><div className="flex items-center mb-1"><Clock size={14} className="mr-2 text-slate-400" /><span className="font-bold text-slate-800">{shift.startTime} - {shift.endTime}</span></div></div></div>))}</div></div>
            )}

            {activeTab === 'notes' && (
                <div className="space-y-4">
                    {client.recentNotes.map(note => (
                        <div key={note.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-center mb-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${note.isFlagged ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{note.category}</span>
                                <span className="text-xs text-slate-400">{note.date} • {note.author}</span>
                            </div>
                            <p className="text-sm text-slate-700">{note.content}</p>
                        </div>
                    ))}
                    {client.recentNotes.length === 0 && <div className="text-center text-slate-400 py-8">No notes recorded.</div>}
                </div>
            )}

            {activeTab === 'billing' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                        <h4 className="font-bold text-slate-800">Invoices</h4>
                        <span className="text-xs font-bold text-slate-500 bg-white border px-2 py-1 rounded">{client.billingType}</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {client.invoices.map(inv => (
                            <div key={inv.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                                <div>
                                    <div className="font-bold text-sm text-slate-800">{inv.number}</div>
                                    <div className="text-xs text-slate-500">{inv.date}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-mono font-bold text-slate-800">€{inv.total.toFixed(2)}</div>
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span>
                                </div>
                            </div>
                        ))}
                        {client.invoices.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No invoices found.</div>}
                    </div>
                </div>
            )}

            {activeTab === 'documents' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50/50"><h4 className="font-bold text-slate-800">Client Documents</h4></div>
                    <div className="divide-y divide-slate-100">
                        {client.documents.map(doc => (
                            <div key={doc.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                                <div className="flex items-center">
                                    <FileText size={18} className="text-slate-400 mr-3" />
                                    <div>
                                        <div className="font-bold text-sm text-slate-800">{doc.name}</div>
                                        <div className="text-xs text-slate-500">{doc.category} • {doc.date}</div>
                                    </div>
                                </div>
                                <button className="text-slate-400 hover:text-blue-600"><Download size={16} /></button>
                            </div>
                        ))}
                        {client.documents.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No documents found.</div>}
                    </div>
                </div>
            )}

            {activeTab === 'family' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-200 bg-slate-50/50"><h4 className="font-bold text-slate-800">Family App Access</h4></div>
                    <div className="divide-y divide-slate-100">
                        {client.familyAccess.map(fam => (
                            <div key={fam.id} className="p-4 flex justify-between items-center hover:bg-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">{fam.name[0]}</div>
                                    <div>
                                        <div className="font-bold text-sm text-slate-800">{fam.name}</div>
                                        <div className="text-xs text-slate-500">{fam.relationship} • {fam.email}</div>
                                    </div>
                                </div>
                                <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-medium">{fam.accessLevel}</span>
                            </div>
                        ))}
                        {client.familyAccess.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No family members with app access.</div>}
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default ClientProfile;
