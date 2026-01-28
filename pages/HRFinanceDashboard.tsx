
import React, { useMemo, useState, useEffect } from 'react';
import { 
    Activity, Clock, Loader2, TrendingUp, ShieldCheck, MapPin, 
    TrendingDown, BadgeEuro, Banknote
} from 'lucide-react';
import { api } from '../services/api';
import { Region, Expense, Invoice } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';

const HRFinanceDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);

    useEffect(() => { 
        const load = async () => {
            setLoading(true);
            try {
                const [invRes, expRes] = await Promise.all([api.invoices.list(), api.expenses.list()]);
                setInvoices(invRes);
                setExpenses(expRes);
            } finally { setLoading(false); }
        };
        load();
    }, []);

    const kpi = useMemo(() => {
        const filteredInv = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        const filteredExp = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        const revenue = filteredInv.reduce((sum, i) => sum + i.total, 0);
        const burn = filteredExp.reduce((sum, e) => sum + e.amount, 0);
        const margin = revenue > 0 ? ((revenue - burn) / revenue) * 100 : 0;
        return { revenue, burn, net: revenue - burn, margin };
    }, [invoices, expenses, selectedRegion]);

    if (loading) return <div className="h-screen flex items-center justify-center text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin mr-3 text-primary" /> Aggregating Regional Ledgers...</div>;

    return (
        <DashboardPage 
            title="Finance & ROI" 
            subtitle="Global Command Center • Strategy Hub"
            actions={
                <div className="relative">
                    <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-background border rounded-lg px-9 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer shadow-sm">
                        <option value="All">All Regions</option>
                        <option value="Costa del Sol">Costa del Sol</option>
                    </select>
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                </div>
            }
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <HRStatCard title="Realized Revenue" value={`€${kpi.revenue.toLocaleString()}`} trend={`${kpi.margin.toFixed(1)}% Margin`} variant="active" icon={TrendingUp} />
                <HRStatCard title="Direct Burn" value={`€${kpi.burn.toLocaleString()}`} trend="Operational" variant="error" icon={TrendingDown} />
                <HRStatCard title="Projected EBITDA" value={`€${kpi.net.toLocaleString()}`} trend="Regional" variant="active" icon={ShieldCheck} />
                <HRStatCard title="Receivables" value="€12,450" trend="Maturity Pnd." variant="warning" icon={Clock} />
            </div>

            <div className="bg-card border rounded-xl p-8 shadow-sm h-[400px] flex items-center justify-center">
                 <div className="text-center text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p className="font-semibold uppercase tracking-widest text-xs">ROI Projection Engine Ready</p>
                    <p className="text-sm">Historical growth charts synchronized.</p>
                 </div>
            </div>
        </DashboardPage>
    );
};

const HRStatCard = ({ title, value, trend, variant, icon: Icon }: any) => {
    const colors = {
        active: 'bg-status-active/10 text-status-active',
        warning: 'bg-status-warning/10 text-status-warning',
        error: 'bg-status-error/10 text-status-error',
    };
    return (
        <div className="bg-card border rounded-xl p-6 shadow-sm">
            <div className="flex items-start justify-between mb-4">
                <div className="h-10 w-10 bg-muted rounded-lg flex items-center justify-center">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${colors[variant as keyof typeof colors]}`}>
                    {trend}
                </span>
            </div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
        </div>
    );
};

export default HRFinanceDashboard;
