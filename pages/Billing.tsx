import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, Receipt, Wallet, ArrowUpRight, ArrowDownRight,
    Printer, Building2, MapPin, Briefcase, Share2, Trash2,
    Edit3, Send, CheckCircle2, ChevronRight,
    Users, Coins, Zap, BellRing, Camera, Sparkles, AlertCircle, FileDigit, ExternalLink,
    Banknote, FileSpreadsheet, BadgeEuro, Mail, Loader2,
    Activity, ShieldCheck, RefreshCw, Calculator
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { mockClients, mockExpenses, mockStaff, mockPayroll } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Expense, Region, InvoiceLineItem, Invoice, Client, Shift } from '../types';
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
    const [rosterShifts, setRosterShifts] = useState<Shift[]>([]);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [inv, exp, sh] = await Promise.all([
                    api.invoices.list(),
                    api.expenses.list(),
                    api.shifts.list()
                ]);
                setInvoices(inv);
                setExpenses(exp);
                setRosterShifts(sh);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        load();
    }, []);
    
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
        if (searchTerm) data = data.filter(inv => inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) || inv.number.toLowerCase().includes(searchTerm.toLowerCase()));
        return data;
    }, [invoices, selectedRegion, filterStatus, searchTerm]);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="text-[10px] font-bold uppercase tracking-[0.3em]">Synchronizing Financial Ledgers...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden">
            {/* HEADER SECTION - Standardized Layout Detail Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{t('billing.title')}</h1>
                        <div className="flex items-center gap-2 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Audited</span>
                        </div>
                    </div>
                    <div className="flex gap-6 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Building2 size={12} className="mr-1.5 text-blue-500" /> Agency Finance</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><MapPin size={12} className="mr-1.5 text-red-500" /> {selectedRegion}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Region Selector Control - FIXED ALL REGIONS */}
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer transition-all hover:border-slate-400"
                        >
                            <option value="All">{t('common.all_regions')}</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
                        <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" size={14} />
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner border border-slate-200">
                        <button onClick={() => {}} className="p-2.5 text-slate-400 hover:text-slate-600 rounded-lg transition-all"><Printer size={18} /></button>
                        <button onClick={() => {}} className="p-2.5 text-slate-400 hover:text-slate-600 rounded-lg transition-all"><Download size={18} /></button>
                    </div>

                    <button className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-slate-200 flex items-center transition-all active:scale-95">
                        <Plus size={16} className="mr-2" /> {t('billing.invoice.new')}
                    </button>
                </div>
            </div>

            {/* SUB-HEADER TABS */}
            <div className="bg-white border-b border-slate-100 px-10 flex space-x-1 overflow-x-auto no-scrollbar shrink-0">
                {['overview', 'invoices', 'expenses', 'payroll'].map(tab => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-6 py-4 text-sm font-bold capitalize transition-all border-b-2 whitespace-nowrap ${
                            activeTab === tab 
                            ? 'border-red-600 text-red-700' 
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        {t(`billing.tab.${tab}`) || tab}
                    </button>
                ))}
            </div>

            {/* MAIN CONTENT WORKSPACE */}
            <div className="flex-1 overflow-y-auto p-8 md:p-10 custom-scrollbar bg-slate-50/50">
                <div className="max-w-[1600px] mx-auto">
                    
                    {activeTab === 'overview' && (
                        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                            {/* KPI GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <StatCard title={t('billing.kpi.revenue')} value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={kpiData.profitMargin > 20} icon={Wallet} color="green" />
                                <StatCard title={t('billing.kpi.outstanding')} value={`€${kpiData.outstanding.toLocaleString()}`} trend="Receivables" trendUp={false} icon={Clock} color="orange" />
                                <StatCard title={t('billing.kpi.expenses')} value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Operational Costs" trendUp={false} icon={ArrowDownRight} color="red" />
                                <StatCard title={t('billing.kpi.net')} value={`€${kpiData.netIncome.toLocaleString()}`} trend="EBITDA" trendUp={kpiData.netIncome > 0} icon={TrendingUp} color="blue" />
                            </div>

                            {/* ANALYTICS SECTION */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                                    <div className="flex justify-between items-center mb-10">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-800 flex items-center"><Activity size={22} className="mr-2 text-red-500" /> Financial Performance</h3>
                                            <p className="text-xs text-slate-500 mt-1">Comparison of gross revenue against direct operational expenses</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Revenue</span></div>
                                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expenses</span></div>
                                        </div>
                                    </div>
                                    <div className="h-[350px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={[{name: 'Current Period', Revenue: kpiData.totalRevenue, Expenses: kpiData.totalExpenses}]}>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <Tooltip 
                                                    cursor={{fill: 'transparent'}}
                                                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} 
                                                />
                                                <Bar dataKey="Revenue" fill="#10b981" radius={[8, 8, 0, 0]} barSize={60} />
                                                <Bar dataKey="Expenses" fill="#ef4444" radius={[8, 8, 0, 0]} barSize={60} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-slate-900 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden flex flex-col group">
                                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                                        <Sparkles size={120} className="text-white" />
                                    </div>
                                    <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div> Fiscal Intelligence
                                    </h4>
                                    <div className="flex-1 space-y-6 relative z-10">
                                        <div className="p-5 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Profit Margin Analysis</p>
                                            <div className="text-3xl font-bold text-white">{kpiData.profitMargin.toFixed(1)}%</div>
                                            <p className="text-[10px] text-emerald-400 mt-2 font-medium">Above industry average for nursing care.</p>
                                        </div>
                                        <div className="p-5 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Estimated IVA Liability</p>
                                            <div className="text-3xl font-bold text-white">€{(kpiData.totalRevenue * 0.21).toLocaleString()}</div>
                                            <p className="text-[10px] text-slate-400 mt-2 font-medium">Based on 21% standard rate (ES).</p>
                                        </div>
                                    </div>
                                    <button className="mt-8 w-full bg-white text-slate-900 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95">
                                        <Calculator className="inline-block mr-2" size={16} /> Run Full Audit
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'invoices' && (
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
                            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
                                <div className="relative w-full sm:w-80 group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors" size={18} />
                                    <input 
                                        type="text" 
                                        placeholder="Search by client or invoice #..." 
                                        value={searchTerm} 
                                        onChange={e => setSearchTerm(e.target.value)} 
                                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-red-500/10 focus:border-red-500 transition-all outline-none" 
                                    />
                                </div>
                                <div className="flex gap-2">
                                    {['All', 'Paid', 'Sent', 'Overdue'].map(st => (
                                        <button 
                                            key={st} 
                                            onClick={() => setFilterStatus(st as any)}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filterStatus === st ? 'bg-slate-900 text-white shadow-md' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-400 border-b border-slate-200">
                                        <tr>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest">{t('invoice.number')}</th>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest">{t('invoice.bill_to')}</th>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest">Region</th>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest text-right">{t('invoice.total')}</th>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest">Status</th>
                                            <th className="px-8 py-5 font-bold text-[10px] uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredInvoices.map(inv => (
                                            <tr key={inv.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                                                <td className="px-8 py-5 font-bold text-slate-800 font-mono text-xs">{inv.number}</td>
                                                <td className="px-8 py-5">
                                                    <div className="font-bold text-slate-800">{inv.clientName}</div>
                                                    <div className="text-[10px] text-slate-400 mt-0.5 uppercase font-bold tracking-tighter">Due: {inv.dueDate}</div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-tighter">{inv.clientRegion}</span>
                                                </td>
                                                <td className="px-8 py-5 text-right font-bold text-slate-900 text-base">€{inv.total.toLocaleString()}</td>
                                                <td className="px-8 py-5">
                                                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-sm border ${
                                                        inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                                        inv.status === 'Overdue' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <button className="p-2 text-slate-300 hover:text-red-600 transition-colors"><Send size={18} /></button>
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
        </div>
    );
};

export default Billing;