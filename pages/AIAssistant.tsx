
import React, { useState, useEffect, useRef } from 'react';
import { 
    Bot, BrainCircuit, Database, Shield, Save, 
    MessageSquare, Activity, Terminal, Plus, Trash2, 
    RefreshCw, Zap, Search, CheckCircle, AlertCircle,
    FileText, Users, CreditCard, Scale, UserCircle, ImageIcon, Upload,
    Send, Sparkles, ExternalLink, Link as LinkIcon, AlertTriangle, X,
    Sliders, Gauge, Heart, Briefcase, Languages, ShieldAlert,
    Cpu, Wand2, BookOpen, Fingerprint, Mic2, Gavel, Microscope, ListChecks,
    ImageOff, Loader2, HardDrive, ShieldCheck, Clock, ArrowRight, Server,
    Code, Lock, Binary, Globe, FileCheck, Landmark, Compass, Info, Target, LayoutList, TrendingUp, Lightbulb,
    History
} from 'lucide-react';
import { AITrainingExample, AIAccessControl, AIAuditLog } from '../types';
import { api } from '../services/api';
import { mockAILogs, mockKnowledgeSources } from '../services/mockData';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';

const AIAssistant: React.FC = () => {
    const { t, language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'persona' | 'directives' | 'knowledge' | 'logs'>('persona');
    const [isSaved, setIsSaved] = useState(false);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    
    // IDENTITY STATE
    const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');
    const [systemPrompt, setSystemPrompt] = useState(`You are 'Daisy', the intelligence core of Angels Nursing Care Spain. Refer only to BOE and Spanish clinical standards.`);

    // DIRECTIVES STATE
    const [temperature, setTemperature] = useState(0.1);
    const [safetyLevel, setSafetyLevel] = useState('Maximum');
    const [strictMode, setStrictMode] = useState(true);

    const handleSave = () => {
        setIsOptimizing(true);
        setTimeout(() => {
            localStorage.setItem('aiName', aiName);
            localStorage.setItem('aiAvatar', aiAvatar);
            window.dispatchEvent(new Event('ai-settings-changed'));
            setIsOptimizing(false);
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 2000);
        }, 800);
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            
            {/* COMMAND HEADER */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Neural Core</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-purple-500" /> 
                            Global Command Center • Intelligence Engine
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-3 px-4 py-2 bg-purple-50 border border-purple-100 rounded-2xl">
                        <Activity size={14} className="text-purple-600 animate-pulse" />
                        <span className="text-[10px] font-black text-purple-900 uppercase tracking-widest">Model: Gemini 3.0 Pro Active</span>
                    </div>
                    
                    <button 
                        onClick={handleSave}
                        disabled={isOptimizing}
                        className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 flex items-center min-w-[180px] justify-center ${isSaved ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-white hover:bg-purple-600'}`}
                    >
                        {isOptimizing ? (
                            <Loader2 size={16} className="animate-spin mr-2" />
                        ) : isSaved ? (
                            <CheckCircle size={16} className="mr-2" />
                        ) : (
                            <Save size={16} className="mr-2" />
                        )}
                        {isOptimizing ? 'Optimizing...' : isSaved ? 'Weights Locked' : 'Sync Neural Pattern'}
                    </button>
                </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className="bg-white border-b border-slate-100 px-10 flex overflow-x-auto no-scrollbar shrink-0">
                {[
                    { id: 'persona', label: 'Identity & Persona', icon: UserCircle },
                    { id: 'directives', label: 'Operational Directives', icon: Cpu },
                    { id: 'knowledge', label: 'RAG Knowledge Base', icon: Database },
                    { id: 'logs', label: 'Audit Interaction Logs', icon: History }
                ].map(tab => (
                    <button 
                        key={tab.id} 
                        onClick={() => setActiveTab(tab.id as any)} 
                        className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id ? 'border-purple-600 text-purple-700 bg-purple-50/30' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        <tab.icon size={14} /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                <div className="max-w-7xl mx-auto space-y-10 pb-24">
                    
                    {/* PERSONA TAB */}
                    {activeTab === 'persona' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="lg:col-span-2 space-y-10">
                                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8 border-b border-slate-50 pb-6">Entity Configuration</h3>
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assistant Identifier</label>
                                                <input 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner" 
                                                    value={aiName} 
                                                    onChange={e => setAiName(e.target.value)} 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Avatar Vector String</label>
                                                <input 
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner" 
                                                    value={aiAvatar} 
                                                    onChange={e => setAiAvatar(e.target.value)} 
                                                    placeholder="Image URL or Prompt seed" 
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">System Instruction Protocol</label>
                                            <textarea 
                                                className="w-full h-48 bg-slate-50 border border-slate-200 rounded-[2rem] p-6 text-sm font-medium text-slate-700 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner resize-none leading-relaxed" 
                                                value={systemPrompt} 
                                                onChange={e => setSystemPrompt(e.target.value)} 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-8">
                                <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Bot size={140} /></div>
                                    <div className="relative z-10 text-center">
                                        <div className="w-24 h-24 rounded-[2rem] bg-white/10 border border-white/20 p-1 mx-auto mb-6 backdrop-blur-xl">
                                            <img src={currentAiAvatar} className="w-full h-full object-cover rounded-2xl" alt="AI Preview" />
                                        </div>
                                        <h4 className="text-2xl font-black uppercase tracking-tighter mb-1">{aiName}</h4>
                                        <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Active Identity Preview</p>
                                    </div>
                                </div>
                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2"><Lightbulb size={14} className="text-amber-500" /> Interaction Advice</h5>
                                    <p className="text-xs text-slate-500 leading-loose font-medium">Use the system prompt to define clinical guardrails. For example, instruct the assistant to always check the latest BOE (Spanish Official State Gazette) for payroll calculations.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* DIRECTIVES TAB */}
                    {activeTab === 'directives' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8 border-b border-slate-50 pb-6 flex items-center gap-3"><Sliders size={20} className="text-purple-600" /> Reasoning Parameters</h3>
                                <div className="space-y-10">
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center px-1">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temperature (Creativity)</label>
                                            <span className="text-sm font-black text-slate-900">{temperature}</span>
                                        </div>
                                        <input 
                                            type="range" min="0" max="1" step="0.1" 
                                            className="w-full accent-purple-600" 
                                            value={temperature} 
                                            onChange={e => setTemperature(parseFloat(e.target.value))} 
                                        />
                                        <div className="flex justify-between text-[8px] font-black text-slate-300 uppercase tracking-widest"><span>Strict & Deterministic</span><span>Creative & Exploratory</span></div>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Safety Filter Level</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {['Standard', 'High', 'Maximum'].map(level => (
                                                <button 
                                                    key={level} 
                                                    onClick={() => setSafetyLevel(level)}
                                                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${safetyLevel === level ? 'bg-purple-600 text-white border-purple-600 shadow-lg' : 'bg-white text-slate-400 border-slate-100 hover:bg-slate-50'}`}
                                                >
                                                    {level}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8 border-b border-slate-50 pb-6 flex items-center gap-3"><ShieldCheck size={20} className="text-emerald-600" /> Compliance Guardrails</h3>
                                <div className="space-y-6">
                                    {[
                                        { id: 'mode', label: 'Spanish Regulatory Enforcer', desc: 'Forces all answers to cross-reference Spanish Law (BOE).', active: strictMode, toggle: setStrictMode },
                                        { id: 'rag', label: 'Strict Knowledge Grounding', desc: 'AI will only answer using uploaded documents.', active: true, toggle: () => {} },
                                        { id: 'audit', label: 'Log All Interactions', desc: 'Mandatory audit logging for GDPR compliance.', active: true, toggle: () => {} }
                                    ].map(item => (
                                        <div key={item.id} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between gap-6">
                                            <div className="min-w-0">
                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{item.label}</p>
                                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-1">{item.desc}</p>
                                            </div>
                                            <button 
                                                onClick={() => item.toggle(!item.active)}
                                                className={`w-14 h-8 rounded-full transition-all relative shrink-0 ${item.active ? 'bg-emerald-500' : 'bg-slate-200'}`}
                                            >
                                                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-sm ${item.active ? 'left-7' : 'left-1'}`}></div>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* KNOWLEDGE TAB (RAG) */}
                    {activeTab === 'knowledge' && (
                        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
                                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600"><FileText size={24} /></div>
                                    <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Indexed Docs</p><p className="text-2xl font-black text-slate-900 leading-none">1,420</p></div>
                                </div>
                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
                                    <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600"><Zap size={24} /></div>
                                    <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Total Tokens</p><p className="text-2xl font-black text-slate-900 leading-none">1.2M</p></div>
                                </div>
                                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6">
                                    <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600"><Database size={24} /></div>
                                    <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">Vector Store</p><p className="text-2xl font-black text-slate-900 leading-none">Healthy</p></div>
                                </div>
                            </div>

                            <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3"><Database size={18} className="text-purple-600" /> Vector Knowledge Ingestion</h3>
                                    <button className="bg-slate-950 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-purple-600 transition-all"><Plus size={14} /> Add Source</button>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {mockKnowledgeSources.map(source => (
                                        <div key={source.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center gap-6">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${source.isExternal ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                                                    {source.isExternal ? <Globe size={20} /> : <HardDrive size={20} />}
                                                </div>
                                                <div>
                                                    <h4 className="font-black text-slate-800 uppercase text-sm tracking-tight">{source.name}</h4>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">{source.type} • {source.count || source.status} Records</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8">
                                                <div className="text-right hidden md:block">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Last Sync</p>
                                                    <p className="text-xs font-black text-slate-700 uppercase">{source.updated || 'Live'}</p>
                                                </div>
                                                <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"><Trash2 size={18} /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* LOGS TAB */}
                    {activeTab === 'logs' && (
                        <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2 duration-500">
                            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3"><History size={18} className="text-purple-600" /> Operational Interaction Logs</h3>
                                <div className="relative group">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-500 transition-colors" size={14} />
                                    <input type="text" placeholder="Search by user or query..." className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase outline-none focus:ring-4 focus:ring-purple-500/5 transition-all shadow-inner" />
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b">
                                        <tr>
                                            <th className="px-8 py-5">Timestamp</th>
                                            <th className="px-8 py-5">Administrator</th>
                                            <th className="px-8 py-5">Prompt Context</th>
                                            <th className="px-8 py-5">Tokens</th>
                                            <th className="px-8 py-5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mockAILogs.map(log => (
                                            <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-8 py-6 font-mono text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-black text-[10px]">{log.user[0]}</div>
                                                        <span className="text-xs font-black text-slate-800 uppercase tracking-tight">{log.user}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="text-xs text-slate-600 line-clamp-1 italic max-w-md font-medium">"{log.prompt}"</p>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="px-2 py-1 bg-purple-50 text-purple-600 rounded-lg text-[9px] font-black uppercase border border-purple-100">{log.tokensUsed} tx</span>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <button className="p-2 text-slate-300 hover:text-purple-600 transition-colors"><ExternalLink size={16}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {mockAILogs.length === 0 && (
                                            <tr><td colSpan={5} className="py-20 text-center text-slate-300 font-black uppercase text-[10px]">No historical audit data</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIAssistant;
