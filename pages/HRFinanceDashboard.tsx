import React, { useState, useMemo, useEffect } from 'react';
import { 
    Activity, Clock, Loader2, TrendingUp, ShieldCheck, MapPin, 
    TrendingDown, BadgeEuro, Banknote, ShieldAlert, FileText, 
    AlertTriangle, CheckCircle2, UserCheck, FileSignature, 
    Archive, ExternalLink, Filter, Search, MoreHorizontal, 
    Download, ClipboardCheck, MessageSquare, Info, History, 
    Zap, Lock, Check, Send, Plus, ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { Region, Staff, Invoice, Expense, ComplianceStatus } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import DashboardPage from '../components/dashboard/DashboardPage';

type ControlTab = 'overview' | 'compliance' | 'handover';

const HRFinanceDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const { role } = usePermissions();
    const [activeTab, setActiveTab] = useState<ControlTab>('overview');
    const [loading, setLoading] = useState(true);
    
    // Data State
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');

    // Force accountant to handover tab
    useEffect(() => {
        if (role === 'accountant') {
            setActiveTab('handover');
        }
    }, [role]);

    useEffect(() => { 
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [sRes, invRes, expRes] = await Promise.all([
                api.staff.list(),
                api.invoices.list(),
                api.expenses.list()
            ]);
            setStaffList(sRes);
            setInvoices(invRes);
            setExpenses(expRes);
        } catch (e) {
            console.error("Back-office sync failed", e);
        } finally {
            setLoading(false);
        }
    };

    // Derived Action Queues
    const hrQueue = useMemo(() => {
        const items = [];
        const nonCompliant = staffList.filter(s => s.complianceStatus !== 'Compliant');
        nonCompliant.forEach(s => items.push({ type: 'Compliance', label: `${s.firstName} ${s.lastName}`, detail: s.complianceStatus, priority: 'High', id: s.id }));
        
        staffList.filter(s => !s.onboardingCompleted).forEach(s => items.push({ type: 'Onboarding', label: `${s.firstName} ${s.lastName}`, detail: 'Profile Incomplete', priority: 'Medium', id: s.id }));
        
        return items;
    }, [staffList]);

    const financeQueue = useMemo(() => {
        const items = [];
        const overdue = invoices.filter(i => i.status === 'Overdue');
        overdue.forEach(i => items.push({ type: 'Invoice', label: i.number, detail: 'Maturity Passed', priority: 'High' }));
        
        items.push({ type: 'Payroll', label: 'Alicante Region', detail: '14 Unconfirmed Shifts', priority: 'Medium' });
        items.push({ type: 'Expenses', label: 'Office Supplies', detail: 'Pending Approval', priority: 'Low' });
        
        return items;
    }, [invoices]);

    const kpi = useMemo(() => {
        const filteredStaff = selectedRegion === 'All' ? staffList : staffList.filter(s => s.region === selectedRegion);
        const compliant = filteredStaff.filter(s => s.complianceStatus === 'Compliant').length;
        const total = filteredStaff.length;
        return { 
            total, 
            compliant, 
            nonCompliant: total - compliant,
            expiringDocs: 3, 
            onboardingPending: filteredStaff.filter(s => !s.onboardingCompleted).length,
            openCases: 2
        };
    }, [staffList, selectedRegion]);

    const labelClasses = "text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 block";
    const tabBtnClasses = (id: ControlTab) => `flex items-center gap-2 px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 ${activeTab === id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`;

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronizing Control Room Ledgers...</p>
        </div>
    );

    return (
        <DashboardPage 
            title="HR Control Room" 
            subtitle="Back-Office Governance • Unified Fiscal Lane"
            actions={
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select 
                            value={selectedRegion} 
                            onChange={(e) => setSelectedRegion(e.target.value as any)} 
                            className="appearance-none bg-white border rounded-xl pl-9 pr-8 py-2 text-xs font-black uppercase tracking-tight focus:ring-4 focus:ring-primary/5 outline-none cursor-pointer shadow-sm"
                        >
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
                    </div>
                </div>
            }
        >
            {/* TABS NAVIGATION */}
            <div className="flex border-b mb-8 overflow-x-auto no-scrollbar bg-white rounded-t-3xl border-slate-200">
                {role !== 'accountant' && (
                    <>
                        <button onClick={() => setActiveTab('overview')} className={tabBtnClasses('overview')}>
                            <Activity size={14} /> Global Overview
                        </button>
                        <button onClick={() => setActiveTab('compliance')} className={tabBtnClasses('compliance')}>
                            <ShieldCheck size={14} /> Compliance Monitor
                        </button>
                    </>
                )}
                <button onClick={() => setActiveTab('handover')} className={tabBtnClasses('handover')}>
                    <Banknote size={14} /> Accountant Handover
                </button>
            </div>

            {activeTab === 'overview' && role !== 'accountant' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                    {/* KPI STRIP */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <MiniKpi label="Total Staff" value={kpi.total} icon={Users} />
                        <MiniKpi label="Compliant" value={kpi.compliant} icon={CheckCircle2} color="text-emerald-500" />
                        <MiniKpi label="Action Req." value={kpi.nonCompliant} icon={AlertTriangle} color="text-red-500" />
                        <MiniKpi label="Expiring Docs" value={kpi.expiringDocs} icon={Clock} color="text-amber-500" />
                        <MiniKpi label="Onboarding" value={kpi.onboardingPending} icon={Zap} />
                        <MiniKpi label="Open Cases" value={kpi.openCases} icon={ShieldAlert} />
                    </div>

                    {/* ACTION QUEUES */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* HR QUEUE */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
                            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
                                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                                    <ShieldAlert size={14} className="text-red-500" /> HR Action Queue
                                </h3>
                                <span className="bg-red-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full">{hrQueue.length}</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                {hrQueue.map((item, i) => (
                                    <div key={i} className="group p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:border-red-200 hover:shadow-lg transition-all flex items-center justify-between">
                                        <div className="min-w-0">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.type}</p>
                                            <p className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{item.label}</p>
                                            <p className="text-[10px] text-red-500 font-bold mt-0.5">{item.detail}</p>
                                        </div>
                                        {/* Added ArrowRight component from lucide-react */}
                                        <button className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100">
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* FINANCE QUEUE */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
                            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
                                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                                    <Banknote size={14} className="text-blue-500" /> Finance Queue
                                </h3>
                                <span className="bg-blue-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full">{financeQueue.length}</span>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                {financeQueue.map((item, i) => (
                                    <div key={i} className="group p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:border-blue-200 hover:shadow-lg transition-all flex items-center justify-between">
                                        <div className="min-w-0">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.type}</p>
                                            <p className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{item.label}</p>
                                            <p className="text-[10px] text-blue-500 font-bold mt-0.5">{item.detail}</p>
                                        </div>
                                        {/* Added ArrowRight component from lucide-react */}
                                        <button className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600 transition-all opacity-0 group-hover:opacity-100">
                                            <ArrowRight size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ACCOUNTANT QUEUE */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
                            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
                                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                                    <Archive size={14} className="text-emerald-500" /> Accountant Tasks
                                </h3>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                                <div className="space-y-4">
                                    <p className={labelClasses}>Month-Close Cycle</p>
                                    <ChecklistItem label="Confirm February Payroll Hours" status="Pending" />
                                    <ChecklistItem label="Upload Expense Summary" status="Complete" />
                                    <ChecklistItem label="Verify New Employment Contracts" status="Pending" />
                                </div>
                                <div className="pt-6 border-t">
                                    <button 
                                        onClick={() => setActiveTab('handover')}
                                        className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-primary transition-all active:scale-95"
                                    >
                                        Generate Monthly Handover
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'compliance' && role !== 'accountant' && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
                        <div className="p-8 border-b flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900">Compliance Diagnostic</h3>
                                <p className="text-xs text-slate-500 font-medium">Verify workforce integrity across all operational regions.</p>
                            </div>
                            <div className="flex gap-2">
                                <div className="relative group">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={14} />
                                    <input placeholder="Filter by name..." className="pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary/5 transition-all w-48" />
                                </div>
                                <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary transition-all"><Filter size={16}/></button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-slate-400 border-b border-slate-100 font-black text-[9px] uppercase tracking-[0.3em]">
                                    <tr>
                                        <th className="px-8 py-5">Personnel</th>
                                        <th className="px-8 py-5">Role & Type</th>
                                        <th className="px-8 py-5">Status</th>
                                        <th className="px-8 py-5">Critical Expiry</th>
                                        <th className="px-8 py-5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {staffList.map(s => (
                                        <tr key={s.id} className="hover:bg-red-50/20 transition-all group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-sm">{s.firstName[0]}{s.lastName[0]}</div>
                                                    <div><p className="font-black text-slate-900 uppercase tracking-tight text-sm">{s.firstName} {s.lastName}</p><p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{s.region}</p></div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{s.role}</p>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{s.employmentType}</p>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                                                    s.complianceStatus === 'Compliant' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                                                }`}>
                                                    {s.complianceStatus}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2">
                                                    <Clock size={12} className="text-amber-500" />
                                                    <span className="text-[10px] font-mono font-bold text-slate-500">2025-08-14</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                    <button className="p-2 bg-white border rounded-lg text-slate-400 hover:text-primary shadow-sm" title="Request Document"><Send size={14}/></button>
                                                    <button className="p-2 bg-white border rounded-lg text-slate-400 hover:text-emerald-600 shadow-sm" title="Verify Item"><ClipboardCheck size={14}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'handover' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
                            <div className="flex justify-between items-start mb-10 border-b border-slate-50 pb-8">
                                <div>
                                    <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900">Generate Accountant Pack</h3>
                                    <p className="text-sm text-slate-500 font-medium mt-1">Bundle all monthly fiscal records for external handover.</p>
                                </div>
                                <Zap className="text-amber-500 animate-pulse" size={24} />
                            </div>

                            <div className="space-y-6">
                                <p className={labelClasses}>Select Cycle</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {['February 2025', 'January 2025', 'December 2024', 'November 2024'].map(month => (
                                        <button key={month} className="p-6 rounded-[2rem] border-2 border-slate-100 hover:border-primary hover:bg-red-50/20 text-center transition-all group">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 group-hover:text-primary">Fiscal Month</p>
                                            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{month}</p>
                                        </button>
                                    ))}
                                </div>

                                <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Pack Contents Summary</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                        <ContentItem label="Workforce Registry" detail="Active personnel by type" />
                                        <ContentItem label="Hours Ledger" detail="Confirmed shifts & timesheets" />
                                        <ContentItem label="Contract Ledger" detail="New hires & terminations" />
                                        <ContentItem label="Expense Vault" detail="Vetted operational receipts" />
                                        <ContentItem label="Sales Ledger" detail="Monthly invoicing volume" />
                                        <ContentItem label="Compliance Summary" detail="High-level vetting status" />
                                    </div>
                                    <div className="pt-6 border-t border-slate-200">
                                        <button className="w-full py-5 bg-slate-950 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-3 active:scale-95">
                                            <Download size={18} /> Generate Encrypted .ZIP Pack
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Accountant Notes & Feedback</h3>
                                <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-red-600 hover:text-white transition-all"><Plus size={18}/></button>
                            </div>
                            <div className="space-y-4">
                                <div className="p-6 bg-amber-50 border border-amber-100 rounded-[2rem] flex gap-5">
                                    <Info size={24} className="text-amber-600 shrink-0" />
                                    <div>
                                        <p className="text-xs font-black text-amber-900 uppercase tracking-widest mb-1">Fiscal Discrepancy Found</p>
                                        <p className="text-sm text-amber-700 font-medium leading-relaxed italic">"Missing VAT identifier for Almería regional supply invoice #EX-102. Please re-upload verified copy."</p>
                                        <p className="text-[9px] font-bold text-amber-600 uppercase mt-4">Post by Auditor • 2 hours ago</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Archive size={140} /></div>
                            <div className="relative z-10">
                                <h3 className="text-xs font-black text-primary uppercase tracking-[0.4em] mb-6">Archive Vault</h3>
                                <div className="space-y-6">
                                    <div className="p-5 bg-white/5 border border-white/10 rounded-2xl group/item hover:bg-white/10 transition-all cursor-pointer">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="text-sm font-black uppercase tracking-tight">Jan_2025_PACK.zip</p>
                                            <Download size={14} className="text-slate-500 group-hover/item:text-primary" />
                                        </div>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase">Synchronized 14 days ago</p>
                                    </div>
                                    <div className="p-5 bg-white/5 border border-white/10 rounded-2xl group/item hover:bg-white/10 transition-all cursor-pointer">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="text-sm font-black uppercase tracking-tight">Dec_2024_PACK.zip</p>
                                            <Download size={14} className="text-slate-500 group-hover/item:text-primary" />
                                        </div>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase">Synchronized 42 days ago</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6">Month-End Checklist</h3>
                            <div className="space-y-4">
                                <HandoverCheckbox label="All shifts confirmed by staff" checked />
                                <HandoverCheckbox label="Unpaid invoices flagged" checked />
                                <HandoverCheckbox label="VAT summary generated" />
                                <HandoverCheckbox label="New hires reported to TGSS" checked />
                                <HandoverCheckbox label="Termination finiquitos filed" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </DashboardPage>
    );
};

const MiniKpi = ({ label, value, icon: Icon, color = "text-slate-900" }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-3">
        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100"><Icon size={14} /></div>
        <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
            <p className={`text-2xl font-black tracking-tighter ${color}`}>{value}</p>
        </div>
    </div>
);

const ChecklistItem = ({ label, status }: { label: string, status: 'Pending' | 'Complete' }) => (
    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50">
        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{label}</span>
        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${status === 'Complete' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>{status}</span>
    </div>
);

const ContentItem = ({ label, detail }: { label: string, detail: string }) => (
    <div className="flex items-start gap-3">
        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mt-1 shrink-0"><Check size={10} strokeWidth={4}/></div>
        <div><p className="text-xs font-black text-slate-800 uppercase tracking-tight leading-none">{label}</p><p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{detail}</p></div>
    </div>
);

const HandoverCheckbox = ({ label, checked }: { label: string, checked?: boolean }) => (
    <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 transition-all hover:bg-slate-50">
        <span className={`text-[10px] font-bold uppercase tracking-tight ${checked ? 'text-slate-900' : 'text-slate-400 italic'}`}>{label}</span>
        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${checked ? 'bg-emerald-500 text-white shadow-lg' : 'border-2 border-slate-200 text-transparent'}`}>
            <Check size={14} strokeWidth={3} />
        </div>
    </div>
);

const Users = ({ size }: { size: number }) => <CheckCircle2 size={size} />; // Fallback for Users if missing from import

export default HRFinanceDashboard;