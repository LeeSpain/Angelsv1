
import React, { useState } from 'react';
import { 
  X, Phone, MapPin, Calendar, Shield, Activity, 
  Pill, AlertOctagon, BrainCircuit, HeartPulse,
  User, ClipboardList, Clock, CheckCircle2, File, Stethoscope,
  ChevronRight, StickyNote, Download, Printer,
  AlertCircle, DollarSign, CreditCard, Users, History, 
  UserCheck, Flag, Save, FileText, Upload, Mail, AlertTriangle,
  Zap, Volume2, Map, Edit, Plus, FileSignature, Share2, Eye, EyeOff, Sparkles, Loader2, Trash2, Key,
  Send, CalendarPlus, Archive, Power
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Client, CareNote, Document, FamilyMemberAccess, CareTask } from '../types';
import { geminiService } from '../services/geminiService';
import { mockStaff } from '../services/mockData';
import Modal from './Modal';

interface ClientProfileProps {
  client: Client;
  onClose: () => void;
  onUpdate?: (client: Client) => void;
  onDelete?: (clientId: string) => void;
}

type TabType = 'overview' | 'clinical' | 'care_plan' | 'schedule' | 'notes' | 'billing' | 'documents' | 'family';

const CLIENT_REQUIRED_DOCS = [
    'Service Agreement',
    'Care Plan',
    'Risk Assessment - Falls',
    'Risk Assessment - Home Environment',
    'Consent - Care',
    'Consent - Data'
];

// Audio Decoding Helpers for Gemini 2.5 Flash TTS (PCM 24kHz)
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const ClientProfile: React.FC<ClientProfileProps> = ({ client, onClose, onUpdate, onDelete }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiDocExplanation, setAiDocExplanation] = useState<string | null>(null);
  
  // Simulation State
  const [onboardingStep, setOnboardingStep] = useState<'pending' | 'sent' | 'completed'>('pending');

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
  const [newDoc, setNewDoc] = useState<{name: string, category: string, department: 'Admin'|'Clinical'|'Finance'|'Legal', visibility: 'Internal'|'Staff'|'Family'}>({
      name: '',
      category: 'Service Agreement',
      department: 'Admin',
      visibility: 'Internal'
  });
  
  // AI Agreement State
  const [isGeneratingAgreement, setIsGeneratingAgreement] = useState(false);
  const [generatedAgreement, setGeneratedAgreement] = useState('');

  // Family State
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberAccess[]>(client.familyAccess);
  const [isFamilyModalOpen, setIsFamilyModalOpen] = useState(false);
  const [newFamily, setNewFamily] = useState({
      name: '',
      email: '',
      relationship: '',
      accessLevel: 'View Only' as const
  });

  // Edit Profile State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
      firstName: '',
      lastName: '',
      preferredName: '',
      dob: '',
      gender: '',
      nationality: '',
      nie: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      region: 'Costa del Sol',
      postalCode: '',
      keySafeCode: '',
      accessInstructions: '',
      status: 'Active'
  });

  // Care Plan Task State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
      description: '',
      frequency: 'Daily',
      mandatory: false
  });

  // New AI States
  const [nearbyPlaces, setNearbyPlaces] = useState<string>('');
  const [isMapsLoading, setIsMapsLoading] = useState(false);

  // --- HANDLERS ---

  // Simulate sending email
  const handleSendOnboarding = () => {
      if (!client.email) {
          alert("Please ensure client email is set in Profile first.");
          return;
      }
      const token = Math.random().toString(36).substring(7);
      const link = `https://care.angelsnursing.es/onboarding/${token}`;
      console.log("Sent to", client.email, link);
      setOnboardingStep('sent');
      alert(`✅ Onboarding Link Sent to ${client.email}`);
  };

  // Simulate client filling out the form
  const handleSimulateClientResponse = () => {
      if (!onUpdate) return;
      const updatedClient: Client = {
          ...client,
          dob: '1948-05-12',
          gender: 'Female',
          nationality: 'British',
          nie: 'X9876543L',
          address: 'Calle Falsa 123',
          postalCode: '29600',
          keySafeCode: '1948',
          accessInstructions: 'Gate code 5500. Small dog named Pepe.',
          primaryCondition: 'Arthritis & Mild Hypertension',
          allergies: ['Penicillin'],
          medicalConditions: [
              { id: 'mc_new_1', name: 'Osteoarthritis', diagnosedDate: '2020-01-01', status: 'Active' as const, severity: 'Moderate' as const },
              { id: 'mc_new_2', name: 'Hypertension', diagnosedDate: '2015-05-01', status: 'Managed' as const, severity: 'Mild' as const }
          ]
      };
      onUpdate(updatedClient);
      setOnboardingStep('completed');
      alert("🎉 Client has completed the questionnaire! Profile updated.");
  };

  const handleActivateClient = () => {
      if (!onUpdate) return;
      if (window.confirm('Are you sure you want to move this client to Active status?')) {
          onUpdate({ ...client, status: 'Active' });
      }
  };

  const handleArchiveClient = () => {
      if (!onUpdate) return;
      if (window.confirm('Archive this client? They will be moved to Inactive status.')) {
          onUpdate({ ...client, status: 'Inactive' });
          setIsEditModalOpen(false);
      }
  };

  const handleDeleteClient = () => {
      if (!onDelete) return;
      onDelete(client.id);
  };

  const handleAiAnalysis = async () => { setIsAiLoading(true); const result = await geminiService.generateCarePlanSummary(client); setAiSummary(result); setIsAiLoading(false); };
  
  const handleSpeakSummary = async () => {
    if (!aiSummary || isSpeaking) return;
    setIsSpeaking(true);
    try {
        const base64Audio = await geminiService.speakText(aiSummary);
        if (base64Audio) {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            const audioContext = new AudioContextClass({ sampleRate: 24000 });
            
            const pcmBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(pcmBytes, audioContext, 24000, 1);
            
            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContext.destination);
            source.onended = () => {
                setIsSpeaking(false);
                // audioContext.close();
            };
            source.start();
        } else {
            console.warn("No audio returned from Gemini.");
            setIsSpeaking(false);
        }
    } catch (e) {
        console.error("TTS Playback Error:", e);
        setIsSpeaking(false);
    }
  };

  const handleGenerateAgreement = async () => { setIsGeneratingAgreement(true); const draft = await geminiService.generateServiceAgreement(client); setGeneratedAgreement(draft); setIsGeneratingAgreement(false); };
  const handleSaveGeneratedAgreement = () => { const doc: Document = { id: `d${Date.now()}`, name: `Service_Agreement_${new Date().getFullYear()}.pdf`, type: 'PDF', date: new Date().toISOString().split('T')[0], category: 'Service Agreement', department: 'Admin', visibility: 'Family', status: 'Pending Review' }; setDocuments([doc, ...documents]); setGeneratedAgreement(''); };
  const handleExplainDoc = async (docName: string) => { setAiDocExplanation("Analyzing document content..."); const text = await geminiService.explainHospitalLetter(`[Mock Content]`); setAiDocExplanation(text); };
  const handleMapsCheck = async () => { setIsMapsLoading(true); const result = await geminiService.findNearbyMedicalFacilities(client.address + ", " + client.city); setNearbyPlaces(result); setIsMapsLoading(false); };
  const handleAddNote = (e: React.FormEvent) => { e.preventDefault(); const note: CareNote = { id: `n${Date.now()}`, date: new Date().toLocaleString(), author: 'Me', ...newNote }; setNotes([note, ...notes]); setIsNoteModalOpen(false); };
  const handleAddDocument = (e: React.FormEvent) => { e.preventDefault(); const doc: Document = { id: `d${Date.now()}`, date: new Date().toISOString().split('T')[0], type: 'PDF', status: 'Active', ...newDoc }; setDocuments([doc, ...documents]); setIsDocModalOpen(false); };
  const toggleDocVisibility = (id: string) => { setDocuments(docs => docs.map(d => { if (d.id === id) { const nextState = d.visibility === 'Internal' ? 'Staff' : d.visibility === 'Staff' ? 'Family' : 'Internal'; return { ...d, visibility: nextState as any }; } return d; })); };
  const handleInviteFamily = (e: React.FormEvent) => { e.preventDefault(); const member: FamilyMemberAccess = { id: `fam${Date.now()}`, userId: `u_${Date.now()}`, ...newFamily }; setFamilyMembers([...familyMembers, member]); setIsFamilyModalOpen(false); };
  
  const handleSaveProfile = (e: React.FormEvent) => {
      e.preventDefault();
      if (!onUpdate) return;
      const updatedClient = { 
          ...client, 
          ...editFormData,
          gender: editFormData.gender as 'Male' | 'Female' | 'Other', 
          region: editFormData.region as any, 
          status: editFormData.status as any 
      };
      onUpdate(updatedClient);
      setIsEditModalOpen(false);
  };

  const handleSendOnboardingFromEdit = () => {
      if (!editFormData.email) {
          alert("Please enter an email address first.");
          return;
      }
      const token = Math.random().toString(36).substring(7);
      const link = `https://care.angelsnursing.es/onboarding/${token}`;
      console.log("Sending to", editFormData.email, link);
      alert(`✅ Onboarding Questionnaire sent to ${editFormData.email}`);
  };

  const handleAddTask = (e: React.FormEvent) => { e.preventDefault(); if (!onUpdate) return; const task: CareTask = { id: `ct${Date.now()}`, ...newTask }; const updatedClient = { ...client, careTasks: [...(client.careTasks || []), task] }; onUpdate(updatedClient); setIsTaskModalOpen(false); };
  
  const openEditModal = () => {
      setEditFormData({
          firstName: client.firstName, lastName: client.lastName, preferredName: client.preferredName || '', dob: client.dob, gender: client.gender, nationality: client.nationality, nie: client.nie, email: client.email || '', phone: client.phone, address: client.address, city: client.city, region: client.region, postalCode: client.postalCode, keySafeCode: client.keySafeCode || '', accessInstructions: client.accessInstructions || '', status: client.status
      });
      setIsEditModalOpen(true);
  };
  
  const calculateAge = (dob: string) => { const today = new Date(); const birthDate = new Date(dob); let age = today.getFullYear() - birthDate.getFullYear(); const m = today.getMonth() - birthDate.getMonth(); if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; } return age; };

  const keyCarer = mockStaff.find(s => s.id === client.keyCarerId);

  const docProgress = (() => { const total = CLIENT_REQUIRED_DOCS.length; const completed = CLIENT_REQUIRED_DOCS.filter(req => documents.some(d => d.category === req)).length; const percent = Math.round((completed / total) * 100); return { total, completed, percent }; })();

  return (
    <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200 overflow-hidden shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header Section */}
        <div className="bg-white border-b border-slate-200 shrink-0 z-10">
          
          {/* ONBOARDING BANNER */}
          {client.status === 'Assessment' && (
              <div className="bg-purple-600 text-white p-3 flex items-center justify-between shadow-md relative z-20">
                  <div className="flex items-center">
                      <div className="bg-white/20 p-1.5 rounded-full mr-3"><Sparkles size={16} /></div>
                      <div>
                          <p className="text-sm font-bold">New Client Intake</p>
                          <p className="text-xs text-purple-100">
                              {onboardingStep === 'pending' ? 'Step 1: Send questionnaire to client' : 
                               onboardingStep === 'sent' ? 'Step 2: Waiting for client response...' : 
                               'Step 3: Profile Complete! Ready for Assessment.'}
                          </p>
                      </div>
                  </div>
                  <div className="flex gap-2">
                      {onboardingStep === 'pending' && (
                          <button onClick={handleSendOnboarding} className="bg-white text-purple-700 px-3 py-1.5 rounded text-xs font-bold flex items-center hover:bg-purple-50 transition-colors">
                              <Send size={12} className="mr-1" /> Send Link
                          </button>
                      )}
                      {onboardingStep === 'sent' && (
                          <button onClick={handleSimulateClientResponse} className="bg-purple-500 text-white border border-purple-400 px-3 py-1.5 rounded text-xs font-bold flex items-center hover:bg-purple-400 transition-colors">
                              <UserCheck size={12} className="mr-1" /> Simulate Response
                          </button>
                      )}
                      {onboardingStep === 'completed' && (
                          <Link to={`/schedule?book_assessment=${client.id}`} className="bg-emerald-500 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center hover:bg-emerald-400 transition-colors shadow-lg animate-pulse">
                              <CalendarPlus size={14} className="mr-1" /> Book Assessment
                          </Link>
                      )}
                  </div>
              </div>
          )}

          <div className="p-6 pb-0">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-start space-x-5">
                <div className="relative group">
                    <div className="h-20 w-20 rounded-xl bg-red-100 flex items-center justify-center text-red-600 text-2xl font-bold border-4 border-white shadow-md">
                    {client.firstName[0]}{client.lastName[0]}
                    </div>
                    <div 
                        className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border shadow-sm cursor-pointer transition-all hover:scale-105 ${
                        client.status === 'Active' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                        client.status === 'Hospitalized' ? 'bg-red-100 text-red-700 border-red-200' : 
                        client.status === 'Assessment' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                        {client.status}
                    </div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      {client.firstName} {client.lastName}
                      {client.status === 'Assessment' && (
                          <button 
                            onClick={handleActivateClient}
                            className="text-xs bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold flex items-center hover:bg-emerald-700 transition-colors shadow-sm"
                            title="Mark client as Active"
                          >
                              <Power size={10} className="mr-1" /> Activate
                          </button>
                      )}
                  </h2>
                  <p className="text-slate-500 text-sm mb-2">{client.preferredName ? `Known as "${client.preferredName}"` : ''}</p>
                  
                  <div className="flex flex-wrap items-center text-slate-500 text-xs gap-x-4 gap-y-1">
                    <span className="flex items-center"><MapPin size={12} className="mr-1 text-slate-400" /> {client.city || 'No City'} ({client.region})</span>
                    {client.dob && <span className="flex items-center"><Calendar size={12} className="mr-1 text-slate-400" /> {calculateAge(client.dob)} yrs ({client.dob})</span>}
                    {client.nie && <span className="flex items-center font-medium"><Shield size={12} className="mr-1 text-slate-400" /> NIE: {client.nie}</span>}
                  </div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                 <button 
                    onClick={openEditModal}
                    className="hidden md:flex items-center px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors shadow-sm"
                 >
                    <Edit size={14} className="mr-2" /> Edit
                 </button>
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

            {/* Navigation Tabs (Unchanged) */}
            <div className="flex space-x-1 overflow-x-auto no-scrollbar pb-1">
              {[
                  { id: 'overview', label: 'Overview', icon: User },
                  { id: 'clinical', label: 'Clinical', icon: Stethoscope },
                  { id: 'care_plan', label: 'Care Plan', icon: ClipboardList },
                  { id: 'schedule', label: 'Schedule', icon: Calendar },
                  { id: 'documents', label: 'Documents', icon: FileText },
                  { id: 'notes', label: 'Care Notes', icon: StickyNote },
                  { id: 'billing', label: 'Billing', icon: DollarSign },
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

        {/* Content Area (Unchanged) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-slate-50/50">
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    {/* Col 1 */}
                    <div className="space-y-6 xl:col-span-1">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-slate-800 font-bold mb-4 flex items-center text-sm uppercase tracking-wide"><User size={16} className="mr-2 text-red-500" /> Contact Details</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex items-center"><Phone size={16} className="text-slate-400 mr-3" /> <span className="text-slate-700 font-medium">{client.phone || 'Not set'}</span></div>
                                <div className="flex items-start"><MapPin size={16} className="text-slate-400 mr-3 mt-0.5" /> <div><span className="text-slate-700 block">{client.address || 'No address'}</span><span className="text-slate-500 text-xs">{client.city}</span></div></div>
                                <div className="border-t border-slate-100 pt-3 mt-2"><button onClick={handleMapsCheck} disabled={isMapsLoading} className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors">{isMapsLoading ? <Activity className="animate-spin mr-2 h-3 w-3" /> : <Map size={14} className="mr-2" />} Find Nearby Medical Facilities</button>{nearbyPlaces && <div className="mt-3 bg-slate-50 p-3 rounded-lg text-xs text-slate-600 border border-slate-200 whitespace-pre-wrap">{nearbyPlaces}</div>}</div>
                            </div>
                        </div>
                    </div>
                    {/* Col 2 & 3 */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="bg-gradient-to-br from-red-900 to-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10"><BrainCircuit size={120} /></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-lg flex items-center"><Activity size={20} className="mr-2 text-red-300" /> AI Clinical Analysis</h3>
                                    {aiSummary && (<button onClick={handleSpeakSummary} disabled={isSpeaking} className="text-[10px] bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-red-50 flex items-center transition-colors"><Volume2 size={12} className={`mr-1 ${isSpeaking ? 'animate-pulse text-green-300' : ''}`} /> {isSpeaking ? 'Reading...' : 'Read Aloud'}</button>)}
                                </div>
                                {!aiSummary ? (<div className="text-center py-6"><p className="text-red-200 text-sm mb-4">Generate a real-time clinical summary.</p><button onClick={handleAiAnalysis} disabled={isAiLoading} className="bg-red-500 hover:bg-red-400 text-white px-6 py-2 rounded-full text-sm font-semibold transition-all shadow-lg shadow-red-900/50 flex items-center mx-auto">{isAiLoading ? <Activity className="animate-spin mr-2 h-4 w-4" /> : <BrainCircuit className="mr-2 h-4 w-4" />} {isAiLoading ? 'Analyzing...' : 'Generate Snapshot'}</button></div>) : (<div className="bg-white/5 rounded-lg p-4 text-sm text-red-50 border border-white/10 animate-in fade-in"><div className="prose prose-invert prose-sm max-w-none"><pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">{aiSummary}</pre></div></div>)}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* ... (Other tabs unchanged) ... */}
            {activeTab === 'documents' && (
                 <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                     <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                         <div className="flex justify-between items-end mb-2">
                             <div><h3 className="text-lg font-bold text-slate-800">Client Service Readiness</h3><p className="text-sm text-slate-500">Required documentation for {client.status} status.</p></div>
                             <div className="text-right"><span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-1 ${docProgress.percent === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{docProgress.percent === 100 ? 'Ready to Start' : 'Action Required'}</span><div className="text-xl font-bold text-slate-800">{docProgress.completed} / {docProgress.total}</div></div>
                         </div>
                         <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full transition-all duration-500" style={{ width: `${docProgress.percent}%` }}></div></div>
                     </div>
                     <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                         <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-fit">
                             <div className="p-4 border-b border-slate-100 bg-slate-50/50"><h4 className="font-bold text-slate-800 flex items-center text-sm"><FileSignature size={16} className="mr-2 text-slate-500" /> Mandatory Checklist</h4></div>
                             <div className="divide-y divide-slate-100">
                                 {CLIENT_REQUIRED_DOCS.map((req, idx) => {
                                     const doc = documents.find(d => d.category === req); const isDone = !!doc;
                                     return (
                                         <div key={idx} className="p-3 flex items-center justify-between hover:bg-slate-50">
                                             <div className="flex items-center min-w-0"><div className={`mr-3 shrink-0 ${isDone ? 'text-emerald-500' : 'text-red-400'}`}>{isDone ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}</div><div className="truncate"><div className={`text-sm font-medium ${isDone ? 'text-slate-700' : 'text-slate-500'}`}>{req}</div>{isDone && <div className="text-[10px] text-slate-400">{doc.date}</div>}</div></div>
                                             {!isDone && (<button onClick={() => { setIsDocModalOpen(true); setNewDoc(prev => ({...prev, category: req})); }} className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded hover:text-red-600">Upload</button>)}
                                         </div>
                                     );
                                 })}
                             </div>
                         </div>
                         <div className="lg:col-span-8 space-y-4">
                             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"><div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center"><div className="flex items-center gap-2"><h4 className="font-bold text-slate-800 text-sm">Document Repository</h4><span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 rounded-full">{documents.length}</span></div><button onClick={() => setIsDocModalOpen(true)} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 font-medium flex items-center shadow-sm"><Upload size={14} className="mr-1" /> Upload</button></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500 border-b border-slate-200"><tr><th className="px-4 py-3 font-medium">Document</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Dept</th><th className="px-4 py-3 font-medium">Visibility</th><th className="px-4 py-3 font-medium text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{documents.map(doc => (<tr key={doc.id} className="hover:bg-slate-50 group"><td className="px-4 py-3"><div className="flex items-center"><FileText className="text-slate-400 mr-2" size={16} /><span className="font-medium text-slate-800 text-xs truncate max-w-[150px]" title={doc.name}>{doc.name}</span></div></td><td className="px-4 py-3"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{doc.category}</span></td><td className="px-4 py-3 text-slate-500 text-xs">{doc.department}</td><td className="px-4 py-3"><button onClick={() => toggleDocVisibility(doc.id)} className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border transition-colors ${doc.visibility === 'Family' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{doc.visibility === 'Family' ? <Share2 size={10} /> : <EyeOff size={10} />}{doc.visibility}</button></td><td className="px-4 py-3 text-right"><div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="text-slate-400 hover:text-blue-600"><Download size={14} /></button><button className="text-slate-400 hover:text-red-600"><Trash2 size={14} /></button></div></td></tr>))}</tbody></table></div></div>
                         </div>
                     </div>
                 </div>
            )}
        </div>
        
        {/* UPDATED: Edit Profile Modal */}
        <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Client Profile" size="lg">
            <form onSubmit={handleSaveProfile} className="space-y-6">
                
                {/* Status Control & Danger Zone (NEW) */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center mb-2">
                     <div>
                         <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Status</label>
                         <select 
                            className={`font-bold text-sm bg-transparent outline-none cursor-pointer ${
                                editFormData.status === 'Active' ? 'text-emerald-600' : 
                                editFormData.status === 'Assessment' ? 'text-purple-600' : 'text-slate-600'
                            }`}
                            value={editFormData.status}
                            onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}
                         >
                             <option value="Active">Active</option>
                             <option value="Assessment">Assessment</option>
                             <option value="Hospitalized">Hospitalized</option>
                             <option value="Inactive">Inactive</option>
                             <option value="Deceased">Deceased</option>
                         </select>
                     </div>
                     <div className="flex gap-2">
                          <button 
                            type="button" 
                            onClick={handleArchiveClient}
                            className="text-xs border border-slate-300 text-slate-600 px-3 py-1.5 rounded hover:bg-slate-50 flex items-center"
                          >
                              <Archive size={14} className="mr-1" /> Archive
                          </button>
                          <button 
                            type="button" 
                            onClick={handleDeleteClient}
                            className="text-xs border border-red-200 text-red-600 px-3 py-1.5 rounded hover:bg-red-50 flex items-center"
                          >
                              <Trash2 size={14} className="mr-1" /> Delete
                          </button>
                     </div>
                </div>

                {/* Section 1: Identity */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                        <User size={14} className="mr-2 text-slate-500" /> Personal Details
                    </h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">First Name</label>
                            <input 
                                type="text" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.firstName}
                                onChange={e => setEditFormData({...editFormData, firstName: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Last Name</label>
                            <input 
                                type="text" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.lastName}
                                onChange={e => setEditFormData({...editFormData, lastName: e.target.value})}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date of Birth</label>
                            <input 
                                type="date" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.dob}
                                onChange={e => setEditFormData({...editFormData, dob: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Gender</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.gender}
                                onChange={e => setEditFormData({...editFormData, gender: e.target.value})}
                            >
                                <option value="">Select...</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">NIE / ID</label>
                            <input 
                                type="text" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.nie}
                                onChange={e => setEditFormData({...editFormData, nie: e.target.value})}
                            />
                        </div>
                    </div>
                </div>

                {/* Section 2: Contact & Onboarding */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                        <Phone size={14} className="mr-2 text-slate-500" /> Contact Information
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                            <input 
                                type="text" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.phone}
                                onChange={e => setEditFormData({...editFormData, phone: e.target.value})}
                            />
                        </div>
                        <div className="relative">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                            <input 
                                type="email" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.email}
                                onChange={e => setEditFormData({...editFormData, email: e.target.value})}
                            />
                            <button 
                                type="button"
                                onClick={handleSendOnboardingFromEdit}
                                className="absolute right-1 top-6 bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold px-2 py-1 rounded transition-colors flex items-center"
                                title="Send Client Record Questionnaire"
                            >
                                <Mail size={12} className="mr-1" /> Send Onboarding
                            </button>
                        </div>
                    </div>
                </div>

                {/* Section 3: Location & Logistics */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center">
                        <MapPin size={14} className="mr-2 text-slate-500" /> Location & Access
                    </h4>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                            <input 
                                type="text" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.address}
                                onChange={e => setEditFormData({...editFormData, address: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                            <input 
                                type="text" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.city}
                                onChange={e => setEditFormData({...editFormData, city: e.target.value})}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Region</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.region}
                                onChange={e => setEditFormData({...editFormData, region: e.target.value})}
                            >
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="Costa Almeria">Costa Almeria</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Postal Code</label>
                            <input 
                                type="text" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={editFormData.postalCode}
                                onChange={e => setEditFormData({...editFormData, postalCode: e.target.value})}
                            />
                        </div>
                    </div>
                    
                    <div className="border-t border-slate-200 pt-4 mt-2">
                         <div className="flex gap-4">
                             <div className="w-1/3">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center">
                                    <Key size={12} className="mr-1" /> Key Safe Code
                                </label>
                                <input 
                                    type="text" 
                                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none font-mono bg-white"
                                    value={editFormData.keySafeCode}
                                    onChange={e => setEditFormData({...editFormData, keySafeCode: e.target.value})}
                                    placeholder="e.g. 1234"
                                />
                             </div>
                             <div className="flex-1">
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Access Instructions</label>
                                <input 
                                    type="text" 
                                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                    value={editFormData.accessInstructions}
                                    onChange={e => setEditFormData({...editFormData, accessInstructions: e.target.value})}
                                    placeholder="e.g. Gate code, dog in garden..."
                                />
                             </div>
                         </div>
                    </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                    <button 
                        type="button" 
                        onClick={() => setIsEditModalOpen(false)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                    >
                        <Save size={16} className="mr-2" /> Save Changes
                    </button>
                </div>
            </form>
        </Modal>

        {/* ... Other Modals ... */}
        <Modal isOpen={isDocModalOpen} onClose={() => setIsDocModalOpen(false)} title="Upload Document">
             <form onSubmit={handleAddDocument} className="space-y-4">
                {/* ... fields ... */}
                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsDocModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Upload</button>
                </div>
            </form>
        </Modal>
        <Modal isOpen={isNoteModalOpen} onClose={() => setIsNoteModalOpen(false)} title="Log Note">
             <form onSubmit={handleAddNote} className="space-y-4">
                {/* ... fields ... */}
                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsNoteModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Save</button>
                </div>
            </form>
        </Modal>
        <Modal isOpen={isFamilyModalOpen} onClose={() => setIsFamilyModalOpen(false)} title="Invite Family">
             <form onSubmit={handleInviteFamily} className="space-y-4">
                {/* ... fields ... */}
                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsFamilyModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Invite</button>
                </div>
            </form>
        </Modal>
        <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title="Add Care Task">
             <form onSubmit={handleAddTask} className="space-y-4">
                {/* ... fields ... */}
                <div className="pt-4 flex justify-end gap-3">
                    <button type="button" onClick={() => setIsTaskModalOpen(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg">Add</button>
                </div>
            </form>
        </Modal>

    </div>
  );
};

export default ClientProfile;
