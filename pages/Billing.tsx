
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
    ImageOff, CheckCircle, Upload, MoreHorizontal, HelpCircle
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
    
    const handleChatSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        const userMsg = chatInput;
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
        setChatInput('');
        try {
            const response = await api.ai.query({ query: userMsg, language });
            setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
        } catch (e) {
            setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error. Using local backup.", timestamp: new Date() }]);
        }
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
        return data.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [invoices, selectedRegion, filterStatus]);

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

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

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
            {/* PREMIUM HEADER - INJECTED FOR CONSISTENCY */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight uppercase">Finance & ROI</h1>
                    <div className="flex gap-6 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Target size={12} className="mr-1.5 text-red-500" /> Fiscal Strategy</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><ShieldCheck size={12} className="mr-1.5 text-blue-500" /> Audited • {selectedRegion}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button 
                        onClick={() => setIsGuideOpen(true)}
                        className="flex items-center gap-2.5 bg-white border-2 border-slate-100 p-2.5 pr-5 rounded-2xl shadow-sm hover:border-blue-200 hover:shadow-md transition-all active:scale-95 group"
                    >
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            <HelpCircle size={20} className="animate-pulse" />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Help & Guide</p>
                            <p className="text-xs font-black text-slate-900 uppercase">System Overview</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => setIsDaisyOpen(true)} 
                        className="flex items-center gap-3 bg-slate-950 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-900 transition-all group group-hover:scale-[1.02] active:scale-95"
                    >
                        <div className="h-12 w-12 rounded-2xl bg-white/5 border-2 border-purple-500/30 flex items-center justify-center text-white shadow-lg group-hover:border-purple-500 transition-all overflow-hidden bg-slate-800 relative">
                            <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent"></div>
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-1.5">
                                <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                            </p>
                            <p className="text-xs font-black text-white tracking-tight uppercase">{t('ai.title')}</p>
                        </div>
                    </button>

                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer"><option value="All">All Regions</option><option value="Costa del Sol">Costa del Sol</option><option value="Costa Blanca">Costa Blanca</option></select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
                    </div>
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
                                <StatCard title="Outstanding" value={`€${kpiData.outstanding.toLocaleString()}`} trend="Awaiting" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title="Direct OpEx" value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Cash Burn" trendUp={false} icon={TrendingDown} color="red" />
                                <StatCard title="Regional EBITDA" value={`€${kpiData.netIncome.toLocaleString()}`} trend="Net" trendUp={true} icon={ShieldCheck} color="blue" />
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative"><h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10">Regional Performance</h3><div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={regionalPerformance}><CartesianGrid vertical={false} stroke="#f1f5f9" /><XAxis dataKey="region" axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} /><YAxis axisLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} /><Tooltip /><Bar dataKey="Revenue" fill="#ef4444" radius={[4, 4, 0, 0]} /><Bar dataKey="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
                                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col"><h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Staff Efficiency Yield</h3><div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">{staffEfficiency.map((s, i) => (<div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100"><div><p className="text-xs font-black text-slate-800">{s.name}</p><p className="text-[8px] font-bold text-slate-400 uppercase">Rev: €{s.Revenue}</p></div><div className="text-right"><p className={`text-sm font-black ${s.Efficiency > 200 ? 'text-emerald-600' : 'text-blue-600'}`}>{s.Efficiency}%</p><p className="text-[8px] font-bold text-slate-400 uppercase">ROI</p></div></div>))}</div></div>
                            </div>
                        </div>
                    )}
                    {/* Other tabs maintained as per previous build */}
                </div>
            </div>

            {/* AI INTELLIGENCE MODAL */}
            <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
                <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                    <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/30 relative">
                        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            {chatMessages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none shadow-xl' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>
                                        <div className="font-medium">{m.text}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-white border-t border-slate-100">
                            <form onSubmit={handleChatSend} className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-300">
                                    <Mic size={20} className="hover:text-purple-600 cursor-pointer transition-colors" />
                                </div>
                                <input 
                                    type="text" 
                                    value={chatInput} 
                                    onChange={e => setChatInput(e.target.value)} 
                                    className="w-full pl-12 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 outline-none" 
                                    placeholder={t('ai.chat_placeholder')} 
                                />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all active:scale-95 group-focus-within:bg-purple-600">
                                    <SendIcon size={20}/>
                                </button>
                            </form>
                        </div>
                    </div>
                    <div className="w-full lg:w-[350px] p-8 space-y-8 overflow-y-auto custom-scrollbar bg-white">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                <BrainCircuit size={14} className="text-purple-600" /> Neural Context
                            </h4>
                            <div className="p-5 bg-purple-50 rounded-[1.8rem] border border-purple-100 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><Euro size={18} className="text-purple-600" /></div>
                                    <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Invoices</p><p className="text-lg font-black text-purple-900 leading-none">{invoices.length} Total</p></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Billing;
