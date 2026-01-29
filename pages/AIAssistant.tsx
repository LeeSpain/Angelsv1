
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
    History, Camera, RotateCcw, Edit, MoreVertical, Star
} from 'lucide-react';
import { AITrainingExample, AIAccessControl, AIAuditLog, LegalSource } from '../types';
import { api } from '../services/api';
import { mockAILogs, mockKnowledgeSources, mockLegalSources } from '../services/mockData';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';
import DashboardPage from '../components/dashboard/DashboardPage';

const AIAssistant: React.FC = () => {
    const { t, language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'persona' | 'directives' | 'knowledge' | 'logs'>('persona');
    const [isSaved, setIsSaved] = useState(false);
    const [isOptimizing, setIsOptimizing] = useState(false);
    
    // IDENTITY STATE
    const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');
    const [systemPrompt, setSystemPrompt] = useState(`You are 'Daisy', the highly professional intelligence partner of Angels Nursing Care Spain. Reference BOE/AEPD live for all legal queries.`);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // DIRECTIVES STATE
    const [temperature, setTemperature] = useState(0.1);
    const [safetyLevel, setSafetyLevel] = useState('Maximum');
    const [legalEnforcement, setLegalEnforcement] = useState(true);

    // KNOWLEDGE / LEGAL SOURCES STATE
    const [legalSources, setLegalSources] = useState<LegalSource[]>(() => {
        const saved = localStorage.getItem('angels_db_legal_sources');
        return saved ? JSON.parse(saved) : mockLegalSources;
    });
    const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
    const [editingSource, setEditingSource] = useState<Partial<LegalSource> | null>(null);

    const handleSave = () => {
        setIsOptimizing(true);
        setTimeout(() => {
            localStorage.setItem('aiName', aiName);
            localStorage.setItem('aiAvatar', aiAvatar);
            localStorage.setItem('angels_db_legal_sources', JSON.stringify(legalSources));
            
            window.dispatchEvent(new Event('ai-settings-changed'));
            window.dispatchEvent(new Event('site-settings-changed'));
            window.dispatchEvent(new CustomEvent('neural-identity-update', { 
                detail: { name: aiName, avatar: aiAvatar } 
            }));

            setIsOptimizing(false);
            setIsSaved(true);
            setTimeout(() => setIsSaved(false), 2000);
        }, 800);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setAiAvatar(base64String);
        };
        reader.readAsDataURL(file);
    };

    const resetAvatar = () => setAiAvatar('');

    const handleAddOrEditSource = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSource) return;

        if (editingSource.id) {
            // Update
            setLegalSources(prev => prev.map(s => s.id === editingSource.id ? (editingSource as LegalSource) : s));
        } else {
            // Add New
            const newSource: LegalSource = {
                id: `ls_${Date.now()}`,
                name: editingSource.name || 'New Source',
                url: editingSource.url || '',
                scope: editingSource.scope || 'General',
                priority: editingSource.priority || 'Secondary',
                lastSynced: new Date().toISOString()
            };
            setLegalSources(prev => [...prev, newSource]);
        }
        setIsSourceModalOpen(false);
        setEditingSource(null);
    };

    const deleteSource = (id: string) => {
        if (window.confirm("Sever connection to this legal authority? This will remove it from Daisy's grounding matrix.")) {
            setLegalSources(prev => prev.filter(s => s.id !== id));
        }
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;
    const inputClasses = "w-full bg-muted/30 border border-input rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all";
    const labelClasses = "text-[10px] font-black text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    return (
        <DashboardPage 
            title={t('ai.title')} 
            subtitle={language === 'es' ? "Núcleo Neural • Gestión de Inteligencia Centralizada" : "Neural Core • Centralized Intelligence Management"}
            actions={
                <button 
                    onClick={handleSave}
                    disabled={isOptimizing}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all flex items-center gap-2 ${isSaved ? 'bg-status-active text-white' : 'bg-primary text-white hover:opacity-90 active:scale-95'}`}
                >
                    {isOptimizing ? <Loader2 className="h-4 w-4 animate-spin" /> : isSaved ? <CheckCircle className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                    {isOptimizing ? 'Optimizing...' : isSaved ? 'Pattern Locked' : 'Sync Neural Core'}
                </button>
            }
        >
            <div className="flex gap-2 border-b mb-8 overflow-x-auto no-scrollbar">
                {[
                    { id: 'persona', label: t('ai.identity_persona'), icon: UserCircle },
                    { id: 'directives', label: 'Operational Directives', icon: Cpu },
                    { id: 'knowledge', label: 'Legal Grounding', icon: Database },
                    { id: 'logs', label: 'Audit Trail', icon: History }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-6 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all border-b-2 whitespace-nowrap flex items-center gap-3 ${activeTab === tab.id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    >
                        <tab.icon size={14} /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="max-w-6xl space-y-8 pb-32">
                {activeTab === 'persona' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
                        <div className="lg:col-span-2 space-y-8">
                            <div className="bg-card border rounded-[2.5rem] p-10 shadow-sm space-y-8 border-slate-200">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-6">
                                    <h3 className="text-xl font-black uppercase tracking-tight text-slate-900">Daisy Intelligence Entity</h3>
                                    <button onClick={resetAvatar} className="text-[10px] font-black text-primary flex items-center gap-2 hover:underline">
                                        <RotateCcw size={14}/> {t('ai.reset_default')}
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className={labelClasses}>{t('ai.assistant_name')}</label>
                                        <input className={inputClasses} value={aiName} onChange={e => setAiName(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className={labelClasses}>{t('ai.avatar_image')}</label>
                                        <div className="flex gap-2">
                                            <input className={`${inputClasses} flex-1`} value={aiAvatar.startsWith('data:') ? 'Live Neural Scan Active' : aiAvatar} onChange={e => setAiAvatar(e.target.value)} placeholder={t('ai.image_url')} />
                                            <button onClick={() => fileInputRef.current?.click()} className="bg-slate-50 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"><Camera size={18} className="text-slate-400" /></button>
                                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <label className={labelClasses}>Master Identity Script</label>
                                        <textarea className="w-full h-48 bg-slate-50 border border-slate-200 rounded-[2rem] p-8 text-sm font-medium outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary focus:bg-white transition-all resize-none shadow-inner leading-relaxed" value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="space-y-8">
                            <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col items-center group">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform"><ShieldCheck className="h-32 w-32" /></div>
                                <div className="h-40 w-40 rounded-[3rem] border-8 border-white/5 p-1 mb-8 overflow-hidden bg-white/10 backdrop-blur-xl shadow-2xl relative group-hover:scale-105 transition-transform">
                                    <img src={currentAiAvatar} className="h-full w-full object-cover rounded-[2.2rem]" alt="AI" />
                                </div>
                                <h4 className="text-2xl font-black uppercase tracking-tighter text-white">{aiName}</h4>
                                <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-2">Neural Bridge Connected</p>
                                <div className="mt-8 pt-8 border-t border-white/5 w-full flex justify-center gap-6">
                                    <div className="text-center"><p className="text-xl font-black text-white">99.2%</p><p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Accuracy</p></div>
                                    <div className="text-center"><p className="text-xl font-black text-white">12ms</p><p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Latency</p></div>
                                </div>
                            </div>
                            <div className="bg-emerald-50 border border-emerald-100 rounded-[2rem] p-8 flex gap-5">
                                <ShieldCheck className="h-8 w-8 text-emerald-600 shrink-0 mt-1" />
                                <div className="space-y-2">
                                    <p className="text-sm font-black text-emerald-900 uppercase tracking-tight">Authoritative Safety Lock</p>
                                    <p className="text-xs text-emerald-700 leading-loose font-medium">Non-clinical advice is strictly enforced. All legal responses are grounded in the verified matrix sources.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'directives' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-500">
                        <div className="bg-white border rounded-[2.5rem] p-10 shadow-sm space-y-10 border-slate-200">
                            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-3"><Sliders className="h-5 w-5 text-primary" /> Reasoning Parameters</h3>
                            <div className="space-y-8">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-end"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Creativity / Temperature</label><span className="text-lg font-black font-mono">{temperature}</span></div>
                                    <input type="range" min="0" max="0.5" step="0.05" className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary" value={temperature} onChange={e => setTemperature(parseFloat(e.target.value))} />
                                    <div className="flex justify-between text-[8px] font-black text-slate-300 uppercase tracking-widest"><span>Strict (Legal)</span><span>Balanced</span><span>Creative</span></div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white border rounded-[2.5rem] p-10 shadow-sm space-y-8 border-slate-200">
                            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-emerald-500" /> Compliance Logic</h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'BOE LIVE ENFORCEMENT', desc: 'Prioritizes BOE for all constitutional and labor queries.', active: legalEnforcement, toggle: setLegalEnforcement },
                                    { label: 'AEPD DATA PROTOCOL', desc: 'Strict adherence to Spanish LOPDGDD 3/2018.', active: true, toggle: () => {} },
                                    { label: 'NON-CLINICAL AIR-GAP', desc: 'Mandatory referral to Lead Nurse for treatment topics.', active: true, toggle: () => {} }
                                ].map(item => (
                                    <div key={item.label} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-white hover:shadow-md transition-all group">
                                        <div className="min-w-0 pr-4">
                                            <p className="text-[11px] font-black text-slate-900 group-hover:text-primary transition-colors">{item.label}</p>
                                            <p className="text-[10px] text-slate-500 font-medium mt-0.5">{item.desc}</p>
                                        </div>
                                        <button onClick={() => item.toggle(!item.active)} className={`w-12 h-6 rounded-full relative transition-all ${item.active ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-slate-200'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${item.active ? 'left-7' : 'left-1'}`}></div></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'knowledge' && (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                             {[
                                 { label: 'BOE Registry', icon: Globe, val: 'ACTIVE', color: 'text-red-500', bg: 'bg-red-50' },
                                 { label: 'AEPD Protocol', icon: Shield, val: 'AUTHED', color: 'text-blue-500', bg: 'bg-blue-50' },
                                 { label: 'SEPE Contracts', icon: FileCheck, val: 'SYNCED', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                                 { label: 'TGSS Records', icon: Landmark, val: 'LIVE', color: 'text-amber-500', bg: 'bg-amber-50' }
                             ].map(stat => (
                                <div key={stat.label} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex items-center gap-5 hover:shadow-md transition-all">
                                    <div className={`h-12 w-12 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color} shadow-inner`}><stat.icon size={24} /></div>
                                    <div><p className="text-base font-black text-slate-900 leading-none tracking-tight">{stat.val}</p><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1.5">{stat.label}</p></div>
                                </div>
                             ))}
                        </div>

                        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-xl overflow-hidden">
                            <div className="p-10 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div>
                                    <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900">Grounding Matrix</h3>
                                    <p className="text-sm text-slate-500 font-medium mt-1">Daisy dynamically references these Spanish authorities to generate grounded, audit-ready responses.</p>
                                </div>
                                <button 
                                    onClick={() => { setEditingSource({}); setIsSourceModalOpen(true); }}
                                    className="bg-slate-950 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-red-600 transition-all active:scale-95 flex items-center gap-3"
                                >
                                    <Plus size={18} /> Add Official Source
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 text-slate-400 border-b border-slate-100 font-black text-[10px] uppercase tracking-[0.3em]">
                                        <tr>
                                            <th className="px-10 py-6">Authority Identity</th>
                                            <th className="px-10 py-6">Operational Scope</th>
                                            <th className="px-10 py-6">Priority</th>
                                            <th className="px-10 py-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {legalSources.map(source => (
                                            <tr key={source.id} className="hover:bg-red-50/30 transition-all group">
                                                <td className="px-10 py-8">
                                                    <div className="flex flex-col">
                                                        <span className="font-black text-slate-900 uppercase tracking-tight text-base leading-none mb-2">{source.name}</span>
                                                        <a href={source.url} target="_blank" rel="noreferrer" className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1 hover:underline">
                                                            {source.url.replace('https://www.', '')} <ExternalLink size={10} />
                                                        </a>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-8">
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{source.scope}</span>
                                                </td>
                                                <td className="px-10 py-8">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                                                        source.priority === 'Primary' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                                                    }`}>
                                                        {source.priority}
                                                    </span>
                                                </td>
                                                <td className="px-10 py-8 text-right">
                                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                                                        <button 
                                                            onClick={() => { setEditingSource(source); setIsSourceModalOpen(true); }} 
                                                            className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary hover:border-primary/30 transition-all shadow-sm"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button 
                                                            onClick={() => deleteSource(source.id)} 
                                                            className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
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
            </div>

            {/* SOURCE MANAGEMENT MODAL */}
            <Modal isOpen={isSourceModalOpen} onClose={() => setIsSourceModalOpen(false)} title={editingSource?.id ? "Update Authority Parameters" : "Authorize New Agency Reference"}>
                <form onSubmit={handleAddOrEditSource} className="space-y-8 p-2">
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex gap-6 relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Gavel size={100} /></div>
                        <div className="w-14 h-14 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg shrink-0 relative z-10"><Shield size={28} /></div>
                        <div className="relative z-10">
                            <h4 className="text-base font-black uppercase tracking-tight">Grounding Protocol</h4>
                            <p className="text-xs text-slate-400 leading-relaxed font-medium mt-1">Daisy uses these links to ground clinical and legal reasoning. Only official state, regional, or professional body domains should be injected.</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className={labelClasses}>Legal Authority Name</label>
                            <input 
                                required 
                                className={inputClasses} 
                                value={editingSource?.name || ''} 
                                onChange={e => setEditingSource(prev => ({ ...prev!, name: e.target.value }))}
                                placeholder="e.g. Boletín Oficial del Estado (BOE)" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className={labelClasses}>Authoritative Domain (URL)</label>
                            <input 
                                required 
                                type="url" 
                                className={inputClasses} 
                                value={editingSource?.url || ''} 
                                onChange={e => setEditingSource(prev => ({ ...prev!, url: e.target.value }))}
                                placeholder="https://www.boe.es" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className={labelClasses}>Regulatory / Clinical Scope</label>
                            <input 
                                required 
                                className={inputClasses} 
                                value={editingSource?.scope || ''} 
                                onChange={e => setEditingSource(prev => ({ ...prev!, scope: e.target.value }))}
                                placeholder="e.g. Constitutional Law & Labor Code" 
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className={labelClasses}>Reasoning Priority</label>
                                <select 
                                    className={`${inputClasses} appearance-none cursor-pointer`}
                                    value={editingSource?.priority || 'Secondary'} 
                                    onChange={e => setEditingSource(prev => ({ ...prev!, priority: e.target.value as any }))}
                                >
                                    <option value="Primary">Primary (Law)</option>
                                    <option value="Secondary">Secondary (Guidance)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-red-600 text-white py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-slate-900 transition-all active:scale-95 mt-4">
                        {editingSource?.id ? "Sync Changes to Matrix" : "Establish Neural Authorization"}
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

export default AIAssistant;
