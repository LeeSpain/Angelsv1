
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, Receipt, Wallet, ArrowUpRight, ArrowDownRight,
    Printer, Building2, MapPin, Briefcase, Share2, Trash2,
    Edit3, Send, CheckCircle2, ChevronRight,
    Users, Coins, Zap, BellRing, Camera, Sparkles, AlertCircle, FileDigit, ExternalLink,
    Banknote, FileSpreadsheet, BadgeEuro, Mail
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { mockClients, mockExpenses, mockStaff, mockPayroll } from '../services/mockData';
import { shiftService } from '../services/shiftService';
import { Expense, Region, InvoiceLineItem, Invoice, Client, Shift } from '../types';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const Billing: React.FC = () => {
    const { t } = useLanguage();
    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payroll'>('overview');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Live Roster Data for Billing Logic
    const [rosterShifts, setRosterShifts] = useState<Shift[]>([]);

    useEffect(() => {
        // Initial load
        setRosterShifts(shiftService.getAllShifts());
        
        const unsubscribe = shiftService.subscribe((shifts) => {
            setRosterShifts(shifts);
        });
        return () => unsubscribe();
    }, []);
    
    // Expense Filters
    const [expenseSearch, setExpenseSearch] = useState('');
    const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('All');

    // Regional Control
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    
    // Modals
    const [isInvoiceBuilderOpen, setIsInvoiceBuilderOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [isDrillDownOpen, setIsDrillDownOpen] = useState(false);
    
    // Drill Down Data
    const [drillDownTitle, setDrillDownTitle] = useState('');
    const [drillDownItems, setDrillDownItems] = useState<any[]>([]);

    // Data State (Initialized from Mocks)
    const [invoices, setInvoices] = useState<Invoice[]>(
        mockClients.flatMap(client => 
            (client.invoices || []).map(inv => ({
                ...inv,
                clientName: `${client.firstName} ${client.lastName}`,
                clientId: client.id,
                clientRegion: client.region,
                notes: 'Thank you for your business.',
                terms: 'Payment due within 30 days.'
            }))
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    );

    const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
    const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
    
    // PAYROLL STATE
    const [selectedPayrollMonth, setSelectedPayrollMonth] = useState(new Date().getMonth()); // 0-11
    const [selectedPayrollYear, setSelectedPayrollYear] = useState(new Date().getFullYear());
    const [isProcessingPayroll, setIsProcessingPayroll] = useState(false);

    // --- INVOICE BUILDER STATE ---
    const [currentInvoice, setCurrentInvoice] = useState<Partial<Invoice>>({
        number: '',
        type: 'Standard',
        status: 'Draft',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
        lineItems: [{ id: '1', description: 'Nursing Care Services', quantity: 1, unitPrice: 0, total: 0 }],
        taxRate: 21,
        notes: 'Thank you for choosing Angels Nursing Care.',
        terms: 'Please quote invoice number on bank transfer.'
    });
    const [selectedClientForInvoice, setSelectedClientForInvoice] = useState<Client | null>(null);

    // New Expense Form State
    const [newExpense, setNewExpense] = useState<{
        category: Expense['category'];
        description: string;
        amount: number;
        taxRate: number;
        date: string;
        status: Expense['status'];
        region: Region;
        receiptImage?: string;
    }>({
        category: 'Supplies',
        description: '',
        amount: 0,
        taxRate: 21,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending',
        region: 'Costa del Sol'
    });

    const receiptInputRef = useRef<HTMLInputElement>(null);
    const [isAnalyzingReceipt, setIsAnalyzingReceipt] = useState(false);

    // --- COMPUTED DATA ---

    const filteredInvoices = useMemo(() => {
        let data = selectedRegion === 'All' ? invoices : invoices.filter(inv => inv.clientRegion === selectedRegion);
        if (filterStatus !== 'All') data = data.filter(inv => inv.status === filterStatus);
        if (searchTerm) data = data.filter(inv => inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) || inv.number.toLowerCase().includes(searchTerm.toLowerCase()));
        return data;
    }, [invoices, selectedRegion, filterStatus, searchTerm]);

    const filteredExpenses = useMemo(() => {
        let data = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        if (expenseCategoryFilter !== 'All') data = data.filter(e => e.category === expenseCategoryFilter);
        if (expenseSearch) data = data.filter(e => e.description.toLowerCase().includes(expenseSearch.toLowerCase()));
        return data;
    }, [expenses, selectedRegion, expenseCategoryFilter, expenseSearch]);

    // Overview KPIs
    const kpiData = useMemo(() => {
        const regionInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        const regionExpenses = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);

        const totalRevenue = regionInvoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
        const outstanding = regionInvoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);
        const totalExpenses = regionExpenses.reduce((sum, e) => sum + e.amount, 0);
        const netIncome = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;

        return { totalRevenue, outstanding, totalExpenses, netIncome, profitMargin };
    }, [invoices, expenses, selectedRegion]);

    // Payroll Calculation Engine
    const currentPayrollData = useMemo(() => {
        const staffInRegion = selectedRegion === 'All' ? mockStaff : mockStaff.filter(s => s.region === selectedRegion);
        
        return staffInRegion.map(staff => {
            // 1. Get Shifts for Period
            const staffShifts = rosterShifts.filter(s => 
                s.staffId === staff.id && 
                s.status === 'Completed' && // Only pay for completed shifts
                new Date(s.date).getMonth() === selectedPayrollMonth &&
                new Date(s.date).getFullYear() === selectedPayrollYear
            );

            // 2. Calculate Hours
            const hours = staffShifts.reduce((acc, s) => {
                const start = parseInt(s.startTime.split(':')[0]);
                const end = parseInt(s.endTime.split(':')[0]);
                let dur = end - start;
                if (dur < 0) dur += 24; // Handle overnight
                return acc + dur;
            }, 0);

            // 3. Financials
            const rate = staff.hourlyRate || 12; // Fallback rate
            const grossPay = hours * rate;
            
            // Spanish Social Security (approx 32% employer cost simulation)
            const socialSecurity = grossPay * 0.32;
            const totalCost = grossPay + socialSecurity;

            // Status Check
            let status: 'Ready' | 'Missing Info' | 'Processed' = 'Ready';
            if (!staff.bankDetails?.iban) status = 'Missing Info';

            return {
                id: staff.id,
                name: `${staff.firstName} ${staff.lastName}`,
                role: staff.role,
                contract: staff.contractType || 'Hourly',
                shiftsCount: staffShifts.length,
                hours,
                rate,
                grossPay,
                socialSecurity,
                totalCost,
                status,
                iban: staff.bankDetails?.iban
            };
        }).sort((a,b) => b.totalCost - a.totalCost);
    }, [mockStaff, rosterShifts, selectedRegion, selectedPayrollMonth, selectedPayrollYear]);

    const payrollTotals = useMemo(() => {
        return currentPayrollData.reduce((acc, item) => ({
            gross: acc.gross + item.grossPay,
            tax: acc.tax + item.socialSecurity,
            total: acc.total + item.totalCost,
            staffCount: acc.staffCount + (item.hours > 0 ? 1 : 0)
        }), { gross: 0, tax: 0, total: 0, staffCount: 0 });
    }, [currentPayrollData]);

    // Chart Data
    const chartData = useMemo(() => {
        const data = [
            { name: 'Supplies', value: 0 },
            { name: 'Travel', value: 0 },
            { name: 'Payroll', value: 0 },
            { name: 'Rent', value: 0 },
            { name: 'Other', value: 0 },
        ];
        
        filteredExpenses.forEach(e => {
            const idx = data.findIndex(d => d.name === e.category);
            if (idx !== -1) data[idx].value += e.amount;
            else data[4].value += e.amount;
        });
        
        return data.filter(d => d.value > 0).sort((a,b) => b.value - a.value);
    }, [filteredExpenses]);

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    // --- ACTIONS ---

    const handleOpenDrillDown = (type: 'revenue' | 'expenses' | 'outstanding') => {
        if (type === 'revenue') {
            setDrillDownTitle('Revenue Breakdown (Paid Invoices)');
            setDrillDownItems(filteredInvoices.filter(i => i.status === 'Paid').map(i => ({ label: i.number, subLabel: i.clientName, value: i.total, status: 'Paid' })));
        } else if (type === 'expenses') {
            setDrillDownTitle('Expense Breakdown');
            setDrillDownItems(filteredExpenses.map(e => ({ label: e.description, subLabel: e.category, value: e.amount, status: e.status })));
        } else {
            setDrillDownTitle('Outstanding Invoices');
            setDrillDownItems(filteredInvoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').map(i => ({ label: i.number, subLabel: i.clientName, value: i.total, status: i.status })));
        }
        setIsDrillDownOpen(true);
    };

    const handleOpenInvoiceBuilder = (inv?: Invoice) => {
        if (inv) {
            setCurrentInvoice({...inv});
            const client = mockClients.find(c => c.id === inv.clientId);
            setSelectedClientForInvoice(client || null);
        } else {
            setCurrentInvoice({
                number: `ANC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
                type: 'Standard',
                status: 'Draft',
                date: new Date().toISOString().split('T')[0],
                dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
                lineItems: [{ id: '1', description: 'Nursing Care Services', quantity: 1, unitPrice: 0, total: 0 }],
                taxRate: 21,
                notes: 'Thank you for choosing Angels Nursing Care.',
                terms: 'Please quote invoice number on bank transfer.'
            });
            setSelectedClientForInvoice(null);
        }
        setIsInvoiceBuilderOpen(true);
    };

    const handleSaveInvoice = (status: Invoice['status']) => {
        const total = currentInvoice.lineItems?.reduce((sum, item) => sum + item.total, 0) || 0;
        const tax = total * ((currentInvoice.taxRate || 0) / 100);
        
        const newInv: Invoice = {
            id: currentInvoice.id || `inv_${Date.now()}`,
            ...currentInvoice as Invoice,
            status,
            subtotal: total,
            taxAmount: tax,
            total: total + tax,
            clientName: selectedClientForInvoice ? `${selectedClientForInvoice.firstName} ${selectedClientForInvoice.lastName}` : currentInvoice.clientName,
            clientId: selectedClientForInvoice?.id || currentInvoice.clientId || '',
            clientRegion: selectedClientForInvoice?.region || currentInvoice.clientRegion || 'Costa del Sol'
        };

        if (currentInvoice.id) {
            setInvoices(prev => prev.map(i => i.id === newInv.id ? newInv : i));
        } else {
            setInvoices(prev => [newInv, ...prev]);
        }
        setIsInvoiceBuilderOpen(false);
    };

    const handleClientSelect = (clientId: string) => {
        const client = mockClients.find(c => c.id === clientId);
        if (client) {
            setSelectedClientForInvoice(client);
            setCurrentInvoice(prev => ({...prev, clientId: client.id, clientName: `${client.firstName} ${client.lastName}`, recipientNif: client.nie}));
        }
    };

    const updateLineItem = (idx: number, field: keyof InvoiceLineItem, value: any) => {
        const items = [...(currentInvoice.lineItems || [])];
        items[idx] = { ...items[idx], [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
            items[idx].total = items[idx].quantity * items[idx].unitPrice;
        }
        setCurrentInvoice({...currentInvoice, lineItems: items});
    };

    const addLineItem = () => {
        setCurrentInvoice(prev => ({
            ...prev,
            lineItems: [...(prev.lineItems || []), { id: `li_${Date.now()}`, description: '', quantity: 1, unitPrice: 0, total: 0 }]
        }));
    };

    const removeLineItem = (idx: number) => {
        const items = [...(currentInvoice.lineItems || [])];
        items.splice(idx, 1);
        setCurrentInvoice({...currentInvoice, lineItems: items});
    };

    // Expenses Logic
    const handleSaveExpense = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingExpenseId) {
            setExpenses(prev => prev.map(ex => ex.id === editingExpenseId ? { ...ex, ...newExpense } : ex));
        } else {
            const expense: Expense = { id: `ex_${Date.now()}`, ...newExpense };
            setExpenses(prev => [expense, ...prev]);
        }
        setIsExpenseModalOpen(false);
    };

    const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const base64 = ev.target?.result as string;
                setNewExpense(prev => ({ ...prev, receiptImage: base64 }));
                setIsAnalyzingReceipt(true);
                const analysis = await geminiService.analyzeReceipt(base64);
                if (analysis.amount) setNewExpense(prev => ({ ...prev, amount: analysis.amount!, description: analysis.description || prev.description, category: analysis.category as any || prev.category, date: analysis.date || prev.date }));
                setIsAnalyzingReceipt(false);
            };
            reader.readAsDataURL(file);
        }
    };

    // Payroll Logic
    const handleRunPayroll = () => {
        if (window.confirm(`Process final payroll for ${new Date(selectedPayrollYear, selectedPayrollMonth).toLocaleString('default', { month: 'long' })}? This will generate payslips.`)) {
            setIsProcessingPayroll(true);
            setTimeout(() => {
                setIsProcessingPayroll(false);
                alert("Payroll processed successfully! 14 payslips generated and queued for email.");
            }, 2000);
        }
    };

    const tabKeys = {
        'overview': 'billing.tab.overview',
        'invoices': 'billing.tab.invoices',
        'expenses': 'billing.tab.expenses',
        'payroll': 'billing.tab.payroll'
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* TOP BAR */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-sm sticky top-0 z-10 px-1">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('billing.title')}</h1>
                    <p className="text-slate-500 text-sm">{selectedRegion}</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-sm cursor-pointer"
                        >
                            <option value="All">{t('common.all_regions')}</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    </div>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        {['overview', 'invoices', 'expenses', 'payroll'].map(tab => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === tab ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                {t(tabKeys[tab as keyof typeof tabKeys])}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    {/* KPI CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div onClick={() => handleOpenDrillDown('revenue')} className="cursor-pointer">
                            <StatCard title={t('billing.kpi.revenue')} value={`€${kpiData.totalRevenue.toLocaleString()}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={kpiData.profitMargin > 20} icon={Wallet} color="green" />
                        </div>
                        <div onClick={() => handleOpenDrillDown('outstanding')} className="cursor-pointer">
                            <StatCard title={t('billing.kpi.outstanding')} value={`€${kpiData.outstanding.toLocaleString()}`} trend="Receivables" trendUp={false} icon={Clock} color="orange" />
                        </div>
                        <div onClick={() => handleOpenDrillDown('expenses')} className="cursor-pointer">
                            <StatCard title={t('billing.kpi.expenses')} value={`€${kpiData.totalExpenses.toLocaleString()}`} trend="Costs" trendUp={false} icon={ArrowDownRight} color="red" />
                        </div>
                        <StatCard title={t('billing.kpi.net')} value={`€${kpiData.netIncome.toLocaleString()}`} trend="Profit" trendUp={kpiData.netIncome > 0} icon={TrendingUp} color="blue" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-6">Financial Performance (YTD)</h3>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={[
                                        { name: 'Jan', Rev: 4000, Exp: 2400 },
                                        { name: 'Feb', Rev: 3000, Exp: 1398 },
                                        { name: 'Mar', Rev: 2000, Exp: 9800 },
                                        { name: 'Apr', Rev: 2780, Exp: 3908 },
                                        { name: 'May', Rev: 1890, Exp: 4800 },
                                        { name: 'Jun', Rev: 2390, Exp: 3800 },
                                    ]}>
                                        <defs>
                                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                                            <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
                                        </defs>
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                        <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                        <RechartsTooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                        <Area type="monotone" dataKey="Rev" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                                        <Area type="monotone" dataKey="Exp" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <h3 className="font-bold text-slate-800 mb-2">Expense Breakdown</h3>
                            <div className="flex-1 h-64 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RePieChart>
                                        <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                            {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                        </Pie>
                                        <RechartsTooltip />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                    </RePieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-12 text-center pointer-events-none">
                                    <span className="text-xs text-slate-400 font-bold uppercase">Total</span>
                                    <div className="text-lg font-bold text-slate-800">€{(kpiData.totalExpenses / 1000).toFixed(1)}k</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* INVOICES TAB */}
            {activeTab === 'invoices' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                        <div className="flex gap-3 items-center flex-1">
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input 
                                    type="text" 
                                    placeholder={t('common.search')} 
                                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex bg-white border border-slate-200 rounded-lg p-1">
                                {['All', 'Paid', 'Sent', 'Overdue'].map(s => (
                                    <button 
                                        key={s} 
                                        onClick={() => setFilterStatus(s as any)}
                                        className={`px-3 py-1 text-xs font-bold rounded ${filterStatus === s ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        {t(`invoice.${s.toLowerCase()}`) || s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button onClick={() => handleOpenInvoiceBuilder()} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-red-700 shadow-sm">
                            <Plus size={16} className="mr-2" /> {t('billing.invoice.new')}
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm min-w-[800px]">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">{t('invoice.number')}</th>
                                        <th className="px-6 py-3 font-medium">{t('invoice.bill_to')}</th>
                                        <th className="px-6 py-3 font-medium">{t('invoice.date')}</th>
                                        <th className="px-6 py-3 font-medium text-right">{t('invoice.total')}</th>
                                        <th className="px-6 py-3 font-medium">{t('invoice.status')}</th>
                                        <th className="px-6 py-3 font-medium text-right">{t('billing.payroll.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredInvoices.map(inv => (
                                        <tr key={inv.id} className="hover:bg-slate-50 cursor-pointer group" onClick={() => handleOpenInvoiceBuilder(inv)}>
                                            <td className="px-6 py-4 font-bold text-slate-700">{inv.number}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-900">{inv.clientName}</div>
                                                <div className="text-xs text-slate-500">{inv.clientRegion}</div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">{inv.date}</td>
                                            <td className="px-6 py-4 text-right font-mono font-bold text-slate-800">€{inv.total.toFixed(2)}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                    inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                    inv.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                                    inv.status === 'Sent' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {t(`invoice.${inv.status.toLowerCase()}`) || inv.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Printer size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredInvoices.length === 0 && (
                                        <tr><td colSpan={6} className="text-center py-12 text-slate-400">No invoices found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* EXPENSES TAB */}
            {activeTab === 'expenses' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                        <div className="flex gap-3 items-center flex-1">
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input 
                                    type="text" 
                                    placeholder={t('common.search')} 
                                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
                                    value={expenseSearch}
                                    onChange={(e) => setExpenseSearch(e.target.value)}
                                />
                            </div>
                            <select 
                                className="bg-white border border-slate-300 text-slate-700 rounded-lg px-3 py-2 text-sm outline-none"
                                value={expenseCategoryFilter}
                                onChange={(e) => setExpenseCategoryFilter(e.target.value)}
                            >
                                <option value="All">All Categories</option>
                                <option value="Supplies">Supplies</option>
                                <option value="Travel">Travel</option>
                                <option value="Payroll">Payroll</option>
                                <option value="Rent">Rent</option>
                            </select>
                        </div>
                        <button onClick={() => { setEditingExpenseId(null); setIsExpenseModalOpen(true); }} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-700 shadow-sm">
                            <Plus size={16} className="mr-2" /> {t('billing.expense.log')}
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm min-w-[800px]">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">{t('invoice.date')}</th>
                                        <th className="px-6 py-3 font-medium">{t('docs.category')}</th>
                                        <th className="px-6 py-3 font-medium">{t('invoice.item_desc')}</th>
                                        <th className="px-6 py-3 font-medium text-right">{t('invoice.price')}</th>
                                        <th className="px-6 py-3 font-medium">{t('common.region')}</th>
                                        <th className="px-6 py-3 font-medium text-right">Receipt</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredExpenses.map(exp => (
                                        <tr key={exp.id} className="hover:bg-slate-50 group">
                                            <td className="px-6 py-4 text-slate-500">{exp.date}</td>
                                            <td className="px-6 py-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">{exp.category}</span></td>
                                            <td className="px-6 py-4 font-medium text-slate-800">{exp.description}</td>
                                            <td className="px-6 py-4 text-right font-mono font-bold text-slate-800">€{exp.amount.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-slate-500">{exp.region}</td>
                                            <td className="px-6 py-4 text-right">
                                                {exp.receiptImage ? <CheckCircle2 size={18} className="text-emerald-500 inline" /> : <span className="text-slate-300">-</span>}
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredExpenses.length === 0 && (
                                        <tr><td colSpan={6} className="text-center py-12 text-slate-400">No expenses found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* PAYROLL TAB - COMPLETELY REBUILT */}
            {activeTab === 'payroll' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 h-full flex flex-col">
                    {/* Header Controls */}
                    <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center bg-slate-100 p-1 rounded-lg">
                                <button onClick={() => setSelectedPayrollMonth(prev => prev === 0 ? 11 : prev - 1)} className="p-1 hover:bg-white rounded"><ChevronRight className="rotate-180" size={16}/></button>
                                <span className="w-32 text-center font-bold text-slate-800 text-sm">{new Date(selectedPayrollYear, selectedPayrollMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                                <button onClick={() => setSelectedPayrollMonth(prev => prev === 11 ? 0 : prev + 1)} className="p-1 hover:bg-white rounded"><ChevronRight size={16}/></button>
                            </div>
                            <span className="text-xs text-slate-500 font-medium bg-purple-50 text-purple-700 px-2 py-1 rounded border border-purple-100 flex items-center">
                                <Sparkles size={12} className="mr-1"/> Calculated from Shift Roster
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => alert("SEPA File Generation Started")} className="text-slate-600 hover:text-slate-900 px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg flex items-center hover:bg-slate-50">
                                <FileSpreadsheet size={16} className="mr-2" /> SEPA XML
                            </button>
                            <button onClick={handleRunPayroll} disabled={isProcessingPayroll} className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 shadow-md flex items-center disabled:opacity-50">
                                {isProcessingPayroll ? <Zap size={16} className="mr-2 animate-spin" /> : <Banknote size={16} className="mr-2" />}
                                {t('billing.payroll.process')}
                            </button>
                        </div>
                    </div>

                    {/* Stats & Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 shrink-0">
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('billing.payroll.total_cost')}</p>
                            <h3 className="text-2xl font-bold text-slate-800">€{payrollTotals.total.toFixed(2)}</h3>
                            <div className="mt-2 text-xs text-slate-500 flex items-center"><Users size={12} className="mr-1"/> {payrollTotals.staffCount} staff members</div>
                        </div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('billing.payroll.gross')}</p>
                            <h3 className="text-2xl font-bold text-blue-600">€{payrollTotals.gross.toFixed(2)}</h3>
                            <div className="mt-2 text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block">Direct to Staff</div>
                        </div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">{t('billing.payroll.tax')}</p>
                            <h3 className="text-2xl font-bold text-red-600">€{payrollTotals.tax.toFixed(2)}</h3>
                            <div className="mt-2 text-xs text-red-700 bg-red-50 px-2 py-0.5 rounded inline-block">Social Security (~32%)</div>
                        </div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-bold text-slate-700">Payment Status</span>
                                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-bold">Pending</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 mb-2"><div className="w-0 h-full bg-emerald-500 rounded-full"></div></div>
                            <p className="text-xs text-slate-400">0% Paid</p>
                        </div>
                    </div>

                    {/* Main Table */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col flex-1 overflow-hidden">
                        <div className="overflow-y-auto flex-1">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm min-w-[900px]">
                                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-3 font-medium">{t('billing.payroll.employee')}</th>
                                            <th className="px-6 py-3 font-medium">{t('billing.payroll.contract')}</th>
                                            <th className="px-6 py-3 font-medium text-center">{t('billing.payroll.hours')}</th>
                                            <th className="px-6 py-3 font-medium text-right">{t('billing.payroll.rate')}</th>
                                            <th className="px-6 py-3 font-medium text-right">{t('billing.payroll.gross')}</th>
                                            <th className="px-6 py-3 font-medium text-right">{t('billing.payroll.ss_cost')}</th>
                                            <th className="px-6 py-3 font-medium">{t('billing.payroll.status')}</th>
                                            <th className="px-6 py-3 font-medium text-right">{t('billing.payroll.actions')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {currentPayrollData.map(item => (
                                            <tr key={item.id} className="hover:bg-slate-50 group">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-800">{item.name}</div>
                                                    <div className="text-xs text-slate-500">{item.role}</div>
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">{item.contract}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="bg-slate-100 px-2 py-1 rounded font-mono font-bold text-slate-700">{item.hours}h</span>
                                                    <div className="text-[10px] text-slate-400 mt-1">{item.shiftsCount} shifts</div>
                                                </td>
                                                <td className="px-6 py-4 text-right text-slate-500">€{item.rate.toFixed(2)}/hr</td>
                                                <td className="px-6 py-4 text-right font-bold text-slate-800">€{item.grossPay.toFixed(2)}</td>
                                                <td className="px-6 py-4 text-right text-red-600 text-xs">€{item.socialSecurity.toFixed(2)}</td>
                                                <td className="px-6 py-4">
                                                    {item.status === 'Missing Info' ? (
                                                        <span className="flex items-center text-red-600 font-bold text-xs"><AlertCircle size={14} className="mr-1"/> {t('billing.payroll.missing_info')}</span>
                                                    ) : (
                                                        <span className="flex items-center text-emerald-600 font-bold text-xs"><CheckCircle2 size={14} className="mr-1"/> {t('billing.payroll.ready')}</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button title="View Payslip" className="p-1.5 hover:bg-blue-50 text-blue-600 rounded"><FileText size={16}/></button>
                                                        <button title="Email Payslip" className="p-1.5 hover:bg-purple-50 text-purple-600 rounded"><Mail size={16}/></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {currentPayrollData.length === 0 && (
                                            <tr><td colSpan={8} className="text-center py-12 text-slate-400">No payroll data for this period.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODALS --- */}

            {/* DRILL DOWN MODAL */}
            <Modal isOpen={isDrillDownOpen} onClose={() => setIsDrillDownOpen(false)} title={drillDownTitle}>
                <div className="max-h-[60vh] overflow-y-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0">
                            <tr><th className="p-3">Reference</th><th className="p-3">Detail</th><th className="p-3 text-right">Amount</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {drillDownItems.map((item, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="p-3 font-bold text-slate-700">{item.label}</td>
                                    <td className="p-3 text-slate-500">{item.subLabel}</td>
                                    <td className="p-3 text-right font-mono font-bold">€{item.value.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Modal>

            {/* INVOICE BUILDER MODAL - REDESIGNED */}
            <Modal isOpen={isInvoiceBuilderOpen} onClose={() => setIsInvoiceBuilderOpen(false)} title="Invoice Editor" size="2xl">
                <div className="flex flex-col h-[75vh] bg-slate-50 rounded-xl overflow-hidden">
                    {/* Toolbar */}
                    <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shrink-0">
                        <div className="flex items-center gap-4">
                            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('invoice.status')}:</span>
                            <select 
                                value={currentInvoice.status} 
                                onChange={e => setCurrentInvoice({...currentInvoice, status: e.target.value as any})}
                                className="bg-slate-100 border-none text-sm font-bold text-slate-700 rounded px-2 py-1 outline-none cursor-pointer"
                            >
                                <option value="Draft">{t('invoice.draft')}</option>
                                <option value="Sent">{t('invoice.sent')}</option>
                                <option value="Paid">{t('invoice.paid')}</option>
                            </select>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setIsInvoiceBuilderOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg text-sm font-medium">{t('common.cancel')}</button>
                            <button onClick={() => handleSaveInvoice(currentInvoice.status || 'Draft')} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold shadow-md hover:bg-slate-800 flex items-center">
                                <Save size={16} className="mr-2" /> {t('common.save')}
                            </button>
                        </div>
                    </div>

                    {/* Document Surface */}
                    <div className="flex-1 overflow-y-auto p-8">
                        <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-none min-h-[800px] p-8 relative border border-slate-100">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-12">
                                <div>
                                    <div className="text-2xl font-bold text-slate-900 mb-1">{t('invoice.header')}</div>
                                    <div className="text-sm text-slate-500">Angels Nursing Care S.L.</div>
                                    <div className="text-xs text-slate-400 mt-1">Calle Real 12, Malaga<br/>CIF: B-12345678</div>
                                </div>
                                <div className="text-right">
                                    <input 
                                        type="text" 
                                        placeholder="INV-0000"
                                        className="text-right font-mono text-lg font-bold text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none w-32"
                                        value={currentInvoice.number}
                                        onChange={e => setCurrentInvoice({...currentInvoice, number: e.target.value})}
                                    />
                                    <div className="mt-2 text-xs text-slate-500">
                                        {t('invoice.date')}: <input type="date" className="border-none bg-transparent outline-none font-medium text-slate-700" value={currentInvoice.date} onChange={e => setCurrentInvoice({...currentInvoice, date: e.target.value})} />
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {t('invoice.due_date')}: <input type="date" className="border-none bg-transparent outline-none font-medium text-slate-700" value={currentInvoice.dueDate} onChange={e => setCurrentInvoice({...currentInvoice, dueDate: e.target.value})} />
                                    </div>
                                </div>
                            </div>

                            {/* Bill To */}
                            <div className="mb-8 p-4 bg-slate-50 rounded border border-slate-100">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{t('invoice.bill_to')}</label>
                                <div className="flex items-center gap-2">
                                    <select 
                                        className="w-full bg-transparent border-b border-slate-300 py-1 text-sm font-bold text-slate-800 outline-none"
                                        value={currentInvoice.clientId || ''}
                                        onChange={e => handleClientSelect(e.target.value)}
                                    >
                                        <option value="">Select Client...</option>
                                        {mockClients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                                    </select>
                                    {currentInvoice.clientId && (
                                        <Link to="/clients" className="shrink-0 p-1 text-blue-600 hover:bg-blue-50 rounded" title="View Client Profile">
                                            <ExternalLink size={16} />
                                        </Link>
                                    )}
                                </div>
                                {currentInvoice.recipientNif && <div className="text-xs text-slate-500 mt-1">{t('invoice.nif')}: {currentInvoice.recipientNif}</div>}
                            </div>

                            {/* Line Items */}
                            <div className="mb-8">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b-2 border-slate-800 text-slate-800">
                                                <th className="text-left py-2 w-1/2">{t('invoice.item_desc')}</th>
                                                <th className="text-center py-2 w-16">{t('invoice.qty')}</th>
                                                <th className="text-right py-2 w-24">{t('invoice.price')}</th>
                                                <th className="text-right py-2 w-24">{t('invoice.total')}</th>
                                                <th className="w-8"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {currentInvoice.lineItems?.map((item, i) => (
                                                <tr key={item.id} className="group">
                                                    <td className="py-2">
                                                        <input 
                                                            type="text" 
                                                            className="w-full outline-none bg-transparent" 
                                                            placeholder="Item description"
                                                            value={item.description}
                                                            onChange={e => updateLineItem(i, 'description', e.target.value)}
                                                        />
                                                    </td>
                                                    <td className="py-2 text-center">
                                                        <input 
                                                            type="number" 
                                                            className="w-full text-center outline-none bg-transparent" 
                                                            value={item.quantity}
                                                            onChange={e => updateLineItem(i, 'quantity', Number(e.target.value))}
                                                        />
                                                    </td>
                                                    <td className="py-2 text-right">
                                                        <input 
                                                            type="number" 
                                                            className="w-full text-right outline-none bg-transparent" 
                                                            value={item.unitPrice}
                                                            onChange={e => updateLineItem(i, 'unitPrice', Number(e.target.value))}
                                                        />
                                                    </td>
                                                    <td className="py-2 text-right font-mono">€{item.total.toFixed(2)}</td>
                                                    <td className="py-2 text-right opacity-0 group-hover:opacity-100">
                                                        <button onClick={() => removeLineItem(i)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <button onClick={addLineItem} className="mt-2 text-xs font-bold text-blue-600 hover:underline flex items-center">
                                    <Plus size={12} className="mr-1"/> {t('invoice.add_line')}
                                </button>
                            </div>

                            {/* Totals */}
                            <div className="flex justify-end">
                                <div className="w-48 space-y-2 text-right">
                                    <div className="flex justify-between text-sm text-slate-500">
                                        <span>{t('invoice.subtotal')}</span>
                                        <span>€{currentInvoice.lineItems?.reduce((s, i) => s + i.total, 0).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-slate-500 items-center">
                                        <span>{t('invoice.tax_rate')}</span>
                                        <input 
                                            type="number" 
                                            className="w-12 text-right border-b border-slate-200 outline-none"
                                            value={currentInvoice.taxRate}
                                            onChange={e => setCurrentInvoice({...currentInvoice, taxRate: Number(e.target.value)})}
                                        />
                                    </div>
                                    <div className="flex justify-between text-lg font-bold text-slate-800 border-t border-slate-800 pt-2">
                                        <span>{t('invoice.total')}</span>
                                        <span>€{((currentInvoice.lineItems?.reduce((s, i) => s + i.total, 0) || 0) * (1 + (currentInvoice.taxRate || 0)/100)).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* EXPENSE MODAL - REDESIGNED */}
            <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title="Log Expense" size="lg">
                <form onSubmit={handleSaveExpense} className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        {/* Left Column: Details */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                                <input required type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} placeholder="e.g. Printer Paper" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount (€)</label>
                                    <input required type="number" step="0.01" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: Number(e.target.value)})} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                                    <input required type="date" className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['Supplies', 'Travel', 'Payroll', 'Rent', 'Utilities', 'Software'].map(cat => (
                                        <button 
                                            key={cat} type="button"
                                            onClick={() => setNewExpense({...newExpense, category: cat as any})}
                                            className={`px-2 py-1.5 rounded text-xs font-medium border ${newExpense.category === cat ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Receipt */}
                        <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group hover:border-blue-400 transition-colors">
                            <input type="file" ref={receiptInputRef} className="hidden" accept="image/*" onChange={handleReceiptUpload} />
                            
                            {isAnalyzingReceipt ? (
                                <div className="animate-pulse flex flex-col items-center text-purple-600">
                                    <Sparkles size={32} className="mb-2" />
                                    <span className="text-sm font-bold">AI Analyzing...</span>
                                </div>
                            ) : newExpense.receiptImage ? (
                                <div className="relative w-full h-full">
                                    <img src={newExpense.receiptImage} alt="Receipt" className="w-full h-40 object-contain mb-2" />
                                    <button type="button" onClick={() => setNewExpense({...newExpense, receiptImage: undefined})} className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full"><X size={12}/></button>
                                    <span className="text-xs text-emerald-600 font-bold flex items-center justify-center"><CheckCircle2 size={12} className="mr-1"/> Attached</span>
                                </div>
                            ) : (
                                <div onClick={() => receiptInputRef.current?.click()} className="cursor-pointer">
                                    <Camera size={32} className="text-slate-400 mx-auto mb-2 group-hover:text-blue-500 transition-colors" />
                                    <span className="text-sm text-slate-500 font-medium block">Upload Receipt</span>
                                    <span className="text-xs text-slate-400">or drag and drop</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 border-t border-slate-100 gap-3">
                        <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="px-4 py-2 text-slate-500 hover:text-slate-700">{t('common.cancel')}</button>
                        <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800">{t('common.save')}</button>
                    </div>
                </form>
            </Modal>

        </div>
    );
};

export default Billing;
