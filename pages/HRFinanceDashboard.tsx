
import React, { useMemo } from 'react';
import { 
    PieChart, Wallet, Users, AlertTriangle, Calendar, 
    TrendingUp, ArrowUpRight, ArrowDownRight, FileText, Briefcase,
    ShieldCheck, UserCheck
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    PieChart as RePieChart, Pie, Cell 
} from 'recharts';
import { mockStaff, mockExpenses, mockClients, mockShifts } from '../services/mockData';
import StatCard from '../components/StatCard';

const HRFinanceDashboard: React.FC = () => {
    // --- DATA CALCULATIONS ---
    
    // 1. Staff Metrics
    const staffMetrics = useMemo(() => {
        const total = mockStaff.length;
        const active = mockStaff.filter(s => s.status === 'Active').length;
        const onLeave = mockStaff.filter(s => s.status === 'On Leave').length;
        const nonCompliant = mockStaff.filter(s => s.complianceStatus !== 'Compliant').length;
        const expiringDocs = mockStaff.reduce((acc, s) => 
            acc + s.documents.filter(d => d.status === 'Expired' || d.expiryDate && new Date(d.expiryDate) < new Date(Date.now() + 30*24*60*60*1000)).length
        , 0);

        return { total, active, onLeave, nonCompliant, expiringDocs };
    }, []);

    // 2. Financial Metrics (Estimates based on mocks)
    const financeMetrics = useMemo(() => {
        // Revenue (Invoiced)
        const revenue = mockClients.flatMap(c => c.invoices).reduce((sum, inv) => sum + inv.total, 0);
        
        // Payroll Cost (Estimated from completed shifts * rate)
        const payrollCost = mockShifts.reduce((sum, shift) => {
            if (shift.status === 'Completed' && shift.staffId) {
                const staff = mockStaff.find(s => s.id === shift.staffId);
                const start = parseInt(shift.startTime.split(':')[0]);
                const end = parseInt(shift.endTime.split(':')[0]);
                let hours = end - start;
                if (hours < 0) hours += 24;
                return sum + (hours * (staff?.hourlyRate || 12));
            }
            return sum;
        }, 0);

        // Expenses (OpEx)
        const opex = mockExpenses.reduce((sum, e) => sum + e.amount, 0);

        const grossProfit = revenue - payrollCost - opex;
        const margin = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

        return { revenue, payrollCost, opex, grossProfit, margin };
    }, []);

    // 3. Charts Data
    const expenseCategoryData = useMemo(() => {
        const catMap = new Map<string, number>();
        mockExpenses.forEach(e => {
            catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
        });
        return Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));
    }, []);

    const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">HR & Finance Overview</h1>
                    <p className="text-slate-500 text-sm mt-1">Strategic Management Dashboard</p>
                </div>
                <div className="bg-slate-100 px-4 py-2 rounded-lg text-sm font-medium text-slate-600">
                    Current Period: <span className="text-slate-900 font-bold">December 2025</span>
                </div>
            </div>

            {/* Top Level Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Gross Profit" 
                    value={`€${financeMetrics.grossProfit.toLocaleString(undefined, {maximumFractionDigits:0})}`} 
                    trend={`${financeMetrics.margin.toFixed(1)}% Margin`} 
                    trendUp={financeMetrics.margin > 20} 
                    icon={Wallet} 
                    color={financeMetrics.grossProfit > 0 ? "green" : "red"} 
                />
                <StatCard 
                    title="Total Payroll Cost" 
                    value={`€${financeMetrics.payrollCost.toLocaleString(undefined, {maximumFractionDigits:0})}`} 
                    trend="Est. for month" 
                    trendUp={false} 
                    icon={Users} 
                    color="purple" 
                />
                <StatCard 
                    title="Active Staff" 
                    value={staffMetrics.active} 
                    trend={`${staffMetrics.onLeave} On Leave`} 
                    trendUp={true} 
                    icon={UserCheck} 
                    color="blue" 
                />
                <StatCard 
                    title="Compliance Alerts" 
                    value={staffMetrics.nonCompliant} 
                    trend={`${staffMetrics.expiringDocs} Docs Expiring`} 
                    trendUp={staffMetrics.nonCompliant === 0} 
                    icon={ShieldCheck} 
                    color={staffMetrics.nonCompliant > 0 ? "red" : "green"} 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Expense Breakdown */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-1">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                        <PieChart size={18} className="mr-2 text-slate-500" /> Cost Breakdown
                    </h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={expenseCategoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {expenseCategoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => `€${value.toLocaleString()}`} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </RePieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2. HR Actions */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                        <AlertTriangle size={18} className="mr-2 text-amber-500" /> HR Attention Required
                    </h3>
                    <div className="space-y-3">
                        {mockStaff.filter(s => s.complianceStatus !== 'Compliant').map(staff => (
                            <div key={staff.id} className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-lg">
                                <div className="flex items-center">
                                    <div className="w-8 h-8 bg-amber-200 text-amber-700 rounded-full flex items-center justify-center font-bold mr-3">
                                        {staff.firstName[0]}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{staff.firstName} {staff.lastName}</p>
                                        <p className="text-xs text-slate-500">{staff.role} • {staff.complianceStatus}</p>
                                    </div>
                                </div>
                                <button className="text-xs bg-white border border-amber-200 text-amber-700 px-3 py-1.5 rounded font-medium hover:bg-amber-100">
                                    Review Profile
                                </button>
                            </div>
                        ))}
                        {mockStaff.filter(s => s.complianceStatus !== 'Compliant').length === 0 && (
                            <div className="p-8 text-center text-slate-400 text-sm">
                                All staff are fully compliant.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. Financial Summary Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center">
                        <FileText size={18} className="mr-2 text-blue-500" /> Recent Financial Activity
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {/* Combine Expenses and Invoices for a feed */}
                            {[
                                ...mockExpenses.map(e => ({...e, type: 'Expense'})),
                                ...mockClients.flatMap(c => c.invoices).map(i => ({...i, type: 'Invoice', description: `Inv #${i.number} - ${i.clientName}`, amount: i.total}))
                            ].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5).map((item: any, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                    <td className="px-6 py-3">
                                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${item.type === 'Invoice' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                            {item.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 font-medium text-slate-700">{item.description}</td>
                                    <td className="px-6 py-3 text-slate-500">{item.date}</td>
                                    <td className="px-6 py-3 text-slate-600">{item.status}</td>
                                    <td className={`px-6 py-3 text-right font-mono font-bold ${item.type === 'Invoice' ? 'text-emerald-600' : 'text-slate-700'}`}>
                                        {item.type === 'Invoice' ? '+' : '-'}€{item.amount.toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default HRFinanceDashboard;
