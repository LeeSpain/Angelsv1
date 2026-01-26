
import React, { useMemo, useState, useEffect } from 'react';
import { 
    Activity, Clock, Loader2, Sparkles, Target, Zap, Bot, Mic, Send as SendIcon,
    ChevronRight, BrainCircuit, BookOpen, Microscope, Landmark, LayoutList, Lightbulb, Compass, Info, TrendingUp, ShieldCheck, MapPin, Users,
    TrendingDown, Euro, Receipt, BadgeEuro, Banknote
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { api } from '../services/api';
import { Region, Staff, Expense, Shift, Invoice } from '../types';
import StatCard from '../components/StatCard';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';

const HRFinanceDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);

    useEffect(() => { 
        loadData();
    }, [selectedRegion]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [invRes, expRes] = await Promise.all([
                api.invoices.list(),
                api.expenses.list()
            ]);
            setInvoices(invRes);
            setExpenses(expRes);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const kpi = useMemo(() => {
        const filteredInv = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        const filteredExp = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        
        const revenue = filteredInv.reduce((sum, i) => sum + i.total, 0);
        const burn = filteredExp.reduce((sum, e) => sum + e.amount, 0);
        const net = revenue - burn;
        const margin = revenue > 0 ? (net / revenue) * 100 : 0;
        
        return { revenue, burn, net, margin };
    }, [invoices, expenses, selectedRegion]);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-20 text-slate-300">
                <Loader2 className="animate-spin mb-4 text-red-600" size={48} />
                <p className="text-[10px] font-black uppercase tracking-widest">Aggregating Regional Ledgers...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Finance & ROI</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • Strategy Hub
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative">
                        <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner">
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
                    </div>
                    <button className="bg-slate-950 text-white px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center gap-2">
                        <TrendingUp size={16} /> Export Fiscal Forecast
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Realized Revenue" value={`€${kpi.revenue.toLocaleString()}`} trend={`${kpi.margin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                    <StatCard title="Direct Burn (OpEx)" value={`€${kpi.burn.toLocaleString()}`} trend="Operational" trendUp={false} icon={TrendingDown} color="red" />
                    <StatCard title="Projected EBITDA" value={`€${kpi.net.toLocaleString()}`} trend="Regional" trendUp={true} icon={ShieldCheck} color="blue" />
                    <StatCard title="Receivables" value="€12,450" trend="Maturity Pnd." trendUp={false} icon={Clock} color="orange" />
                </div>
            </div>
        </div>
    );
};

export default HRFinanceDashboard;
