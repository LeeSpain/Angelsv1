
import React, { useState, useEffect, useRef } from 'react';
import { 
    Bot, BrainCircuit, Database, Shield, Save, 
    MessageSquare, Activity, Terminal, Plus, Trash2, 
    RefreshCw, Zap, Search, CheckCircle, AlertCircle,
    FileText, Users, CreditCard, Scale, UserCircle, ImageIcon, Upload,
    Send, Sparkles, ExternalLink, Link, AlertTriangle
} from 'lucide-react';
import { AITrainingExample, AIAccessControl, AIAuditLog } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

// --- MOCK DATA FOR AI PAGE ---
const MOCK_AUDIT_LOGS: AIAuditLog[] = [
    { id: 'log_1', timestamp: '2023-10-27 10:30:00', user: 'Dr. Sarah Connor', prompt: 'Summarize care plan for Arthur T.', response: 'Generated summary...', tokensUsed: 450, model: 'gemini-2.5-flash' },
    { id: 'log_2', timestamp: '2023-10-27 10:45:22', user: 'James Rodriguez', prompt: 'Draft contract for new carer', response: 'Draft created...', tokensUsed: 1200, model: 'gemini-2.5-flash' },
    { id: 'log_3', timestamp: '2023-10-27 11:10:05', user: 'System', prompt: 'Check compliance for Elena R.', response: 'Compliance check...', tokensUsed: 300, model: 'gemini-2.5-flash' },
];

const MOCK_TRAINING: AITrainingExample[] = [
    { id: 't1', category: 'Tone', input: 'Staff is late for shift', output: 'Draft a polite but firm message reminding them of the attendance policy.' },
    { id: 't2', category: 'Medical', input: 'Client has high BP (180/100)', output: 'Flag as RED alert. Advise immediate GP contact. Do not administer medication without confirmation.' },
];

const AIAssistant: React.FC = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'search' | 'overview' | 'instructions' | 'knowledge' | 'training' | 'logs'>('search');
    const [isSaved, setIsSaved] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- STATE ---
    const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
    const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || `https://api.dicebear.com/7.x/bottts/svg?seed=Daisy&backgroundColor=ffdfbf`);
    
    const [systemPrompt, setSystemPrompt] = useState(
`You are "${aiName}", a highly capable AI for a nursing agency in Spain.
Your core responsibilities are:
1. Clinical Safety: Never give medical advice that contradicts a doctor's orders.
2. Compliance: Ensure all actions respect GDPR and Spanish Data Protection laws.
3. Tone: Professional, empathetic, and clear.
4. Context: You have access to client records, staff rosters, and financial data. Use this to answer context-aware questions.`
    );

    const [accessControl, setAccessControl] = useState<AIAccessControl>({
        clients: true,
        staff: true,
        finance: false,
        policies: true,
        internet: true
    });

    const [trainingExamples, setTrainingExamples] = useState<AITrainingExample[]>(MOCK_TRAINING);
    const [newExample, setNewExample] = useState<Partial<AITrainingExample>>({ category: 'Tone', input: '', output: '' });

    // --- CHAT / RAG STATE ---
    const [chatQuery, setChatQuery] = useState('');
    // Updated to store sources per message for context switching
    const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string, sources?: any[]}[]>([
        { role: 'assistant', content: `Hello! I'm ${aiName}. I can search our internal knowledge base including staff records, contracts, and clinical guidelines. What do you need?` }
    ]);
    const [currentSources, setCurrentSources] = useState<any[]>([]);
    const [isQuerying, setIsQuerying] = useState(false);
    const [showMobileSources, setShowMobileSources] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory]);

    // --- ACTIONS ---
    const handleSave = () => {
        try {
            localStorage.setItem('aiName', aiName);
            localStorage.setItem('aiAvatar', aiAvatar);
            
            // Dispatch event so ChatBot updates immediately
            window.dispatchEvent(new Event('ai-settings-changed'));

            setIsSaved(true);
            setUploadError(null);
            setTimeout(() => setIsSaved(false), 2000);
        } catch (e: any) {
            console.error("Storage failed:", e);
            if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                alert("Storage Full: The image is too large to save. Please use a smaller image (under 500KB).");
                setUploadError("Image too large for browser storage.");
            } else {
                alert("Failed to save settings. Please try again.");
            }
        }
    };

    const handleResetAvatar = () => {
        setAiAvatar(`https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`);
        setUploadError(null);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUploadError(null);
        const file = e.target.files?.[0];
        
        if (file) {
            // Strict limit: 1MB (Base64 encoding increases size by ~33%, so 1MB file -> 1.3MB string)
            // LocalStorage limit is usually 5MB total for the whole domain.
            if (file.size > 1 * 1024 * 1024) {
                setUploadError("File is too large. Max size is 1MB for browser storage.");
                return;
            }

            if (!file.type.startsWith('image/')) {
                setUploadError("Invalid file type. Please upload an image (JPG, PNG, GIF).");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    setAiAvatar(reader.result);
                }
            };
            reader.onerror = () => {
                setUploadError("Failed to read file. Please try again.");
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddExample = () => {
        if (!newExample.input || !newExample.output) return;
        setTrainingExamples([...trainingExamples, { 
            id: `t${Date.now()}`, 
            category: newExample.category as any, 
            input: newExample.input!, 
            output: newExample.output! 
        }]);
        setNewExample({ category: 'Tone', input: '', output: '' });
    };

    const handleDeleteExample = (id: string) => {
        setTrainingExamples(trainingExamples.filter(t => t.id !== id));
    };

    const handleChatSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!chatQuery.trim()) return;
        
        const userMsg = chatQuery;
        setChatQuery('');
        setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsQuerying(true);
        // Reset sources on new query
        setCurrentSources([]);
        setShowMobileSources(false); 

        try {
            const res = await api.ai.query({
                query: userMsg,
                history: chatHistory.map(m => ({ role: m.role, content: m.content })),
            });
            
            // Store sources in the message so we can retrieve them later if needed
            setChatHistory(prev => [...prev, { role: 'assistant', content: res.answer, sources: res.sources }]);
            setCurrentSources(res.sources || []);
            
            // Auto show sources on mobile if found
            if (window.innerWidth < 1024 && res.sources?.length > 0) {
                 setShowMobileSources(true); 
            }
        } catch (err) {
            console.error(err);
            setChatHistory(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error connecting to the knowledge base." }]);
        } finally {
            setIsQuerying(false);
        }
    };

    // --- CITATION HANDLERS ---
    
    const handleCitationClick = (sourceIndex: number, messageSources?: any[]) => {
        // Use sources from the message if provided (historical), otherwise fallback to current
        const sourcesToUse = messageSources || currentSources;
        const source = sourcesToUse[sourceIndex];
        
        if (source) {
            // 1. If looking at historical sources, switch the panel view to show them
            if (messageSources && messageSources !== currentSources) {
                setCurrentSources(messageSources);
                // On mobile, ensure panel is visible
                if (window.innerWidth < 1024) setShowMobileSources(true);
            }

            // 2. Scroll and highlight
            // Timeout allows React to render the new sources list first if we switched context
            setTimeout(() => {
                const el = document.getElementById(`source-${source.id}`);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    el.classList.add('ring-2', 'ring-purple-500', 'bg-purple-50');
                    setTimeout(() => el.classList.remove('ring-2', 'ring-purple-500', 'bg-purple-50'), 2500);
                }
            }, 100);
        }
    };

    const renderMessageContent = (msg: {role: 'user' | 'assistant', content: string, sources?: any[]}) => {
        if (msg.role === 'user') return <div className="whitespace-pre-wrap">{msg.content}</div>;

        // Split by citations pattern [N]
        const parts = msg.content.split(/(\[\d+\])/g);
        const activeSources = msg.sources || [];

        return (
            <div className="whitespace-pre-wrap">
                {parts.map((part, i) => {
                    const match = part.match(/^\[(\d+)\]$/);
                    if (match) {
                        const idx = parseInt(match[1]) - 1;
                        if (activeSources[idx]) {
                            return (
                                <button
                                    key={i}
                                    onClick={() => handleCitationClick(idx, msg.sources)}
                                    className="text-purple-600 font-bold hover:underline bg-purple-50 px-1.5 rounded mx-0.5 text-xs align-baseline border border-purple-200 transition-colors hover:bg-purple-100"
                                    title={activeSources[idx].title}
                                >
                                    {part}
                                </button>
                            );
                        }
                    }
                    return <span key={i}>{part}</span>;
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            
            {/* HEADER */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                        <Bot className="mr-3 text-purple-600" size={28} /> {t('ai.title')}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage the brain of your platform. Configure behavior, data access, and training.
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center border border-green-200">
                        <Activity size={12} className="mr-1.5" /> System Online
                    </div>
                    <div className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-bold flex items-center border border-blue-200">
                        <Zap size={12} className="mr-1.5" /> gemini-2.5-flash
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
                
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 shrink-0 space-y-2">
                    {[
                        { id: 'search', label: t('ai.tab.search'), icon: Search },
                        { id: 'overview', label: t('ai.tab.overview'), icon: Activity },
                        { id: 'instructions', label: t('ai.tab.instructions'), icon: Terminal },
                        { id: 'knowledge', label: t('ai.tab.knowledge'), icon: Database },
                        { id: 'training', label: t('ai.tab.training'), icon: BrainCircuit },
                        { id: 'logs', label: t('ai.tab.logs'), icon: MessageSquare },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`w-full flex items-center p-3 rounded-lg text-left transition-all ${
                                activeTab === tab.id 
                                ? 'bg-purple-600 text-white shadow-md' 
                                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                            }`}
                        >
                            <tab.icon size={18} className="mr-3" />
                            <span className="font-medium text-sm">{tab.label}</span>
                        </button>
                    ))}

                    <div className="mt-6 p-4 bg-slate-900 rounded-xl text-white">
                        <h4 className="font-bold text-sm mb-2">Token Usage</h4>
                        <div className="flex justify-between text-xs mb-1 text-slate-400">
                            <span>Used this month</span>
                            <span>1.2M / 5M</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-1.5 mb-4">
                            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: '24%' }}></div>
                        </div>
                        <div className="text-xs text-slate-400">Est. Cost: €4.50</div>
                    </div>
                </div>

                {/* Content Panel */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full relative">
                    
                    {/* TAB: SEARCH (CHAT + SOURCES) */}
                    {activeTab === 'search' && (
                        <div className="flex h-full relative">
                            {/* Chat Column */}
                            <div className={`flex-1 flex flex-col h-full transition-all ${showMobileSources ? 'hidden lg:flex' : 'flex'}`}>
                                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                                    {chatHistory.map((msg, i) => (
                                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${msg.role === 'user' ? 'bg-slate-800 text-white border-slate-700' : 'bg-purple-100 text-purple-600 border-purple-200'}`}>
                                                    {msg.role === 'user' ? <UserCircle size={16} /> : <Bot size={16} />}
                                                </div>
                                                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                                    msg.role === 'user' 
                                                        ? 'bg-slate-800 text-white rounded-tr-none' 
                                                        : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                                                }`}>
                                                    {renderMessageContent(msg)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {isQuerying && (
                                        <div className="flex justify-start">
                                            <div className="flex items-center gap-3 bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm ml-11">
                                                <div className="flex space-x-1">
                                                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                                                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-150"></div>
                                                </div>
                                                <span className="text-xs text-slate-400 font-medium">{t('ai.thinking')}</span>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>

                                <div className="p-4 bg-white border-t border-slate-200 relative z-10">
                                    <form onSubmit={handleChatSubmit} className="relative">
                                        <input 
                                            type="text" 
                                            value={chatQuery}
                                            onChange={e => setChatQuery(e.target.value)}
                                            placeholder={t('ai.chat_placeholder')}
                                            className="w-full pl-5 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white shadow-inner transition-all font-medium text-slate-700 placeholder:text-slate-400"
                                            disabled={isQuerying}
                                        />
                                        <button 
                                            type="submit"
                                            disabled={!chatQuery.trim() || isQuerying}
                                            className="absolute right-2 top-2 p-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </form>
                                    <div className="flex justify-between items-center mt-2 px-1">
                                        <p className="text-[10px] text-slate-400">
                                            Context: {currentSources.length} sources active.
                                        </p>
                                        <button 
                                            onClick={() => setShowMobileSources(!showMobileSources)}
                                            className="lg:hidden text-xs font-bold text-purple-600 hover:underline"
                                        >
                                            {showMobileSources ? 'Back to Chat' : 'View Sources'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Sources Column */}
                            <div className={`
                                w-full lg:w-1/3 bg-slate-50 border-l border-slate-200 flex flex-col h-full absolute lg:relative z-20 lg:z-0
                                ${showMobileSources ? 'flex' : 'hidden lg:flex'}
                            `}>
                                <div className="p-4 border-b border-slate-200 bg-white/50 backdrop-blur-sm sticky top-0 flex justify-between items-center">
                                    <h3 className="font-bold text-slate-800 flex items-center">
                                        <Database size={16} className="mr-2 text-purple-500" /> Source Context
                                    </h3>
                                    {showMobileSources && (
                                        <button onClick={() => setShowMobileSources(false)} className="lg:hidden p-1 bg-slate-200 rounded-full">
                                            <Trash2 size={14} /> 
                                        </button>
                                    )}
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {currentSources.length > 0 ? currentSources.map((source, idx) => (
                                        <div 
                                            key={idx} 
                                            id={`source-${source.id}`}
                                            className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 group scroll-mt-20"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-slate-100 text-slate-500 font-bold text-xs w-5 h-5 flex items-center justify-center rounded">
                                                        {idx + 1}
                                                    </div>
                                                    <h4 className="font-bold text-xs text-slate-800 line-clamp-2 leading-tight">{source.title}</h4>
                                                </div>
                                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase border ${
                                                    source.sensitivity === 'MEDICAL' ? 'bg-red-50 text-red-600 border-red-100' :
                                                    source.sensitivity === 'FINANCE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    'bg-slate-100 text-slate-500 border-slate-200'
                                                }`}>
                                                    {source.sensitivity}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-500 mb-2 line-clamp-3 bg-slate-50 p-2 rounded">
                                                "{source.snippet}"
                                            </p>
                                            <div className="flex justify-between items-center">
                                                <span className="text-[9px] text-slate-400 font-mono">Score: {(source.score * 100).toFixed(0)}%</span>
                                                <a 
                                                    href={source.url || '#'} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-[10px] font-bold text-purple-600 hover:text-purple-800 flex items-center bg-purple-50 px-2 py-1 rounded hover:bg-purple-100 transition-colors"
                                                >
                                                    Open Source <ExternalLink size={10} className="ml-1" />
                                                </a>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="flex flex-col items-center justify-center h-64 text-slate-400 text-center p-6">
                                            <Search size={32} className="mb-3 opacity-30" />
                                            <p className="text-sm font-medium">No sources active</p>
                                            <p className="text-xs mt-1">Ask a question to retrieve relevant documents.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: OVERVIEW */}
                    {activeTab === 'overview' && (
                        <div className="p-8 animate-in fade-in h-full overflow-y-auto">
                            <h2 className="text-lg font-bold text-slate-800 mb-6">{t('ai.health_status')}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div className="p-6 bg-purple-50 rounded-xl border border-purple-100">
                                    <div className="text-purple-600 mb-2"><MessageSquare size={24} /></div>
                                    <div className="text-2xl font-bold text-slate-800">1,420</div>
                                    <div className="text-xs text-slate-500">{t('ai.queries_processed')}</div>
                                </div>
                                <div className="p-6 bg-blue-50 rounded-xl border border-blue-100">
                                    <div className="text-blue-600 mb-2"><Zap size={24} /></div>
                                    <div className="text-2xl font-bold text-slate-800">0.8s</div>
                                    <div className="text-xs text-slate-500">{t('ai.avg_response')}</div>
                                </div>
                                <div className="p-6 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <div className="text-emerald-600 mb-2"><CheckCircle size={24} /></div>
                                    <div className="text-2xl font-bold text-slate-800">98.5%</div>
                                    <div className="text-xs text-slate-500">{t('ai.success_rate')}</div>
                                </div>
                            </div>

                            <h3 className="font-bold text-slate-800 mb-4">{t('ai.recent_alerts')}</h3>
                            <div className="space-y-3">
                                <div className="flex items-start p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <CheckCircle size={16} className="text-emerald-500 mr-3 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-slate-800">{t('ai.model_updated')}</div>
                                        <div className="text-xs text-slate-500">Successfully migrated to gemini-2.5-flash for improved reasoning.</div>
                                    </div>
                                    <div className="ml-auto text-xs text-slate-400">2h ago</div>
                                </div>
                                <div className="flex items-start p-3 bg-amber-50 rounded-lg border border-amber-100">
                                    <AlertCircle size={16} className="text-amber-500 mr-3 mt-0.5" />
                                    <div>
                                        <div className="text-sm font-medium text-slate-800">{t('ai.token_warning')}</div>
                                        <div className="text-xs text-slate-500">Approaching 80% of monthly budget. Consider optimizing prompts.</div>
                                    </div>
                                    <div className="ml-auto text-xs text-slate-400">1d ago</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: INSTRUCTIONS */}
                    {activeTab === 'instructions' && (
                        <div className="p-8 h-full flex flex-col animate-in fade-in overflow-y-auto">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-800">{t('ai.tab.instructions')} & {t('ai.identity_persona')}</h2>
                                    <p className="text-xs text-slate-500">Define the core persona, name, and rules for the AI.</p>
                                </div>
                                <button 
                                    onClick={handleSave}
                                    className={`px-4 py-2 rounded-lg text-sm font-bold text-white flex items-center transition-all ${isSaved ? 'bg-emerald-500' : 'bg-purple-600 hover:bg-purple-700'}`}
                                >
                                    {isSaved ? <CheckCircle size={16} className="mr-2" /> : <Save size={16} className="mr-2" />}
                                    {isSaved ? t('ai.saved') : t('ai.save_changes')}
                                </button>
                            </div>

                            {/* Identity Section */}
                            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6">
                                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center">
                                    <UserCircle size={18} className="mr-2 text-purple-600" /> {t('ai.identity_persona')}
                                </h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Avatar Upload Area */}
                                    <div className="flex flex-col items-center md:items-start">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('ai.avatar_image')}</label>
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg bg-amber-100 shrink-0">
                                                <img 
                                                    src={aiAvatar} 
                                                    alt="Avatar Preview" 
                                                    className="w-full h-full object-cover" 
                                                    onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf` }} 
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2 w-full">
                                                <input 
                                                    type="file" 
                                                    ref={fileInputRef} 
                                                    className="hidden" 
                                                    accept="image/png, image/jpeg, image/jpg, image/gif"
                                                    onChange={handleFileUpload}
                                                />
                                                <button 
                                                    onClick={() => fileInputRef.current?.click()} 
                                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-700 transition-colors flex items-center justify-center shadow-sm w-full"
                                                >
                                                    <Upload size={14} className="mr-2" /> {t('ai.upload_image')}
                                                </button>
                                                <button 
                                                    onClick={handleResetAvatar} 
                                                    className="px-4 py-2 bg-white border border-slate-300 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors w-full"
                                                >
                                                    {t('ai.reset_default')}
                                                </button>
                                                {uploadError && (
                                                    <p className="text-[10px] text-red-600 mt-1 flex items-center"><AlertCircle size={10} className="mr-1"/> {uploadError}</p>
                                                )}
                                                {!uploadError && (
                                                    <p className="text-[10px] text-slate-400">Max 1MB. JPG, PNG, GIF.</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Name & URL Input */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('ai.assistant_name')}</label>
                                            <input 
                                                type="text" 
                                                value={aiName}
                                                onChange={(e) => setAiName(e.target.value)}
                                                className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                                                placeholder="e.g., Daisy"
                                            />
                                            <p className="text-xs text-slate-400 mt-1">Displayed in chat header.</p>
                                        </div>
                                        
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('ai.image_url')} (Alternative)</label>
                                            <div className="relative">
                                                <ImageIcon size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                                                <input 
                                                    type="text" 
                                                    value={aiAvatar.startsWith('data:') ? '(Local Image Uploaded)' : aiAvatar}
                                                    onChange={(e) => !aiAvatar.startsWith('data:') && setAiAvatar(e.target.value)}
                                                    disabled={aiAvatar.startsWith('data:')}
                                                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-purple-500 outline-none disabled:bg-slate-100 disabled:text-slate-500"
                                                    placeholder="https://..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <h3 className="text-sm font-bold text-slate-700 mb-2">{t('ai.system_prompt')}</h3>
                            <div className="flex-1 relative min-h-[300px]">
                                <textarea 
                                    className="w-full h-full p-4 bg-slate-900 text-slate-200 font-mono text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none shadow-inner"
                                    value={systemPrompt}
                                    onChange={(e) => setSystemPrompt(e.target.value)}
                                    spellCheck={false}
                                ></textarea>
                                <div className="absolute bottom-4 right-4 text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded border border-slate-700">
                                    {systemPrompt.length} chars
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: KNOWLEDGE ACCESS */}
                    {activeTab === 'knowledge' && (
                        <div className="p-8 animate-in fade-in overflow-y-auto h-full">
                            <h2 className="text-lg font-bold text-slate-800 mb-6">{t('ai.data_access')}</h2>
                            <p className="text-sm text-slate-500 mb-8">
                                Determine which parts of the database the AI is allowed to read to answer queries. 
                                Deselected items will be invisible to the AI.
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {[
                                    { key: 'clients', label: 'Client Records', icon: Users, desc: 'Medical history, care plans, notes.' },
                                    { key: 'staff', label: 'Staff Profiles', icon: Shield, desc: 'Qualifications, contact info, rosters.' },
                                    { key: 'finance', label: 'Finance & Billing', icon: CreditCard, desc: 'Invoices, expenses, rates.' },
                                    { key: 'policies', label: 'Company Policies', icon: FileText, desc: 'Handbooks, SOPs, Templates.' },
                                    { key: 'internet', label: 'Google Search', icon: Search, desc: 'Allow real-time web grounding.' },
                                    { key: 'legal', label: 'Legal Documents', icon: Scale, desc: 'Contracts and compliance files.' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-5 bg-slate-50 rounded-xl border border-slate-200">
                                        <div className="flex items-center">
                                            <div className={`p-3 rounded-lg mr-4 ${
                                                // @ts-ignore
                                                accessControl[item.key] ? 'bg-purple-100 text-purple-600' : 'bg-slate-200 text-slate-400'
                                            }`}>
                                                <item.icon size={24} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800">{item.label}</div>
                                                <div className="text-xs text-slate-500">{item.desc}</div>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                className="sr-only peer" 
                                                // @ts-ignore
                                                checked={accessControl[item.key] || false}
                                                // @ts-ignore
                                                onChange={(e) => setAccessControl({...accessControl, [item.key]: e.target.checked})}
                                            />
                                            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button onClick={handleSave} className="bg-slate-800 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-slate-700 transition-colors">
                                    {t('ai.update_permissions')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* TAB: TRAINING */}
                    {activeTab === 'training' && (
                        <div className="p-8 h-full flex flex-col animate-in fade-in overflow-y-auto">
                            <h2 className="text-lg font-bold text-slate-800 mb-2">{t('ai.fine_tuning')}</h2>
                            <p className="text-sm text-slate-500 mb-6">
                                Provide specific "Few-Shot" examples to teach the AI how to handle certain situations.
                            </p>

                            {/* Add New */}
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                                <h4 className="text-sm font-bold text-slate-700 mb-3">{t('ai.add_example')}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('docs.category')}</label>
                                        <select 
                                            className="w-full p-2 rounded border border-slate-300 text-sm"
                                            value={newExample.category}
                                            onChange={(e) => setNewExample({...newExample, category: e.target.value as any})}
                                        >
                                            <option value="Tone">Tone & Style</option>
                                            <option value="Medical">Medical Safety</option>
                                            <option value="Policy">Policy Enforcement</option>
                                            <option value="Billing">Billing Queries</option>
                                        </select>
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('ai.user_input')}</label>
                                        <input 
                                            type="text" 
                                            className="w-full p-2 rounded border border-slate-300 text-sm"
                                            placeholder="e.g., I need to fire a staff member..."
                                            value={newExample.input}
                                            onChange={(e) => setNewExample({...newExample, input: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('ai.ideal_response')}</label>
                                    <textarea 
                                        className="w-full p-2 rounded border border-slate-300 text-sm"
                                        rows={2}
                                        placeholder="e.g., I cannot fire staff directly. Please refer to the Disciplinary Policy..."
                                        value={newExample.output}
                                        onChange={(e) => setNewExample({...newExample, output: e.target.value})}
                                    />
                                </div>
                                <button 
                                    onClick={handleAddExample}
                                    disabled={!newExample.input || !newExample.output}
                                    className="bg-purple-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-purple-700 disabled:opacity-50"
                                >
                                    <Plus size={14} className="inline mr-1" /> {t('ai.add_example')}
                                </button>
                            </div>

                            {/* List */}
                            <div className="flex-1 overflow-y-auto space-y-3">
                                {trainingExamples.map(ex => (
                                    <div key={ex.id} className="p-4 border border-slate-200 rounded-lg hover:shadow-sm bg-white group relative">
                                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleDeleteExample(ex.id)} className="text-slate-400 hover:text-red-500">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded mb-2 inline-block">{ex.category}</span>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-slate-50 p-3 rounded border border-slate-100 text-sm text-slate-700">
                                                <strong>User:</strong> "{ex.input}"
                                            </div>
                                            <div className="bg-purple-50 p-3 rounded border border-purple-100 text-sm text-purple-800">
                                                <strong>AI:</strong> "{ex.output}"
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: logs */}
                    {activeTab === 'logs' && (
                        <div className="p-8 animate-in fade-in overflow-y-auto h-full">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-bold text-slate-800">{t('ai.interaction_logs')}</h2>
                                <button className="text-sm text-slate-500 hover:text-purple-600 flex items-center">
                                    <RefreshCw size={14} className="mr-1" /> {t('ai.refresh')}
                                </button>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="p-3 font-medium">Timestamp</th>
                                            <th className="p-3 font-medium">User</th>
                                            <th className="p-3 font-medium">Prompt Preview</th>
                                            <th className="p-3 font-medium">Model</th>
                                            <th className="p-3 font-medium text-right">Tokens</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {MOCK_AUDIT_LOGS.map(log => (
                                            <tr key={log.id} className="hover:bg-slate-50">
                                                <td className="p-3 text-slate-500 font-mono text-xs">{log.timestamp}</td>
                                                <td className="p-3 text-slate-800 font-medium">{log.user}</td>
                                                <td className="p-3 text-slate-600 truncate max-w-xs">{log.prompt}</td>
                                                <td className="p-3 text-slate-500">
                                                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs border border-blue-100">{log.model}</span>
                                                </td>
                                                <td className="p-3 text-right font-mono text-slate-500">{log.tokensUsed}</td>
                                            </tr>
                                        ))}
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
