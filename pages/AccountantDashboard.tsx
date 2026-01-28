
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, ShieldAlert, TrendingUp, Search, MapPin, Loader2, 
    Calculator, Receipt, BadgeEuro, Banknote
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { Invoice, Expense, Region } from '../types';
import DashboardPage from '../components/dashboard/DashboardPage';

const AccountantDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);

    useEffect(() => { 
        const load = async () => {
            setLoading(true);
            try {
                const [inv, exp] = await Promise.all([api.invoices.list(), api.expenses.list()]);
                setInvoices(inv);
                setExpenses(exp);
            } finally { setLoading(false); }
        };
        load();
    }, []);

    const totals = useMemo(() => {
        const rev = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
        const exp = expenses.reduce((s, e) => s + e.amount, 0);
        return { rev, exp, net: rev - exp };
    }, [invoices, expenses]);

    if (loading) return <div className="h-screen flex items-center justify-center text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin mr-3" /> Syncing Fiscal Ledgers...</div>;

    return (
        <DashboardPage 
            title="Fiscal Oversight" 
            subtitle="Global Command Center • Auditing Engine"
            actions={
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-background border rounded-lg px-9 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                    <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                        <Download className="h-4 w-4" /> Export Inspection File
                    </button>
                </div>
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FiscalKpi title="Total Revenue" value={`€${totals.rev.toLocaleString()}`} icon={BadgeEuro} color="text-status-active" />
                <FiscalKpi title="OpEx Burn" value={`€${totals.exp.toLocaleString()}`} icon={Receipt} color="text-status-error" />
                <FiscalKpi title="EBITDA" value={`€${totals.net.toLocaleString()}`} icon={Banknote} color="text-primary" />
            </div>

            <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Recent Transactions</h3>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3 w-3" />
                        <input className="pl-8 pr-4 py-1.5 bg-background border rounded-lg text-[10px] font-bold uppercase tracking-widest outline-none" placeholder="Search Ledgers..." />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-muted-foreground border-b font-medium">
                            <tr>
                                <th className="px-6 py-4">Transaction</th>
                                <th className="px-6 py-4">Region</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {invoices.slice(0, 10).map(inv => (
                                <tr key={inv.id} className="hover:bg-muted/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold">{inv.number}</td>
                                    <td className="px-6 py-4 text-muted-foreground">{inv.clientRegion}</td>
                                    <td className="px-6 py-4 text-right font-mono font-bold">€{inv.total.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${inv.status === 'Paid' ? 'bg-status-active/10 text-status-active' : 'bg-status-warning/10 text-status-warning'}`}>
                                            {inv.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardPage>
    );
};

const FiscalKpi = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-card border rounded-xl p-6 shadow-sm flex items-center gap-6">
        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Icon className={`h-6 w-6 ${color}`} />
        </div>
        <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{title}</p>
            <h3 className="text-2xl font-bold tracking-tight">{value}</h3>
        </div>
    </div>
);

export default AccountantDashboard;
