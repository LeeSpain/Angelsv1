
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Search, Filter, Upload, FileText, Download, Eye, 
    MoreVertical, Trash2, Calendar, User, Building, 
    AlertCircle, CheckCircle2, Clock, MapPin, Sparkles,
    File, FileCheck, BrainCircuit, X, RefreshCw, Archive, Globe, Shield, EyeOff, Share2, History,
    LayoutGrid, List, CheckSquare, Square, Save, Edit2, FileImage, FileCode, Scale, Printer, ShieldAlert
} from 'lucide-react';
import { CentralDocument, Region } from '../types';
import { getMockCentralDocuments, mockStaff, mockClients } from '../services/mockData';
import { geminiService } from '../services/geminiService';
import Modal from '../components/Modal';

// --- HELPER COMPONENT: Report Text Renderer ---
const FormattedReportText: React.FC<{ text: string }> = ({ text }) => {
    // Split by newlines to handle paragraphs/lists
    const lines = text.split('\n');
    
    return (
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed font-sans">
            {lines.map((line, index) => {
                const trimmed = line.trim();
                if (!trimmed) return <div key={index} className="h-2"></div>;

                // Handle Headers (previously wrapped in **)
                if (trimmed.startsWith('**') || trimmed.endsWith('**') || /^\d+\./.test(trimmed)) {
                    // Remove asterisks
                    const content = trimmed.replace(/\*\*/g, '');
                    return (
                        <h4 key={index} className="text-base font-bold text-slate-900 mt-4 mb-2 border-b border-slate-100 pb-1 flex items-center">
                            {content}
                        </h4>
                    );
                }

                // Handle Bullet Points
                if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                    const content = trimmed.replace(/^[-*]\s*/, '').replace(/\*\*/g, ''); // Also clean internal bolding
                    return (
                        <div key={index} className="flex items-start ml-2 mb-1">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-slate-400 rounded-full shrink-0"></span>
                            <span>{content}</span>
                        </div>
                    );
                }

                // Standard Text (Clean any remaining **)
                const cleanText = trimmed.replace(/\*\*/g, '');
                return <p key={index}>{cleanText}</p>;
            })}
        </div>
    );
};

const Documents: React.FC = () => {
    // --- STATE ---
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    
    // View State
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<CentralDocument>>({});
    
    // AI State
    const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
    const [aiSummary, setAiSummary] = useState<string>('');
    const [legalReviewResult, setLegalReviewResult] = useState<string>('');
    const [globalComplianceReport, setGlobalComplianceReport] = useState<string>('');

    // Filters
    const [search, setSearch] = useState('');
    const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');
    const [deptFilter, setDeptFilter] = useState<string>('All');
    const [catFilter, setCatFilter] = useState<string>('All');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [linkedTypeFilter, setLinkedTypeFilter] = useState<string>('All');
    
    // Date Filters
    const [uploadDateRange, setUploadDateRange] = useState<{start: string, end: string}>({ start: '', end: '' });
    const [expiryDateRange, setExpiryDateRange] = useState<{start: string, end: string}>({ start: '', end: '' });

    // New Document Form
    const [newDoc, setNewDoc] = useState<Partial<CentralDocument> & { language: string }>({
        title: '',
        category: 'Other',
        department: 'Admin',
        linkedEntityType: 'None',
        linkedEntityId: '',
        visibility: 'Internal',
        region: 'All',
        language: 'English',
        expiryDate: ''
    });

    useEffect(() => {
        const docs = getMockCentralDocuments();
        setDocuments(docs);
        
        const params = new URLSearchParams(window.location.search);
        const deptParam = params.get('dept');
        if (deptParam) {
            setDeptFilter(deptParam);
        }
    }, []);

    // --- FILTER LOGIC ---
    const filteredDocs = useMemo(() => {
        return documents.filter(doc => {
            const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || 
                                  doc.linkedEntityName?.toLowerCase().includes(search.toLowerCase());
            const matchesRegion = regionFilter === 'All' || doc.region === regionFilter || doc.region === 'All';
            const matchesDept = deptFilter === 'All' || doc.department === deptFilter;
            
            // Flexible Category Matching
            const matchesCat = catFilter === 'All' || doc.category.includes(catFilter) || (catFilter === 'Operations' && ['Policies', 'Templates', 'Training Material'].includes(doc.category));
            
            const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
            const matchesLinkedType = linkedTypeFilter === 'All' || doc.linkedEntityType === linkedTypeFilter;

            // Upload Date Range
            let matchesUploadDate = true;
            if (uploadDateRange.start) {
                matchesUploadDate = matchesUploadDate && new Date(doc.uploadDate) >= new Date(uploadDateRange.start);
            }
            if (uploadDateRange.end) {
                matchesUploadDate = matchesUploadDate && new Date(doc.uploadDate) <= new Date(uploadDateRange.end);
            }

            // Expiry Date Range
            let matchesExpiryDate = true;
            if (expiryDateRange.start) {
                if (!doc.expiryDate) matchesExpiryDate = false;
                else matchesExpiryDate = matchesExpiryDate && new Date(doc.expiryDate) >= new Date(expiryDateRange.start);
            }
            if (expiryDateRange.end) {
                if (!doc.expiryDate) matchesExpiryDate = false;
                else matchesExpiryDate = matchesExpiryDate && new Date(doc.expiryDate) <= new Date(expiryDateRange.end);
            }

            return matchesSearch && matchesRegion && matchesDept && matchesCat && matchesStatus && matchesLinkedType && matchesUploadDate && matchesExpiryDate;
        }).sort((a,b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    }, [documents, search, regionFilter, deptFilter, catFilter, statusFilter, linkedTypeFilter, uploadDateRange, expiryDateRange]);

    // --- HANDLERS ---
    
    const handleUpload = (e: React.FormEvent) => {
        e.preventDefault();
        const doc: CentralDocument = {
            id: `doc_${Date.now()}`,
            name: newDoc.title || 'Untitled',
            title: newDoc.title || 'Untitled',
            date: new Date().toISOString().split('T')[0],
            type: 'PDF',
            category: newDoc.category || 'Other',
            department: newDoc.department as any,
            linkedEntityType: newDoc.linkedEntityType as any,
            linkedEntityId: newDoc.linkedEntityId,
            linkedEntityName: getLinkedEntityName(newDoc.linkedEntityType, newDoc.linkedEntityId),
            region: newDoc.region as any,
            visibility: newDoc.visibility as any,
            status: 'Active',
            uploadDate: new Date().toISOString().split('T')[0],
            expiryDate: newDoc.expiryDate,
            version: 1,
            description: newDoc.description,
            language: newDoc.language
        };
        setDocuments([doc, ...documents]);
        setIsUploadModalOpen(false);
        setNewDoc({ title: '', category: 'Other', department: 'Admin', linkedEntityType: 'None', region: 'All', language: 'English', expiryDate: '' });
    };

    const handleDeleteDoc = (id: string) => {
        if(window.confirm('Are you sure you want to delete this document?')) {
            setDocuments(documents.filter(d => d.id !== id));
            if (selectedDoc?.id === id) setSelectedDoc(null);
            setSelectedIds(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }
    };

    const handleArchiveDoc = (id: string) => {
        setDocuments(documents.map(d => d.id === id ? { ...d, status: 'Archived' } : d));
        if (selectedDoc?.id === id) setSelectedDoc({ ...selectedDoc, status: 'Archived' } as CentralDocument);
    };

    const handleBulkDelete = () => {
        if (window.confirm(`Delete ${selectedIds.size} documents?`)) {
            setDocuments(documents.filter(d => !selectedIds.has(d.id)));
            setSelectedIds(new Set());
            setSelectedDoc(null);
        }
    };

    const handleBulkArchive = () => {
        if (window.confirm(`Archive ${selectedIds.size} documents?`)) {
            setDocuments(documents.map(d => selectedIds.has(d.id) ? { ...d, status: 'Archived' } : d));
            setSelectedIds(new Set());
            if (selectedDoc && selectedIds.has(selectedDoc.id)) setSelectedDoc({ ...selectedDoc, status: 'Archived' } as CentralDocument);
        }
    };

    const toggleSelection = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredDocs.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredDocs.map(d => d.id)));
        }
    };

    const handleSaveEdit = () => {
        if (!selectedDoc) return;
        const updatedDoc = { ...selectedDoc, ...editForm };
        setDocuments(documents.map(d => d.id === selectedDoc.id ? updatedDoc : d));
        setSelectedDoc(updatedDoc);
        setIsEditing(false);
        setEditForm({});
    };

    const getLinkedEntityName = (type?: string, id?: string) => {
        if (!type || !id || type === 'None') return undefined;
        if (type === 'Staff') {
            const s = mockStaff.find(st => st.id === id);
            return s ? `${s.firstName} ${s.lastName}` : 'Unknown Staff';
        }
        if (type === 'Client') {
            const c = mockClients.find(cl => cl.id === id);
            return c ? `${c.firstName} ${c.lastName}` : 'Unknown Client';
        }
        return 'Linked Entity';
    };

    const handleGlobalAiCheck = async () => {
        setIsAiAnalyzing(true);
        // Ensure report is clear before generating
        setGlobalComplianceReport('');
        
        const report = await geminiService.checkGlobalCompliance(filteredDocs);
        
        setGlobalComplianceReport(report);
        setIsAiAnalyzing(false);
        setIsReportModalOpen(true); // Open Modal instead of inline
    };

    const handleDocAiAnalyze = async () => {
        if (!selectedDoc) return;
        setAiSummary('Analyzing...');
        const summary = await geminiService.analyzeDocument(selectedDoc);
        setAiSummary(summary);
    };

    const handleLegalReview = async () => {
        if (!selectedDoc) return;
        setLegalReviewResult('Performing legal assessment against Spanish regulations...');
        const review = await geminiService.performLegalReview(selectedDoc);
        setLegalReviewResult(review);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'bg-emerald-100 text-emerald-700';
            case 'Expiring Soon': return 'bg-amber-100 text-amber-700';
            case 'Expired': return 'bg-red-100 text-red-700';
            case 'Pending Review': return 'bg-blue-100 text-blue-700';
            case 'Archived': return 'bg-slate-200 text-slate-500';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getFileIcon = (type: string) => {
        if (type === 'Image') return <FileImage size={18} className="text-purple-500" />;
        if (type === 'Excel') return <FileText size={18} className="text-emerald-500" />;
        if (type === 'Word') return <FileText size={18} className="text-blue-500" />;
        return <FileText size={18} className="text-red-500" />; // PDF Default
    };

    // Stats
    const totalDocs = filteredDocs.length;
    const expiringCount = filteredDocs.filter(d => d.status === 'Expiring Soon').length;
    const expiredCount = filteredDocs.filter(d => d.status === 'Expired').length;

    return (
        <div className="flex flex-col h-full space-y-4 relative">
            
            {/* 1. HEADER & CONTROLS */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 flex items-center">
                        <FileCheck size={24} className="mr-2 text-slate-600" /> Document Centre
                    </h1>
                    <div className="flex gap-4 mt-1 text-xs text-slate-500">
                        <span><strong>{totalDocs}</strong> Documents</span>
                        {expiringCount > 0 && <span className="text-amber-600 font-bold">{expiringCount} Expiring Soon</span>}
                        {expiredCount > 0 && <span className="text-red-600 font-bold">{expiredCount} Expired</span>}
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                     <div className="relative">
                        <select 
                            value={regionFilter}
                            onChange={(e) => setRegionFilter(e.target.value as any)}
                            className="pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
                        >
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                        </select>
                        <MapPin size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>

                    <button 
                        onClick={handleGlobalAiCheck}
                        disabled={isAiAnalyzing}
                        className="bg-purple-50 text-purple-700 border border-purple-100 hover:bg-purple-100 px-3 py-2 rounded-lg text-sm font-medium flex items-center transition-colors"
                    >
                        {isAiAnalyzing ? <RefreshCw className="animate-spin mr-2" size={16} /> : <Sparkles className="mr-2" size={16} />}
                        AI Compliance Check
                    </button>

                    <button 
                        onClick={() => setIsUploadModalOpen(true)}
                        className="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center transition-colors shadow-sm"
                    >
                        <Upload className="mr-2" size={16} /> Upload Document
                    </button>
                </div>
            </div>

            {/* 2. FILTER BAR */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-3 items-center">
                 <div className="flex flex-1 gap-3 w-full">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search documents, tags, or linked names..." 
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex border border-slate-200 rounded-lg overflow-hidden shrink-0">
                         <button 
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-2 ${viewMode === 'list' ? 'bg-slate-100 text-slate-800' : 'bg-white text-slate-400 hover:bg-slate-50'}`}
                        >
                            <List size={18} />
                        </button>
                        <button 
                            onClick={() => setViewMode('grid')}
                            className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-slate-100 text-slate-800' : 'bg-white text-slate-400 hover:bg-slate-50'}`}
                        >
                            <LayoutGrid size={18} />
                        </button>
                    </div>
                 </div>
                 
                 <div className="flex flex-wrap gap-2 w-full xl:w-auto items-center">
                    {/* Linked Entity Filter */}
                    <div className="relative">
                        <select 
                            value={linkedTypeFilter}
                            onChange={(e) => setLinkedTypeFilter(e.target.value)}
                            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none cursor-pointer"
                        >
                            <option value="All">All Entities</option>
                            <option value="Staff">Staff</option>
                            <option value="Client">Client</option>
                            <option value="Company">Company</option>
                            <option value="Invoice">Invoice</option>
                        </select>
                    </div>

                    <select 
                        value={catFilter}
                        onChange={(e) => setCatFilter(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none cursor-pointer max-w-[150px]"
                    >
                        <option value="All">All Categories</option>
                        <optgroup label="Core">
                            <option value="Contract">Contracts</option>
                            <option value="ID">ID / Passport</option>
                            <option value="Policy">Policies</option>
                        </optgroup>
                        <optgroup label="Operations">
                            <option value="Policies">Policies & SOPs</option>
                            <option value="Templates">Templates</option>
                            <option value="Training Material">Training</option>
                        </optgroup>
                        <optgroup label="Finance">
                            <option value="Finance">Finance</option>
                            <option value="Tax">Tax</option>
                            <option value="Payroll">Payroll</option>
                        </optgroup>
                        <optgroup label="Compliance">
                            <option value="Legal">Legal</option>
                            <option value="Insurance">Insurance</option>
                            <option value="Data Protection">GDPR</option>
                            <option value="Health & Safety">Health & Safety</option>
                        </optgroup>
                    </select>

                    <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none cursor-pointer"
                    >
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Expiring Soon">Expiring</option>
                        <option value="Expired">Expired</option>
                        <option value="Pending Review">Pending</option>
                        <option value="Archived">Archived</option>
                    </select>

                    {/* Expiry Date Filter */}
                    <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg px-2 py-1" title="Filter by Expiry Date">
                        <span className="text-xs text-red-400 font-medium">Exp:</span>
                        <input 
                            type="date" 
                            className="bg-transparent border-none text-xs text-red-700 focus:outline-none w-24"
                            value={expiryDateRange.start}
                            onChange={e => setExpiryDateRange({...expiryDateRange, start: e.target.value})}
                        />
                        <span className="text-red-300">-</span>
                        <input 
                            type="date" 
                            className="bg-transparent border-none text-xs text-red-700 focus:outline-none w-24"
                            value={expiryDateRange.end}
                            onChange={e => setExpiryDateRange({...expiryDateRange, end: e.target.value})}
                        />
                    </div>
                 </div>
            </div>

            {/* Bulk Actions Bar */}
            {selectedIds.size > 0 && (
                <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-6 z-20 animate-in slide-in-from-bottom-10 fade-in">
                    <span className="font-bold text-sm">{selectedIds.size} selected</span>
                    <div className="h-4 w-px bg-slate-700"></div>
                    <button onClick={handleBulkArchive} className="flex items-center gap-2 text-sm hover:text-slate-300 transition-colors">
                        <Archive size={16} /> Archive
                    </button>
                    <button onClick={handleBulkDelete} className="flex items-center gap-2 text-sm hover:text-red-400 transition-colors">
                        <Trash2 size={16} /> Delete
                    </button>
                    <button onClick={() => setSelectedIds(new Set())} className="ml-4 text-slate-500 hover:text-white">
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* 3. MAIN LAYOUT */}
            <div className="flex-1 flex gap-4 overflow-hidden">
                
                {/* Document List/Grid */}
                <div className={`flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col transition-all ${selectedDoc ? 'w-2/3 hidden md:flex' : 'w-full'}`}>
                    
                    {viewMode === 'list' ? (
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-4 py-3 w-10">
                                            <button onClick={toggleSelectAll} className="text-slate-400 hover:text-slate-600">
                                                {selectedIds.size === filteredDocs.length && filteredDocs.length > 0 ? <CheckSquare size={18} /> : <Square size={18} />}
                                            </button>
                                        </th>
                                        <th className="px-4 py-3 font-medium w-10">Type</th>
                                        <th className="px-4 py-3 font-medium">Title</th>
                                        <th className="px-4 py-3 font-medium">Linked To</th>
                                        <th className="px-4 py-3 font-medium">Category</th>
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 font-medium text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredDocs.map(doc => (
                                        <tr 
                                            key={doc.id} 
                                            onClick={() => { setSelectedDoc(doc); setLegalReviewResult(''); setAiSummary(''); }}
                                            className={`hover:bg-slate-50 cursor-pointer transition-colors ${selectedDoc?.id === doc.id ? 'bg-red-50 hover:bg-red-50' : ''} ${selectedIds.has(doc.id) ? 'bg-slate-50' : ''}`}
                                        >
                                            <td className="px-4 py-3" onClick={e => { e.stopPropagation(); toggleSelection(doc.id); }}>
                                                {selectedIds.has(doc.id) ? <CheckSquare size={18} className="text-red-600" /> : <Square size={18} className="text-slate-300" />}
                                            </td>
                                            <td className="px-4 py-3">
                                                {getFileIcon(doc.type)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-bold text-slate-800">{doc.title}</div>
                                                <div className="text-xs text-slate-500 flex items-center">
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1 ${doc.visibility === 'Internal' ? 'bg-red-400' : 'bg-green-400'}`}></span>
                                                    v{doc.version}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {doc.linkedEntityName ? (
                                                    <div className="flex items-center">
                                                        <span className={`w-2 h-2 rounded-full mr-2 ${doc.linkedEntityType === 'Staff' ? 'bg-purple-400' : doc.linkedEntityType === 'Client' ? 'bg-blue-400' : 'bg-slate-400'}`}></span>
                                                        <span className="text-slate-700 font-medium text-xs">{doc.linkedEntityName}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400 italic text-xs">None</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-slate-700 text-xs">{doc.department}</div>
                                                <div className="text-[10px] text-slate-500">{doc.category}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-slate-700 text-xs">{doc.uploadDate}</div>
                                                {doc.expiryDate && <div className="text-[10px] text-red-400">Exp: {doc.expiryDate}</div>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getStatusColor(doc.status)}`}>
                                                    {doc.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button className="p-1.5 text-slate-400 hover:text-red-600 rounded">
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {filteredDocs.map(doc => (
                                    <div 
                                        key={doc.id}
                                        onClick={() => { setSelectedDoc(doc); setLegalReviewResult(''); setAiSummary(''); }}
                                        className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md group relative
                                            ${selectedDoc?.id === doc.id ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200 hover:border-red-200'}
                                            ${selectedIds.has(doc.id) ? 'bg-slate-50' : ''}
                                        `}
                                    >
                                        <div 
                                            className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={e => { e.stopPropagation(); toggleSelection(doc.id); }}
                                        >
                                             {selectedIds.has(doc.id) ? <CheckSquare size={20} className="text-red-600 bg-white" /> : <Square size={20} className="text-slate-300 bg-white" />}
                                        </div>
                                        
                                        <div className="flex justify-center mb-4 py-4 bg-slate-50 rounded-lg">
                                            {getFileIcon(doc.type)}
                                        </div>
                                        <h4 className="font-bold text-slate-800 text-sm truncate mb-1">{doc.title}</h4>
                                        <p className="text-xs text-slate-500 mb-2">{doc.category}</p>
                                        <div className="flex justify-between items-center">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(doc.status)}`}>
                                                {doc.status}
                                            </span>
                                            <span className="text-[10px] text-slate-400">{doc.uploadDate}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {filteredDocs.length === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-12">
                            <File className="mx-auto mb-2 opacity-50" size={48} />
                            <p>No documents found matching filters.</p>
                        </div>
                    )}
                </div>

                {/* Detail Panel */}
                {selectedDoc && (
                    <div className="w-full md:w-1/3 bg-white rounded-xl border border-slate-200 shadow-xl flex flex-col animate-in slide-in-from-right-4">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-start">
                            {isEditing ? (
                                <input 
                                    type="text" 
                                    className="font-bold text-slate-800 text-lg w-full border-b border-slate-300 focus:border-red-500 outline-none pb-1"
                                    defaultValue={selectedDoc.title}
                                    onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                                />
                            ) : (
                                <h2 className="font-bold text-slate-800 text-lg line-clamp-2">{selectedDoc.title}</h2>
                            )}
                            <div className="flex gap-2 ml-2">
                                {isEditing ? (
                                    <button onClick={handleSaveEdit} className="text-emerald-600 hover:text-emerald-700 bg-emerald-50 p-1 rounded">
                                        <Save size={18} />
                                    </button>
                                ) : (
                                    <button onClick={() => setIsEditing(true)} className="text-slate-400 hover:text-blue-600 p-1 rounded">
                                        <Edit2 size={18} />
                                    </button>
                                )}
                                <button onClick={() => { setSelectedDoc(null); setAiSummary(''); setIsEditing(false); }} className="text-slate-400 hover:text-slate-600 p-1 rounded">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {/* Status Banner */}
                            <div className={`p-3 rounded-lg flex items-center ${getStatusColor(selectedDoc.status)} bg-opacity-10 border`}>
                                <AlertCircle size={18} className="mr-2" />
                                {isEditing ? (
                                     <select 
                                        className="bg-transparent font-bold text-sm outline-none"
                                        defaultValue={selectedDoc.status}
                                        onChange={(e) => setEditForm({...editForm, status: e.target.value as any})}
                                     >
                                         <option value="Active">Active</option>
                                         <option value="Expiring Soon">Expiring Soon</option>
                                         <option value="Expired">Expired</option>
                                         <option value="Pending Review">Pending Review</option>
                                         <option value="Archived">Archived</option>
                                     </select>
                                ) : (
                                    <span className="font-bold text-sm">{selectedDoc.status}</span>
                                )}
                                {selectedDoc.expiryDate && <span className="text-xs ml-auto font-medium">Expires: {selectedDoc.expiryDate}</span>}
                            </div>

                            {/* Preview Placeholder */}
                            <div className="bg-slate-100 rounded-lg aspect-[3/4] flex items-center justify-center border-2 border-dashed border-slate-200 text-slate-400 relative group">
                                <FileText size={48} />
                                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button className="bg-white text-slate-800 px-4 py-2 rounded-full shadow-lg text-sm font-bold flex items-center">
                                        <Eye size={14} className="mr-2" /> View File
                                    </button>
                                </div>
                            </div>

                            {/* AI & Legal Tools */}
                            <div className="space-y-4">
                                {/* General Summary */}
                                <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-100 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-bold text-purple-900 text-sm flex items-center">
                                            <Sparkles size={14} className="mr-2" /> AI Summary
                                        </h4>
                                        {!aiSummary && (
                                            <button onClick={handleDocAiAnalyze} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 transition-colors">
                                                Summarise
                                            </button>
                                        )}
                                    </div>
                                    <div className="text-xs text-purple-800 leading-relaxed whitespace-pre-wrap">
                                        {aiSummary ? <FormattedReportText text={aiSummary} /> : "Click summarise to generate a brief overview and risk analysis."}
                                    </div>
                                </div>

                                {/* Legal Review */}
                                <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-100 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-bold text-blue-900 text-sm flex items-center">
                                            <Scale size={14} className="mr-2" /> Legal Review (ES)
                                        </h4>
                                        {!legalReviewResult && (
                                            <button onClick={handleLegalReview} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors">
                                                Run Audit
                                            </button>
                                        )}
                                    </div>
                                    <div className="text-xs text-blue-800 leading-relaxed whitespace-pre-wrap">
                                        {legalReviewResult ? <FormattedReportText text={legalReviewResult} /> : "Check compliance against Spanish regulations (GDPR, Labor Law)."}
                                    </div>
                                </div>
                            </div>

                            {/* Metadata */}
                            <div className="space-y-3">
                                <h4 className="font-bold text-slate-700 text-sm uppercase border-b border-slate-100 pb-1">Details</h4>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                        <span className="text-xs text-slate-500 block">Category</span>
                                        <span className="font-medium text-slate-800">{selectedDoc.category}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-slate-500 block">Department</span>
                                        <span className="font-medium text-slate-800">{selectedDoc.department}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-slate-500 block">Uploaded</span>
                                        <span className="font-medium text-slate-800">{selectedDoc.uploadDate}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-slate-500 block">Visibility</span>
                                        {isEditing ? (
                                             <select 
                                                className="bg-slate-50 border-b border-slate-300 outline-none w-full"
                                                defaultValue={selectedDoc.visibility}
                                                onChange={(e) => setEditForm({...editForm, visibility: e.target.value as any})}
                                             >
                                                 <option value="Internal">Internal</option>
                                                 <option value="Staff">Staff</option>
                                                 <option value="Family">Family</option>
                                             </select>
                                        ) : (
                                            <span className="font-medium text-slate-800">{selectedDoc.visibility}</span>
                                        )}
                                    </div>
                                    <div className="col-span-2">
                                        <span className="text-xs text-slate-500 block">Linked To</span>
                                        <span className="font-medium text-slate-800">{selectedDoc.linkedEntityName || 'None'}</span>
                                    </div>
                                    
                                    <div className="col-span-2">
                                         <span className="text-xs text-slate-500 block">Expiry Date</span>
                                         {isEditing ? (
                                             <input 
                                                type="date" 
                                                className="w-full border-b border-slate-300 outline-none bg-slate-50"
                                                defaultValue={selectedDoc.expiryDate || ''}
                                                onChange={(e) => setEditForm({...editForm, expiryDate: e.target.value})}
                                             />
                                         ) : (
                                            <span className="font-medium text-slate-800">{selectedDoc.expiryDate || 'N/A'}</span>
                                         )}
                                    </div>

                                    {(selectedDoc.description || isEditing) && (
                                         <div className="col-span-2 bg-slate-50 p-2 rounded text-xs text-slate-600">
                                            {isEditing ? (
                                                <textarea 
                                                    className="w-full bg-transparent outline-none" 
                                                    defaultValue={selectedDoc.description}
                                                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                                    placeholder="Add notes..."
                                                />
                                            ) : (
                                                selectedDoc.description
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Version History */}
                            <div className="space-y-3 pt-4 border-t border-slate-100">
                                <h4 className="font-bold text-slate-700 text-sm uppercase flex items-center">
                                    <History size={14} className="mr-2" /> Version History
                                </h4>
                                <div className="bg-slate-50 rounded-lg p-2 space-y-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="font-bold text-slate-700">v{selectedDoc.version} (Current)</span>
                                        <span className="text-slate-500">{selectedDoc.uploadDate}</span>
                                    </div>
                                    {selectedDoc.version > 1 && (
                                        <div className="flex justify-between items-center text-xs text-slate-400">
                                            <span>v{selectedDoc.version - 1}</span>
                                            <span>2023-01-10</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <button className="bg-white border border-slate-200 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 flex items-center justify-center">
                                    <Download size={16} className="mr-2" /> Download
                                </button>
                                <button className="bg-red-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center justify-center shadow-sm">
                                    <RefreshCw size={16} className="mr-2" /> New Version
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                                <button 
                                    onClick={() => handleArchiveDoc(selectedDoc.id)}
                                    className="text-slate-500 hover:text-slate-700 text-xs flex items-center justify-center py-2"
                                >
                                    <Archive size={14} className="mr-1" /> Archive
                                </button>
                                <button 
                                    onClick={() => handleDeleteDoc(selectedDoc.id)}
                                    className="text-slate-500 hover:text-red-600 text-xs flex items-center justify-center py-2"
                                >
                                    <Trash2 size={14} className="mr-1" /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload Document">
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Document Title *</label>
                        <input 
                            type="text" required
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newDoc.title}
                            onChange={e => setNewDoc({...newDoc, title: e.target.value})}
                        />
                    </div>
                    {/* ... other form fields (unchanged) ... */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.department}
                                onChange={e => setNewDoc({...newDoc, department: e.target.value as any})}
                            >
                                <option value="Admin">Admin</option>
                                <option value="Clinical">Clinical</option>
                                <option value="HR">HR</option>
                                <option value="Finance">Finance</option>
                                <option value="Operations">Operations</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.category}
                                onChange={e => setNewDoc({...newDoc, category: e.target.value})}
                            >
                                <option value="Contract">Contract</option>
                                <option value="ID">ID / Passport</option>
                                <option value="Policy">Policy</option>
                                <option value="Medical">Medical</option>
                                <option value="Invoice">Invoice</option>
                                <option value="Legal">Legal</option>
                                <option value="Insurance">Insurance</option>
                                <option value="Data Protection">Data Protection</option>
                                <option value="Health & Safety">Health & Safety</option>
                                <option value="Governance">Governance</option>
                                <option value="Policies">Policies & SOPs</option>
                                <option value="Templates">Templates & Forms</option>
                                <option value="Training Material">Training Material</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Link Type</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.linkedEntityType}
                                onChange={e => setNewDoc({...newDoc, linkedEntityType: e.target.value as any, linkedEntityId: ''})}
                            >
                                <option value="None">None</option>
                                <option value="Staff">Staff</option>
                                <option value="Client">Client</option>
                                <option value="Company">Company</option>
                            </select>
                        </div>
                        {newDoc.linkedEntityType !== 'None' && newDoc.linkedEntityType !== 'Company' && (
                             <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Entity</label>
                                <select 
                                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                    value={newDoc.linkedEntityId}
                                    onChange={e => setNewDoc({...newDoc, linkedEntityId: e.target.value})}
                                >
                                    <option value="">Select...</option>
                                    {newDoc.linkedEntityType === 'Staff' && mockStaff.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                                    {newDoc.linkedEntityType === 'Client' && mockClients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date</label>
                            <input 
                                type="date" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.expiryDate}
                                onChange={e => setNewDoc({...newDoc, expiryDate: e.target.value})}
                            />
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Visibility</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.visibility}
                                onChange={e => setNewDoc({...newDoc, visibility: e.target.value as any})}
                            >
                                <option value="Internal">Internal</option>
                                <option value="Staff">Staff Visible</option>
                                <option value="Family">Family Visible</option>
                            </select>
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Language</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newDoc.language}
                                onChange={e => setNewDoc({...newDoc, language: e.target.value})}
                            >
                                <option value="English">English</option>
                                <option value="Spanish">Spanish</option>
                                <option value="German">German</option>
                                <option value="French">French</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description / Notes</label>
                        <textarea 
                            rows={3}
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newDoc.description}
                            onChange={e => setNewDoc({...newDoc, description: e.target.value})}
                        />
                    </div>

                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-500 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                        <Upload size={32} className="mb-2" />
                        <span className="text-sm">Click to select file</span>
                        <span className="text-xs text-slate-400 mt-1">PDF, JPG, DOCX up to 10MB</span>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsUploadModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                        >
                            <Upload size={16} className="mr-2" /> Upload
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Compliance Report Modal */}
            <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Compliance Audit Report" size="lg">
                <div className="bg-slate-50 min-h-[60vh] flex flex-col">
                    {/* Professional Header */}
                    <div className="bg-slate-900 text-white p-6 rounded-t-lg -mt-6 -mx-6 mb-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <ShieldAlert size={24} className="text-red-500" /> Compliance Audit
                                </h2>
                                <p className="text-slate-400 text-sm mt-1">Automated Regulatory Assessment • Angels Nursing Care</p>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-mono font-bold text-red-400">
                                    {new Date().toLocaleDateString('en-GB')}
                                </div>
                                <div className="text-xs text-slate-500 uppercase font-bold tracking-widest">Report Date</div>
                            </div>
                        </div>
                    </div>

                    {/* Report Body */}
                    <div className="flex-1 bg-white p-8 rounded-lg shadow-sm border border-slate-200">
                        {globalComplianceReport ? (
                            <FormattedReportText text={globalComplianceReport} />
                        ) : (
                            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                                <RefreshCw className="animate-spin mb-2" size={24} />
                                <p>Generating Report...</p>
                            </div>
                        )}
                    </div>

                    {/* Professional Footer */}
                    <div className="mt-6 flex justify-between items-center text-xs text-slate-400 border-t border-slate-200 pt-4">
                        <div className="flex items-center gap-2">
                            <BrainCircuit size={14} />
                            <span>Generated by Angels AI • Confidential</span>
                        </div>
                        <div className="flex gap-4">
                            <button className="flex items-center hover:text-slate-600"><Printer size={14} className="mr-1"/> Print</button>
                            <button className="flex items-center hover:text-slate-600"><Download size={14} className="mr-1"/> PDF</button>
                        </div>
                    </div>
                </div>
            </Modal>

        </div>
    );
};

export default Documents;
