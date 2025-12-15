
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Search, Upload, FileText, Download, Eye, 
    Trash2, Folder, ChevronRight, ChevronDown, 
    Shield, ShieldAlert, Briefcase, Users, 
    CreditCard, HeartPulse, HardHat, Scale, 
    BookOpen, Archive, Lock, FileCheck, Loader2
} from 'lucide-react';
import { CentralDocument } from '../types';
import { api } from '../services/api';
import { getMockCentralDocuments } from '../services/mockData';
import Modal from '../components/Modal';
import { usePermissions } from '../hooks/usePermissions';
import { useLanguage } from '../contexts/LanguageContext';

// --- CONFIGURATION: SPANISH COMPLIANT LIBRARY STRUCTURE ---

type Sensitivity = 'GENERAL' | 'INTERNAL' | 'FINANCE' | 'HR' | 'MEDICAL' | 'LEGAL';

interface SubCategory {
    id: string;
    labelKey: string;
    docTypes: string[];
}

interface DocCategory {
    id: string;
    labelKey: string;
    icon: any;
    sensitivity: Sensitivity;
    restrictedTo?: string[]; // Roles who CAN see this. If undefined, all.
    hiddenFrom?: string[]; // Roles who can NOT see this.
    subcategories: SubCategory[];
}

const LIBRARY_STRUCTURE: DocCategory[] = [
    {
        id: 'legal',
        labelKey: 'docs.cat.legal',
        icon: Scale,
        sensitivity: 'LEGAL',
        subcategories: [
            { id: 'constitution', labelKey: 'docs.sub.constitution', docTypes: ['Escritura', 'NIF', 'Modifications'] },
            { id: 'powers', labelKey: 'docs.sub.powers', docTypes: ['Poderes', 'Certificado Digital'] },
            { id: 'licenses', labelKey: 'docs.sub.licenses', docTypes: ['Registro Sanitario', 'Licencia Apertura'] }
        ]
    },
    {
        id: 'hr',
        labelKey: 'docs.cat.hr',
        icon: Users,
        sensitivity: 'HR',
        subcategories: [
            { id: 'contracts', labelKey: 'docs.sub.contracts', docTypes: ['Indefinido', 'Temporal', 'Prórroga'] },
            { id: 'employee_data', labelKey: 'docs.sub.employee_data', docTypes: ['DNI/NIE', 'Affiliation TA.2', 'IBAN'] },
            { id: 'credentials', labelKey: 'docs.sub.credentials', docTypes: ['Nursing Degree', 'Colegiado', 'Cert. Delitos Sexuales'] },
            { id: 'termination', labelKey: 'docs.sub.termination', docTypes: ['Resignation', 'Dismissal', 'Settlement'] }
        ]
    },
    {
        id: 'payroll',
        labelKey: 'docs.cat.payroll',
        icon: CreditCard,
        sensitivity: 'FINANCE',
        subcategories: [
            { id: 'payslips', labelKey: 'docs.sub.payslips', docTypes: ['Payslips', 'Variable Hours'] },
            { id: 'social_security', labelKey: 'docs.sub.social_security', docTypes: ['RLC (TC1)', 'RNT (TC2)', 'ITA Report'] },
            { id: 'tax_withholding', labelKey: 'docs.sub.tax_withholding', docTypes: ['Modelo 145', 'Retenciones Anuales'] }
        ]
    },
    {
        id: 'accounting',
        labelKey: 'docs.cat.accounting',
        icon: Briefcase,
        sensitivity: 'FINANCE',
        subcategories: [
            { id: 'expenses', labelKey: 'docs.sub.expenses', docTypes: ['Supplier Invoices', 'Rent', 'Utilities'] },
            { id: 'revenue', labelKey: 'docs.sub.revenue', docTypes: ['Client Invoices', 'Credit Notes'] },
            { id: 'taxes', labelKey: 'docs.sub.taxes', docTypes: ['Mod 303 (IVA)', 'Mod 111 (IRPF)', 'Mod 200 (IS)'] },
            { id: 'banking', labelKey: 'docs.sub.banking', docTypes: ['Statements', 'Loans'] }
        ]
    },
    {
        id: 'clients',
        labelKey: 'docs.cat.clients',
        icon: Users,
        sensitivity: 'LEGAL',
        subcategories: [
            { id: 'service_contracts', labelKey: 'docs.sub.service_contracts', docTypes: ['Service Agreement', 'SEPA Mandate', 'Quote'] },
            { id: 'identity', labelKey: 'docs.sub.identity', docTypes: ['DNI/Passport', 'Guardianship'] }
        ]
    },
    {
        id: 'clinical',
        labelKey: 'docs.cat.clinical',
        icon: HeartPulse,
        sensitivity: 'MEDICAL',
        hiddenFrom: ['accountant'], // STRICT BARRIER
        subcategories: [
            { id: 'assessments', labelKey: 'docs.sub.assessments', docTypes: ['Initial Assessment', 'Risk Assessment', 'Barthel'] },
            { id: 'care_plans', labelKey: 'docs.sub.care_plans', docTypes: ['ICP', 'MAR Charts'] },
            { id: 'daily_records', labelKey: 'docs.sub.daily_records', docTypes: ['Shift Notes', 'Incident Reports'] }
        ]
    },
    {
        id: 'prl',
        labelKey: 'docs.cat.prl',
        icon: HardHat,
        sensitivity: 'INTERNAL',
        subcategories: [
            { id: 'risk_prevention', labelKey: 'docs.sub.risk_prevention', docTypes: ['Plan PRL', 'Job Risk Eval'] },
            { id: 'surveillance', labelKey: 'docs.sub.surveillance', docTypes: ['Aptitude Certificate'] },
            { id: 'training_prl', labelKey: 'docs.sub.training_prl', docTypes: ['Course Certificates'] }
        ]
    },
    {
        id: 'gdpr',
        labelKey: 'docs.cat.gdpr',
        icon: Shield,
        sensitivity: 'LEGAL',
        subcategories: [
            { id: 'rat', labelKey: 'docs.sub.rat', docTypes: ['RAT Internal'] },
            { id: 'consents', labelKey: 'docs.sub.consents', docTypes: ['Staff Consent', 'Client Consent'] },
            { id: 'breaches', labelKey: 'docs.sub.breaches', docTypes: ['Security Incidents'] }
        ]
    },
    {
        id: 'internal',
        labelKey: 'docs.cat.internal',
        icon: BookOpen,
        sensitivity: 'GENERAL',
        subcategories: [
            { id: 'policies', labelKey: 'docs.sub.policies', docTypes: ['Staff Handbook', 'Uniform Policy'] },
            { id: 'assets', labelKey: 'docs.sub.assets', docTypes: ['Car Docs', 'Key Register'] },
            { id: 'minutes', labelKey: 'docs.sub.minutes', docTypes: ['Management', 'Staff'] }
        ]
    }
];

const Documents: React.FC = () => {
    const { t } = useLanguage();
    const { role: userRole } = usePermissions();
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [loading, setLoading] = useState(false);
    
    // UI State
    const [selectedCategory, setSelectedCategory] = useState<string>('internal');
    const [selectedSubcategory, setSelectedSubcategory] = useState<string | 'all'>('all');
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['internal', 'hr']));
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [search, setSearch] = useState('');

    // New Doc State
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [newDocTitle, setNewDocTitle] = useState('');
    const [uploadCategoryKey, setUploadCategoryKey] = useState('');

    // Load Documents
    useEffect(() => {
        const fetchDocs = async () => {
            setLoading(true);
            try {
                let queryKey = selectedSubcategory !== 'all' ? selectedSubcategory : 'all';
                let docs = await api.documents.list(queryKey);
                
                // FALLBACK TO MOCK IF EMPTY (For UI Demo)
                if (docs.length === 0) {
                    const mocks = getMockCentralDocuments();
                    // Filter mocks based on key if needed
                    if (queryKey !== 'all') {
                        docs = mocks.filter(d => d.categoryKey === queryKey);
                    } else {
                        docs = mocks;
                    }
                }
                
                setDocuments(docs);
            } catch (err) {
                console.error("Failed to load documents, using mock", err);
                setDocuments(getMockCentralDocuments());
            } finally {
                setLoading(false);
            }
        };
        fetchDocs();
    }, [selectedSubcategory]); 

    // --- PERMISSIONS LOGIC ---
    const availableCategories = useMemo(() => {
        return LIBRARY_STRUCTURE.filter(cat => {
            if (cat.hiddenFrom && cat.hiddenFrom.includes(userRole)) return false;
            // Add allow logic if needed
            return true;
        });
    }, [userRole]);

    // --- FILTERING ---
    const filteredDocs = useMemo(() => {
        let docs = documents;

        // 1. Filter by Search
        if (search) {
            docs = docs.filter(d => d.title?.toLowerCase().includes(search.toLowerCase()));
        }
        
        // 2. Client-side Parent Category Filter (if 'all' is selected in subcategory)
        if (selectedSubcategory === 'all') {
            const activeCat = availableCategories.find(c => c.id === selectedCategory);
            if (activeCat) {
                const subIds = activeCat.subcategories.map(s => s.id);
                // Filter docs that belong to any of these subcategories
                docs = docs.filter(d => 
                    d.categoryKey && subIds.includes(d.categoryKey)
                );
            }
        } else {
            docs = docs.filter(d => d.categoryKey === selectedSubcategory);
        }

        return docs;
    }, [documents, search, selectedCategory, selectedSubcategory, availableCategories]);

    // --- HANDLERS ---
    const toggleCategory = (id: string) => {
        const newSet = new Set(expandedCategories);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedCategories(newSet);
        setSelectedCategory(id);
        setSelectedSubcategory('all');
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadFile || !uploadCategoryKey) return;

        const formData = new FormData();
        formData.append('file', uploadFile);
        formData.append('title', newDocTitle || uploadFile.name);
        formData.append('categoryKey', uploadCategoryKey);
        
        // Find sensitivity based on selected categoryKey
        let sensitivity = 'INTERNAL';
        for (const cat of LIBRARY_STRUCTURE) {
            if (cat.subcategories.find(s => s.id === uploadCategoryKey)) {
                sensitivity = cat.sensitivity;
                break;
            }
        }
        formData.append('sensitivity', sensitivity);

        try {
            const newDoc = await api.documents.upload(formData);
            setDocuments([newDoc, ...documents]);
            setIsUploadModalOpen(false);
            setUploadFile(null);
            setNewDocTitle('');
        } catch (error) {
            // Mock Fallback for Demo
            const mockDoc: CentralDocument = {
                id: `new_${Date.now()}`,
                name: uploadFile.name,
                title: newDocTitle || uploadFile.name,
                type: uploadFile.type,
                date: new Date().toISOString().split('T')[0],
                category: uploadCategoryKey,
                categoryKey: uploadCategoryKey,
                sensitivity: sensitivity as any,
                visibility: 'Internal',
                status: 'Active',
                department: 'Admin',
                size: uploadFile.size
            };
            setDocuments([mockDoc, ...documents]);
            setIsUploadModalOpen(false);
            setUploadFile(null);
            setNewDocTitle('');
            // alert("Upload failed (Backend unreachable). Mock document added.");
        }
    };

    const handleDownload = async (doc: CentralDocument) => {
        try {
            await api.documents.download(doc.id, doc.name);
        } catch (e) {
            alert("Download unavailable in demo mode (Mock File).");
        }
    };

    const getSensitivityColor = (level: Sensitivity) => {
        switch(level) {
            case 'MEDICAL': return 'bg-red-100 text-red-700 border-red-200';
            case 'LEGAL': return 'bg-slate-100 text-slate-800 border-slate-300 font-bold';
            case 'FINANCE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'HR': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'INTERNAL': return 'bg-blue-50 text-blue-700 border-blue-200';
            default: return 'bg-gray-100 text-gray-600 border-gray-200';
        }
    };

    return (
        <div className="flex h-full bg-slate-50 -m-6 md:-m-10 overflow-hidden">
            
            {/* SIDEBAR: LIBRARY STRUCTURE */}
            <div className="w-80 bg-white border-r border-slate-200 flex flex-col h-full shrink-0 z-10">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="font-bold text-lg text-slate-800 flex items-center">
                        <Archive className="mr-2 text-red-600" size={20} /> {t('docs.title')}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">{t('docs.library')}</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                    {availableCategories.map(cat => (
                        <div key={cat.id} className="mb-2">
                            <button 
                                onClick={() => toggleCategory(cat.id)}
                                className={`w-full flex items-center justify-between p-2 rounded-lg text-sm font-medium transition-colors ${
                                    selectedCategory === cat.id ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            >
                                <div className="flex items-center">
                                    <cat.icon size={16} className={`mr-2 ${selectedCategory === cat.id ? 'text-slate-900' : 'text-slate-400'}`} />
                                    {t(cat.labelKey)}
                                </div>
                                {expandedCategories.has(cat.id) ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                            
                            {/* Subcategories */}
                            {expandedCategories.has(cat.id) && (
                                <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-slate-100 pl-2">
                                    {cat.subcategories.map(sub => (
                                        <button
                                            key={sub.id}
                                            onClick={() => { setSelectedCategory(cat.id); setSelectedSubcategory(sub.id); }}
                                            className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors ${
                                                selectedSubcategory === sub.id && selectedCategory === cat.id
                                                ? 'bg-red-50 text-red-700 font-bold' 
                                                : 'text-slate-500 hover:text-slate-800'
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

                <div className="p-4 border-t border-slate-100 bg-slate-50">
                    <button 
                        onClick={() => {
                            // Pre-fill category if a subcategory is active
                            setUploadCategoryKey(selectedSubcategory !== 'all' ? selectedSubcategory : '');
                            setIsUploadModalOpen(true);
                        }}
                        className="w-full bg-slate-900 text-white py-2.5 rounded-lg text-sm font-bold flex items-center justify-center hover:bg-slate-800 transition-colors shadow-sm"
                    >
                        <Upload size={16} className="mr-2" /> {t('docs.upload')}
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT: DOCUMENT LIST */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Toolbar */}
                <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shrink-0">
                    <div className="flex items-center text-sm text-slate-500">
                        <span className="font-medium text-slate-800">
                            {t(availableCategories.find(c => c.id === selectedCategory)?.labelKey || '')}
                        </span>
                        {selectedSubcategory !== 'all' && (
                            <>
                                <ChevronRight size={14} className="mx-2" />
                                <span>
                                    {t(availableCategories.find(c => c.id === selectedCategory)?.subcategories.find(s => s.id === selectedSubcategory)?.labelKey || '')}
                                </span>
                            </>
                        )}
                        <span className={`ml-4 text-[10px] px-2 py-0.5 rounded border ${getSensitivityColor(availableCategories.find(c => c.id === selectedCategory)?.sensitivity || 'GENERAL')}`}>
                            {availableCategories.find(c => c.id === selectedCategory)?.sensitivity}
                        </span>
                    </div>
                    
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="text" 
                            placeholder={t('common.search')}
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-slate-200 outline-none"
                        />
                    </div>
                </div>

                {/* File Grid */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                    {loading ? (
                        <div className="h-full flex items-center justify-center text-slate-400">
                            <Loader2 size={32} className="animate-spin mb-2" />
                        </div>
                    ) : filteredDocs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredDocs.map(doc => (
                                <div key={doc.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group cursor-pointer flex flex-col justify-between h-40">
                                    <div className="flex justify-between items-start">
                                        <div className="p-2 bg-red-50 rounded-lg text-red-600">
                                            <FileText size={24} />
                                        </div>
                                        <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500 font-medium uppercase">{doc.type ? doc.type.split('/')[1] : 'FILE'}</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-sm line-clamp-1 mb-1">{doc.title}</h3>
                                        <p className="text-xs text-slate-500">{new Date(doc.date).toLocaleDateString()} • {doc.size ? (doc.size/1024).toFixed(0) : '0'} KB</p>
                                    </div>
                                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                                        <span className="text-[10px] text-slate-400">
                                            {/* Map category key back to label */}
                                            {t(LIBRARY_STRUCTURE.flatMap(c => c.subcategories).find(s => s.id === doc.categoryKey)?.labelKey || doc.categoryKey)}
                                        </span>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleDownload(doc)} className="text-slate-400 hover:text-blue-600 p-1"><Download size={14} /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <Folder size={48} className="mb-4 opacity-20" />
                            <p className="text-sm font-medium">{t('staff.no_docs')}</p>
                            <p className="text-xs mt-1">Upload a file to this category.</p>
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title={t('docs.upload')}>
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">File</label>
                        <input type="file" required onChange={e => setUploadFile(e.target.files?.[0] || null)} className="w-full text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Document Title</label>
                        <input className="w-full border rounded p-2 text-sm" value={newDocTitle} onChange={e => setNewDocTitle(e.target.value)} placeholder={uploadFile?.name || "e.g. Employee Handbook 2024"} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('docs.category')}</label>
                            <select 
                                className="w-full border rounded p-2 text-sm bg-white" 
                                required
                                value={uploadCategoryKey}
                                onChange={e => setUploadCategoryKey(e.target.value)}
                            >
                                <option value="">-- Select Folder --</option>
                                {availableCategories.map(cat => (
                                    <optgroup key={cat.id} label={t(cat.labelKey)}>
                                        {cat.subcategories.map(sub => (
                                            <option key={sub.id} value={sub.id}>{t(sub.labelKey)}</option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('docs.sensitivity')}</label>
                            <div className="p-2 bg-slate-100 rounded text-xs text-slate-600">
                                {uploadCategoryKey 
                                    ? LIBRARY_STRUCTURE.find(c => c.subcategories.some(s => s.id === uploadCategoryKey))?.sensitivity 
                                    : 'Auto-detected'}
                            </div>
                        </div>
                    </div>
                    <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 flex items-start">
                        <Lock size={14} className="mr-2 shrink-0 mt-0.5" />
                        Access permissions will be automatically applied based on the selected folder's sensitivity level.
                    </div>
                    <button type="submit" disabled={!uploadFile || !uploadCategoryKey} className="bg-red-600 text-white w-full py-2.5 rounded-lg font-bold text-sm hover:bg-red-700 disabled:opacity-50">{t('common.save')}</button>
                </form>
            </Modal>
        </div>
    );
};

export default Documents;
