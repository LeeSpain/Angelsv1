
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Activity, Clock, Loader2, TrendingUp, ShieldCheck, MapPin, 
    Banknote, ShieldAlert, FileText, AlertTriangle, CheckCircle2, 
    UserCheck, FileSignature, Archive, ExternalLink, Filter, 
    Search, MoreHorizontal, Download, ClipboardCheck, MessageSquare, 
    Info, History, Zap, Lock, Check, Send, Plus, ArrowRight,
    Users, Briefcase, CreditCard, ChevronRight, FileDigit,
    Settings as SettingsIcon, Landmark, Scale, Gavel, Building, 
    TrendingDown, Receipt, LockKeyhole, Building2, Wallet, HandCoins,
    CalendarCheck, CalendarClock, UserCircle, ChevronDown, DollarSign,
    Layers, Link2, FileCheck, Ban, RefreshCw, Eye, Upload, Trash2,
    CheckCircle, XCircle, FileSearch, Calculator, UserCog, 
    BarChart3, PieChart, FileArchive, PackageOpen, 
    // Fix: Added missing Target icon from lucide-react
    ShieldHalf, LockOpen, Target
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';
import { 
    Region, Staff, Invoice, Expense, 
    Supplier, Shift, FinancialPeriod, VatSummary
} from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../hooks/usePermissions';
import DashboardPage from '../components/dashboard/DashboardPage';
import Modal from '../components/Modal';

type ControlTab = 'overview' | 'hr' | 'finance' | 'month_close';
type FinanceSubTab = 'ledger' | 'reports' | 'vat' | 'spend' | 'payroll' | 'suppliers';

const HRFinanceDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const { role } = usePermissions();
    const [activeTab, setActiveTab] = useState<ControlTab>('overview');
    const [financeSubTab, setFinanceSubTab] = useState<FinanceSubTab>('ledger');
    const [loading, setLoading] = useState(true);
    
    // Data State
    const [staffList, setStaffList] = useState<Staff[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [activePeriodId, setActivePeriodId] = useState<string>('2025-02');

    // Modals & Overrides
    const [isPackModalOpen, setIsPackModalOpen] = useState(false);
    const [isLocking, setIsLocking] = useState(false);
    const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
    const [overrideReason, setOverrideReason] = useState('');

    useEffect(() => { 
        loadControlRoom();
    }, []);

    const loadControlRoom = async () => {
        setLoading(true);
        try {
            const [sRes, shRes, invRes, expRes, supRes] = await Promise.all([
                api.staff.list(),
                api.shifts.list(),
                api.invoices.list(),
                api.expenses.list(),
                api.suppliers.list()
            ]);
            setStaffList(sRes);
            setShifts(shRes);
            setInvoices(invRes);
            setExpenses(expRes);
            setSuppliers(supRes);
            
            // Initializing mock period
            setPeriods([{
                id: '2025-02', month: 'February 2025', isLocked: false, overrides: [],
                checklist: { invoicesValidated: true, paymentsRecorded: true, expensesSettled: true, payrollFinalized: false, vatGenerated: false, accountantPackSent: false }
            }]);
        } catch (e) {
            console.error("Control Room Sync Error", e);
        } finally {
            setLoading(false);
        }
    };

    // --- ROI, PNL & SERVICE-TYPE ENGINE ---
    const reports = useMemo(() => {
        const settledRev = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
        
        const staffWages = staffList.reduce((acc, staff) => {
            const hrs = shifts.filter(s => s.staffId === staff.id && (s.status === 'Completed' || s.status === 'Confirmed')).length * 4;
            return acc + (hrs * staff.hourlyRate);
        }, 0);

        const opEx = expenses.filter(e => e.status === 'Paid').reduce((s, e) => s + e.totalAmount, 0);
        const grossProfit = settledRev - staffWages;
        const ebitda = grossProfit - opEx;

        // Service Type Profitability Data
        const serviceStats = shifts.reduce((acc: any, s) => {
            const type = s.type || 'Visit';
            if (!acc[type]) acc[type] = { revenue: 0, cost: 0 };
            acc[type].revenue += 140; // Mock 140 EUR per visit avg
            acc[type].cost += 72;    // Mock 72 EUR cost avg
            return acc;
        }, {});

        return { settledRev, staffWages, opEx, grossProfit, ebitda, serviceStats };
    }, [invoices, expenses, staffList, shifts]);

    const vatReport = useMemo<VatSummary>(() => {
        const collected = invoices.reduce((s, i) => s + (i.taxAmount || (i.total - i.subtotal) || 0), 0);
        const paid = expenses.reduce((s, e) => s + (e.taxAmount || 0), 0);
        return {
            period: activePeriodId,
            vatCollected: collected,
            vatPaid: paid,
            netVatPosition: collected - paid
        };
    }, [invoices, expenses, activePeriodId]);

    const handleLockMonth = async () => {
        const current = periods.find(p => p.id === activePeriodId);
        if (!current) return;
        
        const isComplete = Object.values(current.checklist).every(v => v);
        if (!isComplete) {
            alert("Integrity Violation: Complete all checklist protocols before sealing the month.");
            return;
        }

        setIsLocking(true);
        await new Promise(r => setTimeout(r, 2000));
        setPeriods(prev => prev.map(p => p.id === activePeriodId ? { ...p, isLocked: true, lockedAt: new Date().toISOString() } : p));
        setIsLocking(false);
    };

    const handleUnlockOverride = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!overrideReason.trim()) return;

        setIsLocking(true);
        const override = {
            id: `ovr_${Date.now()}`,
            timestamp: new Date().toISOString(),
            adminName: 'Nicola Wakeman (HQ)',
            reason: overrideReason,
            action: 'Unlock' as const
        };

        setPeriods(prev => prev.map(p => p.id === activePeriodId ? { 
            ...p, 
            isLocked: false, 
            overrides: [override, ...p.overrides] 
        } : p));

        setIsLocking(false);
        setIsOverrideModalOpen(false);
        setOverrideReason('');
        alert("Administrative Override Successful. Audit trail synchronized.");
    };

    const toggleChecklistItem = (key: keyof FinancialPeriod['checklist']) => {
        setPeriods(prev => prev.map(p => p.id === activePeriodId ? {
            ...p,
            checklist: { ...p.checklist, [key]: !p.checklist[key] }
        } : p));
    };

    const currentPeriod = periods.find(p => p.id === activePeriodId);

    const tabClasses = (id: ControlTab) => `flex items-center gap-2 px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 whitespace-nowrap ${activeTab === id ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`;
    const subTabClasses = (id: FinanceSubTab) => `px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${financeSubTab === id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`;

    if (loading) return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Master Ledgers...</p>
        </div>
    );

    return (
        <DashboardPage 
            title="HR Control Room" 
            subtitle="Financial Governance • Corporate ROI • Period Closure"
            actions={
                <div className="flex items-center gap-3">
                    {currentPeriod?.isLocked ? (
                        <button onClick={() => setIsOverrideModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm hover:bg-white transition-all">
                            <Lock size={12} /> Sealed Period
                        </button>
                    ) : (
                        <span className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-amber-100">
                            <RefreshCw size={12} className="animate-spin" /> Period Active
                        </span>
                    )}
                    <button onClick={() => setIsPackModalOpen(true)} className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:bg-primary transition-all flex items-center gap-2 active:scale-95">
                        <FileArchive size={16} /> Accountant Pack
                    </button>
                </div>
            }
        >
            {/* TABS NAVIGATION */}
            <div className="flex border-b mb-8 overflow-x-auto no-scrollbar bg-white rounded-t-[2rem] border-slate-200">
                <button onClick={() => setActiveTab('overview')} className={tabClasses('overview')}><Activity size={14} /> Master Overview</button>
                <button onClick={() => setActiveTab('hr')} className={tabClasses('hr')}><ShieldCheck size={14} /> HR & Compliance</button>
                <button onClick={() => setActiveTab('finance')} className={tabClasses('finance')}><Banknote size={14} /> Finance & ROI</button>
                <button onClick={() => setActiveTab('month_close')} className={tabClasses('month_close')}><LockKeyhole size={14} /> Month Close</button>
            </div>

            {/* TAB: FINANCE & ROI */}
            {activeTab === 'finance' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <AgingKpi label="Realized EBITDA" value={reports.ebitda} color="text-slate-900" />
                        <AgingKpi label="IVA Net Position" value={vatReport.netVatPosition} color="text-indigo-600" isAlert={vatReport.netVatPosition > 5000} />
                        <AgingKpi label="Direct Staff Burn" value={reports.staffWages} color="text-rose-600" />
                        <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><TrendingUp size={80}/></div>
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-70">Gross Profit Margin</p>
                            <div className="flex justify-between items-end relative z-10">
                                <p className="text-2xl font-black tracking-tighter">{((reports.grossProfit / (reports.settledRev || 1)) * 100).toFixed(1)}%</p>
                                <CheckCircle size={20} className="text-emerald-200" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-white border border-slate-200 p-1.5 rounded-2xl w-fit shadow-sm">
                        <button onClick={() => setFinanceSubTab('ledger')} className={subTabClasses('ledger')}>Ledger</button>
                        <button onClick={() => setFinanceSubTab('reports')} className={subTabClasses('reports')}>P&L Reports</button>
                        <button onClick={() => setFinanceSubTab('vat')} className={subTabClasses('vat')}>VAT Summary</button>
                        <button onClick={() => setFinanceSubTab('payroll')} className={subTabClasses('payroll')}>Payroll</button>
                        <button onClick={() => setFinanceSubTab('spend')} className={subTabClasses('spend')}>Expenses</button>
                    </div>

                    {financeSubTab === 'reports' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-2">
                            <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
                                <h3 className="text-xl font-black uppercase tracking-tight mb-8">Profit & Loss Performance</h3>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            { name: 'Sep', rev: 45000, cost: 32000 },
                                            { name: 'Oct', rev: 52000, cost: 34000 },
                                            { name: 'Nov', rev: 48000, cost: 31000 },
                                            { name: 'Dec', rev: 61000, cost: 38000 },
                                            { name: 'Jan', rev: 55000, cost: 35000 },
                                            { name: 'Feb', rev: reports.settledRev, cost: reports.staffWages + reports.opEx },
                                        ]}>
                                            <defs>
                                                <linearGradient id="pnlRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--status-active))" stopOpacity={0.1}/><stop offset="95%" stopColor="hsl(var(--status-active))" stopOpacity={0}/></linearGradient>
                                            </defs>
                                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                                            <Tooltip contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                            <Area type="monotone" dataKey="rev" name="Revenue" stroke="hsl(var(--status-active))" fill="url(#pnlRev)" strokeWidth={3} />
                                            <Area type="monotone" dataKey="cost" name="Total Cost" stroke="hsl(var(--status-error))" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-8 pt-8 border-t flex justify-between">
                                    <div className="text-center px-6"><p className="text-2xl font-black text-slate-900">€450k</p><p className="text-[8px] font-black text-slate-400 uppercase mt-1">LTM Revenue</p></div>
                                    <div className="text-center px-6 border-x"><p className="text-2xl font-black text-emerald-600">+12%</p><p className="text-[8px] font-black text-slate-400 uppercase mt-1">MoM Yield</p></div>
                                    <div className="text-center px-6"><p className="text-2xl font-black text-slate-900">€1.2M</p><p className="text-[8px] font-black text-slate-400 uppercase mt-1">Projected Annual</p></div>
                                </div>
                            </div>
                            
                            <div className="space-y-6">
                                <DetailCard title="Service-Type Yield">
                                    <div className="space-y-5">
                                        {Object.entries(reports.serviceStats).map(([type, stats]: [string, any]) => (
                                            <div key={type} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-lg transition-all">
                                                <div className="flex justify-between mb-3">
                                                    <span className="text-[10px] font-black uppercase text-slate-900">{type}</span>
                                                    <span className="text-[10px] font-black text-emerald-600">{Math.round(((stats.revenue - stats.cost) / stats.revenue) * 100)}% Margin</span>
                                                </div>
                                                <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-slate-900" style={{ width: `${(stats.cost / stats.revenue) * 100}%` }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </DetailCard>
                                <div className="bg-slate-950 p-8 rounded-[2.5rem] text-white text-center shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform"><Target size={80}/></div>
                                    <p className="text-[10px] font-black uppercase text-primary tracking-[0.4em] mb-4">Strategic Forecast</p>
                                    <p className="text-sm text-slate-300 font-medium leading-relaxed">Scaling Costa Blanca "Live-in" care by 12% next month will yield €18k additional EBITDA based on current clinical overheads.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {financeSubTab === 'vat' && (
                        <div className="space-y-8 animate-in fade-in duration-500">
                            <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12"><Calculator size={140} /></div>
                                <h3 className="text-xl font-black uppercase tracking-tight mb-8">IVA / VAT Liability Protocol</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">VAT Collected (Output)</p>
                                        <p className="text-3xl font-black text-slate-900">€{vatReport.vatCollected.toLocaleString()}</p>
                                        <p className="text-[8px] font-bold text-slate-400">Total IVA from Client Invoices</p>
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">VAT Deductible (Input)</p>
                                        <p className="text-3xl font-black text-rose-600">€{vatReport.vatPaid.toLocaleString()}</p>
                                        <p className="text-[8px] font-bold text-slate-400">Recoverable from Supplier OpEx</p>
                                    </div>
                                    <div className="bg-slate-900 p-6 rounded-[2rem] text-white">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-4">Estimated Tax Liability</p>
                                        <p className="text-3xl font-black tracking-tighter">€{vatReport.netVatPosition.toLocaleString()}</p>
                                        <button className="mt-6 w-full py-2 bg-white/10 hover:bg-white text-white hover:text-slate-900 rounded-xl text-[9px] font-black uppercase transition-all">Prepare Modelo 303 Draft</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB: MONTH CLOSE */}
            {activeTab === 'month_close' && (
                <div className="max-w-4xl mx-auto space-y-10 animate-in slide-in-from-bottom-4 duration-500 pb-32">
                    <div className="text-center">
                        <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center text-white mx-auto mb-8 shadow-2xl relative transition-all duration-700 ${currentPeriod?.isLocked ? 'bg-emerald-600 rotate-[360deg]' : 'bg-slate-950'}`}>
                            {currentPeriod?.isLocked ? <ShieldCheck size={40} /> : <LockKeyhole size={40} />}
                        </div>
                        <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">{currentPeriod?.month} Settlement</h2>
                        <p className="text-slate-500 font-medium text-lg mt-2">{currentPeriod?.isLocked ? 'Ledger sealed and synchronized with Accountant Pack.' : 'Formal period lock for regional and departmental ledgers.'}</p>
                    </div>

                    <div className="bg-white rounded-[3rem] border-2 border-slate-100 p-12 shadow-2xl space-y-10 relative overflow-hidden">
                        {currentPeriod?.isLocked && <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center pointer-events-none"></div>}
                        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] text-center mb-6">Integrity Protocol Stack</h3>
                        
                        <div className="space-y-4">
                            <CloseProtocolItem label="Confirm all clinical visit timesheets" checked={currentPeriod?.checklist.invoicesValidated} onToggle={() => toggleChecklistItem('invoicesValidated')} />
                            <CloseProtocolItem label="Verify B2B Invoice Reconciliation" checked={currentPeriod?.checklist.paymentsRecorded} onToggle={() => toggleChecklistItem('paymentsRecorded')} />
                            <CloseProtocolItem label="Finalize regional expense OpEx vault" checked={currentPeriod?.checklist.expensesSettled} onToggle={() => toggleChecklistItem('expensesSettled')} />
                            <CloseProtocolItem label="Sync VAT/IVA Collectable Matrix" checked={currentPeriod?.checklist.vatGenerated} onToggle={() => toggleChecklistItem('vatGenerated')} />
                            <CloseProtocolItem label="Authorize Gross Payroll Totals" checked={currentPeriod?.checklist.payrollFinalized} onToggle={() => toggleChecklistItem('payrollFinalized')} />
                            <CloseProtocolItem label="Dispatch Accountant Audit Pack" checked={currentPeriod?.checklist.accountantPackSent} onToggle={() => toggleChecklistItem('accountantPackSent')} />
                        </div>

                        <div className="pt-10 border-t border-slate-50 space-y-6">
                            <div className={`p-6 rounded-3xl flex gap-5 transition-colors ${currentPeriod?.isLocked ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
                                <AlertTriangle className={currentPeriod?.isLocked ? 'text-emerald-600' : 'text-red-600'} size={24} />
                                <p className={`text-xs font-bold leading-relaxed uppercase tracking-tight ${currentPeriod?.isLocked ? 'text-emerald-900' : 'text-red-900'}`}>
                                    {currentPeriod?.isLocked 
                                        ? "This period is locked. Modifications require a 'Fiscal Re-Opening' audit event with Senior Admin signature."
                                        : "Period Lock is irreversible. Ensure all checklist items are verified to prevent silent edits."
                                    }
                                </p>
                            </div>
                            
                            {!currentPeriod?.isLocked && (
                                <button 
                                    onClick={handleLockMonth}
                                    disabled={isLocking}
                                    className="w-full py-7 bg-slate-950 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm shadow-2xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-4 active:scale-[0.98]"
                                >
                                    {isLocking ? <Loader2 className="animate-spin" /> : <Lock size={20} />} 
                                    {isLocking ? 'Synchronizing State...' : 'Commit Protocol & Seal Ledger'}
                                </button>
                            )}
                        </div>
                    </div>

                    {currentPeriod?.overrides && currentPeriod.overrides.length > 0 && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                             <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em] ml-4">Administrative Integrity Log</h3>
                             <div className="space-y-4">
                                 {currentPeriod.overrides.map(ovr => (
                                     <div key={ovr.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6">
                                         <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shrink-0"><LockOpen size={20}/></div>
                                         <div className="flex-1">
                                             <div className="flex justify-between items-center mb-1">
                                                 <span className="text-xs font-black uppercase text-slate-900">{ovr.action}: {ovr.adminName}</span>
                                                 <span className="text-[9px] font-mono text-slate-400">{new Date(ovr.timestamp).toLocaleString()}</span>
                                             </div>
                                             <p className="text-[11px] text-slate-500 font-medium italic">"{ovr.reason}"</p>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        </div>
                    )}
                </div>
            )}

            {/* OVERRIDE MODAL */}
            <Modal isOpen={isOverrideModalOpen} onClose={() => setIsOverrideModalOpen(false)} title="Administrative Override Protocol">
                <form onSubmit={handleUnlockOverride} className="space-y-8 p-2">
                    <div className="bg-amber-600 p-8 rounded-[2.5rem] text-white flex gap-6 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 p-8 opacity-10"><ShieldAlert size={100} /></div>
                        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-lg shrink-0 relative z-10"><LockOpen size={28} /></div>
                        <div className="relative z-10">
                            <h4 className="text-base font-black uppercase tracking-tight">Period Re-Opening</h4>
                            <p className="text-xs text-amber-100 leading-relaxed font-medium mt-1">Unlocking a sealed month is a major compliance event. This will be logged in the immutable audit trail for external auditors.</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mandatory Justification Reason</label>
                        <textarea 
                            required 
                            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-medium focus:bg-white outline-none transition-all resize-none shadow-inner"
                            placeholder="e.g. Correction of confirmed hours for staff ID s2 after regional audit..."
                            value={overrideReason}
                            onChange={e => setOverrideReason(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-4">
                        <button type="button" onClick={() => setIsOverrideModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase text-[10px] tracking-widest">Cancel</button>
                        <button type="submit" className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl hover:bg-amber-600 transition-all">Authorize Re-Opening</button>
                    </div>
                </form>
            </Modal>

            {/* ACCOUNTANT PACK MODAL */}
            <Modal isOpen={isPackModalOpen} onClose={() => setIsPackModalOpen(false)} title="Accountant Pack Generator">
                <div className="space-y-8 p-2">
                    <div className="bg-slate-900 p-8 rounded-[3rem] text-white flex gap-6 relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 p-8 opacity-10"><PackageOpen size={100} /></div>
                        <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shrink-0 relative z-10"><Archive size={28} /></div>
                        <div className="relative z-10">
                            <h4 className="text-base font-black uppercase tracking-tight">Audit Ready Export</h4>
                            <p className="text-xs text-slate-400 leading-relaxed font-medium mt-1">Generating bundle for: <strong>{activePeriodId}</strong>. Includes all receipts, VAT logs, and staff hours from confirmed shifts.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <PackItem label="Clinical Visit Ledger (XLSX)" checked />
                        <PackItem label="Receipt & Expenditure Vault (ZIP)" checked />
                        <PackItem label="Staff Hours & Payroll Readiness Summary" checked />
                        <PackItem label="IVA/VAT Net Summary Report (PDF)" checked />
                        <PackItem label="Contract Modifications Compliance Log" checked />
                    </div>

                    <div className="pt-6 border-t flex flex-col gap-4">
                        <button onClick={() => { toggleChecklistItem('accountantPackSent'); setIsPackModalOpen(false); }} className="w-full py-5 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-slate-950 transition-all">
                            Compile & Dispatch to External Auditor
                        </button>
                    </div>
                </div>
            </Modal>
        </DashboardPage>
    );
};

// --- SUB-COMPONENTS ---
const AgingKpi = ({ label, value, color, isAlert }: any) => (
    <div className={`bg-white p-6 rounded-3xl border ${isAlert ? 'border-red-100 shadow-red-900/5' : 'border-slate-200'} shadow-sm flex flex-col gap-4 group hover:shadow-xl transition-all`}>
        <div className="flex justify-between items-start">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
            {isAlert && <AlertTriangle size={14} className="text-red-500 animate-pulse" />}
        </div>
        <p className={`text-2xl font-black tracking-tighter ${color}`}>€{value.toLocaleString()}</p>
    </div>
);

const DetailCard = ({ title, children }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-50 pb-4">{title}</h3>
        {children}
    </div>
);

const CloseProtocolItem = ({ label, checked, onToggle }: { label: string, checked?: boolean, onToggle: () => void }) => (
    <div onClick={onToggle} className={`flex items-center justify-between p-6 rounded-[2rem] border transition-all cursor-pointer group ${checked ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200 hover:border-red-200'}`}>
        <span className={`text-[11px] font-black uppercase tracking-tight ${checked ? 'text-emerald-700' : 'text-slate-400 group-hover:text-slate-600'}`}>{label}</span>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${checked ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white border-2 border-slate-200 text-transparent'}`}><Check size={18} strokeWidth={3} /></div>
    </div>
);

const PackItem = ({ label, checked }: { label: string, checked: boolean }) => (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white transition-all">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${checked ? 'bg-emerald-500 text-white' : 'bg-slate-200'}`}><Check size={14} /></div>
        <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{label}</span>
    </div>
);

export default HRFinanceDashboard;
