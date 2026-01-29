
import React, { useState, useMemo, useEffect } from 'react';
import { 
    CreditCard, Receipt, TrendingUp, TrendingDown, 
    Clock, BadgeEuro, Banknote, Activity, ShieldCheck, 
    Search, Plus, Filter, Loader2, MapPin, Save
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, Region, Invoice, Client, Staff, Shift } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';
import Modal from '../components/Modal';

const Billing: React.FC = () => {
    const { t, language } = useLanguage();
    const [activeTab, setActiveTab] = useState<'roi' | 'invoices' | 'expenses' | 'payroll'>('roi');
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);

    // Modals
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [newInvoice, setNewInvoice] = useState({
        number: `ANC-2025-${Math.floor(Math.random() * 9000) + 1000}`,
        clientName: '',
        total: 0,
        status: 'Sent'
    });

    useEffect(() => { 
        loadData(); 
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [inv, exp] = await Promise.all([
                api.invoices.list(),
                api.expenses.list()
            ]);
            setInvoices(inv);
            setExpenses(exp);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleCreateInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        const inv: Invoice = {
            id: `inv_${Date.now()}`,
            number: newInvoice.number,
            clientId: 'manual',
            clientName: newInvoice.clientName,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString().split('T')[0],
            status: newInvoice.status as any,
            type: 'Service',
            taxRate: 21,
            subtotal: newInvoice.total / 1.21,
            taxAmount: (newInvoice.total / 1.21) * 0.21,
            total: newInvoice.total,
            // Fix: Added missing required property balanceRemaining
            balanceRemaining: newInvoice.status === 'Paid' ? 0 : newInvoice.total,
            lineItems: []
        };
        setInvoices([inv, ...invoices]);
        setIsInvoiceModalOpen(false);
        setNewInvoice({ number: `ANC-2025-${Math.floor(Math.random() * 9000) + 1000}`, clientName: '', total: 0, status: 'Sent' });
    };
    
    const kpiData = useMemo(() => {
        const regionInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        const regionExpenses = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        const totalRevenue = regionInvoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
        const outstanding = regionInvoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);
        // Fix: Use totalAmount instead of amount to align with Expense interface
        const totalExpenses = regionExpenses.reduce((sum, e) => sum + (e.totalAmount || 0), 0);
        const netIncome = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;
        return { totalRevenue, outstanding, totalExpenses, netIncome, profitMargin };
    }, [invoices, expenses, selectedRegion]);

    const inputClasses = "w-full bg-muted/30 border border-input rounded-lg p-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all";
    const labelClasses = "text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1.5 ml-1";

    if (loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center p-12 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
                <p className="text-sm font-medium uppercase tracking-widest">Syncing Fiscal Infrastructure...</p>
            </div>
        );
    }

    return (
        <DashboardPage 
            title="Finance & ROI" 
            subtitle="Real-time Capital Flow & Operational Yield"
            actions={
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select 
                            value={selectedRegion} 
                            onChange={(e) => setSelectedRegion(e.target.value as any)} 
                            className="appearance-none bg-background border rounded-lg px-9 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer shadow-sm"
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
            <div className="flex gap-4 border-b mb-6 overflow-x-auto no-scrollbar">
                {[
                    { id: 'roi', label: 'Performance Matrix', icon: Activity },
                    { id: 'invoices', label: 'Income Registry', icon: BadgeEuro },
                    { id: 'expenses', label: 'OpEx Vault', icon: Receipt },
                    { id: 'payroll', label: 'Payroll Engine', icon: Banknote }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 whitespace-nowrap flex items-center gap-2 ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                    >
                        <tab.icon className="h-4 w-4" /> {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'roi' && (
                <div className="space-y-6 animate-in fade-in duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <FinanceKpi title="Realized Revenue" value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} icon={TrendingUp} variant="active" />
                        <FinanceKpi title="Receivables" value={`€${kpiData.outstanding.toLocaleString()}`} trend="Maturity Pending" icon={Clock} variant="warning" />
                        <FinanceKpi title="Direct OpEx" value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Regional Burn" icon={TrendingDown} variant="error" />
                        <FinanceKpi title="EBITDA" value={`€${kpiData.netIncome.toLocaleString()}`} trend="Verified" icon={ShieldCheck} variant="active" />
                    </div>

                    <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                                <Activity className="h-5 w-5 text-primary" />
                                Yield Analysis Matrix
                            </h3>
                        </div>
                        <div className="p-6 h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={[
                                    { name: 'Jan', rev: 4000, exp: 2400 },
                                    { name: 'Feb', rev: 3000, exp: 1398 },
                                    { name: 'Mar', rev: 2000, exp: 9800 },
                                    { name: 'Apr', rev: 2780, exp: 3908 },
                                    { name: 'May', rev: 1890, exp: 4800 },
                                    { name: 'Jun', rev: 2390, exp: 3800 },
                                ]}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--status-active))" stopOpacity={0.1}/><stop offset="95%" stopColor="hsl(var(--status-active))" stopOpacity={0}/></linearGradient>
                                        <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--status-error))" stopOpacity={0.1}/><stop offset="95%" stopColor="hsl(var(--status-error))" stopOpacity={0}/></linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} stroke="hsl(var(--muted))" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                                    <Tooltip contentStyle={{borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))'}} />
                                    <Area type="monotone" dataKey="rev" stroke="hsl(var(--status-active))" strokeWidth={2} fill="url(#colorRev)" />
                                    <Area type="monotone" dataKey="exp" stroke="hsl(var(--status-error))" strokeWidth={2} fill="url(#colorExp)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'invoices' && (
                <div className="bg-card border rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                    <div className="p-6 border-b flex justify-between items-center gap-4 bg-muted/10">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                            <input 
                                type="text" 
                                placeholder="Search serial numbers..." 
                                className="w-full pl-9 pr-4 py-2 bg-background border rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                        <button onClick={() => setIsInvoiceModalOpen(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                            <Plus className="h-4 w-4" /> Create Invoice
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground border-b font-medium">
                                <tr>
                                    <th className="px-6 py-4">Serial Number</th>
                                    <th className="px-6 py-4">Patient Identity</th>
                                    <th className="px-6 py-4 text-right">Settlement</th>
                                    <th className="px-6 py-4">Maturity Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {invoices.map(inv => (
                                    <tr key={inv.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-semibold">{inv.number}</td>
                                        <td className="px-6 py-4 text-muted-foreground">{inv.clientName}</td>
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
            )}

            {/* INVOICE MODAL */}
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Generate Service Ledger">
                <form onSubmit={handleCreateInvoice} className="space-y-6">
                    <div className="space-y-1.5">
                        <label className={labelClasses}>Invoice Reference</label>
                        <input readOnly className={`${inputClasses} bg-muted font-mono`} value={newInvoice.number} />
                    </div>
                    <div className="space-y-1.5">
                        <label className={labelClasses}>Patient Name / Debtor</label>
                        <input required className={inputClasses} value={newInvoice.clientName} onChange={e => setNewInvoice({...newInvoice, clientName: e.target.value})} placeholder="e.g. Arthur Thompson" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Settlement Amount (€)</label>
                            <input type="number" required className={inputClasses} value={newInvoice.total} onChange={e => setNewInvoice({...newInvoice, total: parseFloat(e.target.value)})} />
                        </div>
                        <div className="space-y-1.5">
                            <label className={labelClasses}>Initial Status</label>
                            <select className={inputClasses} value={newInvoice.status} onChange={e => setNewInvoice({...newInvoice, status: e.target.value})}>
                                <option value="Sent">Sent (Pending)</option>
                                <option value="Paid">Paid (Closed)</option>
                                <option value="Draft">Draft</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2">
                        <Save size={18} /> Seal & Dispatch Ledger
                    </button>
                </form>
            </Modal>
        </DashboardPage>
    );
};

const FinanceKpi = ({ title, value, trend, icon: Icon, variant }: any) => {
    const variants = {
        active: 'bg-status-active/10 text-status-active',
        warning: 'bg-status-warning/10 text-status-warning',
        error: 'bg-status-error/10 text-status-error',
    };

    return (
        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-start justify-between">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${variants[variant as keyof typeof variants]}`}>
                    {trend}
                </div>
            </div>
            <div>
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <h3 className="text-2xl font-bold tracking-tight text-foreground">{value}</h3>
            </div>
        </div>
    );
};

export default Billing;
