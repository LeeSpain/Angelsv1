
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, ShieldAlert, TrendingUp, Search, MapPin, Loader2, 
    Calculator, Receipt, BadgeEuro, Banknote, PackageOpen, 
    Archive, FileCheck, ExternalLink, Filter, BarChart3,
    Lock, Calendar, History, Activity
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { Invoice, Expense, Region, FinancialPeriod } from '../types';
import { STAFF_REGIONS, displayRegion } from '../config/regions';
import DashboardPage from '../components/dashboard/DashboardPage';

const AccountantDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
    const [activeTab, setActiveTab] = useState<'overview' | 'packs' | 'audit'>('overview');

    useEffect(() => { 
        const load = async () => {
            setLoading(true);
            try {
                const [inv, exp] = await Promise.all([api.invoices.list(), api.expenses.list()]);
                setInvoices(inv);
                setExpenses(exp);
                
                // Mock periods for accountant
                setPeriods([{
                    id: '2025-01', month: 'January 2025', isLocked: true, overrides: [],
                    checklist: { invoicesValidated: true, paymentsRecorded: true, expensesSettled: true, payrollFinalized: true, vatGenerated: true, accountantPackSent: true }
                }, {
                    id: '2025-02', month: 'February 2025', isLocked: false, overrides: [],
                    checklist: { invoicesValidated: true, paymentsRecorded: true, expensesSettled: true, payrollFinalized: false, vatGenerated: false, accountantPackSent: false }
                }]);
            } finally { setLoading(false); }
        };
        load();
    }, []);

    const totals = useMemo(() => {
        const rev = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
        const exp = expenses.reduce((s, e) => s + (e.totalAmount || 0), 0);
        return { rev, exp, net: rev - exp };
    }, [invoices, expenses]);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50 text-muted-foreground">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest">Syncing Fiscal Infrastructure...</p>
        </div>
    );

    const tabClasses = (id: string) => `px-6 py-4 text-[10px] font-black uppercase tracking-widest transition-all border-b-2 ${activeTab === id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-400 hover:text-slate-600'}`;

    return (
        <DashboardPage 
            title="Fiscal Oversight" 
            subtitle="Global Auditor Command Center • Compliance Verification"
            actions={
                <div className="flex items-center gap-3">
                    <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 text-[10px] font-black uppercase tracking-widest">
                        {t('common.sample_data')}
                    </span>
                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-background border rounded-xl pl-9 pr-8 py-2 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm">
                            <option value="All">All Regions</option>
                            {STAFF_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                    <button className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:opacity-90 transition-all flex items-center gap-2 active:scale-95">
                        <Download className="h-4 w-4" /> Export Inspection File
                    </button>
                </div>
            }
        >
            <div className="flex border-b mb-8 bg-white rounded-t-3xl border-slate-200">
                <button onClick={() => setActiveTab('overview')} className={tabClasses('overview')}><Activity size={14} className="mr-2 inline" /> Control Dashboard</button>
                <button onClick={() => setActiveTab('packs')} className={tabClasses('packs')}><PackageOpen size={14} className="mr-2 inline" /> Accountant Packs</button>
                <button onClick={() => setActiveTab('audit')} className={tabClasses('audit')}><History size={14} className="mr-2 inline" /> Audit Trail</button>
            </div>

            {activeTab === 'overview' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FiscalKpi title="Total Revenue" value={`€${totals.rev.toLocaleString()}`} icon={BadgeEuro} color="text-status-active" />
                        <FiscalKpi title="OpEx Burn" value={`€${totals.exp.toLocaleString()}`} icon={Receipt} color="text-status-error" />
                        <FiscalKpi title="Net EBITDA" value={`€${totals.net.toLocaleString()}`} icon={Banknote} color="text-primary" />
                    </div>

                    <div className="bg-card border rounded-[2.5rem] shadow-sm overflow-hidden border-slate-200">
                        <div className="p-8 border-b bg-muted/30 flex justify-between items-center">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><History size={14}/> Recent Ledger Ingress</h3>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                                <input className="pl-9 pr-4 py-2 bg-white border rounded-xl text-[10px] font-black uppercase tracking-widest outline-none shadow-sm" placeholder="Search Serial Numbers..." />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-400 border-b border-slate-100 font-black text-[9px] uppercase tracking-[0.3em]">
                                    <tr>
                                        <th className="px-8 py-5">Transaction</th>
                                        <th className="px-8 py-5">Region</th>
                                        <th className="px-8 py-5 text-right">Amount</th>
                                        <th className="px-8 py-5">Status</th>
                                        <th className="px-8 py-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {invoices.slice(0, 10).map(inv => (
                                        <tr key={inv.id} className="hover:bg-slate-50/50 transition-all group">
                                            <td className="px-8 py-6 font-mono text-xs font-black text-slate-900 uppercase tracking-tighter">{inv.number}</td>
                                            <td className="px-8 py-6 text-xs font-bold text-slate-500 uppercase">{displayRegion(inv.clientRegion)}</td>
                                            <td className="px-8 py-6 text-right font-mono font-black text-slate-900">€{inv.total.toFixed(2)}</td>
                                            <td className="px-8 py-6">
                                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                                                    {inv.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary transition-all shadow-sm"><ExternalLink size={14}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'packs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-2">
                    {periods.map(p => (
                        <div key={p.id} className={`bg-white p-8 rounded-[3rem] border shadow-sm group hover:shadow-xl transition-all relative overflow-hidden ${p.isLocked ? 'border-emerald-100' : 'border-slate-200 opacity-80'}`}>
                            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Archive size={80} /></div>
                            <div className="flex items-center gap-4 mb-8">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${p.isLocked ? 'bg-emerald-600' : 'bg-slate-400'}`}>
                                    {p.isLocked ? <Lock size={20} /> : <Calculator size={20} />}
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-900 uppercase tracking-tighter text-lg leading-none">{p.month}</h4>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">{p.isLocked ? 'Immutable Records' : 'Open Period'}</p>
                                </div>
                            </div>
                            <div className="space-y-4 pt-6 border-t border-slate-50 mb-8">
                                <div className="flex justify-between items-center"><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Invoices Compiled</span><span className="text-xs font-black text-slate-800">42 Files</span></div>
                                <div className="flex justify-between items-center"><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Receipt Index</span><span className="text-xs font-black text-slate-800">128 Attachments</span></div>
                                <div className="flex justify-between items-center"><span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">VAT Status</span><span className="text-xs font-black text-emerald-600 uppercase">Balanced</span></div>
                            </div>
                            <button 
                                disabled={!p.isLocked}
                                className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-2 ${
                                    p.isLocked ? 'bg-slate-900 text-white shadow-lg hover:bg-emerald-600' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                            >
                                <Download size={14} /> Download Accountant Pack
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'audit' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm animate-in fade-in">
                    <h3 className="text-xl font-black uppercase tracking-tight mb-8">Fiscal Integrity Log</h3>
                    <div className="space-y-6 relative">
                        <div className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-slate-100" />
                        {[
                            { action: 'Period Closed', period: '2025-01', user: 'Nicola Wakeman', date: '2025-02-01' },
                            { action: 'VAT Report Exported', period: '2024-Q4', user: 'Accountant Admin', date: '2025-01-15' },
                            { action: 'Pack Generated', period: '2024-12', user: 'Nicola Wakeman', date: '2025-01-02' }
                        ].map((log, i) => (
                            <div key={i} className="flex gap-6 relative z-10">
                                <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-100 flex items-center justify-center text-primary shadow-sm"><FileCheck size={20}/></div>
                                <div>
                                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{log.action}: {log.period}</h4>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Authorized by {log.user} • {log.date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </DashboardPage>
    );
};

const FiscalKpi = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-card border rounded-[2rem] p-8 shadow-sm flex items-center gap-8 border-slate-200 hover:shadow-xl hover:border-primary/20 transition-all group">
        <div className="h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-primary/5 transition-colors">
            <Icon className={`h-8 w-8 ${color}`} />
        </div>
        <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{title}</p>
            <h3 className="text-3xl font-black tracking-tighter text-slate-900">{value}</h3>
        </div>
    </div>
);

export default AccountantDashboard;
