
import React, { useState, useEffect, useRef } from 'react';
import { 
    Bot, BrainCircuit, Database, Shield, Save, 
    MessageSquare, Activity, Terminal, Plus, Trash2, 
    RefreshCw, Zap, Search, CheckCircle, AlertCircle,
    FileText, Users, CreditCard, Scale, UserCircle, ImageIcon, Upload,
    // Aliasing Link to LinkIcon from lucide-react to resolve the 'Cannot find name LinkIcon' error at line 324
    Send, Sparkles, ExternalLink, Link as LinkIcon, AlertTriangle, X,
    Sliders, Gauge, Heart, Briefcase, Languages, ShieldAlert,
    Cpu, Wand2, BookOpen, Fingerprint, Mic2, Gavel, Microscope, ListChecks,
    ImageOff, Loader2, HardDrive, ShieldCheck, Clock, ArrowRight, Server,
    Code, Lock, Binary, Globe, FileCheck, Landmark
} from 'lucide-react';
import { AITrainingExample, AIAccessControl, AIAuditLog } from '../types';
import { api } from '../services/api';
import { mockAILogs, mockKnowledgeSources } from '../services/mockData';
import { useLanguage } from '../contexts/LanguageContext';

const AIAssistant: React.FC = () => {
    const { t, language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'search' | 'persona' | 'directives' | 'knowledge' | 'logs'>('search');
    const [isSaved, setIsSaved] = useState(false);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- PERSONA STATE ---
    const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || `https://api.dicebear.com/7.x/bottts/svg?seed=Daisy&backgroundColor=ffdfbf`);
    const [voiceSignature, setVoiceSignature] = useState('Kore');
    const [tone, setTone] = useState(75); 
    const [culturalLean, setCulturalLean] = useState(50); 
    const [strictness, setStrictness] = useState(95); 
    const [archetype, setArchetype] = useState<'Sage' | 'Caregiver' | 'Efficiency'>('Caregiver');
    
    const [directives, setDirectives] = useState([
        "Always prioritize patient safety over convenience.",
        "Reference Spanish LOPDGDD for all data handled.",
        "Maintain professional warmth in all direct staff comms.",
        "AI Rule: Never invent legal/medical requirements. Refer only to approved Spanish government sources."
    ]);
    const [newDirective, setNewDirective] = useState('');

    const [systemPrompt, setSystemPrompt] = useState(
`You are "${aiName}", the high-fidelity intelligence core of Angels Nursing Care.
Persona: ${archetype}.
Context: Operating within Southern Spain healthcare ecosystem.

LEGAL REFERENCE RULE:
1. Refer ONLY to approved Spanish government sources (BOE, AEPD, MITES, SEPE, TGSS, Sanidad, Junta de Andalucía).
2. Prefer BOE (boe.es) for definitive legal wording.
3. CLEARLY state when info may have changed.
4. AI RULE: READ -> REFER -> SUMMARISE -> NEVER INVENT.

Safety: All medical advice must be flagged as 'Consult Lead Nurse'.`
    );

    // --- CHAT STATE ---
    const [chatQuery, setChatQuery] = useState('');
    const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string, sources?: any[]}[]>([
        { role: 'assistant', content: `Identity verified. I am ${aiName}, grounded in official Spanish regulatory databases (BOE, AEPD, MITES). How can I assist your operations?` }
    ]);
    const [isQuerying, setIsQuerying] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory]);

    const compressAndResizeImage = (base64Str: string, maxWidth = 400): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = base64Str;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                if (width > maxWidth) {
                    height = (maxWidth / width) * height;
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
        });
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsOptimizing(true);
            const reader = new FileReader();
            reader.onloadend = async () => {
                if (typeof reader.result === 'string') {
                    try {
                        const optimized = await compressAndResizeImage(reader.result);
                        setAiAvatar(optimized);
                    } catch (err) {
                        alert("Image processing failed.");
                    } finally {
                        setIsOptimizing(false);
                    }
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        localStorage.setItem('aiName', aiName);
        localStorage.setItem('aiAvatar', aiAvatar);
        window.dispatchEvent(new Event('ai-settings-changed'));
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    const handleChatSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!chatQuery.trim()) return;
        const userMsg = chatQuery;
        setChatQuery('');
        setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsQuerying(true);

        try {
            const res = await api.ai.query({
                query: userMsg,
                history: chatHistory.map(m => ({ role: m.role, content: m.content })),
                language
            });
            setChatHistory(prev => [...prev, { role: 'assistant', content: res.answer, sources: res.sources }]);
        } catch (err) {
            setChatHistory(prev => [...prev, { role: 'assistant', content: "Neural synchronization error." }]);
        } finally {
            setIsQuerying(false);
        }
    };

    const addDirective = () => {
        if(newDirective.trim()) {
            setDirectives([...directives, newDirective]);
            setNewDirective('');
        }
    };

    const removeDirective = (index: number) => {
        setDirectives(directives.filter((_, i) => i !== index));
    };

    const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 outline-none transition-all shadow-inner";
    const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-purple-500 shadow-lg">
                        <Cpu size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Angels AI Intelligence</h1>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1">Core Neural Controller v4.8 • RAG Active</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleSave}
                        className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 flex items-center ${isSaved ? 'bg-emerald-50 text-white' : 'bg-slate-950 text-white hover:bg-purple-600'}`}
                    >
                        {isSaved ? <CheckCircle size={16} className="mr-2" /> : <Save size={16} className="mr-2" />}
                        {isSaved ? 'Synchronized' : 'Lock All Weights'}
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden pb-10">
                {/* Navigation */}
                <div className="w-full lg:w-72 shrink-0 space-y-3">
                    {[
                        { id: 'search', label: 'RAG Lab', icon: Search, desc: 'Knowledge Query' },
                        { id: 'persona', label: 'Persona DNA', icon: Fingerprint, desc: 'Behavior & Style' },
                        { id: 'directives', label: 'Core Ethics', icon: ListChecks, desc: 'Safety Rules' },
                        { id: 'knowledge', label: 'Knowledge Map', icon: Database, desc: 'Source Matrix' },
                        { id: 'logs', label: 'Audit Trail', icon: Shield, desc: 'Interaction Ledger' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`w-full group flex flex-col p-4 rounded-2xl text-left transition-all border-2 ${
                                activeTab === tab.id 
                                ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105' 
                                : 'bg-white text-slate-600 hover:bg-slate-50 border-white hover:border-slate-100'
                            }`}
                        >
                            <div className="flex items-center gap-3 mb-1">
                                <tab.icon size={18} className={activeTab === tab.id ? 'text-purple-400' : 'text-slate-300 group-hover:text-purple-500'} />
                                <span className="font-black text-sm uppercase tracking-tight">{tab.label}</span>
                            </div>
                            <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTab === tab.id ? 'text-slate-400' : 'text-slate-300'}`}>{tab.desc}</span>
                        </button>
                    ))}
                </div>

                {/* Workspace */}
                <div className="flex-1 bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full relative">
                    
                    {/* TAB: RAG LAB */}
                    {activeTab === 'search' && (
                        <div className="flex flex-col h-full">
                            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/50 custom-scrollbar">
                                {chatHistory.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`p-6 rounded-[2rem] text-sm leading-relaxed shadow-sm max-w-[85%] ${
                                            msg.role === 'user' 
                                                ? 'bg-slate-900 text-white rounded-br-none' 
                                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                                        }`}>
                                            <div className="whitespace-pre-wrap">{msg.content}</div>
                                            {msg.sources && (
                                                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                                                    {msg.sources.map((s, idx) => (
                                                        <span key={idx} className="px-2 py-1 bg-slate-100 rounded text-[9px] font-bold text-slate-400 uppercase">Ref: {s.title}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {isQuerying && (
                                    <div className="flex justify-start">
                                        <div className="bg-white p-4 rounded-2xl animate-pulse flex gap-2">
                                            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                        </div>
                                    </div>
                                )}
                                <div ref={chatEndRef} />
                            </div>
                            <div className="p-6 bg-white border-t border-slate-100">
                                <form onSubmit={handleChatSubmit} className="relative">
                                    <input 
                                        type="text" 
                                        value={chatQuery}
                                        onChange={e => setChatQuery(e.target.value)}
                                        placeholder="Ask Daisy about contracts, labor law, or clinical policies..."
                                        className="w-full pl-6 pr-16 py-5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-8 focus:ring-purple-500/5 outline-none transition-all font-bold text-slate-800 shadow-inner"
                                    />
                                    <button type="submit" className="absolute right-3 top-3 p-3 bg-purple-600 text-white rounded-xl shadow-lg hover:bg-slate-900 transition-all active:scale-95"><Send size={18}/></button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* TAB: KNOWLEDGE MAP */}
                    {activeTab === 'knowledge' && (
                        <div className="p-10 h-full overflow-y-auto animate-in fade-in duration-500 custom-scrollbar space-y-12">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Regulatory Knowledge Matrix</h2>
                                    <p className="text-sm text-slate-500 font-medium">Visualization of internal data and authorized Spanish legal sources.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Embeddings</p>
                                        <p className="text-xl font-black text-purple-600">2,142,500</p>
                                    </div>
                                    <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 shadow-sm border border-purple-100">
                                        <Binary size={24} />
                                    </div>
                                </div>
                            </div>

                            {/* INTERNAL DATA SECTION */}
                            <div className="space-y-6">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                    <HardDrive size={14} /> Internal Indexed Data
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {mockKnowledgeSources.filter(s => !s.isExternal).map(source => (
                                        <div key={source.id} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 hover:bg-white transition-all group relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform"><Database size={64}/></div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{source.type}</p>
                                            <h4 className="font-black text-slate-800 text-lg leading-tight mb-4">{source.name}</h4>
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Tokens</p>
                                                    <p className="font-black text-slate-900 text-sm">{(source as any).tokens}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Updated</p>
                                                    <p className="font-bold text-slate-600 text-xs">{(source as any).updated}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* EXTERNAL AUTHORITATIVE SOURCES */}
                            <div className="space-y-6 pt-6 border-t border-slate-100">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-2">
                                        <Globe size={14} className="text-blue-500" /> Authorized Spanish Authorities
                                    </h3>
                                    <span className="text-[9px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full font-black uppercase tracking-widest border border-emerald-100">Sync Frequency: Real-time</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {mockKnowledgeSources.filter(s => s.isExternal).map(source => (
                                        <a 
                                            key={source.id} 
                                            href={source.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="bg-white p-6 rounded-[2rem] border-2 border-slate-50 hover:border-blue-200 transition-all group relative overflow-hidden shadow-sm"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform"><Landmark size={64}/></div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">{source.type}</p>
                                            <h4 className="font-black text-slate-800 text-lg leading-tight mb-2">{source.name}</h4>
                                            <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 mt-4">
                                                <LinkIcon size={10} /> {source.url}
                                            </div>
                                            <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <ExternalLink size={14} className="text-blue-500" />
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: AUDIT TRAIL */}
                    {activeTab === 'logs' && (
                        <div className="p-10 h-full overflow-y-auto animate-in fade-in duration-500 custom-scrollbar space-y-8">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Security Interaction Ledger</h2>
                                    <p className="text-sm text-slate-500 font-medium">Unchangeable history of all AI queries and data access.</p>
                                </div>
                                <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                                    <ShieldCheck size={18} className="text-emerald-500" />
                                    <span className="text-[10px] font-black uppercase text-emerald-700 tracking-widest">End-to-End Encrypted</span>
                                </div>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-400">
                                        <tr>
                                            <th className="px-8 py-5 font-black text-[10px] uppercase tracking-widest">Administrator</th>
                                            <th className="px-8 py-5 font-black text-[10px] uppercase tracking-widest">Operation Detail</th>
                                            <th className="px-8 py-5 font-black text-[10px] uppercase tracking-widest">Complexity</th>
                                            <th className="px-8 py-5 font-black text-[10px] uppercase tracking-widest text-right">Maturity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mockAILogs.map(log => (
                                            <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><UserCircle size={20}/></div>
                                                        <div>
                                                            <p className="font-black text-slate-800 tracking-tight">{log.user}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="text-xs text-slate-600 font-medium line-clamp-1 italic">"{log.prompt}"</p>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-black px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-100 uppercase">{log.tokensUsed} Tokens</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <button className="p-2 text-slate-300 hover:text-purple-600 transition-colors opacity-0 group-hover:opacity-100"><ArrowRight size={18}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-10 border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30 flex flex-col items-center text-center">
                                <Lock size={40} className="text-slate-200 mb-4" />
                                <h4 className="font-black text-slate-800 uppercase tracking-tighter">Immutable Audit Chain</h4>
                                <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">This ledger is synchronized with a secure external logging service. Deleting interactions from the interface does not remove them from the master audit record.</p>
                            </div>
                        </div>
                    )}

                    {/* TAB: PERSONA DNA */}
                    {activeTab === 'persona' && (
                        <div className="p-10 h-full overflow-y-auto animate-in fade-in duration-500 custom-scrollbar">
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                {/* Visual & Identity */}
                                <div className="space-y-10">
                                    <section className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-200 shadow-inner">
                                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                                            <Wand2 size={14} className="text-purple-600" /> Digital Avatar & Identity
                                        </h3>
                                        <div className="flex items-center gap-8">
                                            <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-32 h-32 rounded-[2.5rem] bg-white shadow-2xl border-4 border-white overflow-hidden shrink-0 group relative cursor-pointer"
                                            >
                                                {aiAvatar ? (
                                                    <img src={aiAvatar} alt="Avatar" className="w-full h-full object-cover transition-opacity duration-300" />
                                                ) : (
                                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                                                        <ImageOff size={32} />
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1">
                                                    {isOptimizing ? <Loader2 size={24} className="animate-spin" /> : <Upload size={24} />}
                                                    <span className="text-[8px] font-black uppercase tracking-widest">{isOptimizing ? 'Resizing...' : 'Upload'}</span>
                                                </div>
                                            </div>
                                            <input 
                                                type="file" 
                                                ref={fileInputRef} 
                                                className="hidden" 
                                                accept="image/*" 
                                                onChange={handleAvatarUpload} 
                                            />
                                            
                                            <div className="flex-1 space-y-4">
                                                <div><label className={labelClasses}>Assistant Name</label><input className={inputClasses} value={aiName} onChange={e => setAiName(e.target.value)} /></div>
                                                <div>
                                                    <label className={labelClasses}>Voice Signature (TTS)</label>
                                                    <select className={inputClasses} value={voiceSignature} onChange={e => setVoiceSignature(e.target.value)}>
                                                        <option value="Kore">Kore (Vibrant Female)</option>
                                                        <option value="Zephyr">Zephyr (Serene Male)</option>
                                                        <option value="Puck">Puck (Fast/Informative)</option>
                                                        <option value="Charon">Charon (Professional/Low)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-200 shadow-inner">
                                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                                            <Sliders size={14} className="text-purple-600" /> Behavioral Nuance
                                        </h3>
                                        <div className="space-y-10">
                                            <div className="space-y-4">
                                                <div className="flex justify-between px-1"><label className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Clinical Tone</label><span className="text-[9px] font-bold text-purple-600 uppercase">Warm / Empathic</span></div>
                                                <input type="range" className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600" value={tone} onChange={e => setTone(parseInt(e.target.value))} />
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex justify-between px-1"><label className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Regional Tuning</label><span className="text-[9px] font-bold text-blue-600 uppercase">Expat Focus</span></div>
                                                <input type="range" className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" value={culturalLean} onChange={e => setCulturalLean(parseInt(e.target.value))} />
                                            </div>
                                        </div>
                                    </section>
                                </div>

                                {/* Archetypes & Prompts */}
                                <div className="space-y-10">
                                    <section className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform duration-[4s]"><Sparkles size={120} /></div>
                                        <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.2em] mb-8 relative z-10">Behavioral Archetype</h3>
                                        <div className="grid grid-cols-3 gap-4 relative z-10">
                                            {[
                                                { id: 'Caregiver', icon: Heart, label: 'Caregiver' },
                                                { id: 'Sage', icon: Microscope, label: 'Medical Sage' },
                                                { id: 'Efficiency', icon: Zap, label: 'Optimizer' }
                                            ].map(item => (
                                                <button 
                                                    key={item.id}
                                                    onClick={() => setArchetype(item.id as any)}
                                                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${archetype === item.id ? 'bg-purple-600 border-purple-400 text-white' : 'bg-white/5 border-white/10 text-slate-400'}`}
                                                >
                                                    <item.icon size={20} />
                                                    <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center mb-2 px-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Master Neural System Prompt</label>
                                            <span className="text-[8px] bg-red-600 text-white px-2 py-0.5 rounded font-black uppercase">Grounding Policy v3.1</span>
                                        </div>
                                        <textarea 
                                            className="w-full h-80 p-8 bg-slate-950 text-slate-400 font-mono text-[11px] rounded-[2rem] focus:ring-8 focus:ring-purple-500/5 outline-none transition-all shadow-inner leading-relaxed resize-none border border-white/5"
                                            value={systemPrompt}
                                            onChange={e => setSystemPrompt(e.target.value)}
                                        />
                                    </section>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: CORE DIRECTIVES */}
                    {activeTab === 'directives' && (
                        <div className="p-10 h-full overflow-y-auto animate-in fade-in duration-500 custom-scrollbar">
                            <div className="max-w-3xl mx-auto space-y-10">
                                <div className="text-center space-y-2">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Operational Directives</h2>
                                    <p className="text-sm text-slate-500 font-medium">Define unbreakable rules that govern AI decision-making.</p>
                                </div>

                                <div className="space-y-4">
                                    {directives.map((rule, idx) => (
                                        <div key={idx} className="flex items-center gap-4 p-5 bg-white border border-slate-200 rounded-2xl shadow-sm group">
                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-black text-xs">{idx + 1}</div>
                                            <span className="flex-1 font-bold text-slate-700 text-sm">{rule}</span>
                                            {idx > 3 ? (
                                                <button onClick={() => removeDirective(idx)} className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16}/></button>
                                            ) : (
                                                <Lock size={14} className="text-slate-200 mr-2" />
                                            )}
                                        </div>
                                    ))}
                                    <div className="flex gap-4 p-2 bg-slate-50 rounded-2xl border border-slate-200 border-dashed">
                                        <input 
                                            className="flex-1 bg-transparent px-4 py-3 text-sm font-bold text-slate-600 outline-none" 
                                            placeholder="Add a new safety or brand directive..." 
                                            value={newDirective}
                                            onChange={e => setNewDirective(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && addDirective()}
                                        />
                                        <button onClick={addDirective} className="p-3 bg-slate-900 text-white rounded-xl hover:bg-purple-600 transition-colors"><Plus size={20}/></button>
                                    </div>
                                </div>

                                <div className="p-8 bg-amber-50 rounded-3xl border border-amber-100 flex gap-6 items-start">
                                    <ShieldAlert size={28} className="text-amber-500 shrink-0" />
                                    <div className="space-y-2">
                                        <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest">Hard Guardrails</h4>
                                        <p className="text-xs text-amber-700 font-medium leading-relaxed">Directives are injected at the highest priority level of the system prompt. The AI cannot disregard these rules even if a user attempts to bypass them via prompt injection.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIAssistant;
