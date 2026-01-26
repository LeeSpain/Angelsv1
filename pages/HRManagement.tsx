
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Users, Search, Filter, ShieldCheck, AlertTriangle, 
    ChevronRight, MapPin, Briefcase, Plus, UserPlus, 
    FileText, GraduationCap, Clock, MessageSquare, 
    Trash2, Edit, Save, X, MoreHorizontal, History, 
    CheckCircle2, AlertCircle, ExternalLink, ShieldAlert,
    Activity, ClipboardList, TrendingUp, Sparkles, Loader2,
    Calendar, Phone, Mail, BadgeCheck, FileSignature, 
    Lock, RefreshCw, Zap, Building2, Gavel, Microscope,
    Download, User, HelpCircle, Bot, Send as SendIcon, BrainCircuit, Wand2, Mic, Target,
    BookOpen, Info, Compass, LayoutList, Lightbulb, TrendingUp as TrendingUpIcon, Landmark
} from 'lucide-react';
import { api } from '../services/api';
import { Staff, Region, ComplianceStatus, EmploymentType, HRCase, Training, Contract } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import ContractManager from '../components/ContractManager';

type HRTab = 'overview' | 'documents' | 'contracts' | 'training' | 'cases' | 'availability' | 'audit';

const HRManagement: React.FC = () => {
    const { t, language } = useLanguage();
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [activeTab, setActiveTab] = useState<HRTab>('overview');
    const [aiAvatar, setAiAvatar] = useState<string>('');
    const [aiName, setAiName] = useState<string>('Daisy');
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [typeFilter, setTypeFilter] = useState<string>('All');
    const [complianceFilter, setComplianceFilter] = useState<string>('All');

    // Modals
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isCaseModalOpen, setIsCaseModalOpen] = useState(false);
    const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
    const [auditRunning, setAuditRunning] = useState(true);
    const [isDaisyOpen, setIsDaisyOpen] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    // AI INTERFACE STATE
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
        { role: 'bot', text: t('ai.greeting'), timestamp: new Date() }
    ]);

    useEffect(() => {
        const storedName = localStorage.getItem('aiName') || 'Daisy';
        const storedAvatar = localStorage.getItem('aiAvatar') || '';
        setAiName(storedName);
        setAiAvatar(storedAvatar);
        loadStaff();
    }, []);

    const loadStaff = async () => {
        setLoading(true);
        try {
            const data = await api.staff.list();
            setStaffList(data);
        } catch (e) {
            console.error("Failed to load staff dossier");
        } finally {
            setLoading(false);
        }
    };

    const filteredStaff = useMemo(() => {
        return staffList.filter(s => {
            const matchSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(searchTerm.toLowerCase());
            const matchRegion = regionFilter === 'All' || s.region === regionFilter;
            const matchStatus = statusFilter === 'All' || s.status === statusFilter;
            const matchType = typeFilter === 'All' || s.employmentType === typeFilter;
            const matchCompliance = complianceFilter === 'All' || s.complianceStatus === complianceFilter;
            return matchSearch && matchRegion && matchStatus && matchType && matchCompliance;
        });
    }, [staffList, searchTerm, regionFilter, statusFilter, typeFilter, complianceFilter]);

    const handleChatSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        const userMsg = chatInput;
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
        setChatInput('');
        try {
            const response = await api.ai.query({ query: userMsg, language });
            setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
        } catch (e) {
            setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error. Using local backup.", timestamp: new Date() }]);
        }
    };

    const runGlobalAudit = () => {
        setIsAuditModalOpen(true);
        setAuditRunning(true);
        setTimeout(() => setAuditRunning(false), 2000);
    };

    const getComplianceColor = (status: ComplianceStatus) => {
        switch(status) {
            case 'Compliant': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'Docs Expiring': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'Non-Compliant': return 'bg-red-50 text-red-700 border-red-100';
            default: return 'bg-slate-50 text-slate-500 border-slate-200';
        }
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    const DossierTab: React.FC<{ id: HRTab; label: string; icon: any }> = ({ id, label, icon: Icon }) => (
        <button 
            onClick={() => setActiveTab(id)}
            className={`flex items-center px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 whitespace-nowrap ${
                activeTab === id 
                ? 'border-red-600 text-red-700 bg-red-50/30' 
                : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'
            }`}
        >
            <Icon size={14} className="mr-2" /> {label}
        </button>
    );

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            {/* --- PREMIUM UNIFIED HEADER --- */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Welcome back, HR</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • All Regions
                        </span>
                        <button 
                            onClick={() => setIsGuideOpen(true)}
                            className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group"
                        >
                            <Info size={12} className="group-hover:rotate-12 transition-transform" />
                            Complete Overview
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    {/* QUICK START / GUIDE BUTTON */}
                    <button 
                        onClick={() => setIsGuideOpen(true)}
                        className="flex items-center gap-3 bg-white border-2 border-slate-100 hover:border-red-200 p-2.5 pr-5 rounded-2xl shadow-sm transition-all active:scale-95 group"
                    >
                        <div className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                            <BookOpen size={18} />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">HR Command</p>
                            <p className="text-xs font-black text-slate-900 uppercase">System Guide</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => setIsDaisyOpen(true)} 
                        className="flex items-center gap-3 bg-slate-900 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-800 transition-all group group-hover:scale-[1.02] active:scale-95"
                    >
                        <div className="h-10 w-10 rounded-2xl bg-white/5 border-2 border-purple-500/30 flex items-center justify-center text-white shadow-lg group-hover:border-purple-500 transition-all overflow-hidden bg-slate-800 relative">
                            <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                                <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                            </p>
                            <p className="text-xs font-black text-white tracking-tight uppercase">Personnel Intel</p>
                        </div>
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* SIDEBAR: DIRECTORY & FILTERS */}
                <div className={`flex flex-col border-r border-slate-200 bg-white h-full w-full md:w-[420px] shrink-0 shadow-2xl z-10 transition-all ${selectedStaff ? 'hidden xl:flex' : 'flex'}`}>
                    <div className="p-8 border-b border-slate-100 space-y-6 bg-slate-50/50">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase">Personnel Hub</h2>
                            </div>
                            <button 
                                onClick={() => setIsAddModalOpen(true)}
                                className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-2xl shadow-xl active:scale-95 transition-all"
                            >
                                <UserPlus size={24} />
                            </button>
                        </div>
                        
                        <div className="space-y-3">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                                <input 
                                    type="text" 
                                    placeholder="Search by name, ID or role..." 
                                    className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all shadow-sm"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center p-20 text-slate-300 animate-pulse">
                                <Loader2 className="animate-spin mb-4" size={40} />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Staff Files...</p>
                            </div>
                        ) : filteredStaff.map(staff => (
                            <div 
                                key={staff.id} 
                                onClick={() => { setSelectedStaff(staff); setActiveTab('overview'); }}
                                className={`group p-5 rounded-[2rem] border-2 transition-all cursor-pointer relative overflow-hidden ${selectedStaff?.id === staff.id ? 'bg-white border-red-600 shadow-2xl scale-[1.02] ring-8 ring-red-50/50' : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-lg'}`}
                            >
                                <div className="flex items-center gap-5 relative z-10">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all ${selectedStaff?.id === staff.id ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-red-50 group-hover:text-red-600'}`}>
                                        {staff.firstName[0]}{staff.lastName[0]}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-black text-slate-900 uppercase tracking-tighter text-base truncate">{staff.firstName} {staff.lastName}</h4>
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{staff.role}</span>
                                            <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase border tracking-tighter ${getComplianceColor(staff.complianceStatus)}`}>
                                                {staff.complianceStatus}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight size={20} className={`transition-transform duration-300 ${selectedStaff?.id === staff.id ? 'text-red-600 translate-x-1' : 'text-slate-200'}`} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 bg-slate-900 text-white shrink-0">
                        <button 
                            onClick={runGlobalAudit}
                            className="w-full bg-red-600 hover:bg-white hover:text-red-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            <ShieldAlert size={18} /> Run Compliance Audit
                        </button>
                    </div>
                </div>

                {/* MAIN CONTENT Dossier */}
                <div className="flex-1 bg-slate-50 relative overflow-hidden flex flex-col">
                    {selectedStaff ? (
                        <div className="flex-1 flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
                            <div className="bg-white border-b border-slate-200 shrink-0 px-10 pt-10 shadow-sm relative overflow-hidden">
                                <div className="flex justify-between items-start mb-10 gap-6 relative z-10">
                                    <div className="flex items-center gap-8">
                                        <div className="relative group">
                                            <div className="h-24 w-24 rounded-[2.5rem] bg-slate-950 flex items-center justify-center text-white text-4xl font-black border-4 border-white shadow-2xl">
                                                {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-4">
                                                <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">{selectedStaff.firstName} {selectedStaff.lastName}</h2>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-6 mt-3">
                                                <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><MapPin size={14} className="mr-1.5 text-red-500" /> {selectedStaff.region}</span>
                                                <span className="flex items-center text-slate-400 text-xs font-black uppercase tracking-widest"><Briefcase size={14} className="mr-1.5 text-blue-500" /> {selectedStaff.employmentType}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedStaff(null)} className="p-3 bg-slate-900 rounded-2xl text-white hover:bg-red-600 transition-all shadow-xl"><X size={24}/></button>
                                </div>
                                <div className="flex space-x-1 border-b border-slate-100 overflow-x-auto no-scrollbar">
                                    <DossierTab id="overview" label="Profile Dossier" icon={UserPlus} />
                                    <DossierTab id="documents" label="Compliance Vault" icon={ShieldCheck} />
                                    <DossierTab id="contracts" label="Legal Contracts" icon={FileSignature} />
                                    <DossierTab id="training" label="Training Matrix" icon={GraduationCap} />
                                    <DossierTab id="cases" label="HR Issues" icon={Gavel} />
                                    <DossierTab id="audit" label="Audit Trail" icon={History} />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                                <div className="max-w-6xl mx-auto space-y-10">
                                    {activeTab === 'overview' && (
                                        <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2"><User size={14} className="text-red-500"/> Personal Identity</h4>
                                            <div className="grid grid-cols-2 gap-10">
                                                <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Email</label><p className="font-black text-slate-800">{selectedStaff.email}</p></div>
                                                <div><label className="text-[9px] font-black text-slate-300 uppercase block mb-1">Phone</label><p className="font-black text-slate-800">{selectedStaff.phone}</p></div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
                            <div className="max-w-md">
                                <div className="w-32 h-32 bg-white rounded-[3rem] shadow-3xl flex items-center justify-center mx-auto mb-10 text-slate-100 border border-slate-100">
                                    <Users size={64} strokeWidth={1} />
                                </div>
                                <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter uppercase">HR Workflow Portal</h3>
                                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.2em] leading-loose">Select a professional from the directory to review their clinical dossier.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODALS */}
            <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
                <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                    <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/30 relative">
                        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            {chatMessages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none shadow-xl' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>
                                        {m.role === 'bot' && (
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-5 h-5 rounded-lg bg-purple-100 flex items-center justify-center"><Bot size={12} className="text-purple-600"/></div>
                                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{aiName}</span>
                                            </div>
                                        )}
                                        <div className="font-medium">{m.text}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-white border-t border-slate-100">
                            <form onSubmit={handleChatSend} className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-300">
                                    <Mic size={20} className="hover:text-purple-600 cursor-pointer transition-colors" />
                                </div>
                                <input 
                                    type="text" 
                                    value={chatInput} 
                                    onChange={e => setChatInput(e.target.value)} 
                                    className="w-full pl-12 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 outline-none" 
                                    placeholder={t('ai.chat_placeholder')} 
                                />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all active:scale-95 group-focus-within:bg-purple-600">
                                    <SendIcon size={20}/>
                                </button>
                            </form>
                        </div>
                    </div>
                    <div className="w-full lg:w-[350px] p-8 space-y-8 overflow-y-auto custom-scrollbar bg-white">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                <BrainCircuit size={14} className="text-purple-600" /> Neural Context
                            </h4>
                            <div className="p-5 bg-purple-50 rounded-[1.8rem] border border-purple-100 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><Users size={18} className="text-purple-600" /></div>
                                    <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Personnel</p><p className="text-lg font-black text-purple-900 leading-none">{staffList.length} Records</p></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* --- COMPLETE OVERVIEW & STEP-BY-STEP GUIDE MODAL --- */}
            <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="HR & Strategic Finance Overview" size="lg">
                <div className="space-y-10 py-6">
                    <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Target size={120} /></div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Strategic Mission</h3>
                            <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">Global Personnel <br/><span className="text-red-600 italic font-serif lowercase">and</span> Yield Command.</h4>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium">This dashboard is the centralized intelligence hub for managing the clinical human resources and regional fiscal health of Angels Nursing Care. It is built to balance high-standard care with operational ROI.</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2">
                            <LayoutList size={14} className="text-red-500" /> Professional Workflow Guide
                        </h3>
                        
                        <div className="space-y-4">
                            {[
                                { step: "01", title: "Analyze Regional Performance", desc: "Start with 'Revenue vs. Direct OpEx'. Ensure each coastline maintains a healthy margin above 25%.", icon: TrendingUpIcon, color: "text-blue-600 bg-blue-50" },
                                { step: "02", title: "Audit Personnel Strength", desc: "Verify that 'Personnel Strength' matches clinical demand. Cross-check compliance in the detailed staff view.", icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
                                { step: "03", title: "Review Fiscal Pipeline", desc: "Audit 'Gross Pipeline' and 'Regional EBITDA' to project next-month cash flows and payroll.", icon: Landmark, color: "text-purple-600 bg-purple-50" },
                                { step: "04", title: "Coordinate with AI Core", desc: "Use Daisy to run instant compliance audits on contracts or to summarize labor cost trends.", icon: BrainCircuit, color: "text-red-600 bg-red-50" }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm transition-all group-hover:scale-110 ${item.color}`}>
                                            <item.icon size={20} />
                                        </div>
                                        {idx < 3 && <div className="w-0.5 h-12 bg-slate-100 my-2" />}
                                    </div>
                                    <div className="pt-1">
                                        <div className="flex items-center gap-3 mb-1.5">
                                            <span className="text-[10px] font-black text-slate-300 font-mono tracking-tighter">PHASE_{item.step}</span>
                                            <h5 className="font-black text-slate-900 uppercase tracking-tight text-base">{item.title}</h5>
                                        </div>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Lightbulb size={20} />
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-[220px]">Real-time synchronization with Spanish fiscal and clinical registers.</p>
                        </div>
                        <button onClick={() => setIsGuideOpen(false)} className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-red-600 transition-all active:scale-95">Understood • Close Guide</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default HRManagement;
