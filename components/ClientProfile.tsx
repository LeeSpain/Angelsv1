import React, { useState } from 'react';
import { 
  X, Phone, MapPin, Calendar, Shield, Activity, 
  Pill, AlertOctagon, BrainCircuit, HeartPulse,
  User, ClipboardList, Clock, CheckCircle2, File, Stethoscope,
  ChevronRight, StickyNote, Download, Printer,
  AlertCircle, DollarSign, CreditCard, Users, History, 
  UserCheck, Flag, Save, FileText, Upload, Mail, AlertTriangle,
  Zap, Volume2, Map
} from 'lucide-react';
import { Client, CareNote, Document, FamilyMemberAccess } from '../types';
import { geminiService } from '../services/geminiService';
import { mockStaff } from '../services/mockData';
import Modal from './Modal';

interface ClientProfileProps {
  client: Client;
  onClose: () => void;
}

type TabType = 'overview' | 'clinical' | 'care_plan' | 'schedule' | 'notes' | 'billing' | 'documents' | 'family';

const ClientProfile: React.FC<ClientProfileProps> = ({ client, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Note State
  const [notes, setNotes] = useState<CareNote[]>(client.recentNotes);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [newNote, setNewNote] = useState({
      content: '',
      category: 'General' as const,
      isFlagged: false
  });

  // Document State
  const [documents, setDocuments] = useState<Document[]>(client.documents);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [newDoc, setNewDoc] = useState({
      name: '',
      category: 'Medical' as const,
      type: 'PDF' as const
  });

  // Family State
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberAccess[]>(client.familyAccess);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [newFamily, setNewFamily] = useState({
      name: '',
      email: '',
      relationship: '',
      accessLevel: 'View Only' as const
  });

  // New AI States
  const [nearbyPlaces, setNearbyPlaces] = useState<string>('');
  const [isMapsLoading, setIsMapsLoading] = useState(false);
  const [drugCheckResult, setDrugCheckResult] = useState<string>('');
  const [isLiteLoading, setIsLiteLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleAiAnalysis = async () => {
    setIsAiLoading(true);
    const result = await geminiService.generateCarePlanSummary(client);
    setAiSummary(result);
    setIsAiLoading(false);
  };

  const handleMapsCheck = async () => {
      setIsMapsLoading(true);
      const result = await geminiService.findNearbyMedicalFacilities(client.address + ", " + client.city);
      setNearbyPlaces(result);
      setIsMapsLoading(false);
  };

  const handleDrugCheck = async () => {
      setIsLiteLoading(true);
      const meds = client.medications.filter(m => m.active).map(m => m.name);
      const result = await geminiService.checkDrugInteractions(meds);
      setDrugCheckResult(result);
      setIsLiteLoading(false);
  };

  const handleSpeakSummary = async () => {
      if (!aiSummary) return;
      setIsSpeaking(true);
      const audioData = await geminiService.speakText(aiSummary);
      if (audioData) {
          try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const binaryString = atob(audioData);
              const len = binaryString.length;
              const bytes = new Uint8Array(len);
              for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
              
              const audioBuffer = await audioCtx.decodeAudioData(bytes.buffer);
              const source = audioCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(audioCtx.destination);
              source.start(0);
              source.onended = () => setIsSpeaking(false);
          } catch (e) {
              console.error("Audio Playback Error", e);
              setIsSpeaking(false);
          }
      } else {
          setIsSpeaking(false);
      }
  };

  const handleAddNote = (e: React.FormEvent) => {
      e.preventDefault();
      const note: CareNote = {
          id: `n${Date.now()}`,
          date: new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          author: 'Me (Admin)',
          ...newNote
      };
      setNotes([note, ...notes]);
      setIsNoteModalOpen(false);
      setNewNote({ content: '', category: 'General', isFlagged: false });
  };

  const handleAddDocument = (e: React.FormEvent) => {
      e.preventDefault();
      const doc: Document = {
          id: `d${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          ...newDoc
      };
      setDocuments([doc, ...documents]);
      setIsDocModalOpen(false);
      setNewDoc({ name: '', category: 'Medical', type: 'PDF' });
  };

  const handleInviteFamily = (e: React.FormEvent) => {
      e.preventDefault();
      const member: FamilyMemberAccess = {
          id: `fam${Date.now()}`,
          userId: `u_${Date.now()}`,
          ...newFamily
      };
      setFamilyMembers([...familyMembers, member]);
      setIsFamilyModalOpen(false);
      setNewFamily({ name: '', email: '', relationship: '', accessLevel: 'View Only' });
  };

  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const keyCarer = mockStaff.find(s => s.id === client.keyCarerId);

  return (
    <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200 overflow-hidden shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header Section */}
        <div className="bg-white border-b border-slate-200 shrink-0 z-10">
          <div className="p-6 pb-0">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-start space-x-5">
                <div className="relative">
                    <div className="h-20 w-20 rounded-xl bg-red-100 flex items-center justify-center text-red-600 text-2xl font-bold border-4 border-white shadow-md">
                    {client.firstName[0]}{client.lastName[0]}
                    </div>
                    <div className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border shadow-sm ${
                        client.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                        client.status === 'Hospitalized' ? 'bg-red-100 text-red-700 border-red-200' : 
                        client.status === 'Assessment' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                        {client.status}
                    </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{client.firstName} {client.lastName}</h2>
                  <p className="text-slate-500 text-sm mb-2">{client.preferredName ? `Known as "${client.preferredName}"` : ''}</p>
                  
                  <div className="flex flex-wrap items-center text-slate-500 text-xs gap-x-4 gap-y-1">
                    <span className="flex items-center"><MapPin size={12} className="mr-1 text-slate-400" /> {client.city} ({client.region})</span>
                    <span className="flex items-center"><Calendar size={12} className="mr-1 text-slate-400" /> {calculateAge(client.dob)} yrs ({client.dob})</span>
                    <span className="flex items-center font-medium"><Shield size={12} className="mr-1 text-slate-400" /> NIE: {client.nie}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                 <button className="hidden md:flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm">
                    <Phone size={14} className="mr-2" /> Call Client
                 </button>
                <button 
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Alert Bar */}
            {(client.allergies.length > 0 || client.dnrStatus) && (
              <div className="flex items-center gap-3 bg-rose-50 border border-rose-100 p-3 rounded-lg mb-4 text-sm">
                <AlertOctagon className="text-rose-600 shrink-0" size={18} />
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  {client.dnrStatus && <span className="font-bold text-rose-700 flex items-center bg-rose-100 px-2 py-0.5 rounded">DO NOT RESUSCITATE</span>}
                  {client.allergies.length > 0 && <span className="text-rose-800"><strong className="text-rose-900">Allergies:</strong> {client.allergies.join(', ')}</span>}
                </div>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-1">
              {[
                  { id: 'overview', label: 'Overview', icon: User },
                  { id: 'clinical', label: 'Clinical', icon: Stethoscope },
                  { id: 'care_plan', label: 'Care Plan', icon: ClipboardList },
                  { id: 'schedule', label: 'Schedule', icon: Calendar },
                  { id: 'notes', label: 'Care Notes', icon: StickyNote },
                  { id: 'billing', label: 'Billing', icon: DollarSign },
                  { id: 'documents', label: 'Documents', icon: FileText },
                  { id: 'family', label: 'Family Access', icon: Users },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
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
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-slate-50/50">
          
          {/* --- OVERVIEW TAB --- */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Column 1: Core Info */}
              <div className="space-y-6 xl:col-span-1">
                 <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide">
                        <User size={16} className="mr-2 text-red-500" /> Contact Details
                    </h3>
                    <div className="space-y-4 text-sm">
                        <div className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 p-2 rounded -mx-2">
                             <div className="flex items-center">
                                <Phone size={16} className="text-slate-400 mr-3" />
                                <span className="text-slate-700 font-medium">{client.phone}</span>
                             </div>
                             <span className="text-xs text-red-600 opacity-0 group-hover:opacity-100">Call</span>
                        </div>
                        <div className="flex items-start p-2 -mx-2">
                                <MapPin size={16} className="text-slate-400 mr-3 mt-0.5" />
                                <div>
                                    <span className="text-slate-700 block">{client.address}</span>
                                    <span className="text-slate-500 text-xs">{client.city}, {client.postalCode}</span>
                                </div>
                        </div>
                        
                        {/* Maps Grounding Feature */}
                        <div className="border-t border-slate-100 pt-3 mt-2">
                             <button 
                                onClick={handleMapsCheck}
                                disabled={isMapsLoading}
                                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors"
                             >
                                 {isMapsLoading ? <Activity className="animate-spin mr-2 h-3 w-3" /> : <Map size={14} className="mr-2" />}
                                 Find Nearby Medical Facilities
                             </button>
                             {nearbyPlaces && (
                                 <div className="mt-3 bg-slate-50 p-3 rounded-lg text-xs text-slate-600 border border-slate-200">
                                     <strong className="block mb-1 text-slate-800">Results:</strong>
                                     <div className="whitespace-pre-wrap">{nearbyPlaces}</div>
                                 </div>
                             )}
                        </div>

                        <div className="border-t border-slate-100 pt-3 mt-2">
                             <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Access Instructions</h4>
                             <p className="text-slate-600 italic">{client.accessInstructions || "No special instructions."}</p>
                             {client.keySafeCode && (
                                 <div className="mt-2 flex items-center bg-slate-100 w-fit px-2 py-1 rounded text-xs font-mono border border-slate-200">
                                     <Shield size={12} className="mr-2 text-slate-500" />
                                     Code: <span className="font-bold text-slate-800 ml-1">{client.keySafeCode}</span>
                                 </div>
                             )}
                        </div>
                    </div>
                 </div>

                 <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide">
                        <Users size={16} className="mr-2 text-emerald-500" /> Care Network
                    </h3>
                    <div className="space-y-4">
                        {/* GP */}
                        <div className="flex items-start gap-3">
                             <div className="bg-slate-100 p-2 rounded-lg text-slate-500"><Stethoscope size={18} /></div>
                             <div className="flex-1">
                                 <p className="text-sm font-bold text-slate-800">{client.gpName || "No GP Assigned"}</p>
                                 <p className="text-xs text-slate-500">{client.gpClinic}</p>
                                 <p className="text-xs text-red-600 mt-0.5">{client.gpPhone}</p>
                             </div>
                        </div>
                        {/* Key Carer */}
                        {keyCarer ? (
                            <div className="flex items-start gap-3">
                                <div className="bg-red-100 p-2 rounded-lg text-red-600 font-bold text-xs w-9 h-9 flex items-center justify-center">
                                    {keyCarer.firstName[0]}{keyCarer.lastName[0]}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-800">{keyCarer.firstName} {keyCarer.lastName}</p>
                                    <p className="text-xs text-slate-500">Key Worker • {keyCarer.role}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-400 italic">No Key Carer assigned.</div>
                        )}
                        
                        <div className="border-t border-slate-100 pt-3">
                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Emergency Contacts</h4>
                            {client.emergencyContacts.map(ec => (
                                <div key={ec.id} className="mb-2 last:mb-0">
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-slate-700">{ec.name}</span>
                                        <span className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{ec.relationship}</span>
                                    </div>
                                    <div className="flex justify-between items-center mt-1">
                                        <span className="text-xs text-red-600">{ec.phone}</span>
                                        <div className="flex gap-1">
                                            {ec.isNextOfKin && <span className="text-[10px] text-rose-600 border border-rose-100 px-1 rounded">NOK</span>}
                                            {ec.hasPowerOfAttorney && <span className="text-[10px] text-purple-600 border border-purple-100 px-1 rounded">POA</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                 </div>
              </div>

              {/* Column 2 & 3: Clinical & Care Snapshot */}
              <div className="xl:col-span-2 space-y-6">
                
                {/* AI Summary Card */}
                <div className="bg-gradient-to-br from-red-900 to-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <BrainCircuit size={120} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-lg flex items-center"><Activity size={20} className="mr-2 text-red-300" /> AI Clinical Analysis</h3>
                        <div className="flex gap-2">
                            {aiSummary && (
                                <button 
                                    onClick={handleSpeakSummary} 
                                    disabled={isSpeaking}
                                    className="text-[10px] bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-red-50 flex items-center transition-colors"
                                >
                                    <Volume2 size={12} className={`mr-1 ${isSpeaking ? 'animate-pulse text-green-300' : ''}`} />
                                    {isSpeaking ? 'Reading...' : 'Read Aloud'}
                                </button>
                            )}
                            <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-red-200">Powered by Gemini</span>
                        </div>
                    </div>
                    
                    {!aiSummary ? (
                      <div className="text-center py-6">
                          <p className="text-red-200 text-sm mb-4">Generate a real-time clinical summary based on recent notes, vitals, and conditions.</p>
                          <button 
                            onClick={handleAiAnalysis}
                            disabled={isAiLoading}
                            className="bg-red-500 hover:bg-red-400 text-white px-6 py-2 rounded-full text-sm font-semibold transition-all shadow-lg shadow-red-900/50 flex items-center mx-auto"
                          >
                            {isAiLoading ? <Activity className="animate-spin mr-2 h-4 w-4" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                            {isAiLoading ? 'Analyzing...' : 'Generate Clinical Snapshot'}
                          </button>
                      </div>
                    ) : (
                      <div className="bg-white/5 rounded-lg p-4 text-sm text-red-50 border border-white/10 animate-in fade-in">
                        <div className="prose prose-invert prose-sm max-w-none">
                          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">{aiSummary}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Active Conditions */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                        <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide">
                            <HeartPulse size={16} className="mr-2 text-rose-500" /> Medical Profile
                        </h3>
                        <div className="flex-1">
                             <div className="mb-4">
                                <span className="text-xs text-slate-400 uppercase font-bold">Primary Diagnosis</span>
                                <p className="text-slate-800 font-medium">{client.primaryCondition}</p>
                             </div>
                             <div className="space-y-2">
                                {client.medicalConditions.filter(c => c.status === 'Active').map(c => (
                                    <div key={c.id} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded border border-slate-100">
                                        <span className="text-slate-700">{c.name}</span>
                                        <span className={`w-2 h-2 rounded-full ${c.severity === 'Severe' ? 'bg-red-500' : c.severity === 'Moderate' ? 'bg-amber-500' : 'bg-green-500'}`}></span>
                                    </div>
                                ))}
                             </div>
                        </div>
                        <button onClick={() => setActiveTab('clinical')} className="mt-4 text-xs text-red-600 font-medium hover:underline flex items-center">
                            View Full Medical History <ChevronRight size={12} />
                        </button>
                    </div>

                    {/* Quick Care Plan */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                        <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide">
                            <ClipboardList size={16} className="mr-2 text-orange-500" /> Care Plan Level: {client.careLevel}
                        </h3>
                        <div className="flex-1 space-y-3">
                             {client.careTasks?.slice(0, 3).map(task => (
                                 <div key={task.id} className="flex items-start">
                                     <div className={`mt-0.5 mr-2 ${task.mandatory ? 'text-rose-500' : 'text-slate-300'}`}>
                                         {task.mandatory ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                                     </div>
                                     <span className="text-sm text-slate-600 line-clamp-1">{task.description}</span>
                                 </div>
                             ))}
                             {client.careTasks && client.careTasks.length > 3 && (
                                 <div className="text-xs text-slate-400 pl-6">+ {client.careTasks.length - 3} more tasks</div>
                             )}
                        </div>
                        <button onClick={() => setActiveTab('care_plan')} className="mt-4 text-xs text-red-600 font-medium hover:underline flex items-center">
                            View Full Care Plan <ChevronRight size={12} />
                        </button>
                    </div>
                </div>

                {/* Recent Activity Timeline Preview */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide">
                        <History size={16} className="mr-2 text-slate-500" /> Recent Activity
                    </h3>
                    <div className="space-y-4">
                        {notes.slice(0, 2).map(note => (
                            <div key={note.id} className="flex gap-4">
                                <div className="text-xs font-bold text-slate-400 w-12 pt-1">{note.date.split(' ')[0]}</div>
                                <div className="flex-1 pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                            note.category === 'Incident' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                                        }`}>{note.category}</span>
                                        <span className="text-xs text-slate-500">by {note.author}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 line-clamp-2">{note.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

              </div>
            </div>
          )}

          {/* --- CLINICAL TAB --- */}
          {activeTab === 'clinical' && (
             <div className="space-y-6">
                 {/* Toolbar */}
                 <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Clinical Records</h3>
                    <div className="flex gap-2">
                        <button className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center">
                            <Printer size={16} className="mr-2" /> Print Summary
                        </button>
                        <button className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center">
                            <Activity size={16} className="mr-2" /> Record Vitals
                        </button>
                    </div>
                 </div>

                 {/* Vitals Grid (Mock) */}
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-xs text-slate-500 uppercase font-bold">Blood Pressure</span>
                        <div className="text-2xl font-bold text-slate-800 mt-1">120/80 <span className="text-xs font-normal text-slate-400">mmHg</span></div>
                        <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 w-2/3"></div>
                        </div>
                        <span className="text-[10px] text-emerald-600 mt-1 block">Normal</span>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-xs text-slate-500 uppercase font-bold">Heart Rate</span>
                        <div className="text-2xl font-bold text-slate-800 mt-1">72 <span className="text-xs font-normal text-slate-400">bpm</span></div>
                        <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-red-500 w-1/2"></div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-xs text-slate-500 uppercase font-bold">SpO2</span>
                        <div className="text-2xl font-bold text-slate-800 mt-1">98 <span className="text-xs font-normal text-slate-400">%</span></div>
                        <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 w-[98%]"></div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-xs text-slate-500 uppercase font-bold">Temperature</span>
                        <div className="text-2xl font-bold text-slate-800 mt-1">36.6 <span className="text-xs font-normal text-slate-400">°C</span></div>
                    </div>
                 </div>

                 {/* Medications */}
                 <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                        <h4 className="font-bold text-slate-800 flex items-center"><Pill size={18} className="mr-2 text-red-500" /> Active Medications</h4>
                        <div className="flex gap-2 items-center">
                            <button 
                                onClick={handleDrugCheck}
                                disabled={isLiteLoading}
                                className="text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 px-3 py-1 rounded border border-amber-200 flex items-center"
                            >
                                <Zap size={12} className={`mr-1 ${isLiteLoading ? 'animate-pulse' : ''}`} />
                                {isLiteLoading ? 'Checking...' : 'Check Interactions (AI)'}
                            </button>
                            <button className="text-xs font-medium text-red-600 hover:text-red-700">View History</button>
                        </div>
                    </div>
                    {drugCheckResult && (
                        <div className="px-6 py-2 bg-amber-50 text-xs text-amber-800 border-b border-amber-100">
                            <strong>Interaction Analysis:</strong> {drugCheckResult}
                        </div>
                    )}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Medication</th>
                                    <th className="px-6 py-3 font-medium">Dosage</th>
                                    <th className="px-6 py-3 font-medium">Frequency</th>
                                    <th className="px-6 py-3 font-medium">Route</th>
                                    <th className="px-6 py-3 font-medium text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {client.medications.map(m => (
                                    <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">{m.name}</td>
                                        <td className="px-6 py-4 text-slate-600 font-mono text-xs">{m.dosage}</td>
                                        <td className="px-6 py-4 text-slate-600">{m.frequency}</td>
                                        <td className="px-6 py-4 text-slate-600">{m.route}</td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${m.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {m.active ? 'Active' : 'Stopped'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                 </div>

                 {/* Conditions List */}
                 <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
                        <h4 className="font-bold text-slate-800 flex items-center"><Activity size={18} className="mr-2 text-rose-500" /> Conditions & Diagnoses</h4>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {client.medicalConditions.map(c => (
                            <div key={c.id} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-slate-50/30">
                                <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-bold text-slate-800">{c.name}</h5>
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                                        c.severity === 'Severe' ? 'bg-red-100 text-red-700' :
                                        c.severity === 'Moderate' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                    }`}>{c.severity}</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-1">Diagnosed: {c.diagnosedDate}</p>
                                <p className="text-xs text-slate-500">Status: <span className="font-medium text-slate-700">{c.status}</span></p>
                            </div>
                        ))}
                    </div>
                 </div>
             </div>
          )}

          {/* ... (Keep existing Tabs for Care Plan, Schedule, Notes, Billing, Documents, Family as is) ... */}
          {/* Re-rendering existing tabs to ensure no code loss, but abbreviating for this response as only clinical/overview changed significantly */}
          
          {activeTab === 'care_plan' && (
             <div className="space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">Care Plan: {client.careLevel} Support</h3>
                            <p className="text-slate-500">Effective Date: 01/01/2024 • Review Due: 01/04/2024</p>
                        </div>
                        <button className="text-sm bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 font-medium shadow-sm">Edit Plan</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-4">
                            <h4 className="font-bold text-slate-700 border-b border-slate-100 pb-2">Daily Tasks & Routines</h4>
                            {client.careTasks?.map(task => (
                                <div key={task.id} className="flex items-start p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <div className="mr-3 mt-0.5">
                                        {task.mandatory ? <AlertCircle className="text-rose-500" size={18} /> : <CheckCircle2 className="text-red-500" size={18} />}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-800 text-sm">{task.description}</p>
                                        <div className="flex items-center mt-1">
                                            <span className="text-xs bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 mr-2">{task.frequency}</span>
                                            {task.mandatory && <span className="text-[10px] text-rose-600 font-bold uppercase">Mandatory</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="space-y-6">
                             <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                                 <h5 className="font-bold text-amber-800 text-sm mb-2 flex items-center"><AlertTriangle size={14} className="mr-2" /> Risk Assessment</h5>
                                 <ul className="list-disc list-inside text-xs text-amber-800 space-y-1">
                                     <li>High Fall Risk</li>
                                     <li>Skin Integrity Monitor</li>
                                     <li>Choking Hazard (Soft Diet)</li>
                                 </ul>
                             </div>
                             <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
                                 <h5 className="font-bold text-slate-700 text-sm mb-2">Goal Outcomes</h5>
                                 <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                                     <li>Maintain BMI &gt; 20</li>
                                     <li>Zero pressure ulcers</li>
                                     <li>Improve mobility score</li>
                                 </ul>
                             </div>
                        </div>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'schedule' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Visit Schedule</h3>
                    <button className="text-sm bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded hover:bg-slate-50">Manage Recurring Visits</button>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="grid grid-cols-1 divide-y divide-slate-100">
                        {[0,1,2,3].map(i => {
                            const date = new Date();
                            date.setDate(date.getDate() + i);
                            return (
                                <div key={i} className="p-4 flex items-center hover:bg-slate-50 transition-colors">
                                    <div className="w-16 text-center border-r border-slate-100 pr-4 mr-4">
                                        <div className="text-xs font-bold text-slate-400 uppercase">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                                        <div className="text-xl font-bold text-slate-800">{date.getDate()}</div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center mb-1">
                                            <Clock size={14} className="text-red-500 mr-2" />
                                            <span className="font-bold text-slate-800 text-sm">09:00 - 11:00</span>
                                            <span className="mx-2 text-slate-300">|</span>
                                            <span className="text-sm text-slate-600">Morning Personal Care</span>
                                        </div>
                                        <div className="flex items-center text-xs text-slate-500">
                                            <UserCheck size={12} className="mr-1" />
                                            Assigned to: <span className="font-medium text-slate-700 ml-1">Elena Rodriguez</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="px-2 py-1 rounded text-xs font-medium bg-slate-100 text-slate-500">Scheduled</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'notes' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800">Care Timeline</h3>
                    <button 
                        onClick={() => setIsNoteModalOpen(true)}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors"
                    >
                        + Add Care Note
                    </button>
                </div>
                
                <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pl-8 py-2">
                    {notes.map((note) => (
                        <div key={note.id} className="relative group animate-in slide-in-from-left-2 duration-300">
                            <div className={`absolute -left-[41px] top-0 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${
                                note.category === 'Incident' ? 'bg-red-500' : 
                                note.category === 'Clinical' ? 'bg-blue-500' : 'bg-slate-400'
                            }`}>
                            </div>
                            
                            <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                                            note.category === 'Incident' ? 'bg-red-100 text-red-700' : 
                                            note.category === 'Clinical' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                        }`}>{note.category}</span>
                                        <span className="text-xs text-slate-400 font-medium">{note.date}</span>
                                    </div>
                                    {note.isFlagged && <Flag size={14} className="text-red-500 fill-red-500" />}
                                </div>
                                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{note.content}</p>
                                <div className="mt-3 pt-3 border-t border-slate-50 flex justify-between items-center">
                                    <span className="text-xs text-slate-500 font-medium">Logged by {note.author}</span>
                                    <button className="text-xs text-red-600 hover:text-red-800 opacity-0 group-hover:opacity-100 transition-opacity">Details</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
             </div>
          )}

          {activeTab === 'billing' && (
             <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                         <h4 className="font-bold text-slate-800 mb-4 flex items-center"><CreditCard size={18} className="mr-2 text-slate-500" /> Billing Settings</h4>
                         <div className="space-y-3 text-sm">
                             <div className="flex justify-between py-2 border-b border-slate-100">
                                 <span className="text-slate-500">Payer Type</span>
                                 <span className="font-medium text-slate-800">{client.billingType}</span>
                             </div>
                             <div className="flex justify-between py-2 border-b border-slate-100">
                                 <span className="text-slate-500">Payment Method</span>
                                 <span className="font-medium text-slate-800">Direct Debit (SEPA)</span>
                             </div>
                             <div className="flex justify-between py-2 border-b border-slate-100">
                                 <span className="text-slate-500">Subsidy (Dependencia)</span>
                                 <span className="font-medium text-slate-800">No</span>
                             </div>
                             <div className="flex justify-between py-2 pt-3">
                                 <span className="text-slate-500">Current Balance</span>
                                 <span className="font-bold text-emerald-600">€0.00</span>
                             </div>
                         </div>
                     </div>
                     <div className="bg-slate-900 p-6 rounded-xl shadow-lg text-white">
                         <h4 className="font-bold mb-1">Next Invoice Estimate</h4>
                         <div className="text-3xl font-bold mb-4">€1,240.50</div>
                         <div className="text-xs text-slate-400 mb-6">Period: 01 Oct - 31 Oct</div>
                         <button className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                             View Proforma
                         </button>
                     </div>
                 </div>

                 <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                     <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
                         <h4 className="font-bold text-slate-800">Invoice History</h4>
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Invoice #</th>
                                    <th className="px-6 py-3 font-medium">Date</th>
                                    <th className="px-6 py-3 font-medium">Amount</th>
                                    <th className="px-6 py-3 font-medium">Status</th>
                                    <th className="px-6 py-3 font-medium text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {client.invoices?.map(inv => (
                                    <tr key={inv.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4 font-medium text-slate-900">{inv.number}</td>
                                        <td className="px-6 py-4 text-slate-600">{inv.date}</td>
                                        <td className="px-6 py-4 font-mono text-slate-700">€{inv.amount.toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                inv.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                                            }`}>{inv.status}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-red-600 hover:underline text-xs font-medium">Download PDF</button>
                                        </td>
                                    </tr>
                                ))}
                                {(!client.invoices || client.invoices.length === 0) && (
                                    <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">No invoices found.</td></tr>
                                )}
                            </tbody>
                        </table>
                     </div>
                 </div>
             </div>
          )}

          {activeTab === 'documents' && (
             <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                 <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                   <span className="font-bold text-slate-800">Client Documents</span>
                   <button 
                       onClick={() => setIsDocModalOpen(true)}
                       className="text-xs bg-red-600 text-white font-medium px-3 py-1.5 rounded-lg hover:bg-red-700 flex items-center shadow-sm"
                   >
                      <Upload size={14} className="mr-1" /> Upload New
                   </button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {documents.map((doc) => (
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
                      </div>
                   ))}
                   {documents.length === 0 && (
                      <div className="col-span-full text-center py-10 text-slate-400">
                         <File className="mx-auto mb-2 opacity-50" size={40} />
                         <p>No documents uploaded.</p>
                      </div>
                   )}
                </div>
             </div>
          )}

          {activeTab === 'family' && (
             <div className="space-y-6">
                 <div className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-start">
                     <Users className="text-red-500 mt-0.5 mr-3" size={20} />
                     <div>
                         <h4 className="font-bold text-red-900 text-sm">Family Portal Access</h4>
                         <p className="text-red-800 text-xs mt-1">Manage which family members can view care notes, schedules, and medical information via the Family Portal app.</p>
                     </div>
                 </div>

                 <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                     <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
                         <h4 className="font-bold text-slate-800">Authorized Family Members</h4>
                         <button 
                             onClick={() => setIsFamilyModalOpen(true)}
                             className="text-xs bg-white border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 font-medium"
                         >
                             Invite User
                         </button>
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Name</th>
                                    <th className="px-6 py-3 font-medium">Relationship</th>
                                    <th className="px-6 py-3 font-medium">Access Level</th>
                                    <th className="px-6 py-3 font-medium">Last Login</th>
                                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {familyMembers.map(fam => (
                                    <tr key={fam.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-900">{fam.name}</div>
                                            <div className="text-xs text-slate-500">{fam.email}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{fam.relationship}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                fam.accessLevel === 'Full Access' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                                            }`}>{fam.accessLevel}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-xs">{fam.lastLogin || 'Never'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-slate-400 hover:text-slate-600">Edit</button>
                                        </td>
                                    </tr>
                                ))}
                                {familyMembers.length === 0 && (
                                    <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400 italic">No family members invited yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                     </div>
                 </div>
             </div>
          )}

        </div>
        
        {/* Modals ... (Keep existing Modals) */}
        {/* Note Modal */}
        <Modal isOpen={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)} title="Log New Care Note">
            <form onSubmit={handleAddNote} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newNote.category}
                        onChange={e => setNewNote({...newNote, category: e.target.value as any})}
                    >
                        <option value="General">General</option>
                        <option value="Clinical">Clinical</option>
                        <option value="Incident">Incident</option>
                        <option value="Family">Family Communication</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Note Content</label>
                    <textarea 
                        required
                        rows={6}
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="Enter detailed care notes here..."
                        value={newNote.content}
                        onChange={e => setNewNote({...newNote, content: e.target.value})}
                    ></textarea>
                </div>
                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="flagNote"
                        className="rounded text-red-600 focus:ring-red-500 h-4 w-4 border-gray-300"
                        checked={newNote.isFlagged}
                        onChange={e => setNewNote({...newNote, isFlagged: e.target.checked})}
                    />
                    <label htmlFor="flagNote" className="ml-2 block text-sm text-slate-700">Flag for urgent review</label>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                    <button 
                        type="button" 
                        onClick={() => setIsNoteModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                    >
                        <Save size={16} className="mr-2" /> Save Note
                    </button>
                </div>
            </form>
        </Modal>

        {/* Upload Document Modal */}
        <Modal isOpen={isDocModalOpen} onClose={() => setIsDocModalOpen(false)} title="Upload Document">
            <form onSubmit={handleAddDocument} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Document Name</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newDoc.name}
                        onChange={e => setNewDoc({...newDoc, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newDoc.category}
                        onChange={e => setNewDoc({...newDoc, category: e.target.value as any})}
                    >
                        <option value="Medical">Medical</option>
                        <option value="Legal">Legal</option>
                        <option value="Contract">Contract</option>
                        <option value="ID">ID</option>
                    </select>
                </div>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-500 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                    <Upload size={32} className="mb-2" />
                    <span className="text-sm">Click to select file</span>
                    <span className="text-xs text-slate-400 mt-1">PDF, JPG, PNG up to 10MB</span>
                </div>
                 <div className="pt-4 flex justify-end gap-3">
                    <button 
                        type="button" 
                        onClick={() => setIsDocModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                    >
                        <Save size={16} className="mr-2" /> Upload
                    </button>
                </div>
            </form>
        </Modal>

        {/* Invite Family Modal */}
        <Modal isOpen={isFamilyModalOpen} onClose={() => setIsFamilyModalOpen(false)} title="Invite Family Member">
            <form onSubmit={handleInviteFamily} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newFamily.name}
                        onChange={e => setNewFamily({...newFamily, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                    <input 
                        type="email" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newFamily.email}
                        onChange={e => setNewFamily({...newFamily, email: e.target.value})}
                    />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Relationship</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        placeholder="e.g. Daughter, Husband"
                        value={newFamily.relationship}
                        onChange={e => setNewFamily({...newFamily, relationship: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Access Level</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                        value={newFamily.accessLevel}
                        onChange={e => setNewFamily({...newFamily, accessLevel: e.target.value as any})}
                    >
                        <option value="View Only">View Only</option>
                        <option value="Full Access">Full Access</option>
                        <option value="Billing Only">Billing Only</option>
                    </select>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                    <button 
                        type="button" 
                        onClick={() => setIsFamilyModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                    >
                        <Mail size={16} className="mr-2" /> Send Invitation
                    </button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default ClientProfile;