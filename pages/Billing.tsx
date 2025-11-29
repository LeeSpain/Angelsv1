
import React, { useState, useMemo, useEffect } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, AlertTriangle, FileJson, Mail, 
    Receipt, Wallet, Calculator, ArrowUpRight, ArrowDownRight,
    Printer, FileSpreadsheet, Scale, Building2, MapPin, Briefcase, Share2, Trash2
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { mockClients, mockShifts, mockExpenses } from '../services/mockData';
import { Expense, Region, InvoiceLineItem } from '../types';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';

const Billing: React.FC = () => {
    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'reports' | 'forecast'>('overview');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    
    // Regional Control
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');

    // Reporting Period
    const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM
    
    // Modals
    const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    
    // Invoices State
    const [invoices, setInvoices] = useState(
        mockClients.flatMap(client => 
            (client.invoices || []).map(inv => ({
                ...inv,
                clientName: `${client.firstName} ${client.lastName}`,
                clientId: client.id,
                clientRegion: client.region
            }))
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    );

    // Expenses State
    const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);

    // New Invoice Form State
    const [newInvoice, setNewInvoice] = useState({
        clientId: '',
        type: 'Standard' as 'Standard' | 'Credit Note',
        taxRate: 21,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
    });

    // Invoice Line Items State
    const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
        { id: '1', description: 'Nursing Care Services', quantity: 1, unitPrice: 0, total: 0 }
    ]);

    // New Expense Form State
    const [newExpense, setNewExpense] = useState({
        category: 'Supplies' as Expense['category'],
        description: '',
        amount: 0,
        taxRate: 21,
        date: new Date().toISOString().split('T')[0],
        status: 'Pending' as Expense['status'],
        region: 'Costa del Sol' as Region
    });

    // --- FINANCIAL CALCULATIONS (CFO LOGIC) ---

    // Filter Data by Region
    const filteredInvoicesByRegion = useMemo(() => {
        return selectedRegion === 'All' 
            ? invoices 
            : invoices.filter(inv => inv.clientRegion === selectedRegion);
    }, [invoices, selectedRegion]);

    const filteredExpensesByRegion = useMemo(() => {
        return selectedRegion === 'All'
            ? expenses
            : expenses.filter(exp => exp.region === selectedRegion);
    }, [expenses, selectedRegion]);

    // 1. KPI Aggregates
    const kpiData = useMemo(() => {
        // Revenue Side
        const totalRevenue = filteredInvoicesByRegion
            .filter(i => i.status === 'Paid')
            .reduce((sum, i) => sum + (i.type === 'Credit Note' ? -Math.abs(i.total) : i.total), 0);
            
        const outstanding = filteredInvoicesByRegion
            .filter(i => i.status !== 'Paid' && i.status !== 'Draft')
            .reduce((sum, i) => sum + (i.type === 'Credit Note' ? -Math.abs(i.total) : i.total), 0);
            
        const overdue = filteredInvoicesByRegion
            .filter(i => i.status === 'Overdue')
            .reduce((sum, i) => sum + i.total, 0);
        
        // Cost Side
        const totalExpenses = filteredExpensesByRegion.reduce((sum, e) => sum + e.amount, 0);
        const totalPayroll = filteredExpensesByRegion.filter(e => e.category === 'Payroll').reduce((sum, e) => sum + e.amount + (e.socialSecurity || 0), 0);
        
        const netIncome = totalRevenue - totalExpenses - filteredExpensesByRegion.reduce((sum, e) => sum + (e.socialSecurity || 0), 0);
        const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;

        return { 
            totalRevenue, outstanding, overdue, 
            totalExpenses, totalPayroll, netIncome, profitMargin
        };
    }, [filteredInvoicesByRegion, filteredExpensesByRegion]);

    // 2. Regional Breakdown Data (Only for 'All' view)
    const regionalData = useMemo(() => {
        if (selectedRegion !== 'All') return [];
        
        const regions: Region[] = ['Costa del Sol', 'Costa Calida', 'Costa Blanca', 'Costa Almeria'];
        return regions.map(reg => {
            const rev = invoices.filter(i => i.clientRegion === reg && i.status === 'Paid').reduce((s, i) => s + i.total, 0);
            const cost = expenses.filter(e => e.region === reg).reduce((s, e) => s + e.amount, 0);
            return {
                name: reg,
                revenue: rev,
                profit: rev - cost
            };
        });
    }, [invoices, expenses, selectedRegion]);

    // 3. Service Mix Data (Mock Logic based on Invoice Items)
    const serviceMixData = useMemo(() => {
        const base = kpiData.totalRevenue || 10000;
        return [
            { name: 'Hourly Care', value: base * 0.55, color: '#3b82f6' },
            { name: 'Live-in Care', value: base * 0.30, color: '#8b5cf6' },
            { name: 'Nursing Procedures', value: base * 0.10, color: '#10b981' },
            { name: 'Consumables', value: base * 0.05, color: '#f59e0b' },
        ];
    }, [kpiData]);

    // --- ACTIONS ---

    // Line Item Helpers
    const handleLineItemChange = (id: string, field: keyof InvoiceLineItem, value: any) => {
        setLineItems(prev => prev.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                if (field === 'quantity' || field === 'unitPrice') {
                    updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
                }
                return updatedItem;
            }
            return item;
        }));
    };

    const addLineItem = () => {
        setLineItems([...lineItems, { 
            id: Date.now().toString(), 
            description: '', 
            quantity: 1, 
            unitPrice: 0, 
            total: 0 
        }]);
    };

    const removeLineItem = (id: string) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter(item => item.id !== id));
        }
    };

    const calculateSubtotal = () => {
        return lineItems.reduce((sum, item) => sum + item.total, 0);
    };

    const handleCreateInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedClient = mockClients.find(c => c.id === newInvoice.clientId);
        const clientName = selectedClient ? `${selectedClient.firstName} ${selectedClient.lastName}` : 'Unknown';
        
        const year = new Date(newInvoice.date).getFullYear();
        const prefix = newInvoice.type === 'Credit Note' ? `RECT-${year}-` : `ANC-${year}-`;
        
        const existingNumbers = invoices
            .filter(inv => inv.number.startsWith(prefix))
            .map(inv => parseInt(inv.number.split('-')[2] || '0', 10));
        const nextSeq = (existingNumbers.length > 0 ? Math.max(...existingNumbers) : 0) + 1;
        const invoiceNumber = `${prefix}${nextSeq.toString().padStart(5, '0')}`;

        const subtotal = calculateSubtotal();
        const taxAmount = subtotal * (newInvoice.taxRate / 100);
        const total = subtotal + taxAmount;
        
        const invoice = {
            id: `inv${Date.now()}`,
            number: invoiceNumber,
            type: newInvoice.type,
            status: 'Draft' as const,
            clientId: newInvoice.clientId,
            clientName,
            clientRegion: selectedClient?.region || 'Costa del Sol',
            date: newInvoice.date,
            dueDate: newInvoice.dueDate,
            subtotal: subtotal, 
            taxRate: newInvoice.taxRate,
            taxAmount,
            total,
            lineItems: [...lineItems] 
        };

        // @ts-ignore
        setInvoices([invoice, ...invoices]);
        setIsInvoiceModalOpen(false);
        // Reset form
        setLineItems([{ id: Date.now().toString(), description: 'Nursing Care Services', quantity: 1, unitPrice: 0, total: 0 }]);
    };

    const handleCreateExpense = (e: React.FormEvent) => {
        e.preventDefault();
        const expense: Expense = {
            id: `ex${Date.now()}`,
            ...newExpense
        };
        setExpenses([expense, ...expenses]);
        setIsExpenseModalOpen(false);
    };

    const handleSendToAccountant = () => {
        alert(`Securely transmitting Monthly Compliance Pack (${selectedMonth}) to designated Accountant email.\n\nIncludes:\n- Invoice Ledger (CSV)\n- Expense Ledger (CSV)\n- Bank Statement\n- Draft Tax Models`);
    };

    // Filter Logic for Tables
    const tableInvoices = filteredInvoicesByRegion.filter(inv => {
        const matchesStatus = filterStatus === 'All' || inv.status === filterStatus;
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = inv.clientName.toLowerCase().includes(searchLower) || inv.number.toLowerCase().includes(searchLower);
        return matchesStatus && matchesSearch;
    });

    const currentSubtotal = calculateSubtotal();
    const currentTax = currentSubtotal * (newInvoice.taxRate / 100);
    const currentTotal = currentSubtotal + currentTax;

    return (
        <div className="space-y-6 h-full flex flex-col">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 pb-4 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Financial Command Center</h1>
                    <p className="text-slate-500 text-sm">CFO Dashboard • {selectedRegion}</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* Region Selector */}
                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-9 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm"
                        >
                            <option value="All">All Regions</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Calida">Costa Calida</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm overflow-x-auto max-w-full">
                        {[
                            { id: 'overview', label: 'Overview', icon: PieChart },
                            { id: 'invoices', label: 'Invoices', icon: FileText },
                            { id: 'expenses', label: 'Expenses', icon: Receipt },
                            { id: 'reports', label: 'Reports', icon: Briefcase }, 
                            { id: 'forecast', label: 'Forecast', icon: TrendingUp },
                        ].map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center whitespace-nowrap ${activeTab === tab.id ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <tab.icon size={16} className="mr-2" /> {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- TAB: OVERVIEW --- */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard 
                            title="Net Income (YTD)" 
                            value={`€${kpiData.netIncome.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} 
                            trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} 
                            trendUp={kpiData.profitMargin > 20} 
                            icon={Wallet} 
                            color={kpiData.netIncome > 0 ? "green" : "red"} 
                        />
                        <StatCard 
                            title="Total Revenue" 
                            value={`€${kpiData.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} 
                            trend="Invoiced"
                            trendUp={true} 
                            icon={ArrowUpRight} 
                            color="blue" 
                        />
                        <StatCard 
                            title="Total Costs" 
                            value={`€${(kpiData.totalExpenses).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} 
                            trend="OpEx + Payroll"
                            trendUp={false} 
                            icon={ArrowDownRight} 
                            color="red" 
                        />
                        <StatCard 
                            title="Outstanding Debt" 
                            value={`€${kpiData.outstanding.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} 
                            trend="Receivables"
                            trendUp={false} 
                            icon={Clock} 
                            color="orange" 
                        />
                    </div>

                    {/* Regional & Service Analysis */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Regional Performance (Only visible if All Regions selected) */}
                        {selectedRegion === 'All' ? (
                            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-6 flex items-center">
                                    <MapPin size={20} className="mr-2 text-red-600" /> 
                                    Regional Performance Breakdown
                                </h3>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={regionalData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <RechartsTooltip cursor={{fill: 'transparent'}} />
                                            <Legend />
                                            <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="profit" name="Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        ) : (
                            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-400 italic">
                                Switch to "All Regions" to see comparative regional analysis.
                            </div>
                        )}

                        {/* Service Mix */}
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-6 flex items-center">
                                <PieChart size={20} className="mr-2 text-purple-600" />
                                Revenue by Service
                            </h3>
                            <div className="h-64 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RePieChart>
                                        <Pie
                                            data={serviceMixData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {serviceMixData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip />
                                        <Legend verticalAlign="bottom" height={36}/>
                                    </RePieChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-12 text-center">
                                    <div className="text-xs text-slate-400 font-bold uppercase">Total</div>
                                    <div className="text-xl font-bold text-slate-800">€{kpiData.totalRevenue.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- TAB: REPORTS (Accountant Portal) --- */}
            {activeTab === 'reports' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    
                    {/* Compliance Header */}
                    <div className="bg-slate-900 rounded-xl p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-center">
                        <div className="flex items-center">
                            <div className="bg-slate-800 p-4 rounded-lg mr-4">
                                <Briefcase size={32} className="text-emerald-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-1">Accountant Monthly Pack</h2>
                                <p className="text-slate-400 text-sm">Centralized document repository for Gestoría filing.</p>
                            </div>
                        </div>
                        <div className="mt-6 md:mt-0 flex items-center space-x-3">
                            <input 
                                type="month" 
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <button 
                                onClick={handleSendToAccountant}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-emerald-900/20 transition-all flex items-center"
                            >
                                <Share2 size={18} className="mr-2" /> Send to Accountant
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 1. Sales & Income */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center">
                                <ArrowUpRight className="text-blue-500 mr-2" size={20} />
                                <h3 className="font-bold text-slate-800">Sales & Revenue</h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Libro de Facturas Emitidas</p>
                                        <p className="text-xs text-slate-500">Official Sales Ledger (CSV/Excel)</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Invoices (PDF Bundle)</p>
                                        <p className="text-xs text-slate-500">All issued invoices zipped</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                            </div>
                        </div>

                        {/* 2. Expenses & Purchases */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center">
                                <ArrowDownRight className="text-red-500 mr-2" size={20} />
                                <h3 className="font-bold text-slate-800">Expenses & Purchases</h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Libro de Facturas Recibidas</p>
                                        <p className="text-xs text-slate-500">Official Expense Ledger (CSV/Excel)</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Expense Receipts (PDF Bundle)</p>
                                        <p className="text-xs text-slate-500">Scanned receipts & bills</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                            </div>
                        </div>

                        {/* 3. Banking & Treasury */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center">
                                <Building2 className="text-purple-500 mr-2" size={20} />
                                <h3 className="font-bold text-slate-800">Banking & Treasury</h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Bank Reconciliation Report</p>
                                        <p className="text-xs text-slate-500">Matched transactions</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">SEPA Direct Debit XML</p>
                                        <p className="text-xs text-slate-500">Remesas for client billing</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                            </div>
                        </div>

                        {/* 4. Tax Drafts */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center">
                                <Scale className="text-orange-500 mr-2" size={20} />
                                <h3 className="font-bold text-slate-800">Tax Models (Drafts)</h3>
                            </div>
                            <div className="divide-y divide-slate-100">
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Modelo 303 (IVA)</p>
                                        <p className="text-xs text-slate-500">Quarterly VAT Draft</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                                <div className="p-4 flex justify-between items-center hover:bg-slate-50">
                                    <div>
                                        <p className="font-medium text-slate-800 text-sm">Modelo 111 (IRPF)</p>
                                        <p className="text-xs text-slate-500">Quarterly Retentions Draft</p>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-800"><Download size={18} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- TAB: EXPENSES --- */}
            {activeTab === 'expenses' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                        <div>
                            <h3 className="font-bold text-slate-800">Expense Ledger</h3>
                            <p className="text-xs text-slate-500">Track operational costs and overheads</p>
                        </div>
                        <button 
                            onClick={() => setIsExpenseModalOpen(true)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center shadow-sm"
                        >
                            <Plus size={16} className="mr-2" /> Log Expense
                        </button>
                    </div>
                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Region</th>
                                    <th className="px-6 py-3">Category</th>
                                    <th className="px-6 py-3">Description</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {filteredExpensesByRegion.map(exp => (
                                    <tr key={exp.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-3 text-slate-600">{exp.date}</td>
                                        <td className="px-6 py-3 text-slate-600 text-xs">{exp.region || 'HQ'}</td>
                                        <td className="px-6 py-3">
                                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium">{exp.category}</span>
                                        </td>
                                        <td className="px-6 py-3 text-slate-800 font-medium">
                                            {exp.description}
                                            {(exp.irpfDeduction || 0) > 0 && <span className="ml-2 text-[10px] text-blue-600 bg-blue-50 px-1 rounded border border-blue-100">IRPF</span>}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${exp.status === 'Paid' ? 'text-emerald-700 bg-emerald-100' : 'text-amber-700 bg-amber-100'}`}>
                                                {exp.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right font-mono font-bold text-slate-900">€{exp.amount.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- TAB: INVOICES --- */}
            {activeTab === 'invoices' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-4 border-b border-slate-200 flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
                        <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200 w-full md:w-64">
                            <Search size={16} className="text-slate-400 shrink-0" />
                            <input 
                                type="text" 
                                placeholder="Search client, invoice #..." 
                                className="bg-transparent border-none text-sm focus:outline-none text-slate-700 w-full" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        
                        <div className="flex gap-2">
                            <div className="relative">
                                <button 
                                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${filterStatus !== 'All' ? 'bg-red-50 text-red-600 border-red-100' : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'}`}
                                >
                                    <Filter size={16} />
                                    <span>{filterStatus === 'All' ? 'Status' : filterStatus}</span>
                                </button>
                                {isFilterOpen && (
                                    <>
                                        <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 z-20 py-1">
                                            {['All', 'Paid', 'Overdue', 'Sent', 'Draft'].map((status) => (
                                                <button
                                                    key={status}
                                                    onClick={() => { setFilterStatus(status as any); setIsFilterOpen(false); }}
                                                    className="block w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 text-slate-700"
                                                >
                                                    {status === 'All' ? 'All Invoices' : status}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                            <button 
                                onClick={() => setIsInvoiceModalOpen(true)}
                                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center shadow-sm"
                            >
                                <Plus size={16} className="mr-2" /> New Invoice
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 whitespace-nowrap">Invoice #</th>
                                    <th className="px-6 py-3 whitespace-nowrap">Type</th>
                                    <th className="px-6 py-3 whitespace-nowrap">Client</th>
                                    <th className="px-6 py-3 whitespace-nowrap">Date</th>
                                    <th className="px-6 py-3 text-right whitespace-nowrap">Amount</th>
                                    <th className="px-6 py-3 whitespace-nowrap">Status</th>
                                    <th className="px-6 py-3 text-right whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {tableInvoices.map(inv => (
                                    <tr key={inv.id} className="hover:bg-slate-50 group">
                                        <td className="px-6 py-3 font-medium text-slate-900 font-mono">{inv.number}</td>
                                        <td className="px-6 py-3">
                                            {inv.type === 'Credit Note' ? (
                                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold uppercase">Credit Note</span>
                                            ) : (
                                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold uppercase">Standard</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="font-medium text-slate-800">{inv.clientName}</div>
                                            <div className="text-xs text-slate-400">{inv.clientRegion}</div>
                                        </td>
                                        <td className="px-6 py-3 text-slate-600">{inv.date}</td>
                                        <td className={`px-6 py-3 text-right font-mono font-bold ${inv.type === 'Credit Note' ? 'text-red-600' : 'text-slate-800'}`}>
                                            {inv.type === 'Credit Note' ? '-' : ''}€{inv.total.toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                 inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                 inv.status === 'Overdue' ? 'bg-red-100 text-red-700' : 
                                                 inv.status === 'Sent' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                             }`}>{inv.status}</span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 hover:bg-slate-100 text-slate-600 rounded">
                                                    <Download size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- TAB: FORECAST --- */}
            {activeTab === 'forecast' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-slate-900 rounded-xl p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold mb-2">Projected Cash Flow ({selectedRegion === 'All' ? 'Total' : selectedRegion})</h2>
                            <p className="text-slate-400">Based on scheduled shifts and committed operational expenses.</p>
                        </div>
                        {/* Forecast charts logic */}
                    </div>
                </div>
            )}

            {/* Create Invoice Modal with Line Items */}
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title="Generate New Invoice (Factura)">
                <form onSubmit={handleCreateInvoice} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Type</label>
                            <select 
                                required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newInvoice.type}
                                onChange={e => setNewInvoice({...newInvoice, type: e.target.value as any})}
                            >
                                <option value="Standard">Standard Invoice</option>
                                <option value="Credit Note">Credit Note (Factura Rectificativa)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                            <select 
                                required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newInvoice.clientId}
                                onChange={e => setNewInvoice({...newInvoice, clientId: e.target.value})}
                            >
                                <option value="" disabled>Select a client</option>
                                {mockClients.map(client => (
                                    <option key={client.id} value={client.id}>
                                        {client.firstName} {client.lastName} ({client.region})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                            <input 
                                type="date" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newInvoice.date}
                                onChange={e => setNewInvoice({...newInvoice, date: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                            <input 
                                type="date" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newInvoice.dueDate}
                                onChange={e => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                            />
                        </div>
                    </div>
                    
                    {/* Line Items Section */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-slate-700">Line Items</label>
                        <div className="space-y-2">
                            {lineItems.map((item, index) => (
                                <div key={item.id} className="flex gap-2 items-start">
                                    <div className="flex-1">
                                        <input 
                                            type="text" 
                                            placeholder="Description" 
                                            className="w-full rounded-lg border-slate-300 border px-2 py-1.5 text-sm focus:outline-none focus:border-red-500"
                                            value={item.description}
                                            onChange={(e) => handleLineItemChange(item.id, 'description', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="w-16">
                                        <input 
                                            type="number" 
                                            placeholder="Qty" 
                                            className="w-full rounded-lg border-slate-300 border px-2 py-1.5 text-sm focus:outline-none focus:border-red-500"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => handleLineItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                            required
                                        />
                                    </div>
                                    <div className="w-20">
                                        <input 
                                            type="number" 
                                            placeholder="Price" 
                                            className="w-full rounded-lg border-slate-300 border px-2 py-1.5 text-sm focus:outline-none focus:border-red-500"
                                            min="0" step="0.01"
                                            value={item.unitPrice}
                                            onChange={(e) => handleLineItemChange(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                            required
                                        />
                                    </div>
                                    <div className="w-20 pt-1.5 text-right text-sm font-mono text-slate-700">
                                        €{item.total.toFixed(2)}
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={() => removeLineItem(item.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                                        disabled={lineItems.length === 1}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button 
                            type="button" 
                            onClick={addLineItem}
                            className="text-xs flex items-center text-red-600 hover:text-red-700 font-medium"
                        >
                            <Plus size={14} className="mr-1" /> Add Line Item
                        </button>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">IVA Rate (%)</label>
                                <input 
                                    type="number" min="0" max="100" step="1" required
                                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                    value={newInvoice.taxRate}
                                    onChange={e => setNewInvoice({...newInvoice, taxRate: parseFloat(e.target.value) || 0})}
                                />
                            </div>
                        </div>
                        
                        <div className="pt-2 border-t border-slate-200">
                             <div className="flex justify-between text-sm text-slate-500 mb-1">
                                 <span>Subtotal:</span>
                                 <span>€{currentSubtotal.toFixed(2)}</span>
                             </div>
                             <div className="flex justify-between text-sm text-slate-500 mb-1">
                                 <span>Calculated IVA ({newInvoice.taxRate}%):</span>
                                 <span>{newInvoice.type === 'Credit Note' ? '-' : ''}€{currentTax.toFixed(2)}</span>
                             </div>
                             <div className={`flex justify-between font-bold text-lg ${newInvoice.type === 'Credit Note' ? 'text-red-600' : 'text-slate-800'}`}>
                                 <span>Total:</span>
                                 <span>{newInvoice.type === 'Credit Note' ? '-' : ''}€{currentTotal.toFixed(2)}</span>
                             </div>
                        </div>
                    </div>

                     <div className="pt-4 flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsInvoiceModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                        >
                            <Save size={16} className="mr-2" /> Generate Factura
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Create Expense Modal (Updated with Region) */}
            <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title="Log Operational Expense">
                <form onSubmit={handleCreateExpense} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Region</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newExpense.region}
                                onChange={e => setNewExpense({...newExpense, region: e.target.value as any})}
                            >
                                <option value="Costa del Sol">Costa del Sol</option>
                                <option value="Costa Calida">Costa Calida</option>
                                <option value="Costa Blanca">Costa Blanca</option>
                                <option value="Costa Almeria">Costa Almeria</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newExpense.category}
                                onChange={e => setNewExpense({...newExpense, category: e.target.value as any})}
                            >
                                <option value="Payroll">Payroll</option>
                                <option value="Rent">Rent</option>
                                <option value="Supplies">Supplies</option>
                                <option value="Software">Software</option>
                                <option value="Travel">Travel</option>
                                <option value="Utilities">Utilities</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Legal/Professional">Legal/Professional</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount (€)</label>
                        <input 
                            type="number" required min="0" step="0.01"
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newExpense.amount}
                            onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value) || 0})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <input 
                            type="text" required
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            value={newExpense.description}
                            onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                            <input 
                                type="date" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newExpense.date}
                                onChange={e => setNewExpense({...newExpense, date: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                            <select 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                value={newExpense.status}
                                onChange={e => setNewExpense({...newExpense, status: e.target.value as any})}
                            >
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                            </select>
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsExpenseModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"
                        >
                            <Save size={16} className="mr-2" /> Save Expense
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Billing;
