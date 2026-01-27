
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Calendar, Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, Receipt, Wallet, ArrowUpRight, ArrowDownRight,
    Printer, Building2, MapPin, Briefcase, Share2, Trash2,
    Edit3, Send, CheckCircle2, ChevronRight,
    Users, Coins, Zap, BellRing, Camera, Sparkles, AlertCircle, AlertTriangle, FileDigit, ExternalLink,
    Banknote, FileSpreadsheet, BadgeEuro, Mail, Loader2,
    Activity, ShieldCheck, RefreshCw, Calculator, Trash,
    ChevronDown, Euro, Target, Bot, Mic, Send as SendIcon, BrainCircuit, Wand2,
    LayoutList, History, Building, Check,
    ImageOff, CheckCircle, Upload, MoreHorizontal, HelpCircle, Compass, Info, BookOpen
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
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    // LIVE DATA
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);

    // MODALS
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);

    useEffect(() => { 
        const storedName = localStorage.getItem('aiName') || 'Daisy';
        const storedAvatar = localStorage.getItem('aiAvatar') || '';
        setAiName(storedName);
        setAiAvatar(storedAvatar);
        loadData(); 
    }, []);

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
        if (searchTerm) data = data.filter(inv => inv.number.includes(searchTerm) || inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase()));
        return data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [invoices, selectedRegion, filterStatus, searchTerm]);

    const filteredExpenses = useMemo(() => {
        let data = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        if (searchTerm) data = data.filter(e => e.description.toLowerCase().includes(searchTerm.toLowerCase()));
        return data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [expenses, selectedRegion, searchTerm]);

    const payrollData = useMemo(() => {
        return staff.map(s => {
            const staffShifts = shifts.filter(sh => sh.staffId === s.id && sh.status === 'Confirmed');
            const totalHours = staffShifts.reduce((acc, curr) => {
                const start = new Date(`1970-01-01T${curr.startTime}:00`);
                const end = new Date(`1970-01-01T${curr.endTime}:00`);
                return acc + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            }, 0);
            const rate = s.hourlyRate || 18.50;
            const gross = totalHours * rate;
            const irpf = gross * 0.15;
            const ss = gross * 0.06;
            const net = gross - irpf - ss;
            return { ...s, totalHours, gross, irpf, ss, net };
        });
    }, [staff, shifts]);

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 font-sans overflow-hidden">
            
            {/* PREMIUM COMMAND HEADER */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Fiscal Engine</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • Settlement & Yield
                        </span>
                        <button onClick={() => setIsGuideOpen(true)} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group">
                            <Info size={12} className="group-hover:rotate-12 transition-transform" />
                            Complete Overview
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <button 
                        onClick={() => setIsDaisyOpen(true)} 
                        className="flex items-center gap-3 bg-slate-900 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-800 transition-all group group-hover:scale-[1.02] active:scale-95"
                    >
                        <div className="h-10 w-10 rounded-2xl bg-white/5 border border-purple-500/30 flex items-center justify-center overflow-hidden">
                            <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                                <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                            </p>
                            <p className="text-xs font-black text-white tracking-tight uppercase">Analyze Margins</p>
                        </div>
                    </button>

                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
                    </div>
                </div>
            </div>

            <div className="bg-white border-b border-slate-100 px-10 flex overflow-x-auto no-scrollbar shrink-0">
                {[{ id: 'roi', label: 'Performance Matrix', icon: Activity }, { id: 'invoices', label: 'Income Registry', icon: BadgeEuro }, { id: 'expenses', label: 'OpEx Vault', icon: Receipt }, { id: 'payroll', label: 'Payroll Engine', icon: Banknote }].map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${activeTab === tab.id ? 'border-red-600 text-red-600 bg-red-50/30' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><tab.icon size={14} /> {tab.label}</button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-slate-50/50">
                <div className="max-w-[1600px] mx-auto space-y-10 pb-24">
                    {activeTab === 'roi' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <StatCard title="Realized Revenue" value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                                <StatCard title="Receivables" value={`€${kpiData.outstanding.toLocaleString()}`} trend="Maturity Pending" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title="Direct OpEx" value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Regional Burn" trendUp={false} icon={TrendingDown} color="red" />
                                <StatCard title="EBITDA" value={`€${kpiData.netIncome.toLocaleString()}`} trend="Verified" trendUp={true} icon={ShieldCheck} color="blue" />
                            </div>
                            
                            <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><Activity size={180} /></div>
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10 flex items-center gap-3">
                                    <Activity size={18} className="text-red-500" /> Yield Analysis Matrix
                                </h3>
                                <div className="h-[350px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            { name: 'Jan', rev: 4000, exp: 2400 },
                                            { name: 'Feb', rev: 3000, exp: 1398 },
                                            { name: 'Mar', rev: 2000, exp: 9800 },
                                            { name: 'Apr', rev: 2780, exp: 3908 },
                                            { name: 'May', rev: 1890, exp: 4800 },
                                            { name: 'Jun', rev: 2390, exp: 3800 },
                                        ]}>
                                            <defs>
                                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                                <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                                            </defs>
                                            <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                            <YAxis axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                            <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)' }} />
                                            <Area type="monotone" dataKey="rev" stroke="#10b981" strokeWidth={3} fill="url(#colorRev)" />
                                            <Area type="monotone" dataKey="exp" stroke="#ef4444" strokeWidth={3} fill="url(#colorExp)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'invoices' && (
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                             <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div className="relative group w-80">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <input type="text" placeholder="Search invoices..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-red-500/5 outline-none transition-all shadow-inner" />
                                </div>
                                <button onClick={() => setIsInvoiceModalOpen(true)} className="bg-red-600 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all shadow-xl shadow-red-100">
                                    <Plus size={16} /> Create Invoice
                                </button>
                            </div>
                            <table className="w-full text-left text-sm font-sans">
                                <thead className="bg-slate-50 text-slate-400 border-b">
                                    <tr>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Serial Number</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Patient Identity</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest text-right">Settlement</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Maturity Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInvoices.map(inv => (
                                        <tr key={inv.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                                            <td className="px-10 py-6 font-black text-slate-800 tracking-tight">{inv.number}</td>
                                            <td className="px-10 py-6 text-slate-500 font-bold">{inv.clientName}</td>
                                            <td className="px-10 py-6 text-right font-mono font-black text-slate-900">€{inv.total.toFixed(2)}</td>
                                            <td className="px-10 py-6">
                                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border tracking-widest shadow-sm ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{inv.status}</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredInvoices.length === 0 && (
                                        <tr><td colSpan={4} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-[10px]">No invoice records found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'expenses' && (
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                             <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div className="relative group w-80">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <input type="text" placeholder="Search Opex records..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-red-500/5 outline-none transition-all shadow-inner" />
                                </div>
                                <div className="flex gap-4">
                                    <button className="bg-slate-950 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all shadow-xl">
                                        <Camera size={16} /> AI Scan Receipt
                                    </button>
                                    <button onClick={() => setIsExpenseModalOpen(true)} className="bg-white border border-slate-200 text-slate-900 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 active:scale-95 transition-all shadow-sm hover:bg-slate-50">
                                        <Plus size={16} /> Manual Registry
                                    </button>
                                </div>
                            </div>
                            <table className="w-full text-left text-sm font-sans">
                                <thead className="bg-slate-50 text-slate-400 border-b">
                                    <tr>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Entry Date</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Descriptor</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Regulatory Category</th>
                                        <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest text-right">Debit Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredExpenses.map(ex => (
                                        <tr key={ex.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                                            <td className="px-10 py-6 font-bold text-slate-400">{new Date(ex.date).toLocaleDateString()}</td>
                                            <td className="px-10 py-6 font-black text-slate-800 tracking-tight uppercase">{ex.description}</td>
                                            <td className="px-10 py-6"><span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-black uppercase tracking-tighter border border-slate-200">{ex.category}</span></td>
                                            <td className="px-10 py-6 text-right font-mono font-black text-red-600">€{ex.amount.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {filteredExpenses.length === 0 && (
                                        <tr><td colSpan={4} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-[10px]">No expenditure records found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'payroll' && (
                        <div className="space-y-10 animate-in slide-in-from-bottom-2">
                             <div className="bg-slate-900 p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Banknote size={200} /></div>
                                <div className="relative z-10 flex flex-col md:flex-row justify-between items-end gap-8">
                                    <div className="space-y-4">
                                        <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em]">Settlement Cycle</h3>
                                        <p className="text-5xl font-black tracking-tighter leading-none">Monthly Payroll <br/><span className="text-slate-500 italic font-serif lowercase">of</span> March 2025</p>
                                        <p className="text-slate-400 text-sm font-medium max-w-xl">Gross earnings are automatically calculated based on confirmed clinical shifts and agreed professional hourly rates.</p>
                                    </div>
                                    <button onClick={() => setIsPayrollModalOpen(true)} className="bg-white text-slate-950 px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all hover:bg-red-600 hover:text-white flex items-center gap-3">
                                        <RefreshCw size={18} /> Initiate Final Disbursement
                                    </button>
                                </div>
                             </div>

                             <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
                                <table className="w-full text-left text-sm font-sans">
                                    <thead className="bg-slate-50 text-slate-400 border-b">
                                        <tr>
                                            <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Clinical Professional</th>
                                            <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Confirmed Hours</th>
                                            <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Gross Earnings</th>
                                            <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest">Withholding (IRPF)</th>
                                            <th className="px-10 py-5 font-black text-[10px] uppercase tracking-widest text-right">Net Disbursement</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {payrollData.map(p => (
                                            <tr key={p.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                                                <td className="px-10 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-xs">{p.firstName[0]}</div>
                                                        <div>
                                                            <p className="font-black text-slate-800 uppercase tracking-tight">{p.firstName} {p.lastName}</p>
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.role}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-6 font-bold text-slate-500">{p.totalHours.toFixed(1)} hrs</td>
                                                <td className="px-10 py-6 font-black text-slate-900 tracking-tight">€{p.gross.toLocaleString()}</td>
                                                <td className="px-10 py-6 text-red-500 font-bold">-€{p.irpf.toLocaleString()}</td>
                                                <td className="px-10 py-6 text-right font-mono font-black text-emerald-600 text-lg">€{p.net.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                             </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ADD INVOICE MODAL */}
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="New Professional Ledger" size="lg">
                <div className="space-y-8 py-4">
                    <div className="bg-slate-950 p-8 rounded-[2rem] text-white flex justify-between items-center relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform"><BadgeEuro size={120} /></div>
                        <div className="relative z-10">
                            <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-2">Invoice Auto-Generation</h4>
                            <p className="text-xl font-black tracking-tight">Manual Overwrite Active</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Debtor Patient</label>
                            <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 text-sm font-black text-slate-800 outline-none focus:border-red-500 transition-all shadow-inner">
                                {clients.map(c => <option key={c.id}>{c.firstName} {c.lastName}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Serial Number</label>
                            <input type="text" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-mono font-bold tracking-widest shadow-inner" defaultValue="ANC-2025-042" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ledger Period</label>
                        <div className="grid grid-cols-2 gap-4">
                            <input type="date" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold" />
                            <input type="date" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold" />
                        </div>
                    </div>
                    <button className="w-full bg-red-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center gap-3">
                        <Save size={18} /> Seal & Dispatch Invoice
                    </button>
                </div>
            </Modal>

            {/* ADD EXPENSE MODAL */}
            <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title="Register Expenditure">
                <div className="space-y-8 py-4">
                    <div className="bg-rose-50 border border-rose-100 p-6 rounded-[2rem] flex items-center gap-6">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-rose-500 shadow-sm"><Camera size={32} /></div>
                        <div>
                            <h4 className="font-black text-rose-900 uppercase tracking-tight">AI Receipt Extraction</h4>
                            <p className="text-[10px] text-rose-700 font-bold uppercase tracking-widest mt-1">Select an image to auto-populate the ledger</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descriptor</label>
                        <input type="text" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold text-slate-800 outline-none focus:border-red-500 shadow-inner" placeholder="e.g. Medical Supplies - PPE" />
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Debit Amount (€)</label>
                            <input type="number" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-black text-slate-800 outline-none focus:border-red-500 shadow-inner" placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Regulatory Category</label>
                            <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 font-bold shadow-inner outline-none">
                                <option>Medical Supplies</option>
                                <option>Travel & Logistics</option>
                                <option>HR & Recruitment</option>
                                <option>System Infrastructure</option>
                            </select>
                        </div>
                    </div>
                    <button className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-rose-600 transition-all active:scale-95">Commit to Corporate Ledger</button>
                </div>
            </Modal>

            {/* PAYROLL MODAL */}
            <Modal isOpen={isPayrollModalOpen} onClose={() => setIsPayrollModalOpen(false)} title="Disbursement Authorization">
                <div className="space-y-8 py-4">
                    <div className="text-center space-y-4">
                        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-inner border border-emerald-200"><ShieldCheck size={40}/></div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Authorize Payroll</h3>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed">Proceeding will generate formal Spanish Nóminas and trigger bulk SEPA instructions for the current fiscal cycle.</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gross Disbursement</span><span className="font-black text-slate-900">€{payrollData.reduce((acc,p)=>acc+p.gross, 0).toLocaleString()}</span></div>
                        <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Net Paid</span><span className="font-black text-emerald-600 text-xl tracking-tighter">€{payrollData.reduce((acc,p)=>acc+p.net, 0).toLocaleString()}</span></div>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                        {/* Fix: Added missing AlertTriangle import above and using it here */}
                        <AlertTriangle className="text-amber-600 shrink-0" size={20} />
                        <p className="text-[10px] text-amber-700 font-bold leading-relaxed uppercase tracking-tight">Warning: This action marks all involved shifts as 'PAID' and locks the monthly ledger. Ensure all hours are verified by regional lead nurses.</p>
                    </div>
                    <button className="w-full bg-slate-950 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-emerald-600 transition-all active:scale-95">Seal Cycle & Initiate SEPA</button>
                </div>
            </Modal>
            
            {/* GUIDE MODAL */}
            <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="Fiscal Intelligence Overview" size="lg">
                <div className="space-y-10 py-6">
                    <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Target size={120} /></div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Fiscal Mandate</h3>
                            <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">Capital Flow <br/><span className="text-red-600 italic font-serif lowercase">and</span> Operational ROI.</h4>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium">This module serves as the primary financial ledger for the agency, synchronizing patient invoicing with staff payroll and regional expenditure.</p>
                        </div>
                    </div>
                    <div className="space-y-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2"><LayoutList size={14} className="text-red-500" /> Financial Workflow Guide</h3>
                        <div className="space-y-4">
                            {[
                                { step: "01", title: "Monitor Performance Matrix", desc: "Audit the Performance tab daily to ensure EBITDA margins remain stable across all regions.", icon: Activity, color: "text-emerald-600 bg-emerald-50" },
                                { step: "02", title: "Verify Income Settlement", desc: "Cross-check 'Income Registry' for overdue patient invoices. Use the Seal & Dispatch tool for new billing cycles.", icon: BadgeEuro, color: "text-blue-600 bg-blue-50" },
                                { step: "03", title: "Manage OpEx Registry", desc: "Audit regional expenses. Use AI Scanning to automatically extract and verify tax data from medical supply receipts.", icon: Receipt, color: "text-purple-600 bg-purple-50" },
                                { step: "04", title: "Synchronize Payroll", desc: "Monthly, verify staff hourly settlement logic against confirmed clinical rota hours before final disbursement.", icon: Banknote, color: "text-red-600 bg-red-50" }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm transition-all group-hover:scale-110 ${item.color}`}><item.icon size={20} /></div>
                                        {idx < 3 && <div className="w-0.5 h-12 bg-slate-100 my-2" />}
                                    </div>
                                    <div className="pt-1">
                                        <div className="flex items-center gap-3 mb-1.5"><span className="text-[10px] font-black text-slate-300 font-mono">PHASE_{item.step}</span><h5 className="font-black text-slate-900 uppercase tracking-tight text-base">{item.title}</h5></div>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Billing;
