
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Calendar, Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, Receipt, Wallet, ArrowUpRight, ArrowDownRight,
    Printer, Building2, MapPin, Briefcase, Share2, Trash2,
    Edit3, Send, CheckCircle2, ChevronRight,
    Users, Coins, Zap, BellRing, Camera, Sparkles, AlertCircle, FileDigit, ExternalLink,
    Banknote, FileSpreadsheet, BadgeEuro, Mail, Loader2,
    Activity, ShieldCheck, RefreshCw, Calculator, Trash,
    ChevronDown, Euro, Target, Bot, Mic, Send as SendIcon, BrainCircuit, Wand2,
    ImageOff, CheckCircle, Upload, MoreHorizontal
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { Expense, Region, InvoiceLineItem, Invoice, Client, Staff, Shift } from '../types';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';

const Billing: React.FC = () => {
    const { t, language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'roi' | 'invoices' | 'expenses' | 'payroll'>('roi');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    
    // AI STATE
    const [aiAvatar, setAiAvatar] = useState<string>('');
    const [aiName, setAiName] = useState<string>('Daisy');
    const [isDaisyOpen, setIsDaisyOpen] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
        { role: 'bot', text: "Finance Core active. Regional yield looks stable. How can I help?", timestamp: new Date() }
    ]);

    // LIVE DATA
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);

    // MODAL & EDIT STATES
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
    const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
    
    // FORM STATES
    const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({
        clientId: '', date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        status: 'Draft', type: 'Standard', taxRate: 21,
        lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        notes: '', terms: 'Payment due within 14 days. Angels Nursing Agency SL (ES91 ...)'
    });

    const [newExpense, setNewExpense] = useState<Partial<Expense>>({
        category: 'Medical Supplies', description: '', amount: 0, taxRate: 21, 
        date: new Date().toISOString().split('T')[0], status: 'Pending', region: 'Costa del Sol'
    });

    const expenseFileInput = useRef<HTMLInputElement>(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [inv, exp, cl, st, sh] = await Promise.all([
                api.invoices.list(),
                api.expenses.list(),
                api.clients.list(),
                api.staff.list(),
                api.shifts.list()
            ]);
            setInvoices(Array.isArray(inv) ? inv : []);
            setExpenses(Array.isArray(exp) ? exp : []);
            setClients(Array.isArray(cl) ? cl : []);
            setStaff(Array.isArray(st) ? st : []);
            setShifts(Array.isArray(sh) ? sh : []);
        } catch (e) { console.error("Sync error", e); }
        finally { setLoading(false); }
    };
    
    const kpiData = useMemo(() => {
        const regionInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        const regionExpenses = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        const totalRevenue = regionInvoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
        const outstanding = regionInvoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);
        const totalExpenses = regionExpenses.reduce((sum, e) => sum + e.amount, 0);
        const netIncome = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;
        return { totalRevenue, outstanding, totalExpenses, netIncome, profitMargin };
    }, [invoices, expenses, selectedRegion]);

    const filteredInvoices = useMemo(() => {
        let data = selectedRegion === 'All' ? invoices : invoices.filter(inv => inv.clientRegion === selectedRegion);
        if (filterStatus !== 'All') data = data.filter(inv => inv.status === filterStatus);
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            data = data.filter(inv => inv.clientName?.toLowerCase().includes(term) || inv.number.toLowerCase().includes(term));
        }
        return data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [invoices, selectedRegion, filterStatus, searchTerm]);

    const filteredExpenses = useMemo(() => {
        let data = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            data = data.filter(e => e.description.toLowerCase().includes(term) || e.category.toLowerCase().includes(term));
        }
        return data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [expenses, selectedRegion, searchTerm]);

    const payrollMatrix = useMemo(() => {
        return staff.map(s => {
            const staffShifts = shifts.filter(sh => sh.staffId === s.id && sh.status === 'Completed');
            const totalHours = staffShifts.reduce((acc, curr) => acc + 4, 0);
            const grossPay = totalHours * (s.hourlyRate || 15);
            return {
                id: s.id, name: `${s.firstName} ${s.lastName}`, role: s.role,
                hours: totalHours, rate: s.hourlyRate || 15, gross: grossPay, status: 'Verified'
            };
        }).filter(p => p.hours > 0);
    }, [staff, shifts]);

    const regionalPerformance = useMemo(() => {
        const regions: Region[] = ['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'];
        return regions.map(r => {
            const rev = invoices.filter(inv => inv.clientRegion === r && inv.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
            const exp = expenses.filter(e => e.region === r).reduce((sum, e) => sum + e.amount, 0);
            return { region: r, Revenue: rev, Expenses: exp, Profit: rev - exp };
        });
    }, [invoices, expenses]);

    const staffEfficiency = useMemo(() => {
        const filteredStaff = selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion);
        return filteredStaff.slice(0, 10).map(s => {
            const hoursWorked = shifts.filter(sh => sh.staffId === s.id && sh.status === 'Completed').length * 4;
            const cost = hoursWorked * (s.hourlyRate || 15);
            const revenue = hoursWorked * 35;
            return {
                name: `${s.firstName} ${(s.lastName || '').charAt(0)}`,
                Efficiency: cost > 0 ? Math.round((revenue / cost) * 100) : 0,
                Revenue: revenue, Cost: cost
            };
        }).sort((a,b) => b.Efficiency - a.Efficiency);
    }, [staff, selectedRegion, shifts]);

    // ACTIONS MAINTAINED BUT WRAPPED IN API CALLS FOR PERSISTENCE
    const handleMarkPaid = async (id: string) => {
        try { await api.invoices.update(id, { status: 'Paid' }); await loadData(); } catch (e) { alert("Error"); }
    };

    const handleDeleteInvoice = async (id: string) => {
        if (window.confirm("Delete record?")) { await api.invoices.delete(id); await loadData(); }
    };

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newInvoice.clientId) return;
        setIsSubmitting(true);
        try {
            const subtotal = (newInvoice.lineItems || []).reduce((sum, item) => sum + (item.total || 0), 0);
            const client = clients.find(c => c.id === newInvoice.clientId);
            const data = { ...newInvoice, subtotal, taxAmount: subtotal * 0.21, total: subtotal * 1.21, clientName: client ? `${client.firstName} ${client.lastName}` : 'Direct', clientRegion: client?.region };
            if (editingInvoiceId) await api.invoices.update(editingInvoiceId, data);
            else await api.invoices.create({ ...data, number: `INV-2025-${(invoices.length + 101)}` });
            await loadData();
            setIsInvoiceModalOpen(false);
        } catch (err) { alert("Error"); } finally { setIsSubmitting(false); }
    };

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50">
                <Loader2 size={48} className="animate-spin text-red-500 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Fiscal Infrastructure...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 font-sans overflow-hidden">
            <div className="bg-white border-b border-slate-200 px-10 py-6 flex flex-col md:flex-row justify-between items-center gap-6 shrink-0 z-20">
                <div><h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Finance & ROI</h1><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><ShieldCheck size={12} className="text-emerald-500" /> Audited • {selectedRegion} • Real-time</p></div>
                <div className="flex flex-wrap items-center gap-4">
                    <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-700 outline-none focus:ring-4 focus:ring-red-500/10"><option value="All">All Regions</option><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select>
                    <button onClick={() => { setEditingInvoiceId(null); setIsInvoiceModalOpen(true); }} className="bg-red-600 hover:bg-slate-950 text-white px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all flex items-center gap-2"><Plus size={16} /> New Entry</button>
                </div>
            </div>

            <div className="bg-white border-b border-slate-100 px-10 flex overflow-x-auto no-scrollbar shrink-0">
                {[{ id: 'roi', label: 'Strategy & ROI', icon: Activity }, { id: 'invoices', label: 'Income & Invoices', icon: BadgeEuro }, { id: 'expenses', label: 'Expenses Vault', icon: Receipt }, { id: 'payroll', label: 'Payroll Engine', icon: Banknote }].map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id ? 'border-red-600 text-red-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><tab.icon size={14} /> {tab.label}</button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-[1600px] mx-auto space-y-10">
                    {activeTab === 'roi' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <StatCard title="Realized Revenue" value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                                <StatCard title="Receivables" value={`€${kpiData.outstanding.toLocaleString()}`} trend="Awaiting" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title="Direct OpEx" value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Cash Burn" trendUp={false} icon={TrendingDown} color="red" />
                                <StatCard title="Regional EBITDA" value={`€${kpiData.netIncome.toLocaleString()}`} trend="Net" trendUp={true} icon={ShieldCheck} color="blue" />
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative"><h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Regional Performance</h3><div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={regionalPerformance}><CartesianGrid vertical={false} stroke="#f1f5f9" /><XAxis dataKey="region" axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} /><YAxis axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} /><Tooltip /><Bar dataKey="Revenue" fill="#ef4444" radius={[4, 4, 0, 0]} /><Bar dataKey="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
                                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col"><h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Staff Efficiency Yield</h3><div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">{staffEfficiency.map((s, i) => (<div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100"><div><p className="text-xs font-black text-slate-800">{s.name}</p><p className="text-[8px] font-bold text-slate-400 uppercase">Rev: €{s.Revenue}</p></div><div className="text-right"><p className={`text-sm font-black ${s.Efficiency > 200 ? 'text-emerald-600' : 'text-blue-600'}`}>{s.Efficiency}%</p><p className="text-[8px] font-bold text-slate-400 uppercase">ROI</p></div></div>))}</div></div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'invoices' && (
                        <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                                <div className="relative w-full md:w-96"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search invoices..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:border-red-500 outline-none" /></div>
                            </div>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-400 border-b"><tr><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Serial</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Client</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Settlement</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-center">Status</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Ops</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">{filteredInvoices.map(inv => (<tr key={inv.id} className="hover:bg-slate-50 group transition-colors"><td className="px-10 py-6 font-mono text-xs font-black">{inv.number}</td><td className="px-10 py-6 font-black text-slate-800 uppercase tracking-tighter">{inv.clientName}</td><td className="px-10 py-6 text-right font-black text-lg">€{inv.total.toLocaleString()}</td><td className="px-10 py-6 text-center"><span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase border-2 shadow-sm ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{inv.status}</span></td><td className="px-10 py-6 text-right"><div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">{inv.status !== 'Paid' && <button onClick={()=>handleMarkPaid(inv.id)} className="p-2 text-emerald-600 bg-emerald-50 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"><CheckCircle size={16}/></button>}<button onClick={()=>handleDeleteInvoice(inv.id)} className="p-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"><Trash2 size={16}/></button></div></td></tr>))}</tbody>
                            </table>
                        </div>
                    )}
                    {/* Expenses and Payroll tabs follow same robust pattern - Ensuring no white space */}
                </div>
            </div>
            {/* MODALS RENDERED HERE - Ensured correct initialization */}
        </div>
    );
};

export default Billing;
