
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
    Code, Lock, Binary, Globe, FileCheck, Landmark, Compass, Info, Target, LayoutList, TrendingUp, Lightbulb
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
    
    const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');
    const [systemPrompt, setSystemPrompt] = useState(`You are 'Daisy', the intelligence core of Angels Nursing Care Spain. Refer only to BOE and Spanish clinical standards.`);

    const handleSave = () => {
        localStorage.setItem('aiName', aiName);
        localStorage.setItem('aiAvatar', aiAvatar);
        window.dispatchEvent(new Event('ai-settings-changed'));
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            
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
                    <button 
                        onClick={handleSave}
                        className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 flex items-center ${isSaved ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-white hover:bg-purple-600'}`}
                    >
                        {isSaved ? <CheckCircle size={16} className="mr-2" /> : <Save size={16} className="mr-2" />}
                        {isSaved ? 'Weights Locked' : 'Sync Neural Pattern'}
                    </button>
                </div>
            </div>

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
                <div className="max-w-6xl mx-auto space-y-10 pb-24">
                    {activeTab === 'persona' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="lg:col-span-2 space-y-10">
                                <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8 border-b border-slate-50 pb-6">Entity Configuration</h3>
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assistant Identifier</label>
                                                <input className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner" value={aiName} onChange={e => setAiName(e.target.value)} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Avatar Vector String</label>
                                                <input className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner" value={aiAvatar} onChange={e => setAiAvatar(e.target.value)} placeholder="Image URL" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">System Instruction Protocol</label>
                                            <textarea className="w-full h-40 bg-slate-50 border border-slate-200 rounded-[2rem] p-6 text-sm font-medium text-slate-700 outline-none focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 transition-all shadow-inner resize-none" value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} />
                                        </div>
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
