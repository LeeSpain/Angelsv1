
import React, { useMemo, useState, useEffect } from 'react';
import { 
    PieChart, Wallet, Users, AlertTriangle, Calendar, 
    TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, FileText, Briefcase,
    ShieldCheck, UserCheck, MapPin, Activity, DollarSign, BarChart3,
    Layers, Clock, Loader2, Sparkles, Target, Zap
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    PieChart as RePieChart, Pie, Cell, AreaChart, Area, ComposedChart, Line
} from 'recharts';
import { api } from '../services/api';
import { Region, Staff, Client, Expense, Shift, Invoice } from '../types';
import StatCard from '../components/StatCard';
import { useLanguage } from '../contexts/LanguageContext';

const HRFinanceDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    
    // LIVE DATA STATE
    const [staff, setStaff] = useState<Staff[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);

    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            try {
                const [s, c, e, sh, inv] = await Promise.all([
                    api.staff.list(),
                    api.clients.list(),
                    api.expenses.list(),
                    api.shifts.list(),
                    api.invoices.list()
                ]);
                setStaff(s);
                setClients(c);
                setExpenses(e);
                setShifts(sh);
                setInvoices(inv);
            } catch (err) {
                console.error("Dashboard sync error", err);
            } finally {
                setLoading(false);
            }
        };
        loadAllData();
    }, []);

    const filteredStaff = useMemo(() => selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion), [selectedRegion, staff]);
    
    const regionalPerformance = useMemo(() => {
        // FIXED: Now includes all 4 regions for full aggregation
        const regions: Region[] = ['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'];
        return regions.map(r => {
            const revenue = invoices
                .filter(inv => inv.clientRegion === r && inv.status === 'Paid')
                .reduce((sum, inv) => sum + inv.total, 0);
            const regionExpenses = expenses
                .filter(e => e.region === r)
                .reduce((sum, e) => sum + e.amount, 0);

            return {
                region: r,
                Revenue: revenue,
                Expenses: regionExpenses,
                Profit: revenue - regionExpenses,
                Margin: revenue > 0 ? Math.round(((revenue - regionExpenses) / revenue) * 100) : 0
            };
        }).sort((a,b) => b.Revenue - a.Revenue);
    }, [invoices, expenses]);

    const pipelineData = useMemo(() => {
        const regionInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        let draft = 0, sent = 0, overdue = 0, paid = 0;
        
        regionInvoices.forEach(inv => {
            if (inv.status === 'Draft') draft += inv.total;
            if (inv.status === 'Sent') sent += inv.total;
            if (inv.status === 'Overdue') overdue += inv.total;
            if (inv.status === 'Paid') paid += inv.total;
        });

        const unbilledValue = shifts
            .filter(s => s.status === 'Completed') 
            .length * 100; // Mock value per shift

        return [
            { stage: 'Unbilled Work', value: unbilledValue, color: '#94a3b8' },
            { stage: 'Draft Invoices', value: draft, color: '#60a5fa' },
            { stage: 'Outstanding', value: sent, color: '#f59e0b' },
            { stage: 'Overdue', value: overdue, color: '#ef4444' },
            { stage: 'Collected', value: paid, color: '#10b981' }
        ];
    }, [selectedRegion, invoices, shifts]);

    const staffEfficiency = useMemo(() => {
        return filteredStaff.slice(0, 10).map(s => {
            const hoursWorked = shifts.filter(sh => sh.staffId === s.id && sh.status === 'Completed').length * 4; // Mock 4hr avg
            const cost = hoursWorked * (s.hourlyRate || 15);
            const revenue = hoursWorked * 35; // Mock bill rate
            return {
                name: `${s.firstName} ${(s.lastName || '').charAt(0)}`,
                Efficiency: cost > 0 ? Math.round((revenue / cost) * 100) : 0,
                Revenue: revenue,
                Cost: cost
            };
        }).sort((a,b) => b.Efficiency - a.Efficiency);
    }, [filteredStaff, shifts]);

    const kpiTotals = useMemo(() => {
        const net = regionalPerformance.reduce((a,b) => a + b.Profit, 0);
        const rev = regionalPerformance.reduce((a,b) => a + b.Revenue, 0);
        return { net, rev, margin: rev > 0 ? (net/rev)*100 : 0 };
    }, [regionalPerformance]);

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="text-[10px] font-bold uppercase tracking-[0.3em]">Processing Strategic Matrix...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden">
            {/* HEADER - Standardized Layout Detail Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">HR & Strategic Finance</h1>
                    <div className="flex gap-6 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Target size={12} className="mr-1.5 text-red-500" /> Operational ROI</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><MapPin size={12} className="mr-1.5 text-blue-500" /> Census Context: {selectedRegion}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Region Selector - FIXED ALL REGIONS */}
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer"
                        >
                            <option value="All">All Regions (HQ)</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
                    </div>
                    <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg active:scale-95">
                        Export Projections
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8 bg-slate-50/50 custom-scrollbar">
                {/* KPI GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Net Regional Income" value={`€${kpiTotals.net.toLocaleString()}`} trend={`${kpiTotals.margin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                    <StatCard title="Personnel Strength" value={filteredStaff.length} trend="Active Contracts" trendUp={true} icon={Users} color="blue" />
                    <StatCard title="Gross Pipeline" value={`€${kpiTotals.rev.toLocaleString()}`} trend="Realized Rev" trendUp={true} icon={Zap} color="purple" />
                    <StatCard title="Unbilled Backlog" value={`€${pipelineData[0].value.toLocaleString()}`} trend="WIP" trendUp={false} icon={Clock} color="orange" />
                </div>

                {/* CHARTS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.2em] mb-8 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> Revenue vs. Direct OpEx</h3>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regionalPerformance}>
                                    <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Expenses" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.2em] mb-8">Personnel Yield (ROI)</h3>
                        <div className="space-y-4 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                            {staffEfficiency.map((s, i) => (
                                <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-100 transition-colors">
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{s.name}</p>
                                        <div className="flex gap-3 mt-1">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">Rev: €{s.Revenue}</span>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">Cost: €{s.Cost}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-sm font-black ${s.Efficiency > 200 ? 'text-emerald-600' : 'text-blue-600'}`}>{s.Efficiency}%</div>
                                        <div className="text-[8px] font-bold text-slate-400 uppercase">Return</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HRFinanceDashboard;
