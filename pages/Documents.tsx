
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Folder, ChevronRight, 
    Shield, HeartPulse, Scale, CreditCard, Archive, Loader2, Grid, List, MapPin, Save,
    CheckCircle2, FileCheck, FileSignature, FileDigit, ShieldCheck, ExternalLink,
    AlertCircle, Info, MoreHorizontal, Eye
} from 'lucide-react';
import { CentralDocument, Region } from '../types';
import { api } from '../services/api';
import { getMockCentralDocuments } from '../services/mockData';
import Modal from '../components/Modal';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';

const Documents: React.FC = () => {
    const { t, language } = useLanguage();
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeFolderId, setActiveFolderId] = useState<string>('all');
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    
    // Modals
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [newDoc, setNewDoc] = useState({
        name: '',
        category: 'Policies',
        region: 'Costa del Sol' as Region,
        visibility: 'Internal'
    });

    const folders = [
        { id: 'hr', name: 'HR & Personnel', icon: Archive, count: 3, desc: 'Employment contracts, NDAs, and handbook.' },
        { id: 'clinical', name: 'Clinical Records', icon: HeartPulse, count: 3, desc: 'Care plans, MAR charts, and incident forms.' },
        { id: 'legal', name: 'Corporate Legal', icon: Scale, count: 3, desc: 'Licenses, insurance, and GDPR protocols.' },
        { id: 'finance', name: 'Fiscal Ledgers', icon: CreditCard, count: 0, desc: 'Tax filings and regional audit trails.' },
        { id: 'policies', name: 'Agency Policies', icon: ShieldCheck, count: 1, desc: 'Internal operational standards.' },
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

    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        const doc: CentralDocument = {
            id: `doc_${Date.now()}`,
            name: newDoc.name,
            title: newDoc.name.replace(/_/g, ' '),
            type: 'PDF',
            size: 1024 * 450,
            date: new Date().toISOString().split('T')[0],
            category: newDoc.category,
            categoryKey: newDoc.category.toLowerCase().split(' ')[0],
            status: 'Verified',
            visibility: newDoc.visibility as 'Internal' | 'Public',
            region: newDoc.region
        };
        await api.documents.create(doc);
        setDocuments([doc, ...documents]);
        setIsUploadModalOpen(false);
        setNewDoc({ name: '', category: 'Policies', region: 'Costa del Sol', visibility: 'Internal' });
    };

    const filteredDocs = useMemo(() => {
        return documents.filter(doc => {
            const nameToSearch = (doc.title || doc.name).toLowerCase();
            const matchQuery = nameToSearch.includes(searchQuery.toLowerCase());
            const matchFolder = activeFolderId === 'all' || doc.categoryKey === activeFolderId;
            const matchRegion = selectedRegion === 'All' || doc.region === selectedRegion;
            return matchQuery && matchFolder && matchRegion;
        });
    }, [documents, searchQuery, activeFolderId, selectedRegion]);

    const inputClasses = "w-full bg-muted/30 border border-input rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all";
    const labelClasses = "text-[10px] font-black text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    return (
        <DashboardPage 
            title="Angels Resource Vault" 
            subtitle="Global Asset Repository • Operational Integrity"
            actions={
                <div className="flex items-center gap-3">
                    <div className="flex p-1 bg-muted rounded-lg border">
                        <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}><Grid className="h-4 w-4" /></button>
                        <button onClick={() => setViewMode('list')} className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}><List className="h-4 w-4" /></button>
                    </div>
                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-background border rounded-xl pl-9 pr-8 py-2 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                    <button onClick={() => setIsUploadModalOpen(true)} className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:opacity-90 transition-all flex items-center gap-2 active:scale-95">
                        <Upload className="h-4 w-4" /> File Asset
                    </button>
                </div>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-[2rem] bg-card shadow-2xl overflow-hidden relative">
                <aside className="w-80 border-r flex flex-col shrink-0 bg-slate-50/50">
                    <div className="p-6 border-b">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search library..." 
                                className="w-full pl-11 pr-4 py-3 bg-white border rounded-[1.25rem] text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all shadow-sm"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                        <button 
                            onClick={() => setActiveFolderId('all')}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${activeFolderId === 'all' ? 'bg-white text-primary shadow-lg shadow-primary/5 border border-primary/10' : 'text-slate-400 hover:bg-white hover:text-slate-900'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Archive className="h-4 w-4" />
                                <span className="text-xs font-black uppercase tracking-widest">Master Library</span>
                            </div>
                            <span className="text-[10px] font-black opacity-50">{documents.length}</span>
                        </button>
                        
                        <div className="pt-6 pb-2 px-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Operational Categories</div>
                        {folders.map(folder => (
                            <button 
                                key={folder.id}
                                onClick={() => setActiveFolderId(folder.id)}
                                className={`w-full text-left p-4 rounded-2xl transition-all ${activeFolderId === folder.id ? 'bg-white text-primary shadow-lg shadow-primary/5 border border-primary/10' : 'text-slate-400 hover:bg-white hover:text-slate-900'}`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-3">
                                        <folder.icon className="h-4 w-4" />
                                        <span className="text-xs font-black uppercase tracking-widest">{folder.name}</span>
                                    </div>
                                    <span className="text-[10px] font-black opacity-50">{documents.filter(d => d.categoryKey === folder.id).length}</span>
                                </div>
                                <p className="text-[9px] font-bold opacity-40 leading-tight ml-7">{folder.desc}</p>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="flex-1 overflow-y-auto p-10 bg-white custom-scrollbar">
                    {loading ? (
                        <div className="py-20 text-center flex flex-col items-center gap-4">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Assets...</p>
                        </div>
                    ) : (
                        <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-3"}>
                            {filteredDocs.map(doc => (
                                viewMode === 'grid' ? (
                                    <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 hover:border-primary/20 hover:shadow-xl hover:bg-white transition-all cursor-pointer group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform"><FileText size={80}/></div>
                                        <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors mb-6 shadow-sm border border-slate-100">
                                            <FileText className="h-6 w-6" />
                                        </div>
                                        <h4 className="font-black text-sm text-slate-900 uppercase tracking-tight line-clamp-2 mb-2">{doc.title || doc.name}</h4>
                                        <div className="flex items-center gap-3 mt-4">
                                            <span className="px-2 py-1 bg-white rounded-lg text-[8px] font-black text-slate-400 border border-slate-200 uppercase tracking-widest">{doc.type}</span>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{doc.category}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="flex items-center gap-6 p-4 hover:bg-slate-50 border rounded-2xl transition-all cursor-pointer group">
                                        <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors border border-slate-100">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-black text-sm text-slate-900 uppercase tracking-tight">{doc.title || doc.name}</h4>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{doc.category} • Updated {new Date(doc.date).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex items-center gap-4 pr-4">
                                            {doc.region !== 'All' && <span className="flex items-center gap-1.5 text-[9px] font-black text-primary uppercase bg-primary/5 px-2 py-1 rounded-lg border border-primary/10"><MapPin size={10}/> {doc.region}</span>}
                                            <Download className="h-4 w-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </div>
                                )
                            ))}
                            {filteredDocs.length === 0 && (
                                <div className="py-40 text-center flex flex-col items-center opacity-20">
                                    <Archive size={64} strokeWidth={1} />
                                    <p className="text-xs font-black uppercase tracking-[0.3em] mt-6">No matching assets found</p>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>

            <Modal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title="Asset Metadata Inspection">
                {selectedDoc && (
                    <div className="space-y-8 p-2">
                        <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex justify-between items-center shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10"><FileSignature size={100}/></div>
                            <div className="relative z-10">
                                <h3 className="text-2xl font-black uppercase tracking-tighter">{selectedDoc.title || selectedDoc.name}</h3>
                                <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-2">Dossier ID: {selectedDoc.id}</p>
                            </div>
                            <div className="h-16 w-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/20 relative z-10">
                                <FileCheck className="h-8 w-8 text-white" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <DocMetaItem label="Regulatory Status" value={selectedDoc.status} icon={ShieldCheck} />
                            <DocMetaItem label="Regional Scope" value={selectedDoc.region} icon={MapPin} />
                            <DocMetaItem label="Asset Type" value={selectedDoc.type} icon={FileDigit} />
                            <DocMetaItem label="Storage Visibility" value={selectedDoc.visibility} icon={Shield} />
                        </div>

                        <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex gap-4 items-start">
                            <Info size={20} className="text-primary mt-1" />
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">This document is a certified Angels Nursing Care asset. All downloads are logged in the system audit trail for compliance purposes.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button className="py-4 bg-slate-100 text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                                <Eye size={16} /> Digital Preview
                            </button>
                            <button className="py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2">
                                <Download size={16} /> Secure Download
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* UPLOAD MODAL */}
            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Operational Asset Injection">
                <form onSubmit={handleFileUpload} className="space-y-8 p-2">
                    <div className="p-16 border-4 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/50 flex flex-col items-center justify-center text-center group hover:border-primary/20 hover:bg-white transition-all cursor-pointer">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-6">
                            <Upload size={32} className="text-primary" />
                        </div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">Drop or select master file</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold mt-2 tracking-widest">Max 50MB • Secured PDF / DOCX Only</p>
                    </div>
                    
                    <div className="space-y-1.5">
                        <label className={labelClasses}>Document Identifier</label>
                        <input required className={inputClasses} value={newDoc.name} onChange={e => setNewDoc({...newDoc, name: e.target.value})} placeholder="e.g. Employee_Handbook_2025" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Vault Category</label>
                            <select className={inputClasses} value={newDoc.category} onChange={e => setNewDoc({...newDoc, category: e.target.value})}>
                                <option value="HR & Personnel">HR & Personnel</option>
                                <option value="Clinical Records">Clinical Records</option>
                                <option value="Corporate Legal">Corporate Legal</option>
                                <option value="Policies">Agency Policies</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Regional Scope</label>
                            <select className={inputClasses} value={newDoc.region} onChange={e => setNewDoc({...newDoc, region: e.target.value as Region})}>
                                <option value="All">Global (All Regions)</option>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                            </select>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-primary transition-all flex items-center justify-center gap-3 mt-4 active:scale-95">
                        <Save size={18} /> Register Official Asset
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

const DocMetaItem = ({ label, value, icon: Icon }: any) => (
    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm border border-slate-100">
            <Icon size={18} />
        </div>
        <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
            <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{value}</p>
        </div>
    </div>
);

export default Documents;
