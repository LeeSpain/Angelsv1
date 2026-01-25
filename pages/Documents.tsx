import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Eye, 
    Trash2, Folder, ChevronRight, ChevronDown, 
    Shield, Briefcase, Users, CreditCard, HeartPulse, HardHat, Scale, 
    BookOpen, Archive, Lock, Loader2, Grid, List, Clock, Star,
    MoreHorizontal, Filter, AlertCircle, File as FileIcon, X,
    Sparkles, RefreshCw, Calendar, HardDrive, MapPin, 
    ShieldCheck
} from 'lucide-react';
import { CentralDocument, Region } from '../types';
import { api } from '../services/api';
import { getMockCentralDocuments } from '../services/mockData';
import Modal from '../components/Modal';
import { usePermissions } from '../hooks/usePermissions';
import { useLanguage } from '../contexts/LanguageContext';
import { geminiService } from '../services/geminiService';

// --- CONFIGURATION ---
type Sensitivity = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';

interface DocCategory {
    id: string;
    labelKey: string;
    icon: any;
    sensitivity: Sensitivity;
    subcategories: { id: string; labelKey: string }[];
}

const LIBRARY_STRUCTURE: DocCategory[] = [
    {
        id: 'legal', labelKey: 'docs.cat.legal', icon: Scale, sensitivity: 'LEGAL',
        subcategories: [
            { id: 'constitution', labelKey: 'docs.sub.constitution' },
            { id: 'powers', labelKey: 'docs.sub.powers' },
            { id: 'licenses', labelKey: 'docs.sub.licenses' }
        ]
    },
    {
        id: 'hr', labelKey: 'docs.cat.hr', icon: Users, sensitivity: 'HR',
        subcategories: [
            { id: 'contracts', labelKey: 'docs.sub.contracts' },
            { id: 'employee_data', labelKey: 'docs.sub.employee_data' },
            { id: 'termination', labelKey: 'docs.sub.termination' }
        ]
    },
    {
        id: 'payroll', labelKey: 'docs.cat.payroll', icon: CreditCard, sensitivity: 'FINANCE',
        subcategories: [
            { id: 'payslips', labelKey: 'docs.sub.payslips' },
            { id: 'social_security', labelKey: 'docs.sub.social_security' },
            { id: 'tax_withholding', labelKey: 'docs.sub.tax_withholding' }
        ]
    },
    {
        id: 'clinical', labelKey: 'docs.cat.clinical', icon: HeartPulse, sensitivity: 'MEDICAL',
        subcategories: [
            { id: 'care_plans', labelKey: 'docs.sub.care_plans' },
            { id: 'daily_records', labelKey: 'docs.sub.daily_records' }
        ]
    },
    {
        id: 'internal', labelKey: 'docs.cat.internal', icon: BookOpen, sensitivity: 'GENERAL',
        subcategories: [
            { id: 'policies', labelKey: 'docs.sub.policies' },
            { id: 'assets', labelKey: 'docs.sub.assets' }
        ]
    }
];

const Documents: React.FC = () => {
    const { t, language } = useLanguage();
    const { role: userRole } = usePermissions();
    
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [activeFolderId, setActiveFolderId] = useState<string>('all');
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['hr']));

    const [aiSummary, setAiSummary] = useState<string>('');
    const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [newDocTitle, setNewDocTitle] = useState('');
    const [uploadCategoryKey, setUploadCategoryKey] = useState('');

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        setLoading(true);
        try {
            let docs = await api.documents.list('all');
            if (docs.length === 0) docs = getMockCentralDocuments();
            setDocuments(docs);
        } catch (e) {
            setDocuments(getMockCentralDocuments());
        } finally {
            setLoading(false);
        }
    };

    const filteredDocs = useMemo(() => {
        let filtered = documents;
        if (searchQuery) filtered = filtered.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.title?.toLowerCase().includes(searchQuery.toLowerCase()));
        if (selectedRegion !== 'All') filtered = filtered.filter(d => d.region === selectedRegion || d.region === 'All');
        
        if (activeFolderId === 'recent') {
            const limit = new Date(); limit.setDate(limit.getDate() - 30);
            filtered = filtered.filter(d => new Date(d.date) > limit);
        } else if (activeFolderId === 'starred') {
            filtered = filtered.filter(d => d.status === 'Active');
        } else if (activeFolderId !== 'all') {
            const isMain = LIBRARY_STRUCTURE.some(c => c.id === activeFolderId);
            if (isMain) {
                const cat = LIBRARY_STRUCTURE.find(c => c.id === activeFolderId);
                const subIds = cat?.subcategories.map(s => s.id) || [];
                filtered = filtered.filter(d => d.categoryKey && subIds.includes(d.categoryKey));
            } else {
                filtered = filtered.filter(d => d.categoryKey === activeFolderId);
            }
        }
        return filtered;
    }, [documents, searchQuery, activeFolderId, selectedRegion]);

    const handleRunAI = async () => {
        if (!selectedDoc) return;
        setIsAiAnalyzing(true);
        try {
            const summary = await geminiService.performLegalReview(selectedDoc, language);
            setAiSummary(summary);
        } catch (e) {
            setAiSummary("Analysis failed.");
        } finally {
            setIsAiAnalyzing(false);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!uploadFile) return;
        const newDoc: CentralDocument = {
            id: `doc_${Date.now()}`,
            name: uploadFile.name,
            title: newDocTitle || uploadFile.name,
            type: uploadFile.type,
            size: uploadFile.size,
            date: new Date().toISOString().split('T')[0],
            categoryKey: uploadCategoryKey,
            category: uploadCategoryKey,
            sensitivity: 'INTERNAL',
            status: 'Active',
            visibility: 'Internal',
            region: selectedRegion === 'All' ? 'Costa del Sol' : selectedRegion
        };
        setDocuments([newDoc, ...documents]);
        setIsUploadModalOpen(false);
    };

    const getSensitivityColor = (s?: string) => {
        switch(s) {
            case 'MEDICAL': return 'bg-red-50 text-red-700 border-red-100';
            case 'LEGAL': return 'bg-slate-900 text-white border-slate-800';
            case 'FINANCE': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'HR': return 'bg-purple-50 text-purple-700 border-purple-100';
            default: return 'bg-slate-100 text-slate-500 border-slate-200';
        }
    };

    const getFileIcon = (type: string) => {
        if (type?.includes('pdf')) return <FileText className="text-red-500" />;
        return <FileIcon className="text-blue-500" />;
    };

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{t('docs.title')}</h1>
                    <div className="flex gap-6 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><HardDrive size={12} className="mr-1.5 text-blue-500" /> <strong>{filteredDocs.length}</strong> {t('docs.registered')}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><MapPin size={12} className="mr-1.5 text-red-500" /> {t('docs.region_context')}: {selectedRegion === 'All' ? t('common.all_regions') : selectedRegion}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
                        <input 
                            type="text" 
                            placeholder={t('common.search')} 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-red-500/10 transition-all w-full md:w-64"
                        />
                    </div>
                    <button 
                        onClick={() => setIsUploadModalOpen(true)}
                        className="bg-slate-950 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center hover:bg-slate-800 shadow-lg shadow-slate-200 transition-all active:scale-95"
                    >
                        <Upload size={16} className="mr-2" /> {t('common.upload')}
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                <div className="w-[280px] bg-white border-r border-slate-200 flex flex-col shrink-0">
                    <div className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar">
                        <div className="space-y-1">
                            <h4 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Operational Streams</h4>
                            {[
                                { id: 'all', label: t('docs.global_lib'), icon: Archive },
                                { id: 'recent', label: t('docs.recent'), icon: Clock },
                                { id: 'starred', label: t('docs.starred'), icon: Star },
                            ].map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveFolderId(item.id)}
                                    className={`w-full flex items-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                                        activeFolderId === item.id ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <item.icon size={16} className={`mr-3 ${activeFolderId === item.id ? 'text-red-600' : 'text-slate-400'}`} />
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <div className="space-y-1">
                            <h4 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t('docs.compliance_folders')}</h4>
                            {LIBRARY_STRUCTURE.map(cat => (
                                <div key={cat.id}>
                                    <button
                                        onClick={() => {
                                            const next = new Set(expandedFolders);
                                            if (next.has(cat.id)) next.delete(cat.id); else next.add(cat.id);
                                            setExpandedFolders(next);
                                            setActiveFolderId(cat.id);
                                        }}
                                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-all group ${
                                            activeFolderId === cat.id ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <cat.icon size={16} className={`mr-3 ${activeFolderId === cat.id ? 'text-slate-800' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                            {t(cat.labelKey)}
                                        </div>
                                        <ChevronRight size={14} className={`text-slate-300 transition-transform ${expandedFolders.has(cat.id) ? 'rotate-90' : ''}`} />
                                    </button>
                                    
                                    {expandedFolders.has(cat.id) && (
                                        <div className="ml-6 pl-4 border-l-2 border-slate-100 mt-1 space-y-1">
                                            {cat.subcategories.map(sub => (
                                                <button
                                                    key={sub.id}
                                                    onClick={() => setActiveFolderId(sub.id)}
                                                    className={`w-full text-left px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                                                        activeFolderId === sub.id ? 'text-red-600 bg-red-50/50' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {t(sub.labelKey)}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                            <span>{t('docs.storage')}</span>
                            <span>42.8 GB</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 shadow-inner">
                            <div className="bg-red-600 h-1.5 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 md:p-10 bg-white" onClick={() => setSelectedDoc(null)}>
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-32 text-slate-400 animate-pulse">
                            <Loader2 size={40} className="animate-spin mb-4" />
                            <p className="text-xs font-bold uppercase tracking-widest">{t('docs.syncing')}</p>
                        </div>
                    ) : filteredDocs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-32 text-slate-300 border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/30">
                            <Folder size={64} strokeWidth={1} className="mb-4 opacity-20" />
                            <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">No records</p>
                        </div>
                    ) : viewMode === 'list' ? (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400">
                                    <tr>
                                        <th className="px-6 py-4 font-bold text-[10px] uppercase tracking-wider w-8"></th>
                                        <th className="px-6 py-4 font-bold text-[10px] uppercase tracking-wider">Asset Identity</th>
                                        <th className="px-6 py-4 font-bold text-[10px] uppercase tracking-wider">Tier</th>
                                        <th className="px-6 py-4 font-bold text-[10px] uppercase tracking-wider text-right">{t('common.filter')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredDocs.map(doc => (
                                        <tr key={doc.id} onClick={(e) => { e.stopPropagation(); setSelectedDoc(doc); setAiSummary(''); }} className={`group cursor-pointer transition-colors ${selectedDoc?.id === doc.id ? 'bg-red-50' : 'hover:bg-slate-50'}`}>
                                            <td className="px-6 py-4 text-center">{getFileIcon(doc.type)}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-800">{doc.title || doc.name}</div>
                                                <div className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-tighter">{doc.name}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] px-2 py-1 rounded border font-black uppercase tracking-widest shadow-sm ${getSensitivityColor(doc.sensitivity)}`}>
                                                    {doc.sensitivity || 'General'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-2 text-slate-300 hover:text-slate-900 transition-colors"><MoreHorizontal size={18} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in slide-in-from-bottom-2 duration-500">
                            {filteredDocs.map(doc => (
                                <div key={doc.id} onClick={(e) => { e.stopPropagation(); setSelectedDoc(doc); setAiSummary(''); }} className={`bg-white p-5 rounded-[2rem] border-2 transition-all cursor-pointer flex flex-col h-48 justify-between group relative overflow-hidden ${selectedDoc?.id === doc.id ? 'border-red-500 ring-4 ring-red-50 shadow-xl' : 'border-slate-100 hover:shadow-lg hover:border-red-100'}`}>
                                    <div className="flex justify-between items-start relative z-10">
                                        <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-red-50 transition-colors">{getFileIcon(doc.type)}</div>
                                    </div>
                                    <div className="relative z-10">
                                        <h4 className="font-bold text-sm text-slate-800 line-clamp-2 mb-1 group-hover:text-red-700 transition-colors">{doc.title}</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(doc.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedDoc && (
                    <div className="w-[380px] bg-slate-50 border-l border-slate-200 shadow-2xl flex flex-col z-30 animate-in slide-in-from-right duration-500">
                        <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{t('docs.inspector')}</span>
                            <button onClick={() => setSelectedDoc(null)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors"><X size={20} /></button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                            <div className="aspect-[3/4] bg-white rounded-[2.5rem] border border-slate-200 shadow-xl flex items-center justify-center relative overflow-hidden group">
                                <FileText size={80} strokeWidth={1} className="text-slate-100 group-hover:scale-110 transition-transform duration-700" />
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                                <h3 className="font-bold text-slate-900 text-lg leading-tight">{selectedDoc.title}</h3>
                            </div>

                            <div className="bg-slate-950 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group/ai">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/ai:rotate-12 transition-transform"><Sparkles size={100} className="text-white" /></div>
                                <h4 className="font-black text-white text-[10px] uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div> Regulatory AI
                                </h4>
                                {!aiSummary ? (
                                    <button 
                                        onClick={handleRunAI}
                                        disabled={isAiAnalyzing}
                                        className="w-full bg-white text-slate-900 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all flex items-center justify-center shadow-xl active:scale-95"
                                    >
                                        {isAiAnalyzing ? <Loader2 size={16} className="animate-spin mr-2" /> : <ShieldCheck size={16} className="mr-2" />} {t('docs.compliance_btn')}
                                    </button>
                                ) : (
                                    <div className="text-xs text-slate-300 leading-relaxed font-medium bg-white/5 p-5 rounded-2xl border border-white/10 animate-in fade-in zoom-in-95 duration-500">
                                        {aiSummary}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-6 bg-white border-t border-slate-100 flex gap-3">
                            <button onClick={() => api.documents.download(selectedDoc.id, selectedDoc.name)} className="flex-1 bg-slate-950 text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 shadow-xl transition-all active:scale-95">{t('common.download')} PDF</button>
                        </div>
                    </div>
                )}
            </div>

            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title={t('common.upload')}>
                <form onSubmit={handleUpload} className="space-y-6 p-1">
                    <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem] flex flex-col items-center justify-center text-center relative group h-48">
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setUploadFile(e.target.files?.[0] || null)} required />
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-red-600 mb-4 group-hover:scale-110 transition-transform"><Upload size={28} /></div>
                        <span className="text-sm font-bold text-red-900">{uploadFile ? uploadFile.name : t('docs.upload')}</span>
                    </div>
                    
                    <div className="pt-4">
                        <button type="submit" disabled={!uploadFile} className="bg-slate-950 text-white w-full py-5 rounded-[2rem] font-bold text-xs uppercase tracking-[0.2em] hover:bg-red-600 disabled:opacity-50 transition-all shadow-2xl flex items-center justify-center gap-3">
                           <Shield size={18} /> {t('common.finalize')}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Documents;