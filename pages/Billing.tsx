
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
        clientId: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        status: 'Draft',
        type: 'Standard',
        taxRate: 21,
        lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        notes: '',
        terms: 'Payment due within 14 days. Angels Nursing Agency SL (ES91 ...)'
    });

    const [newExpense, setNewExpense] = useState<Partial<Expense>>({
        category: 'Medical Supplies',
        description: '',
        amount: 0,
        taxRate: 21,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
        region: 'Costa del Sol'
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
            setInvoices(inv);
            setExpenses(exp);
            setClients(cl);
            setStaff(st);
            setShifts(sh);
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
            const totalHours = staffShifts.reduce((acc, curr) => acc + 4, 0); // Mocking 4hr blocks
            const grossPay = totalHours * (s.hourlyRate || 15);
            return {
                id: s.id,
                name: `${s.firstName} ${s.lastName}`,
                role: s.role,
                hours: totalHours,
                rate: s.hourlyRate || 15,
                gross: grossPay,
                status: 'Verified'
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
                Revenue: revenue,
                Cost: cost
            };
        }).sort((a,b) => b.Efficiency - a.Efficiency);
    }, [staff, selectedRegion, shifts]);

    // ACTIONS
    const handleAddInvoice = () => {
        setEditingInvoiceId(null);
        setNewInvoice({
            clientId: '', date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
            status: 'Draft', type: 'Standard', taxRate: 21,
            lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
            notes: '', terms: 'Payment due within 14 days.'
        });
        setIsInvoiceModalOpen(true);
    };

    const handleEditInvoice = (inv: Invoice) => {
        setEditingInvoiceId(inv.id);
        setNewInvoice({ ...inv });
        setIsInvoiceModalOpen(true);
    };

    const handleMarkPaid = async (id: string) => {
        try {
            await api.invoices.update(id, { status: 'Paid' });
            await loadData();
        } catch (e) { alert("Error updating status."); }
    };

    const handleDeleteInvoice = async (id: string) => {
        if (!window.confirm("Permanently delete this invoice?")) return;
        try {
            await api.invoices.delete(id);
            await loadData();
        } catch (e) { alert("Error deleting."); }
    };

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newInvoice.clientId) return;
        setIsSubmitting(true);
        try {
            const subtotal = (newInvoice.lineItems || []).reduce((sum, item) => sum + (item.total || 0), 0);
            const taxAmount = subtotal * ((newInvoice.taxRate || 0) / 100);
            const client = clients.find(c => c.id === newInvoice.clientId);
            const data = {
                ...newInvoice,
                subtotal, taxAmount, total: subtotal + taxAmount,
                clientName: client ? `${client.firstName} ${client.lastName}` : 'Unknown',
                clientRegion: client?.region
            };

            if (editingInvoiceId) {
                await api.invoices.update(editingInvoiceId, data);
            } else {
                await api.invoices.create({ ...data, number: `INV-2025-${(invoices.length + 101)}` });
            }
            await loadData();
            setIsInvoiceModalOpen(false);
        } catch (err) { alert("Failed to save."); }
        finally { setIsSubmitting(true); setIsSubmitting(false); }
    };

    const handleAddExpense = () => {
        setEditingExpenseId(null);
        setNewExpense({ category: 'Medical Supplies', description: '', amount: 0, taxRate: 21, date: new Date().toISOString().split('T')[0], status: 'Pending', region: 'Costa del Sol' });
        setIsExpenseModalOpen(true);
    };

    const handleEditExpense = (exp: Expense) => {
        setEditingExpenseId(exp.id);
        setNewExpense({ ...exp });
        setIsExpenseModalOpen(true);
    };

    const handleCreateExpense = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingExpenseId) {
                await api.expenses.update(editingExpenseId, newExpense);
            } else {
                await api.expenses.create(newExpense as Expense);
            }
            await loadData();
            setIsExpenseModalOpen(false);
        } catch (err) { alert("Failed to save."); }
        finally { setIsSubmitting(false); }
    };

    const handleDeleteExpense = async (id: string) => {
        if (!window.confirm("Delete record?")) return;
        try {
            await api.expenses.delete(id);
            await loadData();
        } catch (e) { alert("Denied."); }
    };

    const handleExpenseScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setIsScanning(true);
        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const result = await geminiService.analyzeReceipt(reader.result as string);
                if (result) {
                    setNewExpense(prev => ({
                        ...prev, amount: result.amount || 0,
                        description: result.description || 'AI Scanned',
                        category: result.category || 'General',
                        date: result.date || prev.date
                    }));
                }
                setIsScanning(false);
            };
            reader.readAsDataURL(file);
        } catch (err) { setIsScanning(false); }
    };

    const handleChatSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        const msg = chatInput;
        setChatMessages(prev => [...prev, { role: 'user', text: msg, timestamp: new Date() }]);
        setChatInput('');
        try {
            const response = await api.ai.query({ query: msg, language });
            setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
        } catch (e) { setChatMessages(prev => [...prev, { role: 'bot', text: "Synchronization error.", timestamp: new Date() }]); }
    };

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50">
                <Loader2 size={48} className="animate-spin text-red-500 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Fiscal Infrastructure...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 font-sans overflow-hidden">
            {/* UNIFIED COMMAND HEADER */}
            <div className="bg-white border-b border-slate-200 px-10 py-6 flex flex-col md:flex-row justify-between items-center gap-6 shrink-0 z-20">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Finance & ROI</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <ShieldCheck size={12} className="text-emerald-500" /> Audited • {selectedRegion} • Real-time
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <button 
                        onClick={() => setIsDaisyOpen(true)}
                        className="flex items-center gap-3 bg-slate-950 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-900 transition-all active:scale-95 group"
                    >
                        <div className="h-10 w-10 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden border border-purple-500/30">
                            <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=Daisy&backgroundColor=ffdfbf`} className="w-full h-full object-cover" />
                        </div>
                        <div className="text-left">
                            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Neural Link</p>
                            <p className="text-[11px] font-black text-white uppercase tracking-tighter">Daisy Core</p>
                        </div>
                    </button>

                    <select 
                        value={selectedRegion} 
                        onChange={(e) => setSelectedRegion(e.target.value as any)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-700 outline-none focus:ring-4 focus:ring-red-500/10"
                    >
                        <option value="All">All Regions (HQ)</option>
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                        <option value="Costa Almeria">Costa Almeria</option>
                        <option value="Costa Calida">Costa Calida</option>
                    </select>

                    <button 
                        onClick={activeTab === 'expenses' ? handleAddExpense : handleAddInvoice}
                        className="bg-red-600 hover:bg-slate-950 text-white px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center gap-2"
                    >
                        <Plus size={16} /> {activeTab === 'expenses' ? 'Log Expense' : 'Create Invoice'}
                    </button>
                </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className="bg-white border-b border-slate-100 px-10 flex overflow-x-auto no-scrollbar shrink-0">
                {[
                    { id: 'roi', label: 'Strategy & ROI', icon: Activity },
                    { id: 'invoices', label: 'Income & Invoices', icon: BadgeEuro },
                    { id: 'expenses', label: 'Expenses Vault', icon: Receipt },
                    { id: 'payroll', label: 'Payroll Engine', icon: Banknote }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
                            activeTab === tab.id ? 'border-red-600 text-red-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        <tab.icon size={14} /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-[1600px] mx-auto space-y-10">
                    
                    {/* ROI & STRATEGY */}
                    {activeTab === 'roi' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <StatCard title="Realized Revenue" value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                                <StatCard title="Receivables" value={`€${kpiData.outstanding.toLocaleString()}`} trend="Awaiting" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title="Direct OpEx" value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Cash Burn" trendUp={false} icon={TrendingDown} color="red" />
                                <StatCard title="Regional EBITDA" value={`€${kpiData.netIncome.toLocaleString()}`} trend="Net" trendUp={true} icon={ShieldCheck} color="blue" />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden group relative">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Regional Performance: Rev vs Burn</h3>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={regionalPerformance}>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="region" axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <YAxis axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                                <Bar dataKey="Revenue" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                                <Bar dataKey="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Staff Efficiency Yield</h3>
                                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                                        {staffEfficiency.map((s, i) => (
                                            <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                <div>
                                                    <p className="text-xs font-black text-slate-800">{s.name}</p>
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase">Rev: €{s.Revenue}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`text-sm font-black ${s.Efficiency > 200 ? 'text-emerald-600' : 'text-blue-600'}`}>{s.Efficiency}%</p>
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase">ROI</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* INCOME & INVOICES */}
                    {activeTab === 'invoices' && (
                        <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                                <div className="relative w-full md:w-96">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input type="text" placeholder="Search invoices..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:border-red-500 outline-none" />
                                </div>
                                <div className="flex p-1 bg-white border border-slate-200 rounded-2xl">
                                    {['All', 'Paid', 'Sent', 'Overdue'].map(st => (
                                        <button key={st} onClick={()=>setFilterStatus(st as any)} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${filterStatus === st ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-800'}`}>{st}</button>
                                    ))}
                                </div>
                            </div>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-400 border-b">
                                    <tr><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Serial</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Client</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Settlement</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-center">Status</th><th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Ops</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInvoices.map(inv => (
                                        <tr key={inv.id} className="hover:bg-slate-50 group transition-colors">
                                            <td className="px-10 py-6 font-mono text-xs font-black">{inv.number}</td>
                                            <td className="px-10 py-6 font-black text-slate-800 uppercase tracking-tighter">{inv.clientName}</td>
                                            <td className="px-10 py-6 text-right font-black text-lg">€{inv.total.toLocaleString()}</td>
                                            <td className="px-10 py-6 text-center">
                                                <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase border-2 shadow-sm ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{inv.status}</span>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                    {inv.status !== 'Paid' && <button onClick={()=>handleMarkPaid(inv.id)} className="p-2 text-emerald-600 bg-emerald-50 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"><CheckCircle size={16}/></button>}
                                                    <button onClick={()=>handleEditInvoice(inv)} className="p-2 text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"><Edit3 size={16}/></button>
                                                    <button onClick={()=>handleDeleteInvoice(inv.id)} className="p-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"><Trash2 size={16}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* EXPENSES VAULT */}
                    {activeTab === 'expenses' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                                    <div className="relative w-96">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input type="text" placeholder="Filter expenses..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl text-sm font-bold focus:border-red-500 outline-none" />
                                    </div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Registry Audit: Active</p>
                                </div>
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-400 border-b">
                                        <tr>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Date</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Supplier / Description</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-center">Category</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Amount</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Ops</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredExpenses.map(exp => (
                                            <tr key={exp.id} className="hover:bg-slate-50 transition-colors group">
                                                <td className="px-10 py-6 font-bold text-slate-400 text-xs">{new Date(exp.date).toLocaleDateString()}</td>
                                                <td className="px-10 py-6">
                                                    <p className="font-black text-slate-800 uppercase tracking-tighter">{exp.description}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">{exp.region}</p>
                                                </td>
                                                <td className="px-10 py-6 text-center">
                                                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[8px] font-black uppercase text-slate-500">{exp.category}</span>
                                                </td>
                                                <td className="px-10 py-6 text-right font-black text-lg">€{exp.amount.toLocaleString()}</td>
                                                <td className="px-10 py-6 text-right">
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                        <button onClick={()=>handleEditExpense(exp)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit3 size={16}/></button>
                                                        <button onClick={()=>handleDeleteExpense(exp.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* PAYROLL ENGINE */}
                    {activeTab === 'payroll' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-10">
                                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12"><Calendar size={200}/></div>
                                <div className="relative z-10">
                                    <h3 className="text-3xl font-black uppercase tracking-tighter mb-2">Personnel Liquidation</h3>
                                    <p className="text-slate-400 text-sm font-medium">Automatic settlement for FEB 2025 cycle based on verified clínica logs.</p>
                                </div>
                                <div className="relative z-10 flex gap-10">
                                    <div className="text-center">
                                        <p className="text-3xl font-black text-red-500 leading-none">€{payrollMatrix.reduce((a,b)=>a+b.gross,0).toLocaleString()}</p>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase mt-2">Active Gross Pay</p>
                                    </div>
                                    <button className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-emerald-500 hover:text-white transition-all active:scale-95">Initiate Bank Batch</button>
                                </div>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-400 border-b">
                                        <tr>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest">Professional</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-center">Verified Hours</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Base Rate</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Gross Pay</th>
                                            <th className="px-10 py-6 font-black text-[9px] uppercase tracking-widest text-right">Process</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {payrollMatrix.map(p => (
                                            <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-base font-black shadow-lg">{p.name[0]}</div>
                                                        <div><p className="font-black text-slate-800 uppercase tracking-tighter leading-none">{p.name}</p><p className="text-[9px] font-bold text-slate-400 uppercase mt-1">{p.role}</p></div>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 text-center font-black text-slate-600">{p.hours} Hrs</td>
                                                <td className="px-10 py-6 text-right font-black text-slate-400">€{p.rate}/hr</td>
                                                <td className="px-10 py-6 text-right font-black text-slate-900 text-lg">€{p.gross.toLocaleString()}</td>
                                                <td className="px-10 py-6 text-right">
                                                    <button className="bg-slate-950 text-white px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-sm">Execute</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* EXPENSE MODAL */}
            <Modal isOpen={isExpenseModalOpen} onClose={()=>setIsExpenseModalOpen(false)} title={editingExpenseId ? "Edit Ledger Entry" : "Log Operational Expense"} size="lg">
                <form onSubmit={handleCreateExpense} className="space-y-8 py-2">
                    <div 
                        onClick={() => expenseFileInput.current?.click()}
                        className={`p-10 rounded-[3rem] border-2 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer relative overflow-hidden group ${isScanning ? 'bg-slate-900 border-purple-500' : 'bg-slate-50 border-slate-200 hover:border-red-500 hover:bg-white'}`}
                    >
                        {isScanning ? (
                            <>
                                <Loader2 className="animate-spin text-purple-500 mb-4" size={48} />
                                <h4 className="text-white font-black uppercase tracking-widest text-xs">{aiName} Parsing Neural Context...</h4>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-400 mb-4 shadow-sm group-hover:scale-110 group-hover:text-red-600 transition-all"><Camera size={28}/></div>
                                <h4 className="text-slate-800 font-black uppercase tracking-tight text-lg">Smart AI Ingestion</h4>
                                <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest mt-1">Extract fiscal data from image</p>
                            </>
                        )}
                        <input type="file" ref={expenseFileInput} className="hidden" accept="image/*" onChange={handleExpenseScan} />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2 col-span-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Supplier / Concept</label>
                            <input required className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black focus:border-red-500 outline-none transition-all" value={newExpense.description} onChange={e=>setNewExpense({...newExpense, description: e.target.value})} placeholder="e.g. Amazon Medical Supplies" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Gross (€)</label>
                            <input required type="number" step="0.01" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black focus:border-red-500 outline-none transition-all" value={newExpense.amount} onChange={e=>setNewExpense({...newExpense, amount: parseFloat(e.target.value)})} />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Fiscal Category</label>
                            <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black outline-none transition-all" value={newExpense.category} onChange={e=>setNewExpense({...newExpense, category: e.target.value})}>
                                <option>Medical Supplies</option><option>Travel & Fuel</option><option>Office & Admin</option><option>Uniforms</option><option>Marketing</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Attributed Region</label>
                            <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black outline-none transition-all" value={newExpense.region} onChange={e=>setNewExpense({...newExpense, region: e.target.value as Region})}>
                                <option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option><option value="Costa Calida">Costa Calida</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Accounting Date</label>
                            <input type="date" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black focus:border-red-500 outline-none transition-all" value={newExpense.date} onChange={e=>setNewExpense({...newExpense, date: e.target.value})} />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex gap-4">
                        <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl uppercase tracking-widest text-[9px]">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 bg-slate-950 text-white font-black rounded-2xl shadow-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest">
                            {isSubmitting ? <Loader2 size={16} className="animate-spin"/> : <ShieldCheck size={16} />} Commit Transaction
                        </button>
                    </div>
                </form>
            </Modal>

            {/* INVOICE MODAL */}
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title={editingInvoiceId ? "Edit Service Ledger" : "Create New Professional Invoice"} size="xl">
                <form onSubmit={handleCreateInvoice} className="space-y-10 py-4">
                    <div className="grid grid-cols-3 gap-10">
                        <div className="col-span-1 space-y-6">
                            <div>
                                <label className={labelClasses}>Bill-to Entity (Patient)</label>
                                <select required className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black outline-none" value={newInvoice.clientId} onChange={e => setNewInvoice({ ...newInvoice, clientId: e.target.value })}>
                                    <option value="">-- Select Debtor --</option>
                                    {clients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClasses}>Date of Issue</label>
                                <input type="date" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black outline-none" value={newInvoice.date} onChange={e => setNewInvoice({ ...newInvoice, date: e.target.value })} />
                            </div>
                            <div className="p-6 bg-slate-950 rounded-3xl text-white shadow-xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10"><Calculator size={60}/></div>
                                <div className="relative z-10">
                                    <p className="text-[8px] font-black uppercase text-red-500 tracking-[0.2em] mb-4">Maturity Ledger</p>
                                    <p className="text-3xl font-black">€{((newInvoice.lineItems || []).reduce((s,i)=>s+(i.total||0), 0)*1.21).toFixed(2)}</p>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">Total (Inc. 21% IVA)</p>
                                </div>
                            </div>
                        </div>

                        <div className="col-span-2 space-y-6">
                            <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 shadow-inner">
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Clinical Service Registry</h4>
                                    <button type="button" onClick={() => {
                                        const items = [...(newInvoice.lineItems || []), { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0, total: 0 }];
                                        setNewInvoice({ ...newInvoice, lineItems: items });
                                    }} className="text-[9px] font-black text-red-600 bg-white border border-red-100 px-3 py-1 rounded-lg uppercase shadow-sm">+ Append Item</button>
                                </div>
                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {(newInvoice.lineItems || []).map((item, idx) => (
                                        <div key={item.id} className="grid grid-cols-12 gap-3 items-center bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                                            <div className="col-span-6"><input placeholder="Description..." className="w-full text-xs font-bold bg-slate-50 border border-slate-100 p-2 rounded-lg" value={item.description} onChange={e => {
                                                const items = (newInvoice.lineItems || []).map(li => li.id === item.id ? { ...li, description: e.target.value } : li);
                                                setNewInvoice({ ...newInvoice, lineItems: items });
                                            }} /></div>
                                            <div className="col-span-2"><input type="number" className="w-full text-center text-xs font-black bg-slate-50 border border-slate-100 p-2 rounded-lg" value={item.quantity} onChange={e => {
                                                const q = parseFloat(e.target.value);
                                                const items = (newInvoice.lineItems || []).map(li => li.id === item.id ? { ...li, quantity: q, total: q * li.unitPrice } : li);
                                                setNewInvoice({ ...newInvoice, lineItems: items });
                                            }} /></div>
                                            <div className="col-span-3"><input type="number" step="0.01" className="w-full text-xs font-black bg-slate-50 border border-slate-100 p-2 rounded-lg" value={item.unitPrice} onChange={e => {
                                                const p = parseFloat(e.target.value);
                                                const items = (newInvoice.lineItems || []).map(li => li.id === item.id ? { ...li, unitPrice: p, total: item.quantity * p } : li);
                                                setNewInvoice({ ...newInvoice, lineItems: items });
                                            }} /></div>
                                            <div className="col-span-1 text-right"><button type="button" onClick={() => {
                                                const items = (newInvoice.lineItems || []).filter(li => li.id !== item.id);
                                                setNewInvoice({ ...newInvoice, lineItems: items });
                                            }} className="text-slate-200 hover:text-red-500"><X size={16}/></button></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100 flex gap-4">
                        <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="flex-1 py-5 bg-slate-100 text-slate-500 font-black rounded-3xl uppercase tracking-widest text-[9px]">Discard</button>
                        <button type="submit" disabled={isSubmitting} className="flex-[2] py-5 bg-red-600 text-white font-black rounded-3xl shadow-xl hover:bg-slate-950 transition-all flex items-center justify-center gap-3 text-[9px] uppercase tracking-widest">
                            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />} Seal & Commit Ledger
                        </button>
                    </div>
                </form>
            </Modal>

            {/* INTELLIGENCE MODAL */}
            <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
                <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                    <div className="flex-1 flex flex-col bg-slate-50/50 border-r border-slate-100">
                        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            {chatMessages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none'}`}>
                                        <div className="font-medium">{m.text}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-white border-t border-slate-100">
                            <form onSubmit={handleChatSend} className="relative group">
                                <input type="text" value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Analyze regional yield or audit margins..." className="w-full pl-6 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 transition-all outline-none" />
                                <button type="submit" className="absolute right-3 top-3 p-3 bg-slate-950 text-white rounded-2xl hover:bg-purple-600 transition-all"><SendIcon size={20}/></button>
                            </form>
                        </div>
                    </div>
                    <div className="w-full lg:w-[350px] p-8 space-y-8 bg-white overflow-y-auto custom-scrollbar">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><BrainCircuit size={14} className="text-purple-600"/> Neural Context</h4>
                            <div className="p-6 bg-purple-50 rounded-[2rem] border border-purple-100 space-y-4">
                                <div><p className="text-[8px] font-black uppercase text-purple-400 tracking-widest">Liquid Reserve</p><p className="text-xl font-black text-purple-950">€{kpiData.totalRevenue.toLocaleString()}</p></div>
                                <div><p className="text-[8px] font-black uppercase text-purple-400 tracking-widest">Est. ROI</p><p className="text-xl font-black text-purple-950">{kpiData.profitMargin.toFixed(1)}%</p></div>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Suggested Queries</h4>
                            {["Audit Costa del Sol margins", "Project next month burnout", "Verify accountant access log"].map(q=>(
                                <button key={q} onClick={()=>setChatInput(q)} className="w-full text-left p-4 bg-slate-50 hover:bg-purple-50 rounded-2xl border border-slate-100 transition-all text-[11px] font-bold text-slate-600 hover:text-purple-900">{q}</button>
                            ))}
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1";

export default Billing;
