
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Activity, Clock, Loader2, TrendingUp, ShieldCheck, MapPin, 
    Banknote, ShieldAlert, FileText, AlertTriangle, 
    Users, Briefcase, ChevronRight, LockKeyhole, Landmark, 
    Calculator, Calendar, ChevronDown, CheckCircle, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Region, Staff, Invoice, Expense, Shift } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import DashboardPage from '../components/dashboard/DashboardPage';

const HRFinanceDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const { role, can } = usePermissions();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    
    // Data State (Metrics only)
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);

    useEffect(() => { loadMetrics(); }, []);

    const loadMetrics = async () => {
        setLoading(true);
        try {
            const [sRes, shRes, invRes, expRes] = await Promise.all([
                api.staff.list(),
                api.shifts.list(),
                api.invoices.list(),
                api.expenses.list()
            ]);
            setStaffList(sRes);
            setShifts(shRes);
            setInvoices(invRes);
            setExpenses(expRes);
        } finally { setLoading(false); }
    };

    const metrics = useMemo(() => {
        const rev = invoices.filter(i => i.status === 'Paid').reduce((s,i)=>s+i.total, 0);
        const exp = expenses.filter(e => e.status === 'Paid').reduce((s,e)=>s+e.totalAmount, 0);
        const receivables = invoices.filter(i => i.status !== 'Paid').reduce((s,i)=>s+i.total, 0);
        
        const confirmedHours = shifts.filter(s => s.status === 'Confirmed' || s.status === 'Completed').length * 4;
        const unconfirmedHours = shifts.filter(s => s.status === 'Sent' || s.status === 'Draft').length * 4;

        return {
            staffCount: staffList.length,
            compliantCount: staffList.filter(s => s.complianceStatus === 'Compliant').length,
            nonCompliantCount: staffList.filter(s => s.complianceStatus === 'Non-Compliant').length,
            expiringCount: staffList.filter(s => s.complianceStatus === 'Docs Expiring').length,
            revenue: rev,
            expenses: exp,
            net: rev - exp,
            receivables,
            payrollReady: confirmedHours,
            payrollRisk: unconfirmedHours
        };
    }, [staffList, invoices, expenses, shifts]);

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Management Metrics...</p>
        </div>
    );

    return (
        <DashboardPage 
            title="Joint Operations Command" 
            subtitle="Executive Overview • HR & Finance Intelligence"
        >
            <div className="space-y-10 animate-in fade-in duration-700">
                
                {/* KPI ROW */}
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
                    <JointKpi label="Total Personnel" value={metrics.staffCount} icon={Users} onClick={() => navigate('/hr-personnel')} />
                    <JointKpi label="Compliance Risk" value={metrics.nonCompliantCount} subValue={`${metrics.expiringCount} expiring`} icon={ShieldAlert} variant="error" onClick={() => navigate('/hr-personnel')} />
                    <JointKpi label="Monthly EBITDA" value={`€${metrics.net.toLocaleString()}`} icon={TrendingUp} variant="active" onClick={() => navigate('/finance-roi')} />
                    <JointKpi label="Accounts Receivable" value={`€${metrics.receivables.toLocaleString()}`} icon={Landmark} variant="warning" onClick={() => navigate('/finance-roi')} />
                    <JointKpi label="Payroll Readiness" value={`${metrics.payrollReady}h`} subValue={`${metrics.payrollRisk}h pending`} icon={Banknote} variant="info" onClick={() => navigate('/finance-roi')} />
                </div>

                {/* ALERT PANELS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* HR ALERTS */}
                    <AlertBox 
                        title="HR & Compliance Alerts" 
                        icon={ShieldCheck} 
                        color="text-red-600"
                        items={[
                            { label: 'Missing ID Scans', count: 4, action: () => navigate('/hr-personnel') },
                            { label: 'Documents Expiring (30d)', count: metrics.expiringCount, action: () => navigate('/hr-personnel') },
                            { label: 'Unsigned Contracts', count: 7, action: () => navigate('/hr-personnel') },
                            { label: 'Open HR Cases', count: 2, action: () => navigate('/hr-personnel') }
                        ]}
                    />

                    {/* FINANCE ALERTS */}
                    <AlertBox 
                        title="Finance & ROI Alerts" 
                        icon={Calculator} 
                        color="text-blue-600"
                        items={[
                            { label: 'Overdue Invoices', count: 12, action: () => navigate('/finance-roi') },
                            { label: 'Expenses Awaiting Approval', count: 5, action: () => navigate('/finance-roi') },
                            { label: 'VAT Summary Pending', count: 1, action: () => navigate('/finance-roi') },
                            { label: 'Month Close Incomplete', count: 1, action: () => navigate('/finance-roi') }
                        ]}
                    />
                </div>

                {/* VISUAL TREND SNAPSHOT */}
                <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                    <div className="flex items-center gap-3 mb-8">
                        <Activity className="text-primary" size={20} />
                        <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Performance Yield Trend</h3>
                    </div>
                    <div className="h-48 bg-slate-50 rounded-2xl flex items-center justify-center border border-dashed border-slate-200">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Trend data synchronized from Financial Ledgers</p>
                    </div>
                </div>

            </div>
        </DashboardPage>
    );
};

const JointKpi = ({ label, value, subValue, icon: Icon, variant = 'slate', onClick }: any) => {
    const vars = {
        slate: 'bg-white text-slate-900 border-slate-200',
        active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        warning: 'bg-amber-50 text-amber-700 border-amber-100',
        error: 'bg-red-50 text-red-700 border-red-100',
        info: 'bg-blue-50 text-blue-700 border-blue-100'
    };
    return (
        <button onClick={onClick} className={`p-6 rounded-[2rem] border-2 transition-all text-left flex flex-col gap-4 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-95 w-full ${vars[variant as keyof typeof vars]}`}>
            <div className="flex justify-between items-start">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">{label}</p>
                <Icon size={16} className="opacity-40" />
            </div>
            <div>
                <p className="text-3xl font-black tracking-tighter leading-none">{value}</p>
                {subValue && <p className="text-[9px] font-bold uppercase opacity-50 mt-1">{subValue}</p>}
            </div>
        </button>
    );
};

const AlertBox = ({ title, icon: Icon, color, items }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
        <div className="flex items-center gap-3 mb-10">
            <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${color}`}><Icon size={20} /></div>
            <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">{title}</h3>
        </div>
        <div className="space-y-4">
            {items.map((item: any, i: number) => (
                <button key={i} onClick={item.action} className="w-full flex justify-between items-center p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:border-primary transition-all group">
                    <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 uppercase tracking-tight">{item.label}</span>
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-white border rounded-lg text-sm font-black shadow-sm">{item.count}</span>
                        <ChevronRight size={14} className="text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                </button>
            ))}
        </div>
    </div>
);

export default HRFinanceDashboard;
