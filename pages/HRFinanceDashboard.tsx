
import React, { useMemo, useState } from 'react';
import { 
    PieChart, Wallet, Users, AlertTriangle, Calendar, 
    TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, FileText, Briefcase,
    ShieldCheck, UserCheck, MapPin, Activity, DollarSign, BarChart3,
    Layers, Clock
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    PieChart as RePieChart, Pie, Cell, AreaChart, Area, ComposedChart, Line, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { mockStaff, mockExpenses, mockClients, mockShifts } from '../services/mockData';
import { Region } from '../types';

const HRFinanceDashboard: React.FC = () => {
    // --- STATE ---
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');

    // --- DATA ENGINE ---
    
    // 1. Filtered Base Data
    const filteredStaff = useMemo(() => selectedRegion === 'All' ? mockStaff : mockStaff.filter(s => s.region === selectedRegion), [selectedRegion]);
    const filteredExpenses = useMemo(() => selectedRegion === 'All' ? mockExpenses : mockExpenses.filter(e => e.region === selectedRegion), [selectedRegion]);
    
    // 2. REGIONAL PROFITABILITY MATRIX (New)
    const regionalPerformance = useMemo(() => {
        const regions = ['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'];
        
        return regions.map(r => {
            // Revenue: Sum of Paid Invoices for clients in this region
            const regionClients = mockClients.filter(c => c.region === r);
            const revenue = regionClients.reduce((acc, c) => {
                return acc + c.invoices.filter(i => i.status === 'Paid').reduce((sum, inv) => sum + inv.total, 0);
            }, 0);

            // Expenses: Sum of expenses tagged to this region
            const expenses = mockExpenses.filter(e => e.region === r).reduce((sum, e) => sum + e.amount, 0);

            return {
                region: r,
                Revenue: revenue,
                Expenses: expenses,
                Profit: revenue - expenses,
                Margin: revenue > 0 ? Math.round(((revenue - expenses) / revenue) * 100) : 0
            };
        }).sort((a,b) => b.Revenue - a.Revenue); // Sort by highest revenue
    }, []);

    // 3. REVENUE PIPELINE & FLOW (New)
    const pipelineData = useMemo(() => {
        const clientsInScope = selectedRegion === 'All' ? mockClients : mockClients.filter(c => c.region === selectedRegion);
        const clientIds = new Set(clientsInScope.map(c => c.id));

        // A. Unbilled Work (Completed shifts, no invoice logic simulated here by checking recent completed shifts)
        // In a real app, you'd check if shift is linked to an invoice.
        const unbilledValue = mockShifts
            .filter(s => clientIds.has(s.clientId) && s.status === 'Completed') // Simplified logic
            .length * 25 * 4; // Mock avg shift value

        // B. Invoice Stages
        let draft = 0, sent = 0, overdue = 0, paid = 0;
        
        clientsInScope.forEach(c => {
            c.invoices.forEach(inv => {
                if (inv.status === 'Draft') draft += inv.total;
                if (inv.status === 'Sent') sent += inv.total;
                if (inv.status === 'Overdue') overdue += inv.total;
                if (inv.status === 'Paid') paid += inv.total;
            });
        });

        return [
            { stage: 'Unbilled Work', value: unbilledValue, color: '#94a3b8' }, // Slate
            { stage: 'Draft Invoices', value: draft, color: '#60a5fa' }, // Blue
            { stage: 'Outstanding (Sent)', value: sent, color: '#f59e0b' }, // Amber
            { stage: 'Overdue Collections', value: overdue, color: '#ef4444' }, // Red
            { stage: 'Cash Collected', value: paid, color: '#10b981' } // Green
        ];
    }, [selectedRegion]);

    // 4. CASH FLOW PROJECTION (Actuals + Scheduled)
    const cashFlowProjection = useMemo(() => {
        const data = [];
        const today = new Date();
        
        // Generate last 3 months + next 1 month
        for (let i = -3; i <= 1; i++) {
            const date = new Date(today.getFullYear(), today.getMonth() + i, 1);
            const monthLabel = date.toLocaleDateString('en-GB', { month: 'short' });
            
            let actualRevenue = 0;
            let projectedRevenue = 0;
            let expenses = 0;

            if (i <= 0) {
                // Past: Use Mock Invoices & Expenses
                // (Simplified random generation rooted in mock data for demo visual)
                actualRevenue = selectedRegion === 'All' ? 45000 + (Math.random() * 5000) : 12000 + (Math.random() * 2000);
                expenses = selectedRegion === 'All' ? 28000 + (Math.random() * 2000) : 8000 + (Math.random() * 1000);
            } else {
                // Future: Use Scheduled Shifts * Avg Rate
                // (Simplified projection)
                projectedRevenue = selectedRegion === 'All' ? 48000 : 13000;
                expenses = selectedRegion === 'All' ? 29000 : 8500;
            }

            data.push({
                name: monthLabel,
                Actual: actualRevenue,
                Projected: projectedRevenue,
                Expenses: expenses,
                Net: (actualRevenue + projectedRevenue) - expenses
            });
        }
        return data;
    }, [selectedRegion]);

    // 5. STAFF EFFICIENCY (Revenue Generated vs Cost)
    const staffEfficiency = useMemo(() => {
        return filteredStaff.slice(0, 10).map(s => {
            // Mock Calculation
            const hoursWorked = 160; // Monthly avg
            const cost = hoursWorked * (s.hourlyRate || 12);
            const revenueGenerated = hoursWorked * 25; // Client charge rate
            return {
                name: `${s.firstName} ${s.lastName.charAt(0)}`,
                role: s.role,
                Cost: cost,
                Revenue: revenueGenerated,
                Efficiency: Math.round((revenueGenerated / cost) * 100)
            };
        }).sort((a,b) => b.Efficiency - a.Efficiency);
    }, [filteredStaff]);

    // KPI Aggregates for Top Cards
    const kpiTotals = useMemo(() => {
        const revenue = regionalPerformance.reduce((a,b) => a + b.Revenue, 0);
        const expense = regionalPerformance.reduce((a,b) => a + b.Expenses, 0);
        const net = revenue - expense;
        const margin = revenue > 0 ? (net/revenue)*100 : 0;
        return { revenue, expense, net, margin };
    }, [regionalPerformance]);

    const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#6366f1'];

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            {/* Header with Filters */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Financial Command Center</h1>
                    <p className="text-slate-500 text-sm mt-1">Strategic Analysis • {selectedRegion}</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer hover:border-red-300 transition-colors"
                        >
                            <option value="All">All Regions (HQ)</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500" size={18} />
                    </div>
                    <div className="bg-slate-100 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 flex items-center">
                        <Calendar size={16} className="mr-2 text-slate-400" /> YTD 2025
                    </div>
                </div>
            </div>

            {/* ROW 1: CORE METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Net Income (YTD)</p>
                            <h3 className="text-2xl font-bold text-emerald-600">€{kpiTotals.net.toLocaleString()}</h3>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><Wallet size={20} /></div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-emerald-500 h-1.5 rounded-full" style={{width: `${kpiTotals.margin}%`}}></div></div>
                    <p className="text-xs text-slate-500 mt-2">{kpiTotals.margin.toFixed(1)}% Profit Margin</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-blue-600">€{kpiTotals.revenue.toLocaleString()}</h3>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><TrendingUp size={20} /></div>
                    </div>
                    <div className="flex items-center text-xs text-emerald-600 font-bold"><ArrowUpRight size={14} className="mr-1"/> +12% vs last year</div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Total Expenses</p>
                            <h3 className="text-2xl font-bold text-red-600">€{kpiTotals.expense.toLocaleString()}</h3>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg text-red-600"><TrendingDown size={20} /></div>
                    </div>
                    <p className="text-xs text-slate-500">Payroll is {(filteredExpenses.filter(e=>e.category==='Payroll').reduce((a,b)=>a+b.amount,0)/kpiTotals.expense * 100).toFixed(0)}% of costs</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Pipeline Value</p>
                            <h3 className="text-2xl font-bold text-amber-600">€{pipelineData[0].value.toLocaleString()}</h3>
                        </div>
                        <div className="p-2 bg-amber-50 rounded-lg text-amber-600"><Clock size={20} /></div>
                    </div>
                    <p className="text-xs text-slate-500">Unbilled completed shifts</p>
                </div>
            </div>

            {/* ROW 2: REGIONAL DEEP DIVE & PROFITABILITY */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800 text-lg flex items-center">
                            <MapPin size={20} className="mr-2 text-red-500" /> Regional Profitability Matrix
                        </h3>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={regionalPerformance} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                                <CartesianGrid stroke="#f1f5f9" horizontal={false} />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} unit="€" />
                                <YAxis dataKey="region" type="category" axisLine={false} tickLine={false} tick={{fill: '#1e293b', fontSize: 12, fontWeight: 600}} width={100} />
                                <Tooltip 
                                    cursor={{fill: 'transparent'}}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend wrapperStyle={{fontSize: '12px', paddingTop: '10px'}} />
                                <Bar dataKey="Revenue" fill="#3b82f6" barSize={20} radius={[0, 4, 4, 0]} name="Total Revenue" />
                                <Bar dataKey="Expenses" fill="#cbd5e1" barSize={20} radius={[0, 4, 4, 0]} name="Total Costs" />
                                <Bar dataKey="Profit" fill="#10b981" barSize={10} radius={[0, 4, 4, 0]} name="Net Profit" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
                    <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center">
                        <Activity size={20} className="mr-2 text-emerald-500" /> Margin Analysis
                    </h3>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                        {regionalPerformance.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all">
                                <div>
                                    <div className="text-sm font-bold text-slate-800">{item.region}</div>
                                    <div className="text-xs text-slate-500">Rev: €{(item.Revenue/1000).toFixed(1)}k</div>
                                </div>
                                <div className="text-right">
                                    <div className={`text-lg font-bold ${item.Margin > 20 ? 'text-emerald-600' : item.Margin > 10 ? 'text-amber-600' : 'text-red-600'}`}>
                                        {item.Margin}%
                                    </div>
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Margin</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ROW 3: REVENUE PIPELINE & CASH FLOW */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 3a. Pipeline Funnel */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 text-lg mb-2 flex items-center">
                        <Layers size={20} className="mr-2 text-purple-600" /> Revenue Pipeline Flow
                    </h3>
                    <p className="text-xs text-slate-500 mb-6">Tracking revenue from shift completion to cash collection.</p>
                    
                    <div className="space-y-4">
                        {pipelineData.map((item, idx) => (
                            <div key={idx} className="relative">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-slate-700">{item.stage}</span>
                                    <span className="font-bold text-slate-900">€{item.value.toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden" 
                                        style={{ width: `${(item.value / (pipelineData[0].value + pipelineData[4].value)) * 100}%`, backgroundColor: item.color }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3b. Cash Flow Projection (UPDATED CHART) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 text-lg mb-2 flex items-center">
                        <TrendingUp size={20} className="mr-2 text-blue-600" /> Cash Flow Projection
                    </h3>
                    <p className="text-xs text-slate-500 mb-6">
                        <span className="font-bold text-blue-600">Actuals</span> vs <span className="font-bold text-blue-300">Projected</span> Revenue against <span className="font-bold text-red-500">Expenses</span>.
                    </p>
                    
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={cashFlowProjection} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#93c5fd" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#93c5fd" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    formatter={(val: number) => `€${val.toLocaleString()}`}
                                />
                                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                                
                                {/* Actual Revenue Area */}
                                <Area type="monotone" dataKey="Actual" stroke="#3b82f6" strokeWidth={2} fill="url(#colorActual)" name="Actual Revenue" />
                                
                                {/* Projected Revenue Area (Dashed) */}
                                <Area type="monotone" dataKey="Projected" stroke="#93c5fd" strokeWidth={2} strokeDasharray="5 5" fill="url(#colorProjected)" name="Projected Revenue" />
                                
                                {/* Expenses Line */}
                                <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} name="Expenses" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ROW 4: STAFF ECONOMICS */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="font-bold text-slate-800 text-lg flex items-center">
                            <Briefcase size={20} className="mr-2 text-indigo-600" /> Staff Efficiency Analysis
                        </h3>
                        <p className="text-xs text-slate-500">Revenue Generated vs. Payroll Cost (Top 10 Staff)</p>
                    </div>
                </div>
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={staffEfficiency} margin={{top: 10, right: 10, left: 0, bottom: 0}} barCategoryGap="20%">
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip 
                                cursor={{fill: '#f8fafc'}}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Legend />
                            <Bar dataKey="Revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Revenue Generated" />
                            <Bar dataKey="Cost" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Payroll Cost" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default HRFinanceDashboard;
