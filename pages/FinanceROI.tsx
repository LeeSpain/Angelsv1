
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Banknote, CreditCard, Landmark, Calculator, BadgeEuro, 
    Receipt, History, LockKeyhole, PackageOpen, Download, 
    Activity, TrendingUp, TrendingDown, Search, Filter, 
    Loader2, PieChart, BarChart3, Save, ExternalLink,
    // Fix: Added missing Target and MessageSquare icons
    CheckCircle2, AlertTriangle, Clock, MapPin, Plus, 
    ArrowRight, UserCheck, ShieldCheck, ChevronRight,
    Users, Briefcase, FileText, Globe, Gavel, Building2,
    Check, X, FileDigit, Target, MessageSquare
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { api } from '../services/api';
import { 
    Invoice, Expense, FinancialPeriod, Supplier, 
    CustomerAccount, Region, PayrollEntry, VatSummary 
} from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import DashboardPage from '../components/dashboard/DashboardPage';
import Modal from '../components/Modal';

type FinanceTab = 'overview' | 'income' | 'expenses' | 'payroll' | 'vat' | 'reports' | 'accountant' | 'month_close';

const FinanceROI: React.FC = () => {
    const { t, language } = useLanguage();
    const { role, can } = usePermissions();
    const [activeTab, setActiveTab] = useState<FinanceTab>('overview');
    const [loading, setLoading] = useState(true);
    
    // Data States
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [accounts, setAccounts] = useState<CustomerAccount[]>([]);
    
    // UI Local State
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [invoiceFilter, setInvoiceFilter] = useState<'All' | 'Paid' | 'Sent' | 'Overdue'>('All');

    useEffect(() => { loadAllFinanceData(); }, []);

    const loadAllFinanceData = async () => {
        setLoading(true);
        try {
            const [inv, exp, per, sup, acc] = await Promise.all([
                api.invoices.list(),
                api.expenses.list(),
                api.finance.getPeriods(),
                api.suppliers.list(),
                api.finance.getAccounts()
            ]);
            setInvoices(inv);
            setExpenses(exp);
            setPeriods(per);
            setSuppliers(sup);
            setAccounts(acc as CustomerAccount[]);
        } finally { setLoading(false); }
    };

    const totals = useMemo(() => {
        const rev = invoices.filter(i => i.status === 'Paid').reduce((s,i)=>s+i.total, 0);
        const exp = expenses.filter(e => e.status === 'Paid').reduce((s,e)=>s+e.totalAmount, 0);
        const outstanding = invoices.filter(i => i.status !== 'Paid').reduce((s,i)=>s+i.total, 0);
        const vatCollected = invoices.filter(i => i.status === 'Paid').reduce((s,i)=>s+(i.taxAmount||0), 0);
        const vatPaid = expenses.filter(e => e.status === 'Paid').reduce((s,e)=>s+(e.taxAmount||0), 0);

        return { rev, exp, net: rev - exp, outstanding, vatCollected, vatPaid, netVat: vatCollected - vatPaid };
    }, [invoices, expenses]);

    const tabClasses = (id: FinanceTab) => `px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 whitespace-nowrap flex items-center gap-2 ${activeTab === id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`;

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Fiscal Ledgers...</p>
        </div>
    );

    return (
        <DashboardPage 
            title="Finance & ROI" 
            subtitle="Corporate Yield • Regional Profitability • Fiscal Governance"
            actions={
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 text-[10px] font-black uppercase tracking-widest">
                        {t('common.sample_data')}
                    </span>
                    <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:bg-primary transition-all flex items-center gap-2 active:scale-95">
                        <Plus size={16} /> New Transaction
                    </button>
                    <button onClick={loadAllFinanceData} className="bg-white border text-slate-400 p-2.5 rounded-xl hover:text-primary transition-all shadow-sm">
                        <History size={18} />
                    </button>
                </div>
            }
        >
            <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-2xl overflow-hidden min-h-[750px] flex flex-col">
                {/* SUB NAVIGATION */}
                <div className="flex border-b overflow-x-auto no-scrollbar bg-slate-50/50">
                    <button onClick={() => setActiveTab('overview')} className={tabClasses('overview')}>Summary</button>
                    <button onClick={() => setActiveTab('income')} className={tabClasses('income')}>Income</button>
                    <button onClick={() => setActiveTab('expenses')} className={tabClasses('expenses')}>Expenses</button>
                    <button onClick={() => setActiveTab('payroll')} className={tabClasses('payroll')}>Payroll Outputs</button>
                    <button onClick={() => setActiveTab('vat')} className={tabClasses('vat')}>VAT/IVA</button>
                    <button onClick={() => setActiveTab('reports')} className={tabClasses('reports')}>ROI & Reports</button>
                    <button onClick={() => setActiveTab('accountant')} className={tabClasses('accountant')}>Handover</button>
                    <button onClick={() => setActiveTab('month_close')} className={tabClasses('month_close')}>Month Close</button>
                </div>

                <div className="flex-1 p-8 lg:p-12 overflow-y-auto custom-scrollbar bg-white">
                    
                    {activeTab === 'overview' && (
                        <div className="space-y-12 animate-in fade-in duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <FinanceStat label="Realized Revenue" value={`€${totals.rev.toLocaleString()}`} icon={TrendingUp} color="text-emerald-600" />
                                <FinanceStat label="Total Expenditure" value={`€${totals.exp.toLocaleString()}`} icon={TrendingDown} color="text-rose-600" />
                                <FinanceStat label="Accounts Receivable" value={`€${totals.outstanding.toLocaleString()}`} icon={Clock} color="text-amber-600" />
                                <div className="bg-slate-900 rounded-[2rem] p-8 text-white flex flex-col justify-between shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform"><Activity size={80}/></div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-50 relative z-10">Monthly ROI Margin</p>
                                    <p className="text-4xl font-black tracking-tighter relative z-10">{((totals.net/(totals.rev||1))*100).toFixed(1)}%</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                <ChartPanel title="Fiscal Yield Trend">
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={[{n:'Jan',r:4000,e:2400},{n:'Feb',r:3000,e:1398},{n:'Mar',r:5000,e:3800}]}>
                                                <defs>
                                                    <linearGradient id="colRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                                </defs>
                                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                                <XAxis dataKey="n" axisLine={false} tickLine={false} tick={{fontSize:10, fontWeight:'bold', fill:'#94a3b8'}} />
                                                <Tooltip contentStyle={{borderRadius:'1rem', border:'none', boxShadow:'0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                                <Area type="monotone" dataKey="r" stroke="#10b981" fill="url(#colRev)" strokeWidth={3} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </ChartPanel>

                                <div className="bg-slate-50 rounded-[2.5rem] p-10 border border-slate-100 flex flex-col justify-between group hover:shadow-xl transition-all">
                                    <div>
                                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-8 flex items-center gap-3">
                                            <AlertTriangle size={18} className="text-amber-500" /> Aging Exposure
                                        </h3>
                                        <div className="space-y-6">
                                            <AgingProgress label="Current (0-30d)" value={totals.outstanding * 0.7} total={totals.outstanding} color="bg-emerald-500" />
                                            <AgingProgress label="Due (30-60d)" value={totals.outstanding * 0.2} total={totals.outstanding} color="bg-amber-500" />
                                            <AgingProgress label="Overdue (60d+)" value={totals.outstanding * 0.1} total={totals.outstanding} color="bg-rose-500" />
                                        </div>
                                    </div>
                                    <button className="w-full mt-10 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-primary transition-all">Run Receivables Report</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'income' && (
                        <div className="space-y-8 animate-in fade-in duration-500">
                            <div className="flex justify-between items-center bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                                <div className="flex p-1 bg-white rounded-xl border">
                                    {['All', 'Sent', 'Overdue', 'Paid'].map(f => (
                                        <button key={f} onClick={()=>setInvoiceFilter(f as any)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${invoiceFilter === f ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>{f}</button>
                                    ))}
                                </div>
                                <div className="relative w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                    <input className="w-full pl-10 pr-4 py-2 bg-white border rounded-xl text-xs font-bold outline-none" placeholder="Search Invoices..." />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b pb-4">
                                        <tr>
                                            <th className="pb-4 px-2">Serial / Patient</th>
                                            <th className="pb-4">Region</th>
                                            <th className="pb-4 text-right">Settlement</th>
                                            <th className="pb-4">Maturity</th>
                                            <th className="pb-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {invoices.map(inv => (
                                            <tr key={inv.id} className="hover:bg-slate-50/50 transition-all group">
                                                <td className="py-6 px-2">
                                                    <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{inv.number}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{inv.clientName}</p>
                                                </td>
                                                <td className="py-6">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase">{inv.clientRegion}</span>
                                                </td>
                                                <td className="py-6 text-right font-mono font-black text-slate-900">€{inv.total.toLocaleString()}</td>
                                                <td className="py-6">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                                                        inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                                                        inv.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                                    }`}>{inv.status}</span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary transition-all shadow-sm opacity-0 group-hover:opacity-100"><ExternalLink size={14}/></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'expenses' && (
                        <div className="space-y-8 animate-in fade-in duration-500">
                             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 space-y-6">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2"><Receipt size={14}/> Recent OpEx Log</h3>
                                    <div className="overflow-x-auto bg-white border border-slate-100 rounded-[2.5rem] shadow-sm">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 border-b">
                                                <tr>
                                                    <th className="p-6">Identifier / Vendor</th>
                                                    <th className="p-6 text-right">Amount</th>
                                                    <th className="p-6">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-50">
                                                {expenses.map(exp => (
                                                    <tr key={exp.id} className="hover:bg-slate-50/50 transition-all">
                                                        <td className="p-6">
                                                            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{exp.description}</p>
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{exp.supplierName} • {exp.category}</p>
                                                        </td>
                                                        <td className="p-6 text-right font-mono font-black text-slate-900">€{exp.totalAmount.toLocaleString()}</td>
                                                        <td className="p-6">
                                                            <span className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                                                                exp.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                                                            }`}>{exp.status}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="space-y-8">
                                    <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:rotate-12 transition-transform"><Building2 size={80}/></div>
                                        <h3 className="text-xs font-black text-primary uppercase tracking-[0.3em] mb-8">Regional Suppliers</h3>
                                        <div className="space-y-4">
                                            {suppliers.slice(0,3).map(sup => (
                                                <div key={sup.id} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest">{sup.name}</span>
                                                    <ChevronRight size={14} className="text-slate-600" />
                                                </div>
                                            ))}
                                        </div>
                                        <button className="w-full mt-10 py-4 bg-primary text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Register New Vendor</button>
                                    </div>
                                </div>
                             </div>
                        </div>
                    )}

                    {activeTab === 'payroll' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                             <div className="bg-slate-950 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-10">
                                <div className="absolute top-0 right-0 p-10 opacity-5"><Banknote size={200}/></div>
                                <div className="space-y-4 relative z-10">
                                    <h3 className="text-4xl font-black uppercase tracking-tighter">Payroll Readiness</h3>
                                    <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-xl">Synchronizing clinical roster data with financial payout liabilities. Confirmed visits are eligible for settlement.</p>
                                    <div className="flex items-center gap-6 pt-4">
                                        <div><p className="text-2xl font-black text-emerald-400">142h</p><p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Confirmed</p></div>
                                        <div className="w-px h-10 bg-white/10" />
                                        <div><p className="text-2xl font-black text-amber-400">18h</p><p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">In Review</p></div>
                                    </div>
                                </div>
                                <button className="bg-primary text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-white hover:text-slate-900 transition-all active:scale-95 shrink-0 relative z-10">Generate Payroll Pack</button>
                             </div>

                             <DetailCard title="Regional Liability Breakdown">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <PayrollItem label="Almería" value="€18,400" sub="12 Staff" />
                                    <PayrollItem label="Alicante" value="€12,100" sub="8 Staff" />
                                    <PayrollItem label="Murcia" value="€4,200" sub="3 Staff" />
                                    <PayrollItem label="Autónomo Payouts" value="€9,850" sub="6 Partners" isSpecial />
                                </div>
                             </DetailCard>
                        </div>
                    )}

                    {activeTab === 'vat' && (
                        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
                            <div className="text-center space-y-2">
                                <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-600 mx-auto mb-6 shadow-inner border border-indigo-100"><Calculator size={32}/></div>
                                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">VAT/IVA Position Matrix</h2>
                                <p className="text-slate-500 font-medium">Aggregated clinical tax collection vs operational input credits.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">VAT Collected (Output)</p>
                                    <p className="text-3xl font-black text-slate-900">€{totals.vatCollected.toLocaleString()}</p>
                                </div>
                                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">VAT Paid (Input)</p>
                                    <p className="text-3xl font-black text-slate-900">€{totals.vatPaid.toLocaleString()}</p>
                                </div>
                                <div className="p-10 bg-indigo-600 rounded-[3rem] text-white shadow-2xl shadow-indigo-100 text-center flex flex-col justify-center">
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">Net Position</p>
                                    <p className="text-4xl font-black tracking-tighter">€{totals.netVat.toLocaleString()}</p>
                                    <p className="text-[8px] font-bold uppercase mt-4 tracking-widest">Period: 2025-Q1</p>
                                </div>
                            </div>

                            <div className="bg-white border-2 border-dashed border-slate-200 rounded-[3rem] p-10 flex flex-col items-center justify-center text-center group hover:border-indigo-400 transition-all cursor-pointer">
                                <Download size={40} className="text-slate-300 mb-6 group-hover:text-indigo-600 transition-colors" />
                                <h4 className="text-lg font-black uppercase tracking-tight text-slate-900">Generate Hacienda Export</h4>
                                <p className="text-xs text-slate-500 max-w-xs mt-2">Download a structured XML file for Modelo 303 submission.</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'reports' && (
                        <div className="space-y-10 animate-in fade-in duration-500">
                             <div className="flex justify-between items-end border-b border-slate-100 pb-8">
                                <div>
                                    <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-900 leading-none">Fiscal Intelligence Reports</h3>
                                    <p className="text-slate-500 font-medium text-lg mt-3">High-fidelity analysis of operational yield across Southern Spain.</p>
                                </div>
                                <div className="flex gap-4">
                                    <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg">Download PDF</button>
                                    <button className="px-6 py-3 bg-white border rounded-2xl font-black uppercase text-[10px]">Filter Period</button>
                                </div>
                             </div>

                             <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                <div className="bg-white border border-slate-100 p-10 rounded-[3rem] shadow-sm">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Regional Profit Split</h4>
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={[{n:'Almería',v:4200},{n:'Alicante',v:3100},{n:'Murcia',v:1200}]}>
                                                <XAxis dataKey="n" axisLine={false} tickLine={false} tick={{fontSize:10, fontWeight:'bold'}} />
                                                <Tooltip cursor={{fill:'#f8fafc'}} contentStyle={{borderRadius:'1rem', border:'none', boxShadow:'0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                                                <Bar dataKey="v" radius={[10, 10, 0, 0]}>
                                                    {[0,1,2].map((_, i) => <Cell key={i} fill={['#C93B2C','#3b82f6','#10b981'][i]} />)}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-slate-900 p-10 rounded-[3rem] text-white flex flex-col justify-between group overflow-hidden relative shadow-2xl">
                                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Target size={120} /></div>
                                    <div>
                                        <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-6">Service Type Performance</h4>
                                        <div className="space-y-6">
                                            <PerformanceRow label="Live-in Care" val="44%" />
                                            <PerformanceRow label="Night Care" val="32%" />
                                            <PerformanceRow label="Nursing" val="18%" />
                                            <PerformanceRow label="Home Visits" val="6%" />
                                        </div>
                                    </div>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase mt-10">Yield calculated by EBITDA per visit-hour.</p>
                                </div>
                             </div>
                        </div>
                    )}

                    {activeTab === 'accountant' && (
                        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
                            <div className="bg-slate-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 opacity-10"><PackageOpen size={160}/></div>
                                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
                                    <div className="space-y-4">
                                        <h3 className="text-4xl font-black uppercase tracking-tighter">Accountant Audit Pack</h3>
                                        <p className="text-slate-400 font-medium text-lg leading-relaxed max-w-xl">Compile all clinical ledgers, expense receipts, and payroll reports into a unified immutable bundle for period: <strong>{periods.find(p=>!p.isLocked)?.month || 'Active'}</strong>.</p>
                                        <div className="flex items-center gap-4 pt-4">
                                            <span className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10"><Check size={14} className="text-emerald-400" /> VAT Summary Ready</span>
                                            <span className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10"><Check size={14} className="text-emerald-400" /> Receipts Zip Ready</span>
                                        </div>
                                    </div>
                                    <button className="bg-primary text-white w-full md:w-auto px-12 py-6 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-white hover:text-slate-900 transition-all active:scale-95 shrink-0">Compile & Dispatch</button>
                                </div>
                            </div>
                            <DetailCard title="Accountant Notes & Feedback Loop">
                                <div className="p-20 text-center flex flex-col items-center opacity-30">
                                    <MessageSquare size={64} strokeWidth={1} />
                                    <p className="text-xs font-black uppercase tracking-[0.3em] mt-6">No communication recorded for this period</p>
                                </div>
                            </DetailCard>
                        </div>
                    )}

                    {activeTab === 'month_close' && (
                        <div className="max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white border-2 border-slate-100 rounded-[3rem] p-12 shadow-2xl space-y-12">
                                <div className="text-center space-y-2">
                                    <div className="w-20 h-20 bg-slate-950 rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-xl"><LockKeyhole size={32}/></div>
                                    <h2 className="text-3xl font-black uppercase tracking-tighter">Period Settlement Protocol</h2>
                                    <p className="text-slate-500 font-medium">Finalize and seal all ledger entries for the active operational period.</p>
                                </div>
                                <div className="space-y-3">
                                    <ProtocolStep label="All clinical visit hours confirmed" done />
                                    <ProtocolStep label="Customer invoices reconciled with bank" done />
                                    <ProtocolStep label="Expense ledger approved & settled" done />
                                    <ProtocolStep label="VAT collected/paid summary generated" />
                                    <ProtocolStep label="Accountant pack dispatch verified" />
                                </div>
                                <div className="pt-10 border-t border-slate-50">
                                    <button className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.3em] text-xs shadow-2xl hover:bg-red-600 transition-all active:scale-98">Lock Ledger & Archive Period</button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </DashboardPage>
    );
};

// --- INTERNAL HELPERS ---
const FinanceStat = ({ label, value, icon: Icon, color }: any) => (
    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
        <div className="flex justify-between items-start mb-6">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</p>
            <div className={`p-2 rounded-xl bg-slate-50 ${color} group-hover:scale-110 transition-transform`}><Icon size={18} /></div>
        </div>
        <p className={`text-3xl font-black tracking-tighter ${color}`}>{value}</p>
    </div>
);

const ChartPanel = ({ title, children }: any) => (
    <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-sm hover:shadow-xl transition-all">
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 mb-10 flex items-center gap-3">
            <Activity size={18} className="text-primary" /> {title}
        </h3>
        {children}
    </div>
);

const AgingProgress = ({ label, value, total, color }: any) => (
    <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="text-slate-400">{label}</span>
            <span className="text-slate-800">€{value.toLocaleString()}</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${(value/total)*100}%` }} />
        </div>
    </div>
);

const DetailCard = ({ title, children }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm space-y-8">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-50 pb-6">{title}</h3>
        {children}
    </div>
);

const PayrollItem = ({ label, value, sub, isSpecial }: any) => (
    <div className={`p-6 rounded-[2rem] border transition-all ${isSpecial ? 'bg-slate-900 text-white border-slate-800' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md'}`}>
        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isSpecial ? 'text-primary' : 'text-slate-400'}`}>{label}</p>
        <p className="text-2xl font-black tracking-tighter">{value}</p>
        <p className={`text-[9px] font-bold uppercase mt-2 ${isSpecial ? 'text-slate-500' : 'text-slate-400'}`}>{sub}</p>
    </div>
);

const PerformanceRow = ({ label, val }: any) => (
    <div className="flex justify-between items-center py-4 border-b border-white/5 last:border-0 group cursor-default">
        <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{label}</span>
        <span className="text-lg font-black text-white group-hover:text-primary transition-colors">{val}</span>
    </div>
);

const ProtocolStep = ({ label, done }: { label: string, done?: boolean }) => (
    <div className={`p-6 rounded-[2rem] border-2 transition-all flex items-center justify-between ${done ? 'bg-emerald-50/50 border-emerald-100 opacity-60' : 'bg-white border-slate-100 shadow-md group hover:border-primary/20'}`}>
        <span className={`text-xs font-black uppercase tracking-tight ${done ? 'text-emerald-700' : 'text-slate-900'}`}>{label}</span>
        {done ? <CheckCircle2 size={20} className="text-emerald-500" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-200" />}
    </div>
);

export default FinanceROI;
