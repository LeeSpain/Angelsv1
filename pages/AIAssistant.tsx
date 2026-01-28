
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
    History, Camera, RotateCcw
} from 'lucide-react';
import { AITrainingExample, AIAccessControl, AIAuditLog } from '../types';
import { api } from '../services/api';
import { mockAILogs, mockKnowledgeSources } from '../services/mockData';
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
    const [systemPrompt, setSystemPrompt] = useState(`You are 'Daisy', the highly professional intelligence partner of Angels Nursing Care Spain.`);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // DIRECTIVES STATE
    const [temperature, setTemperature] = useState(0.1);
    const [safetyLevel, setSafetyLevel] = useState('Maximum');
    const [strictMode, setStrictMode] = useState(true);

    // MODALS
    const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
    const [newSource, setNewSource] = useState({ name: '', type: 'Clinical', url: '' });

    const handleSave = () => {
        setIsOptimizing(true);
        setTimeout(() => {
            localStorage.setItem('aiName', aiName);
            localStorage.setItem('aiAvatar', aiAvatar);
            
            // Dispatch multiple events for maximum compatibility with layout and chat components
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

    const resetAvatar = () => {
        setAiAvatar('');
    };

    const handleAddSource = (e: React.FormEvent) => {
        e.preventDefault();
        mockKnowledgeSources.push({
            id: `k_${Date.now()}`,
            name: newSource.name,
            type: newSource.type,
            count: 1,
            updated: 'Just now',
            tokens: 'Pending',
            isExternal: !!newSource.url
        });
        setIsKnowledgeModalOpen(false);
        setNewSource({ name: '', type: 'Clinical', url: '' });
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;
    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all";
    const labelClasses = "text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    return (
        <DashboardPage 
            title={t('ai.title')} 
            subtitle={language === 'es' ? "Núcleo Neural • Gestión de Inteligencia Centralizada" : "Neural Core • Centralized Intelligence Management"}
            actions={
                <button 
                    onClick={handleSave}
                    disabled={isOptimizing}
                    className={`px-6 py-2 rounded-lg text-sm font-semibold shadow-sm transition-all flex items-center gap-2 ${isSaved ? 'bg-status-active text-white' : 'bg-primary text-white hover:opacity-90'}`}
                >
                    {isOptimizing ? <Loader2 className="h-4 w-4 animate-spin" /> : isSaved ? <CheckCircle className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                    {isOptimizing ? (language === 'es' ? 'Optimizando...' : 'Optimizing...') : isSaved ? (language === 'es' ? 'Pesos Bloqueados' : 'Weights Locked') : (language === 'es' ? 'Sincronizar Patrón' : 'Sync Neural Pattern')}
                </button>
            }
        >
            <div className="flex gap-4 border-b mb-6 overflow-x-auto no-scrollbar">
                {[
                    { id: 'persona', label: t('ai.identity_persona'), icon: UserCircle },
                    { id: 'directives', label: language === 'es' ? 'Directivas Operativas' : 'Operational Directives', icon: Cpu },
                    { id: 'knowledge', label: t('ai.tab.knowledge'), icon: Database },
                    { id: 'logs', label: t('ai.interaction_logs'), icon: History }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                    >
                        <tab.icon className="h-4 w-4" /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="max-w-6xl space-y-6 pb-24">
                {activeTab === 'persona' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
                                <div className="flex justify-between items-center border-b pb-4">
                                    <h3 className="text-lg font-semibold">{language === 'es' ? 'Configuración de Entidad' : 'Entity Configuration'}</h3>
                                    <button onClick={resetAvatar} className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline">
                                        <RotateCcw size={12}/> {t('ai.reset_default')}
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>{t('ai.assistant_name')}</label>
                                        <input className={inputClasses} value={aiName} onChange={e => setAiName(e.target.value)} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className={labelClasses}>{t('ai.avatar_image')}</label>
                                        <div className="flex gap-2">
                                            <input 
                                                className={`${inputClasses} flex-1`} 
                                                value={aiAvatar.startsWith('data:') ? 'Local Image File Active' : aiAvatar} 
                                                onChange={e => setAiAvatar(e.target.value)} 
                                                placeholder={t('ai.image_url')} 
                                            />
                                            <button 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-muted px-3 rounded-lg border hover:bg-muted/80 transition-colors"
                                            >
                                                <Camera size={18} className="text-muted-foreground" />
                                            </button>
                                            <input 
                                                type="file" 
                                                ref={fileInputRef} 
                                                className="hidden" 
                                                accept="image/*" 
                                                onChange={handleAvatarUpload} 
                                            />
                                        </div>
                                    </div>
                                    <div className="md:col-span-2 space-y-1.5">
                                        <label className={labelClasses}>{t('ai.system_prompt')}</label>
                                        <textarea className="w-full h-40 bg-background border rounded-lg p-4 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none" value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex gap-4">
                                <Info className="h-6 w-6 text-primary shrink-0" />
                                <div className="space-y-1">
                                    <p className="text-sm font-bold text-primary">{language === 'es' ? 'Propagación de Identidad' : 'Identity Propagation'}</p>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        {language === 'es' 
                                            ? 'Los cambios en el nombre o avatar se propagan en tiempo real a todos los paneles y chats internos. Esto asegura una presencia consistente de Daisy.'
                                            : 'Changes to the AI identifier or avatar are propagated in real-time to all admin dashboard headers and internal chat interfaces.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="bg-slate-900 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden flex flex-col items-center">
                                <div className="absolute top-0 right-0 p-4 opacity-10"><Bot className="h-24 w-24" /></div>
                                <div className="h-32 w-32 rounded-[2rem] border-4 border-white/20 p-1 mb-6 overflow-hidden bg-white/10 backdrop-blur-md shadow-2xl relative group">
                                    <img src={currentAiAvatar} className="h-full w-full object-cover transition-transform group-hover:scale-110" alt="AI" />
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                                    >
                                        <Upload className="text-white h-6 w-6" />
                                    </div>
                                </div>
                                <h4 className="text-xl font-bold uppercase tracking-tight">{aiName}</h4>
                                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mt-1">{language === 'es' ? 'Identidad Neural Activa' : 'Active Neural Identity'}</p>
                                
                                <div className="mt-8 pt-8 border-t border-white/5 w-full space-y-4">
                                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                        <span>{language === 'es' ? 'Estado' : 'Status'}</span>
                                        <span className="text-emerald-400">Online</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                        <span>Model</span>
                                        <span>Gemini 3.0 Pro</span>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-card border rounded-xl p-6 shadow-sm">
                                <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-2"><Lightbulb className="h-4 w-4 text-amber-500" /> Interaction Tip</h5>
                                <p className="text-xs text-muted-foreground leading-relaxed">{language === 'es' ? 'Elija un avatar amable pero clínico. El profesionalismo refuerza el papel de la IA como socio administrativo.' : 'Choose an avatar that is friendly but clinical. Professionalism in visual identity reinforces the AI\'s role as a trusted partner.'}</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'directives' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-500">
                        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-8">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><Sliders className="h-5 w-5 text-primary" /> Reasoning Parameters</h3>
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center"><label className="text-sm font-medium text-muted-foreground">Creativity (Temperature)</label><span className="text-xs font-bold">{temperature}</span></div>
                                    <input type="range" min="0" max="1" step="0.1" className="w-full accent-primary" value={temperature} onChange={e => setTemperature(parseFloat(e.target.value))} />
                                    <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold"><span>Strict</span><span>Creative</span></div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-muted-foreground">Safety Filter Level</label>
                                    <div className="flex p-1 bg-muted rounded-lg border">
                                        {['Standard', 'High', 'Maximum'].map(level => (
                                            <button key={level} onClick={() => setSafetyLevel(level)} className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-md transition-all ${safetyLevel === level ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>{level}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
                            <h3 className="text-lg font-semibold flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-status-active" /> Compliance Logic</h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Regulatory Enforcer', desc: 'Forces BOE legal citations.', active: strictMode, toggle: setStrictMode },
                                    { label: 'Document Grounding', desc: 'AI only uses uploaded data.', active: true, toggle: () => {} }
                                ].map(item => (
                                    <div key={item.label} className="flex items-center justify-between p-4 bg-muted/20 border rounded-lg">
                                        <div className="min-w-0 pr-4">
                                            <p className="text-sm font-semibold">{item.label}</p>
                                            <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                                        </div>
                                        <button onClick={() => item.toggle(!item.active)} className="w-10 h-5 bg-muted rounded-full relative transition-colors"><div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${item.active ? 'left-6 bg-primary' : 'left-1'}`}></div></button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'knowledge' && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
                                <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600"><FileText className="h-6 w-6" /></div>
                                <div><p className="text-2xl font-bold">1.4k</p><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Internal Chunks</p></div>
                             </div>
                             <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
                                <div className="h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600"><Globe className="h-6 w-6" /></div>
                                <div><p className="text-2xl font-bold">BOE</p><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Legal Grounding</p></div>
                             </div>
                             <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-4">
                                <div className="h-12 w-12 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600"><Zap className="h-6 w-6" /></div>
                                <div><p className="text-2xl font-bold">Active</p><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Vector Sync</p></div>
                             </div>
                        </div>

                        <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
                            <div className="p-4 border-b bg-muted/10 flex justify-between items-center">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Retrieval Augmented Generation (RAG) Sources</h3>
                                <button onClick={() => setIsKnowledgeModalOpen(true)} className="bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:opacity-90 transition-all">+ Add Knowledge</button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/50 text-muted-foreground border-b font-medium text-xs">
                                        <tr>
                                            <th className="px-6 py-4">Source Identity</th>
                                            <th className="px-6 py-4">Context Type</th>
                                            <th className="px-6 py-4 text-center">Vectors</th>
                                            <th className="px-6 py-4 text-right">Integrity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {mockKnowledgeSources.map(source => (
                                            <tr key={source.id} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4 font-semibold">{source.name}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${source.isExternal ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                                        {source.type}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center font-mono text-xs">{source.tokens || 'N/A'}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className="flex items-center justify-end gap-1.5 text-emerald-600 text-[10px] font-bold uppercase">
                                                        <CheckCircle className="h-3 w-3" /> Synchronized
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'logs' && (
                    <div className="bg-card border rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                        <div className="p-4 border-b bg-muted/10 flex justify-between items-center">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Neural Audit Trail</h3>
                            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" /><input className="pl-9 pr-4 py-1.5 bg-background border rounded-lg text-xs outline-none" placeholder="Search logs..." /></div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 text-muted-foreground border-b font-medium text-xs">
                                    <tr><th className="px-6 py-4">Timestamp</th><th className="px-6 py-4">Admin</th><th className="px-6 py-4">Context</th><th className="px-6 py-4 text-right">Action</th></tr>
                                </thead>
                                <tbody className="divide-y">
                                    {mockAILogs.map(log => (
                                        <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-6 py-4 font-mono text-[10px] text-muted-foreground">{new Date(log.timestamp).toLocaleString()}</td>
                                            <td className="px-6 py-4 font-semibold">{log.user}</td>
                                            <td className="px-6 py-4 italic text-muted-foreground truncate max-w-xs">"{log.prompt}"</td>
                                            <td className="px-6 py-4 text-right"><button className="text-primary hover:underline font-bold text-[10px] uppercase">Review</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* ADD KNOWLEDGE MODAL */}
            <Modal isOpen={isKnowledgeModalOpen} onClose={() => setIsKnowledgeModalOpen(false)} title="Vector Ingestion Protocol">
                <form onSubmit={handleAddSource} className="space-y-6">
                    <div className="bg-muted/30 p-5 rounded-xl border border-dashed flex gap-4">
                        <Database className="text-muted-foreground shrink-0" size={24} />
                        <p className="text-[10px] text-muted-foreground leading-relaxed font-medium uppercase tracking-widest">Inject new data sources into the RAG pipeline. Support for PDF, Web Scraping, and Manual Clinical Entries.</p>
                    </div>
                    <div className="space-y-1.5">
                        <label className={labelClasses}>Source Title</label>
                        <input required className={inputClasses} value={newSource.name} onChange={e => setNewSource({...newSource, name: e.target.value})} placeholder="e.g. Costa del Sol Clinic Policy 2025" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Context Type</label>
                            <select className={inputClasses} value={newSource.type} onChange={e => setNewSource({...newSource, type: e.target.value})}>
                                <option value="Clinical">Clinical</option>
                                <option value="Regulatory">Regulatory (BOE)</option>
                                <option value="Internal">Internal Policy</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>External Link (Optional)</label>
                            <input className={inputClasses} value={newSource.url} onChange={e => setNewSource({...newSource, url: e.target.value})} placeholder="https://..." />
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 mt-4">
                        <Plus size={18} /> Seal & Ingest Source
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

export default AIAssistant;