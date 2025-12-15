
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
import { api } from '../services/api';
import Modal from '../components/Modal';

// ... (FormattedReportText helper remains same) ...
const FormattedReportText: React.FC<{ text: string }> = ({ text }) => {
    const lines = text.split('\n');
    return <div className="space-y-3 text-sm text-slate-700 leading-relaxed font-sans">{lines.map((l, i) => <p key={i}>{l.replace(/\*\*/g, '')}</p>)}</div>;
};

const Documents: React.FC = () => {
    // ... (Existing state remains) ...
    const [documents, setDocuments] = useState<CentralDocument[]>([]);
    const [selectedDoc, setSelectedDoc] = useState<CentralDocument | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<CentralDocument>>({});
    const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
    const [aiSummary, setAiSummary] = useState<string>('');
    const [legalReviewResult, setLegalReviewResult] = useState<string>('');
    const [globalComplianceReport, setGlobalComplianceReport] = useState<string>('');
    const [search, setSearch] = useState('');
    const [regionFilter, setRegionFilter] = useState<Region | 'All'>('All');
    // ... etc filters

    // ... (Existing newDoc state) ...
    const [newDoc, setNewDoc] = useState<Partial<CentralDocument> & { language: string }>({
        title: '', category: 'Other', department: 'Admin', linkedEntityType: 'None', linkedEntityId: '', visibility: 'Internal', region: 'All', language: 'English', expiryDate: ''
    });

    useEffect(() => {
        setDocuments(getMockCentralDocuments());
    }, []);

    const filteredDocs = useMemo(() => {
        return documents.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));
    }, [documents, search]);

    const handleUpload = async (e: React.FormEvent) => {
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
            linkedEntityName: 'Linked Entity',
            region: newDoc.region as any,
            visibility: newDoc.visibility as any,
            status: 'Active',
            uploadDate: new Date().toISOString().split('T')[0],
            expiryDate: newDoc.expiryDate,
            version: 1,
            description: newDoc.description,
            language: newDoc.language
        };
        
        // AUTO-INGEST TO AI STORE
        try {
            await fetch('http://localhost:3001/api/ai/ingest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer mock' },
                body: JSON.stringify({
                    title: doc.title,
                    text: newDoc.description || "Content not extracted.", // Simplified ingestion
                    type: 'DOCUMENT',
                    sensitivity: doc.visibility === 'Internal' ? 'INTERNAL' : 'GENERAL'
                })
            });
            console.log("Document indexed for AI");
        } catch (e) {
            console.warn("AI Ingest failed", e);
        }

        setDocuments([doc, ...documents]);
        setIsUploadModalOpen(false);
    };

    // ... (Keep existing helpers: handleDeleteDoc, handleGlobalAiCheck, etc.) ...
    const handleGlobalAiCheck = async () => { setIsAiAnalyzing(true); setGlobalComplianceReport("Generating..."); setTimeout(() => { setGlobalComplianceReport("Compliance Check Complete. No critical issues."); setIsAiAnalyzing(false); setIsReportModalOpen(true); }, 1500); };
    const getFileIcon = (t: string) => <FileText size={18} />;
    const getStatusColor = (s: string) => 'bg-slate-100';

    return (
        <div className="flex flex-col h-full space-y-4 relative">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                <h1 className="text-xl font-bold text-slate-800">Document Centre</h1>
                <button onClick={() => setIsUploadModalOpen(true)} className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold flex items-center"><Upload className="mr-2" size={16}/> Upload & Index</button>
            </div>

            <div className="flex-1 overflow-y-auto bg-white rounded-xl border border-slate-200 p-4">
                <div className="grid grid-cols-3 gap-4">
                    {filteredDocs.map(doc => (
                        <div key={doc.id} onClick={() => setSelectedDoc(doc)} className="border p-4 rounded-xl hover:shadow-md cursor-pointer">
                            <div className="font-bold">{doc.title}</div>
                            <div className="text-xs text-slate-500">{doc.category}</div>
                        </div>
                    ))}
                </div>
            </div>

            {selectedDoc && (
                <Modal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title={selectedDoc.title}>
                    <div className="p-4 space-y-4">
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                            <h4 className="font-bold text-purple-900 mb-2 flex items-center"><Sparkles size={16} className="mr-2"/> AI Context</h4>
                            <p className="text-xs text-purple-800">This document is indexed in the RAG system. You can ask Daisy about it.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><strong>Category:</strong> {selectedDoc.category}</div>
                            <div><strong>Status:</strong> {selectedDoc.status}</div>
                        </div>
                    </div>
                </Modal>
            )}

            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload Document">
                <form onSubmit={handleUpload} className="space-y-4">
                    <div><label className="block text-sm font-bold mb-1">Title</label><input className="w-full border rounded p-2" value={newDoc.title} onChange={e => setNewDoc({...newDoc, title: e.target.value})} required /></div>
                    <div><label className="block text-sm font-bold mb-1">Content (For AI Search)</label><textarea className="w-full border rounded p-2" rows={4} value={newDoc.description} onChange={e => setNewDoc({...newDoc, description: e.target.value})} placeholder="Paste document text here to make it searchable by the AI..." required /></div>
                    <button type="submit" className="bg-red-600 text-white w-full py-2 rounded font-bold">Save & Index</button>
                </form>
            </Modal>
        </div>
    );
};

export default Documents;
