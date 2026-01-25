import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, Receipt, Wallet, ArrowUpRight, ArrowDownRight,
    Printer, Building2, MapPin, Briefcase, Share2, Trash2,
    Edit3, Send, CheckCircle2, ChevronRight,
    Users, Coins, Zap, BellRing, Camera, Sparkles, AlertCircle, FileDigit, ExternalLink,
    Banknote, FileSpreadsheet, BadgeEuro, Mail, Loader2,
    Activity, ShieldCheck, RefreshCw, Calculator, Trash,
    ChevronDown, Euro
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { Expense, Region, InvoiceLineItem, Invoice, Client, Staff } from '../types';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';

const Billing: React.FC = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payroll'>('overview');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    // LIVE DATA
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);

    // Invoice Modal State
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({
        clientId: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        status: 'Draft',
        type: 'Standard',
        taxRate: 21,
        lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
        notes: '',
        terms: 'Payment due within 14 days of issue. Bank: Angels Nursing Agency SL (ES91 ...)'
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [inv, exp, cl, st] = await Promise.all([
                api.invoices.list(),
                api.expenses.list(),
                api.clients.list(),
                api.staff.list()
            ]);
            setInvoices(inv);
            setExpenses(exp);
            setClients(cl);
            setStaff(st);
        } catch (e) { console.error("Data sync error:", e); }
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
            data = data.filter(inv => 
                inv.clientName?.toLowerCase().includes(term) || 
                inv.number.toLowerCase().includes(term)
            );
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

    // Invoice Builder Helpers
    const handleAddLineItem = () => {
        const newItem = { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0, total: 0 };
        setNewInvoice(prev => ({ ...prev, lineItems: [...(prev.lineItems || []), newItem] }));
    };

    const handleRemoveLineItem = (id: string) => {
        if ((newInvoice.lineItems || []).length <= 1) return;
        setNewInvoice(prev => ({ ...prev, lineItems: (prev.lineItems || []).filter(item => item.id !== id) }));
    };

    const updateLineItem = (id: string, field: keyof InvoiceLineItem, value: any) => {
        const updatedItems = (newInvoice.lineItems || []).map(item => {
            if (item.id === id) {
                const updated = { ...item, [field]: value };
                if (field === 'quantity' || field === 'unitPrice') {
                    updated.total = (updated.quantity || 0) * (updated.unitPrice || 0);
                }
                return updated;
            }
            return item;
        });
        setNewInvoice(prev => ({ ...prev, lineItems: updatedItems }));
    };

    const totals = useMemo(() => {
        const subtotal = (newInvoice.lineItems || []).reduce((sum, item) => sum + (item.total || 0), 0);
        const taxAmount = subtotal * ((newInvoice.taxRate || 0) / 100);
        return { subtotal, taxAmount, total: subtotal + taxAmount };
    }, [newInvoice.lineItems, newInvoice.taxRate]);

    const handleCreateInvoice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newInvoice.clientId) {
            alert(t('clients.select_prompt'));
            return;
        }
        setIsSubmitting(true);
        try {
            const client = clients.find(c => c.id === newInvoice.clientId);
            const finalInvoice = {
                ...newInvoice,
                number: `INV-2025-${(invoices.length + 101).toString()}`,
                subtotal: totals.subtotal,
                taxAmount: totals.taxAmount,
                total: totals.total,
                status: 'Sent',
                clientName: client ? `${client.firstName} ${client.lastName}` : 'Direct Patient',
                clientRegion: client?.region
            } as Invoice;

            await api.invoices.create(finalInvoice);
            await loadData();
            setIsInvoiceModalOpen(false);
            
            setNewInvoice({
                clientId: '',
                date: new Date().toISOString().split('T')[0],
                dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
                status: 'Draft',
                type: 'Standard',
                taxRate: 21,
                lineItems: [{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }],
                notes: '',
                terms: 'Payment due within 14 days of issue. Bank: Angels Nursing Agency SL (ES91 ...)'
            });
        } catch (err) {
            alert("Accounting error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const chartData = [
        { name: 'Mon', revenue: 4500, expenses: 3100 },
        { name: 'Tue', revenue: 5200, expenses: 2900 },
        { name: 'Wed', revenue: 4800, expenses: 3400 },
        { name: 'Thu', revenue: 6100, expenses: 3800 },
        { name: 'Fri', revenue: 5900, expenses: 3200 },
        { name: 'Sat', revenue: 2100, expenses: 1500 },
        { name: 'Sun', revenue: 1800, expenses: 1200 },
    ];

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4 text-red-500" />
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] animate-pulse">{t('billing.syncing')}</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            {/* AUDITED HEADER */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight uppercase">{t('billing.title')}</h1>
                        <div className="flex items-center gap-2 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                            <ShieldCheck size={12} className="text-emerald-500" />
                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">{t('billing.audited')}</span>
                        </div>
                    </div>
                    <div className="flex gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center group cursor-help">
                            <Building2 size={12} className="mr-1.5 text-blue-500" /> 
                            <span className="group-hover:text-slate-600 transition-colors">Angels Nursing Agency SL</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                            <MapPin size={12} className="mr-1.5 text-red-500" /> 
                            {selectedRegion === 'All' ? t('common.all_regions') : selectedRegion}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 relative z-10">
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/10 shadow-sm cursor-pointer transition-all hover:bg-white"
                        >
                            <option value="All">{t('common.all_regions')}</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    </div>

                    <button 
                        onClick={() => setIsInvoiceModalOpen(true)}
                        className="bg-slate-950 hover:bg-red-600 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-slate-200 flex items-center transition-all active:scale-95 group"
                    >
                        <Plus size={16} className="mr-2 group-hover:rotate-90 transition-transform" /> {t('billing.invoice.new')}
                    </button>
                </div>
                <div className="absolute -right-20 -top-20 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50"></div>
            </div>

            {/* TAB NAVIGATION */}
            <div className="bg-white border-b border-slate-100 px-10 flex space-x-1 overflow-x-auto no-scrollbar shrink-0">
                {[
                    { id: 'overview', icon: Activity, label: t('billing.tab.overview') },
                    { id: 'invoices', icon: FileDigit, label: t('billing.tab.invoices') },
                    { id: 'expenses', icon: Receipt, label: t('billing.tab.expenses') },
                    { id: 'payroll', icon: Banknote, label: t('billing.tab.payroll') }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`group px-8 py-5 text-xs font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
                            activeTab === tab.id 
                            ? 'border-red-600 text-red-600' 
                            : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-200'
                        }`}
                    >
                        <tab.icon size={14} className={activeTab === tab.id ? 'text-red-600' : 'text-slate-300 group-hover:text-slate-400'} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* MAIN WORKSPACE */}
            <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar bg-slate-50/30 relative">
                <div className="max-w-[1600px] mx-auto space-y-12">
                    
                    {activeTab === 'overview' && (
                        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {/* TOP KPI GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <StatCard title={t('billing.kpi.revenue')} value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Yield`} trendUp={true} icon={BadgeEuro} color="green" />
                                <StatCard title={t('billing.kpi.outstanding')} value={`€${kpiData.outstanding.toLocaleString()}`} trend="Awaiting Wire" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title={t('billing.kpi.expenses')} value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Asset Outflow" trendUp={false} icon={TrendingDown} color="red" />
                                <StatCard title={t('billing.kpi.net')} value={`€${kpiData.netIncome.toLocaleString()}`} trend="Net Performance" trendUp={true} icon={TrendingUp} color="blue" />
                            </div>

                            {/* ANALYTICS BLOCK */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                                <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                                    <div className="flex justify-between items-center mb-12">
                                        <div>
                                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                                                <BarChart3 size={22} className="text-red-500" /> {t('dash.op_volume')}
                                            </h3>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time revenue vs operational burn rate</p>
                                        </div>
                                    </div>
                                    <div className="h-[400px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                                                </defs>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <Tooltip 
                                                    cursor={{stroke: '#e2e8f0', strokeWidth: 1}}
                                                    contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '15px'}} 
                                                />
                                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                                                <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="lg:col-span-4 flex flex-col gap-8">
                                    <div className="flex-1 bg-slate-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col group border border-white/5">
                                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-[2s]">
                                            <Sparkles size={140} className="text-white" />
                                        </div>
                                        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                                            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div> {t('billing.fiscal_intel')}
                                        </h4>
                                        <div className="flex-1 space-y-8 relative z-10">
                                            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-3">{t('billing.profit_margin')}</p>
                                                <div className="text-4xl font-black text-white">{kpiData.profitMargin.toFixed(1)}%</div>
                                            </div>
                                            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-3">{t('billing.iva_liability')}</p>
                                                <div className="text-4xl font-black text-red-500">€{(kpiData.totalRevenue * 0.21).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex items-center justify-between group cursor-pointer hover:border-red-100 transition-all">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all shadow-sm">
                                                <FileSpreadsheet size={24} />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-800 text-sm uppercase tracking-tight">Audit Log</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Export Full Ledger</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={20} className="text-slate-300 group-hover:text-red-600 transition-colors" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'invoices' && (
                        <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-700">
                            <div className="p-8 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-slate-50/30">
                                <div className="relative w-full lg:w-96 group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={20} />
                                    <input 
                                        type="text" 
                                        placeholder={t('common.search')} 
                                        value={searchTerm} 
                                        onChange={e => setSearchTerm(e.target.value)} 
                                        className="w-full pl-14 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:ring-8 focus:ring-red-500/5 focus:border-red-500 transition-all outline-none shadow-sm" 
                                    />
                                </div>
                                <div className="flex gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-inner">
                                    {['All', 'Paid', 'Sent', 'Overdue'].map(st => (
                                        <button 
                                            key={st} 
                                            onClick={() => setFilterStatus(st as any)}
                                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterStatus === st ? 'bg-slate-950 text-white shadow-xl scale-105' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="overflow-x-auto custom-scrollbar">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-400 border-b border-slate-200">
                                        <tr>
                                            <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest">{t('invoice.number')}</th>
                                            <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest">{t('invoice.bill_to')}</th>
                                            <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest text-right">{t('invoice.total')}</th>
                                            <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest text-center">{t('invoice.status')}</th>
                                            <th className="px-10 py-6 font-black text-[10px] uppercase tracking-widest text-right">Operations</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredInvoices.map(inv => (
                                            <tr key={inv.id} className="hover:bg-red-50/30 transition-all cursor-pointer group">
                                                <td className="px-10 py-6 font-black text-slate-800 font-mono text-xs">{inv.number}</td>
                                                <td className="px-10 py-6">
                                                    <div className="font-black text-slate-800 text-sm tracking-tight">{inv.clientName}</div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{t('invoice.due_date')}: {inv.dueDate}</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 text-right font-black text-slate-900 text-lg">€{inv.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                                <td className="px-10 py-6 text-center">
                                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm border-2 inline-block min-w-[100px] ${
                                                        inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                                        inv.status === 'Overdue' ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' : 'bg-blue-50 text-blue-700 border-blue-100'
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </td>
                                                <td className="px-10 py-6 text-right">
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                        <button className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-red-600 rounded-xl active:scale-95"><Mail size={18} /></button>
                                                        <button className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-red-600 rounded-xl active:scale-95"><Download size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    
                    {/* EXPENSES TAB */}
                    {activeTab === 'expenses' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 animate-in fade-in duration-700">
                            <div className="lg:col-span-1 space-y-8">
                                <div className="bg-slate-950 p-10 rounded-[3.5rem] shadow-2xl text-white relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700"><Receipt size={150} /></div>
                                    <h3 className="text-2xl font-black tracking-tighter uppercase mb-2">{t('billing.expenses.capture')}</h3>
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-10 leading-loose">Digitize clinical supplies, fuel allowances, and operational overheads.</p>
                                    
                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/10 transition-all border-dashed hover:border-red-500/50 mb-8 h-52">
                                        <Camera size={40} className="text-red-500 mb-4" />
                                        <p className="text-sm font-black uppercase tracking-widest">{t('billing.expenses.scan')}</p>
                                        <p className="text-[9px] text-slate-500 mt-2 font-bold tracking-widest">{t('billing.expenses.ai_active')}</p>
                                    </div>
                                    
                                    <button className="w-full bg-red-600 hover:bg-white hover:text-red-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl transition-all active:scale-95">Manual Entry</button>
                                </div>
                            </div>

                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden h-full">
                                    <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                                        <h3 className="font-black text-slate-800 uppercase tracking-tighter text-lg">Register</h3>
                                        <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-red-600 flex items-center gap-2 transition-colors">
                                            <Download size={14} /> {t('common.download')}
                                        </button>
                                    </div>
                                    <div className="divide-y divide-slate-100 overflow-y-auto max-h-[800px] custom-scrollbar">
                                        {filteredExpenses.map(exp => (
                                            <div key={exp.id} className="p-8 flex items-center justify-between group hover:bg-slate-50 transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-red-50 group-hover:text-red-600 transition-all shadow-inner">
                                                        <Receipt size={24} />
                                                    </div>
                                                    <div>
                                                        <h5 className="font-black text-slate-800 text-sm uppercase tracking-tight">{exp.description}</h5>
                                                        <div className="flex items-center gap-3 mt-1">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{exp.category}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-lg font-black text-slate-900 tracking-tight">€{exp.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* NEW INVOICE MODAL */}
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title={t('billing.ledger_title')} size="xl">
                <form onSubmit={handleCreateInvoice} className="space-y-10 flex flex-col h-full py-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        {/* Header Details */}
                        <div className="lg:col-span-1 space-y-8">
                            <div className="space-y-4">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">{t('schedule.patient')}</label>
                                <div className="relative">
                                    <select 
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-black text-slate-800 focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none appearance-none shadow-inner cursor-pointer"
                                        value={newInvoice.clientId}
                                        onChange={e => setNewInvoice({ ...newInvoice, clientId: e.target.value })}
                                        required
                                    >
                                        <option value="">-- {t('common.search')} --</option>
                                        {clients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.city})</option>)}
                                    </select>
                                    <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('invoice.date')}</label>
                                    <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-black text-slate-800 outline-none" value={newInvoice.date} onChange={e => setNewInvoice({...newInvoice, date: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{t('invoice.due_date')}</label>
                                    <input type="date" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-black text-slate-800 outline-none" value={newInvoice.dueDate} onChange={e => setNewInvoice({...newInvoice, dueDate: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        {/* Line Items Builder */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-200 shadow-inner">
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-2"><Briefcase size={14} className="text-red-500" /> {t('billing.item_registry')}</h4>
                                    <button type="button" onClick={handleAddLineItem} className="bg-white text-red-600 font-black text-[9px] uppercase tracking-widest border border-red-100 px-4 py-2 rounded-xl shadow-sm hover:bg-red-600 hover:text-white transition-all flex items-center">
                                        <Plus size={14} className="mr-1.5" /> {t('billing.append_item')}
                                    </button>
                                </div>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {(newInvoice.lineItems || []).map((item, idx) => (
                                        <div key={item.id} className="grid grid-cols-12 gap-3 items-center">
                                            <div className="col-span-6">
                                                <input placeholder={t('billing.item_desc_ph')} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800" value={item.description} onChange={e => updateLineItem(item.id, 'description', e.target.value)} required />
                                            </div>
                                            <div className="col-span-2">
                                                <input type="number" placeholder="Qty" className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-black text-slate-800 text-center" value={item.quantity} onChange={e => updateLineItem(item.id, 'quantity', parseFloat(e.target.value))} required />
                                            </div>
                                            <div className="col-span-3">
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 font-black text-[10px]">€</span>
                                                    <input type="number" step="0.01" placeholder="Price" className="w-full bg-white border border-slate-200 rounded-xl p-3 pl-8 text-xs font-black text-slate-800" value={item.unitPrice} onChange={e => updateLineItem(item.id, 'unitPrice', parseFloat(e.target.value))} required />
                                                </div>
                                            </div>
                                            <div className="col-span-1 text-center">
                                                <button type="button" onClick={() => handleRemoveLineItem(item.id)} className="p-2 text-slate-300 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Summary Area */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pt-10 border-t border-slate-100">
                        <div className="lg:col-span-2 space-y-8">
                            <div className="space-y-4">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1">{t('invoice.notes')}</label>
                                <textarea className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] p-6 text-xs font-bold text-slate-700 h-32 outline-none focus:bg-white shadow-inner" value={newInvoice.notes} onChange={e => setNewInvoice({...newInvoice, notes: e.target.value})} />
                            </div>
                        </div>
                        <div className="bg-slate-950 text-white p-10 rounded-[3.5rem] shadow-3xl space-y-6 relative overflow-hidden group/summary">
                            <div className="absolute -right-10 -bottom-10 opacity-5 group-hover/summary:scale-125 transition-transform duration-1000"><BadgeEuro size={200} /></div>
                            <div className="space-y-4 relative z-10">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{t('billing.taxable_base')}</span>
                                    <span className="text-sm font-black tracking-tight">€{totals.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Tax (IVA)</span>
                                        <select className="bg-white/10 border-none text-[10px] font-black rounded-lg p-1.5 cursor-pointer outline-none" value={newInvoice.taxRate} onChange={e => setNewInvoice({...newInvoice, taxRate: parseInt(e.target.value)})}>
                                            <option value="21">Standard 21%</option>
                                            <option value="10">Reduced 10%</option>
                                            <option value="4">S.Reduced 4%</option>
                                            <option value="0">Exempt 0%</option>
                                        </select>
                                    </div>
                                    <span className="text-sm font-black text-red-500">€{totals.taxAmount.toFixed(2)}</span>
                                </div>
                                <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 mb-1">{t('billing.total_settlement')}</span>
                                        <span className="text-4xl font-black text-white tracking-tighter leading-none">€{totals.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                                    </div>
                                    <Euro size={48} className="text-white/10" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 flex gap-4">
                        <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="flex-1 py-5 bg-slate-100 text-slate-600 font-black rounded-[2rem] hover:bg-slate-200 transition-all uppercase tracking-widest text-[10px]">{t('common.cancel')}</button>
                        <button type="submit" disabled={isSubmitting} className="flex-[2] py-5 bg-red-600 text-white font-black rounded-[2rem] hover:bg-slate-900 transition-all shadow-2xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 uppercase tracking-[0.3em] text-[10px]">
                            {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
                            {t('billing.seal_dispatch')}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Billing;