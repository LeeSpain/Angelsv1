
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Folder, ChevronRight, 
    Shield, HeartPulse, Scale, CreditCard, Archive, Loader2, Grid, List, MapPin, Save
} from 'lucide-react';
import { CentralDocument, Region } from '../types';
import { api } from '../services/api';
import { getMockCentralDocuments } from '../services/mockData';
import Modal from '../components/Modal';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';

const Documents: React.FC = () => {
    const { t } = useLanguage();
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
        { id: 'hr', name: 'HR & Personnel', icon: Archive, count: 12 },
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

    const handleFileUpload = (e: React.FormEvent) => {
        e.preventDefault();
        const doc: CentralDocument = {
            id: `doc_${Date.now()}`,
            name: newDoc.name,
            type: 'PDF',
            size: 1024 * 450,
            date: new Date().toISOString().split('T')[0],
            category: newDoc.category,
            categoryKey: newDoc.category.toLowerCase(),
            status: 'Verified',
            visibility: newDoc.visibility,
            region: newDoc.region
        };
        setDocuments([doc, ...documents]);
        setIsUploadModalOpen(false);
        setNewDoc({ name: '', category: 'Policies', region: 'Costa del Sol', visibility: 'Internal' });
    };

    const filteredDocs = useMemo(() => {
        return documents.filter(doc => {
            const matchQuery = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchFolder = activeFolderId === 'all' || doc.categoryKey === activeFolderId;
            const matchRegion = selectedRegion === 'All' || doc.region === selectedRegion;
            return matchQuery && matchFolder && matchRegion;
        });
    }, [documents, searchQuery, activeFolderId, selectedRegion]);

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all";
    const labelClasses = "text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    return (
        <DashboardPage 
            title="Resource Vault" 
            subtitle="Global Command Center • Document Repository"
            actions={
                <div className="flex items-center gap-3">
                    <div className="flex p-1 bg-muted rounded-lg border">
                        <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}><Grid className="h-4 w-4" /></button>
                        <button onClick={() => setViewMode('list')} className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground'}`}><List className="h-4 w-4" /></button>
                    </div>
                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-background border rounded-lg px-9 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer shadow-sm">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                    <button onClick={() => setIsUploadModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                        <Upload className="h-4 w-4" /> File Asset
                    </button>
                </div>
            }
        >
            <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
                <aside className="w-64 border-r flex flex-col shrink-0">
                    <div className="p-4 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <input 
                                type="text" 
                                placeholder="Search library..." 
                                className="w-full pl-9 pr-4 py-2 bg-muted/30 border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <nav className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                        <button 
                            onClick={() => setActiveFolderId('all')}
                            className={`w-full flex items-center justify-between p-2.5 rounded-lg transition-all ${activeFolderId === 'all' ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-muted'}`}
                        >
                            <div className="flex items-center gap-2.5">
                                <Archive className="h-4 w-4" />
                                <span className="text-sm">Master Library</span>
                            </div>
                            <span className="text-[10px] font-bold opacity-50">{documents.length}</span>
                        </button>
                        
                        <div className="pt-4 pb-2 px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Operational Folders</div>
                        {folders.map(folder => (
                            <button 
                                key={folder.id}
                                onClick={() => setActiveFolderId(folder.id)}
                                className={`w-full flex items-center justify-between p-2.5 rounded-lg transition-all ${activeFolderId === folder.id ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-muted'}`}
                            >
                                <div className="flex items-center gap-2.5">
                                    <folder.icon className="h-4 w-4" />
                                    <span className="text-sm">{folder.name}</span>
                                </div>
                                <span className="text-[10px] font-bold opacity-50">{folder.count}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="flex-1 overflow-y-auto p-6 bg-muted/10 custom-scrollbar">
                    {loading ? (
                        <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
                    ) : (
                        <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" : "bg-card border rounded-xl overflow-hidden shadow-sm"}>
                            {filteredDocs.map(doc => (
                                viewMode === 'grid' ? (
                                    <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="bg-card p-4 rounded-xl border hover:border-primary hover:shadow-md transition-all cursor-pointer group">
                                        <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors mb-4">
                                            <FileText className="h-6 w-6" />
                                        </div>
                                        <h4 className="font-semibold text-sm truncate mb-1">{doc.name}</h4>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{doc.category} • {doc.region}</p>
                                    </div>
                                ) : (
                                    <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="flex items-center gap-4 p-4 hover:bg-muted/50 border-b last:border-b-0 transition-colors cursor-pointer group">
                                        <FileText className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-sm truncate">{doc.name}</h4>
                                        </div>
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase w-32 truncate">{doc.category}</span>
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase w-24">{doc.region}</span>
                                        <Download className="h-4 w-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                )
                            ))}
                        </div>
                    )}
                </main>
            </div>

            <Modal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title="Asset Metadata Inspection">
                {selectedDoc && (
                    <div className="space-y-6">
                        <div className="p-6 bg-muted/30 rounded-xl border flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold">{selectedDoc.name}</h3>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">UUID: {selectedDoc.id}</p>
                            </div>
                            <FileText className="h-10 w-10 text-primary" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="p-3 bg-card border rounded-lg">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Region</label>
                                <p className="font-semibold">{selectedDoc.region}</p>
                            </div>
                            <div className="p-3 bg-card border rounded-lg">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Visibility</label>
                                <p className="font-semibold">{selectedDoc.visibility}</p>
                            </div>
                        </div>
                        <button className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm shadow-sm hover:opacity-90 transition-all flex items-center justify-center gap-2">
                            <Download className="h-4 w-4" /> Download Master File
                        </button>
                    </div>
                )}
            </Modal>

            {/* UPLOAD MODAL */}
            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Operational Asset Injection">
                <form onSubmit={handleFileUpload} className="space-y-6">
                    <div className="p-10 border-2 border-dashed border-border rounded-xl bg-muted/30 flex flex-col items-center justify-center text-center group hover:border-primary/50 transition-colors">
                        <Upload size={32} className="text-muted-foreground mb-4 group-hover:text-primary transition-colors" />
                        <p className="text-sm font-semibold">Click to select or drag and drop</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-black mt-2">Max 50MB • PDF / DOCX / JPEG</p>
                    </div>
                    <div className="space-y-1.5">
                        <label className={labelClasses}>Document Identifier</label>
                        <input required className={inputClasses} value={newDoc.name} onChange={e => setNewDoc({...newDoc, name: e.target.value})} placeholder="e.g. Employee_Handbook_2025" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Category</label>
                            <select className={inputClasses} value={newDoc.category} onChange={e => setNewDoc({...newDoc, category: e.target.value})}>
                                <option value="Policies">Policies</option>
                                <option value="Legal">Legal</option>
                                <option value="HR">HR</option>
                                <option value="Clinical">Clinical</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Regional Scope</label>
                            <select className={inputClasses} value={newDoc.region} onChange={e => setNewDoc({...newDoc, region: e.target.value as Region})}>
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="All">Global (All Regions)</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:opacity-90 transition-all flex items-center justify-center gap-2">
                        <Save size={18} /> Seal & Register Asset
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

export default Documents;
