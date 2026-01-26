
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Eye, 
    Trash2, Folder, ChevronRight, ChevronDown, 
    Shield, Briefcase, Users, CreditCard, HeartPulse, HardHat, Scale, 
    BookOpen, Archive, Lock, Loader2, Grid, List, Clock, Star,
    MoreHorizontal, Filter, AlertCircle, File as FileIcon, X,
    Sparkles, RefreshCw, Calendar, HardDrive, MapPin, 
    ShieldCheck, Compass, Info, Target, LayoutList, TrendingUp, Landmark, BrainCircuit, Lightbulb
} from 'lucide-react';
import { CentralDocument, Region } from '../types';
import { api } from '../services/api';
import { getMockCentralDocuments } from '../services/mockData';
import Modal from '../components/Modal';
import { usePermissions } from '../hooks/usePermissions';
import { useLanguage } from '../contexts/LanguageContext';
import { geminiService } from '../services/geminiService';

const Documents: React.FC = () => {
    const { t, language } = useLanguage();
    const { role: userRole } = usePermissions();
    
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeFolderId, setActiveFolderId] = useState<string>('all');
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const folders = [
        { id: 'hr', name: 'HR & Personnel', icon: Users, count: 12 },
        { id: 'clinical', name: 'Clinical Records', icon: HeartPulse, count: 85 },
        { id: 'legal', name: 'Corporate Legal', icon: Scale, count: 8 },
        { id: 'finance', name: 'Fiscal Ledgers', icon: CreditCard, count: 42 },
        { id: 'policies', name: 'Agency Policies', icon: Shield, count: 15 },
    ];

    useEffect(() => { loadDocuments(); }, []);

    const loadDocuments = async () => {
        setLoading(true);
        try {
            const docs = await api.documents.list('all');
            setDocuments(docs.length > 0 ? docs : getMockCentralDocuments());
        } catch (e) {
            setDocuments(getMockCentralDocuments());
        } finally {
            setLoading(false);
        }
    };

    const filteredDocs = useMemo(() => {
        return documents.filter(doc => {
            const matchQuery = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchFolder = activeFolderId === 'all' || doc.categoryKey === activeFolderId;
            const matchRegion = selectedRegion === 'All' || doc.region === selectedRegion;
            return matchQuery && matchFolder && matchRegion;
        });
    }, [documents, searchQuery, activeFolderId, selectedRegion]);

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Resource Vault</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • Document Repository
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200 shadow-inner">
                        <button onClick={() => setViewMode('grid')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}><Grid size={18} /></button>
                        <button onClick={() => setViewMode('list')} className={`p-2.5 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}><List size={18} /></button>
                    </div>

                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
                    </div>

                    <button onClick={() => setIsUploadModalOpen(true)} className="bg-slate-950 hover:bg-red-600 text-white px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center gap-2">
                        <Upload size={16} /> File Asset
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                <aside className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0 shadow-sm z-10">
                    <div className="p-6 border-b border-slate-100">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search library..." 
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-red-500/5 focus:bg-white transition-all shadow-inner"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                        <button 
                            onClick={() => setActiveFolderId('all')}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${activeFolderId === 'all' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Archive size={18} className={activeFolderId === 'all' ? 'text-red-500' : 'text-slate-400'} />
                                <span className="text-sm font-black uppercase tracking-widest">Master Library</span>
                            </div>
                            <span className="text-[10px] font-bold opacity-50">{documents.length}</span>
                        </button>
                        
                        <div className="pt-4 pb-2 px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Operational Folders</div>
                        {folders.map(folder => (
                            <button 
                                key={folder.id}
                                onClick={() => setActiveFolderId(folder.id)}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${activeFolderId === folder.id ? 'bg-red-50 text-red-700 border border-red-100' : 'text-slate-500 hover:bg-slate-50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <folder.icon size={18} className={activeFolderId === folder.id ? 'text-red-600' : 'text-slate-400'} />
                                    <span className="text-sm font-black uppercase tracking-widest">{folder.name}</span>
                                </div>
                                <span className="text-[10px] font-bold opacity-50">{folder.count}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="flex-1 overflow-y-auto p-10 bg-slate-50/50 custom-scrollbar">
                    <div className="max-w-[1600px] mx-auto">
                        {loading ? (
                            <div className="py-40 text-center flex flex-col items-center">
                                <Loader2 className="animate-spin mb-4 text-red-600" size={48} />
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning Digital Infrastructure...</p>
                            </div>
                        ) : (
                            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6" : "space-y-2 bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm"}>
                                {filteredDocs.map(doc => (
                                    viewMode === 'grid' ? (
                                        <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 hover:border-red-500 hover:shadow-2xl transition-all cursor-pointer group relative overflow-hidden">
                                            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-red-50 group-hover:text-red-600 transition-colors mb-6 shadow-inner">
                                                <FileText size={28} />
                                            </div>
                                            <h4 className="font-black text-slate-800 uppercase text-sm tracking-tight truncate mb-1">{doc.name}</h4>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{doc.category} • {doc.region}</p>
                                        </div>
                                    ) : (
                                        <div key={doc.id} className="flex items-center gap-6 p-5 hover:bg-slate-50 transition-colors cursor-pointer group px-10">
                                            <FileText size={20} className="text-slate-300 group-hover:text-red-600" />
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-black text-slate-800 uppercase text-xs truncate tracking-tight">{doc.name}</h4>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase w-32 truncate">{doc.category}</span>
                                            <span className="text-[10px] font-bold text-slate-400 uppercase w-32">{doc.region}</span>
                                        </div>
                                    )
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Modal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title="Asset Metadata Inspection" size="lg">
                {selectedDoc && (
                    <div className="space-y-8">
                        <div className="bg-slate-950 p-10 rounded-[2.5rem] text-white flex justify-between items-center relative overflow-hidden group">
                            <div className="relative z-10">
                                <h3 className="text-2xl font-black uppercase tracking-tighter leading-tight">{selectedDoc.name}</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">UUID: {selectedDoc.id}</p>
                            </div>
                        </div>
                        <div className="flex gap-4 pt-6 border-t border-slate-100">
                            <button className="flex-1 bg-slate-950 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl hover:bg-red-600 transition-all active:scale-95 flex items-center justify-center gap-3">
                                <Download size={18} /> Download Master File
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Documents;
