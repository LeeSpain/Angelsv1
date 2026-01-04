
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Eye, 
    Trash2, Folder, ChevronRight, ChevronDown, 
    Shield, Briefcase, Users, CreditCard, HeartPulse, HardHat, Scale, 
    BookOpen, Archive, Lock, Loader2, Grid, List, Clock, Star,
    MoreHorizontal, Filter, AlertCircle, File as FileIcon, X,
    Sparkles, RefreshCw, Calendar, HardDrive
} from 'lucide-react';
import { CentralDocument } from '../types';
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
    const { t } = useLanguage();
    const { role: userRole } = usePermissions();
    
    // Data State
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [loading, setLoading] = useState(false);
    
    // View State
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [activeFolderId, setActiveFolderId] = useState<string>('all'); // 'all', 'recent', 'starred', or categoryId
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['legal', 'hr']));

    // AI State
    const [aiSummary, setAiSummary] = useState<string>('');
    const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

    // New Upload State
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [newDocTitle, setNewDocTitle] = useState('');
    const [uploadCategoryKey, setUploadCategoryKey] = useState('');

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        setLoading(true);
        try {
            // In a real app, we might fetch only specific folders, but for now fetch all and filter client-side
            let docs = await api.documents.list('all');
            if (docs.length === 0) docs = getMockCentralDocuments();
            setDocuments(docs);
        } catch (e) {
            console.error(e);
            setDocuments(getMockCentralDocuments());
        } finally {
            setLoading(false);
        }
    };

    // --- FILTER LOGIC ---
    const filteredDocs = useMemo(() => {
        let filtered = documents;

        // 1. Search
        if (searchQuery) {
            filtered = filtered.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }

        // 2. Folder Context
        if (activeFolderId === 'recent') {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 30); // Mocking "Recent" as last 30 days for demo data
            filtered = filtered.filter(d => new Date(d.date) > sevenDaysAgo);
        } else if (activeFolderId === 'starred') {
            filtered = filtered.filter(d => d.status === 'Active'); // Mock logic for starred
        } else if (activeFolderId !== 'all') {
            // Check if it's a main category or subcategory
            const isMainCategory = LIBRARY_STRUCTURE.some(c => c.id === activeFolderId);
            
            if (isMainCategory) {
                const cat = LIBRARY_STRUCTURE.find(c => c.id === activeFolderId);
                const subIds = cat?.subcategories.map(s => s.id) || [];
                filtered = filtered.filter(d => d.categoryKey && subIds.includes(d.categoryKey));
            } else {
                filtered = filtered.filter(d => d.categoryKey === activeFolderId);
            }
        }

        return filtered;
    }, [documents, searchQuery, activeFolderId]);

    // --- HANDLERS ---
    const toggleFolder = (id: string) => {
        const next = new Set(expandedFolders);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setExpandedFolders(next);
    };

    const handleSelectDoc = (doc: CentralDocument) => {
        setSelectedDoc(doc);
        setAiSummary(''); // Reset AI context
    };

    const handleRunAI = async () => {
        if (!selectedDoc) return;
        setIsAiAnalyzing(true);
        try {
            const summary = await geminiService.performLegalReview(selectedDoc, 'en');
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
        // Mock upload logic
        const newDoc: CentralDocument = {
            id: `doc_${Date.now()}`,
            name: uploadFile.name,
            title: newDocTitle || uploadFile.name,
            type: uploadFile.type,
            size: uploadFile.size,
            date: new Date().toISOString().split('T')[0],
            categoryKey: uploadCategoryKey,
            category: uploadCategoryKey, // Simple mapping
            sensitivity: 'INTERNAL',
            status: 'Active',
            visibility: 'Internal'
        };
        setDocuments([newDoc, ...documents]);
        setIsUploadModalOpen(false);
        setUploadFile(null);
    };

    const getSensitivityColor = (s?: string) => {
        switch(s) {
            case 'MEDICAL': return 'bg-red-100 text-red-700 border-red-200';
            case 'LEGAL': return 'bg-slate-800 text-white border-slate-900';
            case 'FINANCE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'HR': return 'bg-purple-100 text-purple-700 border-purple-200';
            default: return 'bg-slate-100 text-slate-600 border-slate-200';
        }
    };

    const getFileIcon = (type: string) => {
        if (type?.includes('pdf')) return <FileText className="text-red-500" />;
        if (type?.includes('image')) return <FileIcon className="text-purple-500" />;
        if (type?.includes('sheet') || type?.includes('csv')) return <FileText className="text-emerald-500" />;
        return <FileIcon className="text-blue-500" />;
    };

    return (
        <div className="flex h-full bg-slate-50 overflow-hidden rounded-2xl border border-slate-200 shadow-sm relative">
            
            {/* --- LEFT SIDEBAR (Folder Tree) --- */}
            <div className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10 h-full">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
                        <Archive size={16} />
                    </div>
                    <span className="font-bold text-slate-800">DocCenter</span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-6 custom-scrollbar">
                    {/* Smart Views */}
                    <div className="space-y-1">
                        <div className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Smart Views</div>
                        {[
                            { id: 'all', label: 'All Documents', icon: HardDrive },
                            { id: 'recent', label: 'Recent', icon: Clock },
                            { id: 'starred', label: 'Starred', icon: Star },
                        ].map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveFolderId(item.id)}
                                className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                    activeFolderId === item.id 
                                    ? 'bg-blue-50 text-blue-700' 
                                    : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <item.icon size={16} className={`mr-2 ${activeFolderId === item.id ? 'text-blue-600' : 'text-slate-400'}`} />
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* Folders */}
                    <div className="space-y-1">
                        <div className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Library</div>
                        {LIBRARY_STRUCTURE.map(cat => (
                            <div key={cat.id}>
                                <button
                                    onClick={() => { toggleFolder(cat.id); setActiveFolderId(cat.id); }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all group ${
                                        activeFolderId === cat.id ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center">
                                        <cat.icon size={16} className={`mr-2 ${activeFolderId === cat.id ? 'text-slate-800' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                        {t(cat.labelKey)}
                                    </div>
                                    <ChevronRight size={14} className={`text-slate-300 transition-transform ${expandedFolders.has(cat.id) ? 'rotate-90' : ''}`} />
                                </button>
                                
                                {/* Subcategories */}
                                {expandedFolders.has(cat.id) && (
                                    <div className="ml-4 pl-2 border-l border-slate-200 mt-1 space-y-0.5">
                                        {cat.subcategories.map(sub => (
                                            <button
                                                key={sub.id}
                                                onClick={() => setActiveFolderId(sub.id)}
                                                className={`w-full text-left px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                                                    activeFolderId === sub.id 
                                                    ? 'text-blue-700 bg-blue-50' 
                                                    : 'text-slate-500 hover:text-slate-700'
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

                <div className="p-4 border-t border-slate-100">
                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                        <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-slate-700">Storage</span>
                            <span className="text-slate-500">45%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5">
                            <div className="bg-slate-800 h-1.5 rounded-full w-[45%]"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT AREA --- */}
            <div className="flex-1 flex flex-col h-full bg-slate-50 min-w-0">
                
                {/* Top Toolbar */}
                <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="relative w-full max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search documents..." 
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}><List size={16} /></button>
                            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}><Grid size={16} /></button>
                        </div>
                        <div className="w-px h-6 bg-slate-300 mx-2"></div>
                        <button 
                            onClick={() => setIsUploadModalOpen(true)}
                            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 transition-colors shadow-sm"
                        >
                            <Upload size={16} className="mr-2" /> Upload
                        </button>
                    </div>
                </div>

                {/* File Browser */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6" onClick={() => setSelectedDoc(null)}>
                    
                    {/* Stats Strip */}
                    <div className="flex gap-4 mb-6 overflow-x-auto no-scrollbar pb-2">
                        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm min-w-[140px] flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText size={18} /></div>
                            <div><div className="text-lg font-bold text-slate-800">{filteredDocs.length}</div><div className="text-[10px] text-slate-500 uppercase font-bold">Files</div></div>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm min-w-[140px] flex items-center gap-3">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><HardDrive size={18} /></div>
                            <div><div className="text-lg font-bold text-slate-800">1.2</div><div className="text-[10px] text-slate-500 uppercase font-bold">GB Used</div></div>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm min-w-[140px] flex items-center gap-3">
                            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Clock size={18} /></div>
                            <div><div className="text-lg font-bold text-slate-800">3</div><div className="text-[10px] text-slate-500 uppercase font-bold">Recent</div></div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                            <Loader2 size={32} className="animate-spin mb-2" /> Loading...
                        </div>
                    ) : filteredDocs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            <Folder size={48} className="mb-2 opacity-20" />
                            <p className="text-sm font-medium">No documents found</p>
                        </div>
                    ) : viewMode === 'list' ? (
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-medium w-8"></th>
                                        <th className="px-4 py-3 font-medium">Name</th>
                                        <th className="px-4 py-3 font-medium hidden md:table-cell">Category</th>
                                        <th className="px-4 py-3 font-medium hidden md:table-cell">Date</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredDocs.map(doc => (
                                        <tr 
                                            key={doc.id} 
                                            onClick={(e) => { e.stopPropagation(); handleSelectDoc(doc); }}
                                            className={`group cursor-pointer transition-colors ${selectedDoc?.id === doc.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                                        >
                                            <td className="px-4 py-3 text-center">
                                                {getFileIcon(doc.type)}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-slate-800">
                                                {doc.title || doc.name}
                                                <div className="md:hidden text-xs text-slate-400 mt-0.5">{doc.category}</div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                                                <span className="bg-slate-100 px-2 py-1 rounded text-xs">{doc.category}</span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 hidden md:table-cell whitespace-nowrap">
                                                {new Date(doc.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase ${getSensitivityColor(doc.sensitivity)}`}>
                                                    {doc.sensitivity || 'General'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button className="p-1.5 text-slate-400 hover:bg-slate-200 rounded-lg">
                                                    <MoreHorizontal size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredDocs.map(doc => (
                                <div 
                                    key={doc.id}
                                    onClick={(e) => { e.stopPropagation(); handleSelectDoc(doc); }}
                                    className={`
                                        bg-white p-4 rounded-xl border transition-all cursor-pointer flex flex-col h-40 justify-between
                                        ${selectedDoc?.id === doc.id ? 'border-blue-500 ring-2 ring-blue-100 shadow-md' : 'border-slate-200 hover:shadow-md hover:border-slate-300'}
                                    `}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="p-2.5 bg-slate-50 rounded-lg">
                                            {getFileIcon(doc.type)}
                                        </div>
                                        {doc.status === 'Active' && <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800 line-clamp-2 mb-1">{doc.title}</h4>
                                        <p className="text-xs text-slate-400">{new Date(doc.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* --- RIGHT INSPECTOR PANEL --- */}
            {selectedDoc && (
                <div className="w-80 bg-white border-l border-slate-200 shadow-xl flex flex-col z-20 absolute right-0 h-full animate-in slide-in-from-right duration-300">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <span className="font-bold text-slate-700 text-sm">File Inspector</span>
                        <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* Preview Placeholder */}
                        <div className="aspect-[3/4] bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center relative overflow-hidden group">
                            <FileText size={48} className="text-slate-300" />
                            <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => api.documents.download(selectedDoc.id, selectedDoc.name)} className="bg-white text-slate-800 px-4 py-2 rounded-lg text-xs font-bold shadow-sm flex items-center">
                                    <Eye size={14} className="mr-2" /> Preview
                                </button>
                            </div>
                        </div>

                        {/* Metadata */}
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg mb-1">{selectedDoc.title}</h3>
                            <p className="text-xs text-slate-500 mb-4">{selectedDoc.name}</p>
                            
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between border-b border-slate-100 pb-2">
                                    <span className="text-slate-500">Size</span>
                                    <span className="font-medium text-slate-800">{(selectedDoc.size || 0 / 1024).toFixed(0)} KB</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-100 pb-2">
                                    <span className="text-slate-500">Date</span>
                                    <span className="font-medium text-slate-800">{new Date(selectedDoc.date).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-100 pb-2">
                                    <span className="text-slate-500">Category</span>
                                    <span className="font-medium text-slate-800">{selectedDoc.category}</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-100 pb-2">
                                    <span className="text-slate-500">Sensitivity</span>
                                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${getSensitivityColor(selectedDoc.sensitivity)}`}>
                                        {selectedDoc.sensitivity}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* AI Action */}
                        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                            <h4 className="font-bold text-purple-900 text-xs uppercase mb-2 flex items-center">
                                <Sparkles size={12} className="mr-1" /> AI Assistant
                            </h4>
                            {!aiSummary ? (
                                <button 
                                    onClick={handleRunAI}
                                    disabled={isAiAnalyzing}
                                    className="w-full bg-white border border-purple-200 text-purple-700 py-2 rounded-lg text-xs font-bold hover:bg-purple-100 transition-colors flex items-center justify-center"
                                >
                                    {isAiAnalyzing ? <Loader2 size={14} className="animate-spin mr-2" /> : "Analyze & Summarize"}
                                </button>
                            ) : (
                                <div className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded border border-purple-100">
                                    {aiSummary}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
                        <button onClick={() => api.documents.download(selectedDoc.id, selectedDoc.name)} className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-800">Download</button>
                        <button className="p-2 border border-slate-300 rounded-lg text-slate-500 hover:bg-white hover:text-red-600"><Trash2 size={18} /></button>
                    </div>
                </div>
            )}

            {/* UPLOAD MODAL */}
            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title={t('docs.upload')}>
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">File</label>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 hover:border-slate-400 transition-colors relative">
                            <input 
                                type="file" 
                                className="absolute inset-0 opacity-0 cursor-pointer" 
                                onChange={e => setUploadFile(e.target.files?.[0] || null)}
                                required 
                            />
                            <Upload size={32} className="text-slate-400 mb-2" />
                            <span className="text-sm font-medium text-slate-700">{uploadFile ? uploadFile.name : "Click to select file"}</span>
                            <span className="text-xs text-slate-400 mt-1">PDF, DOCX, PNG, JPG (Max 10MB)</span>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Title</label>
                        <input className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newDocTitle} onChange={e => setNewDocTitle(e.target.value)} placeholder={uploadFile?.name || "e.g. Employee Contract"} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('docs.category')}</label>
                        <select 
                            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                            required
                            value={uploadCategoryKey}
                            onChange={e => setUploadCategoryKey(e.target.value)}
                        >
                            <option value="">-- Select Folder --</option>
                            {LIBRARY_STRUCTURE.map(cat => (
                                <optgroup key={cat.id} label={t(cat.labelKey)}>
                                    {cat.subcategories.map(sub => (
                                        <option key={sub.id} value={sub.id}>{t(sub.labelKey)}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>
                    <div className="pt-2">
                        <button type="submit" disabled={!uploadFile || !uploadCategoryKey} className="bg-slate-900 text-white w-full py-3 rounded-lg font-bold text-sm hover:bg-slate-800 disabled:opacity-50 transition-all shadow-md">
                            Upload Document
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Documents;
