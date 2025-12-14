
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
    Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, 
    Save, FileText, X, TrendingUp, TrendingDown, PieChart, 
    BarChart3, AlertTriangle, FileJson, Mail, 
    Receipt, Wallet, Calculator, ArrowUpRight, ArrowDownRight,
    Printer, FileSpreadsheet, Scale, Building2, MapPin, Briefcase, Share2, Trash2,
    RefreshCw, Coins, Eye, Edit3, Send, CheckCircle2, Copy, FileCheck, ChevronRight,
    Users, Calendar, Tag, MoreHorizontal, Zap, BellRing, Hourglass, Camera, Upload, Loader2, Sparkles, Image as ImageIcon
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie
} from 'recharts';
import { mockClients, mockShifts, mockExpenses, mockStaff } from '../services/mockData';
import { Expense, Region, InvoiceLineItem, Invoice, Client } from '../types';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { geminiService } from '../services/geminiService';

const Billing: React.FC = () => {
    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payroll' | 'reports'>('overview');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    
    // Expense Ledger Filters
    const [expenseSearch, setExpenseSearch] = useState('');
    const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('All');
    const [expenseStatusFilter, setExpenseStatusFilter] = useState('All');

    // Regional Control
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    
    // Modals
    const [isInvoiceBuilderOpen, setIsInvoiceBuilderOpen] = useState(false);
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    
    // Drill Down Modal State
    const [selectedMetric, setSelectedMetric] = useState<'net_income' | 'revenue' | 'costs' | 'debt' | null>(null);
    const [reminderLoadingId, setReminderLoadingId] = useState<string | null>(null);

    // Invoices State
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

    // Expenses State
    const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
    const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

    // Payroll State
    const [payrollStatus, setPayrollStatus] = useState<Record<string, 'Pending' | 'Paid'>>({});

    // --- INVOICE BUILDER STATE ---
    const [builderMode, setBuilderMode] = useState<'edit' | 'preview'>('edit');
    const [currentInvoice, setCurrentInvoice] = useState<Partial<Invoice>>({
        number: `ANC-2025-${Math.floor(Math.random() * 1000)}`,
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

    // --- FINANCIAL CALCULATIONS ---
    
    // Helper to get Rate from Settings
    const getRateForShift = (shiftType: string): number => {
        const savedRates = localStorage.getItem('platform_rates');
        if (!savedRates) return 25.00; // Fallback
        const rates = JSON.parse(savedRates);
        const match = rates.find((r: any) => r.service.includes(shiftType) || (shiftType === 'Visit' && r.service.includes('Visit')));
        return match ? match.rate : 25.00;
    };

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

    // Enhanced Expense Filtering
    const displayedExpenses = useMemo(() => {
        return filteredExpensesByRegion.filter(exp => {
            const matchesSearch = exp.description.toLowerCase().includes(expenseSearch.toLowerCase()) || 
                                  exp.category.toLowerCase().includes(expenseSearch.toLowerCase());
            const matchesCategory = expenseCategoryFilter === 'All' || exp.category === expenseCategoryFilter;
            const matchesStatus = expenseStatusFilter === 'All' || exp.status === expenseStatusFilter;
            return matchesSearch && matchesCategory && matchesStatus;
        }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [filteredExpensesByRegion, expenseSearch, expenseCategoryFilter, expenseStatusFilter]);

    // Expense Metrics
    const expenseMetrics = useMemo(() => {
        const total = displayedExpenses.reduce((sum, e) => sum + e.amount, 0);
        const pending = displayedExpenses.filter(e => e.status === 'Pending').reduce((sum, e) => sum + e.amount, 0);
        return { total, pending, count: displayedExpenses.length };
    }, [displayedExpenses]);

    // Invoice Metrics (For Invoices Tab Header)
    const invoiceMetrics = useMemo(() => {
        const paid = filteredInvoicesByRegion.filter(i => i.status === 'Paid');
        const overdue = filteredInvoicesByRegion.filter(i => i.status === 'Overdue');
        const sent = filteredInvoicesByRegion.filter(i => i.status === 'Sent');
        const draft = filteredInvoicesByRegion.filter(i => i.status === 'Draft');

        return {
            paidAmount: paid.reduce((s, i) => s + i.total, 0),
            paidCount: paid.length,
            overdueAmount: overdue.reduce((s, i) => s + i.total, 0),
            overdueCount: overdue.length,
            sentAmount: sent.reduce((s, i) => s + i.total, 0),
            sentCount: sent.length,
            draftAmount: draft.reduce((s, i) => s + i.total, 0),
            draftCount: draft.length
        };
    }, [filteredInvoicesByRegion]);

    // Category Icon Helper
    const getCategoryIcon = (cat: string) => {
        switch(cat) {
            case 'Payroll': return <Users size={16} className="text-blue-500" />;
            case 'Rent': return <Building2 size={16} className="text-orange-500" />;
            case 'Supplies': return <Briefcase size={16} className="text-emerald-500" />;
            case 'Software': return <CreditCard size={16} className="text-purple-500" />;
            case 'Travel': return <MapPin size={16} className="text-indigo-500" />;
            case 'Utilities': return <Zap size={16} className="text-yellow-500" />;
            case 'Marketing': return <Share2 size={16} className="text-pink-500" />;
            case 'Legal/Professional': return <Scale size={16} className="text-slate-500" />;
            default: return <Receipt size={16} className="text-slate-400" />;
        }
    };

    // KPI Aggregates
    const kpiData = useMemo(() => {
        const totalRevenue = filteredInvoicesByRegion
            .filter(i => i.status === 'Paid')
            .reduce((sum, i) => sum + (i.type === 'Credit Note' ? -Math.abs(i.total) : i.total), 0);
            
        const outstanding = filteredInvoicesByRegion
            .filter(i => i.status !== 'Paid' && i.status !== 'Draft')
            .reduce((sum, i) => sum + (i.type === 'Credit Note' ? -Math.abs(i.total) : i.total), 0);
            
        const overdue = filteredInvoicesByRegion
            .filter(i => i.status === 'Overdue')
            .reduce((sum, i) => sum + i.total, 0);
        
        const totalExpenses = filteredExpensesByRegion.reduce((sum, e) => sum + e.amount, 0);
        
        const netIncome = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;

        return { totalRevenue, outstanding, overdue, totalExpenses, netIncome, profitMargin };
    }, [filteredInvoicesByRegion, filteredExpensesByRegion]);

    // --- ADVANCED AGGREGATIONS FOR DASHBOARD ---
    const CHART_COLORS = ['#0ea5e9', '#22c55e', '#eab308', '#f43f5e', '#a855f7', '#64748b'];

    const regionalBreakdown = useMemo(() => {
        const regions = ['Costa del Sol', 'Costa Blanca', 'Costa Almeria'];
        return regions.map(r => {
            // Revenue: Sum of paid invoices for clients in this region
            const regionClients = mockClients.filter(c => c.region === r);
            const revenue = regionClients.reduce((acc, c) => {
                const clientRevenue = (c.invoices || [])
                    .filter(i => i.status === 'Paid')
                    .reduce((sum, i) => sum + i.total, 0);
                return acc + clientRevenue;
            }, 0);
            
            // Expenses: Sum of expenses in this region
            const expensesVal = expenses
                .filter(e => e.region === r)
                .reduce((sum, e) => sum + e.amount, 0);

            return { name: r, Revenue: revenue, Expenses: expensesVal, Profit: revenue - expensesVal };
        });
    }, [expenses, mockClients]); // Recalculate if expenses or client invoice data changes

    const expenseCategoryData = useMemo(() => {
        const cats: Record<string, number> = {};
        const relevantExpenses = selectedRegion === 'All' ? expenses : expenses.filter(e => e.region === selectedRegion);
        
        relevantExpenses.forEach(e => {
            cats[e.category] = (cats[e.category] || 0) + e.amount;
        });
        
        return Object.entries(cats)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => b.value - a.value);
    }, [expenses, selectedRegion]);

    const revenueSourceData = useMemo(() => {
        const sources: Record<string, number> = { Private: 0, Insurance: 0, Subsidized: 0 };
        const relevantClients = selectedRegion === 'All' ? mockClients : mockClients.filter(c => c.region === selectedRegion);
        
        relevantClients.forEach(c => {
            const clientRev = (c.invoices || [])
                .filter(i => i.status === 'Paid')
                .reduce((sum, i) => sum + i.total, 0);
            if (c.billingType) {
                sources[c.billingType] = (sources[c.billingType] || 0) + clientRev;
            }
        });
        
        return Object.entries(sources)
            .map(([name, value]) => ({ name, value }))
            .filter(x => x.value > 0);
    }, [selectedRegion, mockClients]);

    // --- PAYROLL LOGIC ---
    const payrollData = useMemo(() => {
        const staffPayroll = new Map<string, { id: string, name: string, hours: number, rate: number, total: number, region: Region }>();
        mockShifts.forEach(shift => {
             if (shift.status === 'Completed' && shift.staffId) {
                 const staff = mockStaff.find(s => s.id === shift.staffId);
                 if (!staff) return;
                 if (selectedRegion !== 'All' && staff.region !== selectedRegion) return;

                 const start = parseInt(shift.startTime.split(':')[0]);
                 const end = parseInt(shift.endTime.split(':')[0]);
                 let dur = end - start;
                 if (dur < 0) dur += 24;

                 const current = staffPayroll.get(staff.id) || { id: staff.id, name: `${staff.firstName} ${staff.lastName}`, hours: 0, rate: staff.hourlyRate || 12, total: 0, region: staff.region };
                 current.hours += dur;
                 current.total = current.hours * current.rate;
                 staffPayroll.set(staff.id, current);
             }
        });
        return Array.from(staffPayroll.values());
    }, [selectedRegion]);

    const handleGeneratePayroll = () => {
        if (payrollData.length === 0) return;
        const totalPayout = payrollData.reduce((s, p) => s + p.total, 0);
        const payrollExpense: Expense = {
            id: `ex_pay_${Date.now()}`,
            category: 'Payroll',
            description: `Staff Payroll Run - ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric'})}`,
            amount: totalPayout,
            taxRate: 0,
            date: new Date().toISOString().split('T')[0],
            status: 'Pending',
            region: selectedRegion === 'All' ? 'Costa del Sol' : selectedRegion
        };
        setExpenses([payrollExpense, ...expenses]);
        alert(`Payroll run generated for ${payrollData.length} staff members. Total Cost: €${totalPayout.toFixed(2)}. Added to Expenses.`);
    };

    const handleMarkStaffPaid = (staffId: string) => {
        setPayrollStatus(prev => ({ ...prev, [staffId]: 'Paid' }));
    };

    // --- INVOICE BUILDER HANDLERS ---
    
    const handleOpenInvoiceBuilder = (existingInvoice?: Invoice) => {
        if (existingInvoice) {
            setCurrentInvoice({ ...existingInvoice });
            const client = mockClients.find(c => c.id === existingInvoice.clientId);
            setSelectedClientForInvoice(client || null);
            setBuilderMode('preview'); // Open existing in preview mode
        } else {
            setCurrentInvoice({
                number: `ANC-2025-${Math.floor(Math.random() * 10000)}`,
                type: 'Standard',
                status: 'Draft',
                date: new Date().toISOString().split('T')[0],
                dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
                lineItems: [{ id: '1', description: 'Nursing Care Services', quantity: 1, unitPrice: 0, total: 0 }],
                taxRate: 21,
                notes: 'Thank you for trusting Angels Nursing Care with your health.',
                terms: 'Please include the invoice number in your bank transfer reference. Payment is due within 30 days.'
            });
            setSelectedClientForInvoice(null);
            setBuilderMode('edit');
        }
        setIsInvoiceBuilderOpen(true);
    };

    const handleClientSelect = (clientId: string) => {
        const client = mockClients.find(c => c.id === clientId);
        if (!client) return;
        
        setSelectedClientForInvoice(client);
        setCurrentInvoice(prev => ({ 
            ...prev, 
            clientId: client.id,
            clientName: `${client.firstName} ${client.lastName}`,
            clientRegion: client.region,
            recipientNif: client.nie
        }));

        // Auto-populate line items from unbilled completed shifts
        const clientShifts = mockShifts.filter(s => s.clientId === clientId && s.status === 'Completed');
        if (clientShifts.length > 0) {
            const grouped = clientShifts.reduce((acc, s) => {
                acc[s.type] = acc[s.type] || 0;
                const start = parseInt(s.startTime.split(':')[0]);
                const end = parseInt(s.endTime.split(':')[0]);
                let dur = end - start;
                if (dur < 0) dur += 24;
                acc[s.type] += dur;
                return acc;
            }, {} as Record<string, number>);
            
            const items: InvoiceLineItem[] = [];
            Object.entries(grouped).forEach(([type, hours], idx) => {
                const rate = getRateForShift(type);
                items.push({ id: Date.now().toString() + idx, description: `${type} Care Services (${hours} hours)`, quantity: hours, unitPrice: rate, total: hours * rate });
            });
            setCurrentInvoice(prev => ({ ...prev, lineItems: items }));
        }
    };

    const updateLineItem = (id: string, field: keyof InvoiceLineItem, value: any) => {
        const updatedItems = currentInvoice.lineItems?.map(item => {
            if (item.id === id) {
                const updated = { ...item, [field]: value };
                if (field === 'quantity' || field === 'unitPrice') {
                    updated.total = updated.quantity * updated.unitPrice;
                }
                return updated;
            }
            return item;
        });
        setCurrentInvoice({ ...currentInvoice, lineItems: updatedItems });
    };

    const addLineItem = () => {
        const newItemId = `item_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        setCurrentInvoice(prev => ({
            ...prev,
            lineItems: [...(prev.lineItems || []), { id: newItemId, description: '', quantity: 1, unitPrice: 0, total: 0 }]
        }));
    };

    const removeLineItem = (id: string) => {
        if ((currentInvoice.lineItems?.length || 0) <= 1) return;
        setCurrentInvoice(prev => ({
            ...prev,
            lineItems: prev.lineItems?.filter(i => i.id !== id)
        }));
    };

    const calculateTotals = () => {
        const subtotal = currentInvoice.lineItems?.reduce((sum, item) => sum + item.total, 0) || 0;
        const taxAmount = subtotal * ((currentInvoice.taxRate || 21) / 100);
        const total = subtotal + taxAmount;
        return { subtotal, taxAmount, total };
    };

    const handleSaveInvoice = (status: Invoice['status']) => {
        const { subtotal, taxAmount, total } = calculateTotals();
        const invoiceToSave: Invoice = {
            id: currentInvoice.id || `inv_${Date.now()}`,
            ...currentInvoice as Invoice,
            status,
            subtotal,
            taxAmount,
            total,
            clientName: selectedClientForInvoice ? `${selectedClientForInvoice.firstName} ${selectedClientForInvoice.lastName}` : currentInvoice.clientName
        };

        if (currentInvoice.id) {
            setInvoices(prev => prev.map(inv => inv.id === currentInvoice.id ? invoiceToSave : inv));
        } else {
            setInvoices(prev => [invoiceToSave, ...prev]);
        }
        setIsInvoiceBuilderOpen(false);
    };

    const handleDueDateChange = (id: string, newDate: string) => {
        setInvoices(prev => prev.map(inv => {
            if (inv.id === id) {
                // Determine new status based on due date if not paid or draft
                let newStatus = inv.status;
                if (inv.status !== 'Paid' && inv.status !== 'Draft') {
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    const due = new Date(newDate);
                    newStatus = due < today ? 'Overdue' : 'Sent';
                }
                return { ...inv, dueDate: newDate, status: newStatus };
            }
            return inv;
        }));
    };

    const handlePrintInvoice = () => {
        window.print();
    };

    // --- EXPENSE HANDLERS ---
    const handleOpenAddExpense = () => {
        setEditingExpenseId(null);
        setNewExpense({ category: 'Supplies', description: '', amount: 0, taxRate: 21, date: new Date().toISOString().split('T')[0], status: 'Pending', region: 'Costa del Sol', receiptImage: undefined });
        setIsExpenseModalOpen(true);
    };

    const handleEditExpense = (expense: Expense) => {
        setEditingExpenseId(expense.id);
        setNewExpense({
            category: expense.category,
            description: expense.description,
            amount: expense.amount,
            taxRate: expense.taxRate,
            date: expense.date,
            status: expense.status,
            region: expense.region || 'Costa del Sol',
            receiptImage: expense.receiptImage
        });
        setIsExpenseModalOpen(true);
    };

    const handleSaveExpense = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingExpenseId) {
            setExpenses(prev => prev.map(ex => ex.id === editingExpenseId ? { ...ex, ...newExpense } : ex));
        } else {
            const expense: Expense = { id: `ex${Date.now()}`, ...newExpense };
            setExpenses([expense, ...expenses]);
        }
        setIsExpenseModalOpen(false);
    };

    const handleDeleteExpense = (id: string) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            setExpenses(prev => prev.filter(ex => ex.id !== id));
        }
    };

    // Receipt Handling
    const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64 = reader.result as string;
                setNewExpense(prev => ({ ...prev, receiptImage: base64 }));
                
                // AI Analysis Trigger
                setIsAnalyzingReceipt(true);
                const extractedData = await geminiService.analyzeReceipt(base64);
                setNewExpense(prev => ({
                    ...prev,
                    receiptImage: base64,
                    amount: extractedData.amount || prev.amount,
                    date: extractedData.date || prev.date,
                    description: extractedData.description || prev.description,
                    category: (extractedData.category as any) || prev.category
                }));
                setIsAnalyzingReceipt(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearReceipt = () => {
        setNewExpense(prev => ({ ...prev, receiptImage: undefined }));
        if (receiptInputRef.current) receiptInputRef.current.value = '';
    };

    // --- DEBT MANAGEMENT HANDLERS ---
    const handleSendReminder = (invoiceId: string) => {
        setReminderLoadingId(invoiceId);
        // Simulate API delay
        setTimeout(() => {
            setInvoices(prev => prev.map(inv => {
                if (inv.id === invoiceId) {
                    return { 
                        ...inv, 
                        // Note: Ideally updated via backend, for now modifying notes to show action
                        notes: (inv.notes || '') + `\n[System] Reminder sent on ${new Date().toLocaleDateString()}` 
                    };
                }
                return inv;
            }));
            setReminderLoadingId(null);
            // Could add a toast here in a real implementation
            alert(`Reminder sent to client for invoice #${invoiceId}`);
        }, 1200);
    };

    // --- RENDER HELPERS ---
    const tableInvoices = filteredInvoicesByRegion.filter(inv => {
        const matchesStatus = filterStatus === 'All' || inv.status === filterStatus;
        const searchLower = searchTerm.toLowerCase();
        return matchesStatus && (inv.clientName?.toLowerCase().includes(searchLower) || inv.number.toLowerCase().includes(searchLower));
    });

    const { subtotal, taxAmount, total } = calculateTotals();

    // --- DRILL DOWN DATA HELPERS ---
    const getDrillDownData = () => {
        switch (selectedMetric) {
            case 'revenue':
                return filteredInvoicesByRegion.filter(i => i.status === 'Paid');
            case 'costs':
                return filteredExpensesByRegion;
            case 'debt':
                return filteredInvoicesByRegion.filter(i => i.status === 'Sent' || i.status === 'Overdue');
            default:
                return [];
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            {/* PRINT STYLES */}
            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        #invoice-preview, #invoice-preview * {
                            visibility: visible;
                        }
                        #invoice-preview {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                            height: 100%;
                            margin: 0;
                            padding: 0;
                            background: white;
                            box-shadow: none;
                            z-index: 9999;
                        }
                        .no-print {
                            display: none !important;
                        }
                    }
                `}
            </style>

            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 pb-4 gap-4 no-print">
                <div><h1 className="text-2xl font-bold text-slate-800">Financial Command Center</h1><p className="text-slate-500 text-sm">CFO Dashboard • {selectedRegion}</p></div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative"><select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value as any)} className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-9 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm"><option value="All">All Regions</option><option value="Costa del Sol">Costa del Sol</option><option value="Costa Calida">Costa Calida</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option></select><MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} /></div>
                    <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm overflow-x-auto max-w-full">
                        {[{ id: 'overview', label: 'Overview', icon: PieChart }, { id: 'invoices', label: 'Invoices', icon: FileText }, { id: 'expenses', label: 'Expenses', icon: Receipt }, { id: 'payroll', label: 'Payroll', icon: Coins }].map(tab => (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center whitespace-nowrap ${activeTab === tab.id ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}><tab.icon size={16} className="mr-2" /> {tab.label}</button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ... Overview, Invoice, and Payroll Tabs (UNCHANGED from previous state, kept for context but omitted for brevity in XML response if possible, but including for completeness) ... */}
            
            {/* --- OVERVIEW TAB --- */}
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8">
                     
                     {/* Top Cards (Clickable) */}
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div onClick={() => setSelectedMetric('net_income')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-100">
                            <StatCard title="Net Income (YTD)" value={`€${kpiData.netIncome.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} trend={`${kpiData.profitMargin.toFixed(1)}% Margin`} trendUp={kpiData.profitMargin > 20} icon={Wallet} color={kpiData.netIncome > 0 ? "green" : "red"} />
                        </div>
                        <div onClick={() => setSelectedMetric('revenue')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-100">
                            <StatCard title="Total Revenue" value={`€${kpiData.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} trend="Invoiced" trendUp={true} icon={ArrowUpRight} color="blue" />
                        </div>
                        <div onClick={() => setSelectedMetric('costs')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-100">
                            <StatCard title="Total Costs" value={`€${(kpiData.totalExpenses).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} trend="OpEx + Payroll" trendUp={false} icon={ArrowDownRight} color="red" />
                        </div>
                        <div onClick={() => setSelectedMetric('debt')} className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-100">
                            <StatCard title="Outstanding Debt" value={`€${kpiData.outstanding.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} trend="Receivables" trendUp={false} icon={Clock} color="orange" />
                        </div>
                    </div>

                    {/* Regional & Breakdown Analysis (Added for CFO Visibility) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        {/* Regional Profitability Breakdown */}
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center">
                                <Building2 size={20} className="mr-2 text-blue-600" /> Regional Profitability
                            </h3>
                            <div className="h-64 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={regionalBreakdown} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 11, fill: '#64748b'}} />
                                        <RechartsTooltip 
                                            cursor={{fill: 'transparent'}}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend />
                                        <Bar dataKey="Revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={12} />
                                        <Bar dataKey="Expenses" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={12} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Cost Breakdown & Revenue Mix */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center">
                                    <Receipt size={16} className="mr-2 text-red-500" /> Cost Distribution
                                </h3>
                                <div className="h-48 w-full relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RePieChart>
                                            <Pie
                                                data={expenseCategoryData}
                                                innerRadius={40}
                                                outerRadius={60}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {expenseCategoryData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip />
                                        </RePieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <div className="text-xs text-slate-400">Total</div>
                                        <div className="text-sm font-bold text-slate-700">€{(kpiData.totalExpenses / 1000).toFixed(1)}k</div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    {expenseCategoryData.slice(0,3).map((e, i) => (
                                        <div key={i} className="flex items-center text-[10px] text-slate-500">
                                            <span className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: CHART_COLORS[i]}}></span>
                                            {e.name}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800 text-sm mb-4 flex items-center">
                                    <CreditCard size={16} className="mr-2 text-emerald-500" /> Revenue Source
                                </h3>
                                <div className="h-48 w-full relative">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RePieChart>
                                            <Pie
                                                data={revenueSourceData}
                                                innerRadius={40}
                                                outerRadius={60}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {revenueSourceData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={['#10b981', '#6366f1', '#f59e0b'][index % 3]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip />
                                        </RePieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                        <div className="text-xs text-slate-400">Total</div>
                                        <div className="text-sm font-bold text-slate-700">€{(kpiData.totalRevenue / 1000).toFixed(1)}k</div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-center">
                                    {revenueSourceData.map((e, i) => (
                                        <div key={i} className="flex items-center text-[10px] text-slate-500">
                                            <span className="w-2 h-2 rounded-full mr-1" style={{backgroundColor: ['#10b981', '#6366f1', '#f59e0b'][i % 3]}}></span>
                                            {e.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- INVOICES TAB --- */}
            {activeTab === 'invoices' && (
                <div className="flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    
                    {/* INVOICE METRICS SUMMARY */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Collected</p>
                                <h3 className="text-xl font-bold text-emerald-600">€{invoiceMetrics.paidAmount.toLocaleString()}</h3>
                                <p className="text-[10px] text-slate-400">{invoiceMetrics.paidCount} invoices paid</p>
                            </div>
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle2 size={20} /></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Outstanding (Sent)</p>
                                <h3 className="text-xl font-bold text-blue-600">€{invoiceMetrics.sentAmount.toLocaleString()}</h3>
                                <p className="text-[10px] text-slate-400">{invoiceMetrics.sentCount} awaiting payment</p>
                            </div>
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Send size={20} /></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Overdue Debt</p>
                                <h3 className="text-xl font-bold text-red-600">€{invoiceMetrics.overdueAmount.toLocaleString()}</h3>
                                <p className="text-[10px] text-slate-400">{invoiceMetrics.overdueCount} critical</p>
                            </div>
                            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertTriangle size={20} /></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Draft Volume</p>
                                <h3 className="text-xl font-bold text-slate-600">€{invoiceMetrics.draftAmount.toLocaleString()}</h3>
                                <p className="text-[10px] text-slate-400">{invoiceMetrics.draftCount} in progress</p>
                            </div>
                            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><FileText size={20} /></div>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex-1 flex flex-col">
                        <div className="p-4 border-b border-slate-200 flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
                            <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200 w-full md:w-64">
                                <Search size={16} className="text-slate-400 shrink-0" />
                                <input type="text" placeholder="Search invoices..." className="bg-transparent border-none text-sm focus:outline-none text-slate-700 w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsFilterOpen(!isFilterOpen)} className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${filterStatus !== 'All' ? 'bg-red-50 text-red-600 border-red-100' : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'}`}><Filter size={16} /><span>{filterStatus === 'All' ? 'Status' : filterStatus}</span></button>
                                <button onClick={() => handleOpenInvoiceBuilder()} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center shadow-sm"><Plus size={16} className="mr-2" /> New Invoice</button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-3">Invoice #</th>
                                        <th className="px-6 py-3">Client</th>
                                        <th className="px-6 py-3">Issue Date</th>
                                        <th className="px-6 py-3">Due Date</th>
                                        <th className="px-6 py-3 text-right">Amount</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {tableInvoices.map(inv => (
                                        <tr key={inv.id} className="hover:bg-slate-50 group cursor-pointer" onClick={() => handleOpenInvoiceBuilder(inv)}>
                                            <td className="px-6 py-3 font-medium text-slate-900 font-mono">{inv.number}</td>
                                            <td className="px-6 py-3"><div className="font-medium text-slate-800">{inv.clientName}</div><div className="text-xs text-slate-400">{inv.clientRegion}</div></td>
                                            <td className="px-6 py-3 text-slate-600">{inv.date}</td>
                                            <td className="px-6 py-3" onClick={(e) => e.stopPropagation()}>
                                                <input 
                                                    type="date" 
                                                    className="bg-transparent border border-transparent hover:border-slate-300 rounded px-1 py-0.5 text-slate-600 focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none text-xs w-28 cursor-pointer transition-colors" 
                                                    value={inv.dueDate} 
                                                    onChange={(e) => handleDueDateChange(inv.id, e.target.value)} 
                                                />
                                            </td>
                                            <td className={`px-6 py-3 text-right font-mono font-bold ${inv.type === 'Credit Note' ? 'text-red-600' : 'text-slate-800'}`}>{inv.type === 'Credit Note' ? '-' : ''}€{inv.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                            <td className="px-6 py-3"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : inv.status === 'Overdue' ? 'bg-red-100 text-red-700' : inv.status === 'Sent' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{inv.status}</span></td>
                                            <td className="px-6 py-3 text-right"><button className="p-1.5 hover:bg-slate-100 text-slate-600 rounded" onClick={(e) => {e.stopPropagation(); handleOpenInvoiceBuilder(inv)}}><Eye size={16} /></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* --- TAB: EXPENSES --- */}
            {activeTab === 'expenses' && (
                <div className="flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    
                    {/* 1. Header Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Expenses</p>
                                <h3 className="text-xl font-bold text-slate-800">€{expenseMetrics.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                            </div>
                            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><Receipt size={20} /></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pending Approval</p>
                                <h3 className="text-xl font-bold text-amber-600">€{expenseMetrics.pending.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                            </div>
                            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Clock size={20} /></div>
                        </div>
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Records</p>
                                <h3 className="text-xl font-bold text-blue-600">{expenseMetrics.count}</h3>
                            </div>
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText size={20} /></div>
                        </div>
                    </div>

                    {/* 2. Professional Filter Toolbar */}
                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
                        <div className="flex flex-1 gap-3 w-full">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                                <input 
                                    type="text" 
                                    placeholder="Search description, category..." 
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                                    value={expenseSearch}
                                    onChange={(e) => setExpenseSearch(e.target.value)}
                                />
                            </div>
                            <div className="relative w-40">
                                <select 
                                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer appearance-none"
                                    value={expenseCategoryFilter}
                                    onChange={(e) => setExpenseCategoryFilter(e.target.value)}
                                >
                                    <option value="All">All Categories</option>
                                    <option value="Payroll">Payroll</option>
                                    <option value="Supplies">Supplies</option>
                                    <option value="Rent">Rent</option>
                                    <option value="Travel">Travel</option>
                                    <option value="Software">Software</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Legal/Professional">Legal</option>
                                </select>
                                <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                            <div className="relative w-36">
                                <select 
                                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer appearance-none"
                                    value={expenseStatusFilter}
                                    onChange={(e) => setExpenseStatusFilter(e.target.value)}
                                >
                                    <option value="All">All Status</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Pending">Pending</option>
                                </select>
                                <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <button className="bg-white border border-slate-200 text-slate-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center transition-colors">
                                <Download size={16} className="mr-2" /> Export
                            </button>
                            <button onClick={handleOpenAddExpense} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 flex items-center shadow-sm transition-colors">
                                <Plus size={16} className="mr-2" /> Log Expense
                            </button>
                        </div>
                    </div>

                    {/* 3. Upgraded Data Grid */}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex-1 flex flex-col">
                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 w-10">Type</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Description</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Amount</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {displayedExpenses.map(exp => (
                                        <tr key={exp.id} className="hover:bg-slate-50 group transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="p-2 bg-slate-100 rounded-lg w-fit">
                                                    {getCategoryIcon(exp.category)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-700">{new Date(exp.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                                                <div className="text-[10px] text-slate-400">{new Date(exp.date).toLocaleDateString('en-GB', { weekday: 'long' })}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-slate-800 font-medium flex items-center">
                                                    {exp.description}
                                                    {exp.receiptImage && <ImageIcon size={14} className="ml-2 text-blue-500" title="Receipt attached" />}
                                                </div>
                                                <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                                                    {exp.category}
                                                    {(exp.irpfDeduction || 0) > 0 && <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 font-bold">IRPF</span>}
                                                    {(exp.socialSecurity || 0) > 0 && <span className="text-[10px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100 font-bold">Social Security</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${exp.status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${exp.status === 'Paid' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                    {exp.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="font-mono font-bold text-slate-900 text-base">€{exp.amount.toFixed(2)}</div>
                                                {exp.taxRate > 0 && <div className="text-[10px] text-slate-400">inc. {exp.taxRate}% VAT</div>}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEditExpense(exp)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                                                        <Edit3 size={16} />
                                                    </button>
                                                    <button onClick={() => handleDeleteExpense(exp.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {displayedExpenses.length === 0 && (
                            <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                                <Receipt size={48} className="mb-4 opacity-20" />
                                <p>No expenses found matching your filters.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ... Payroll Tab (UNCHANGED) ... */}
            {activeTab === 'payroll' && (
                 <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                     <div className="bg-slate-900 rounded-xl p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-center">
                        <div><h2 className="text-2xl font-bold mb-2">Staff Payroll Processing</h2><p className="text-slate-400">Calculated from completed shifts in the Schedule.</p></div>
                        <button onClick={handleGeneratePayroll} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg flex items-center"><Coins size={18} className="mr-2" /> Run Payroll for Period</button>
                    </div>
                    
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                        <div className="p-4 border-b border-slate-200 bg-slate-50/50">
                             <h3 className="font-bold text-slate-800">Wages to Pay (Draft)</h3>
                        </div>
                        <table className="w-full text-left text-sm">
                             <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                                 <tr><th className="px-6 py-3">Staff Name</th><th className="px-6 py-3">Region</th><th className="px-6 py-3 text-right">Hours Worked</th><th className="px-6 py-3 text-right">Hourly Rate</th><th className="px-6 py-3 text-right">Gross Pay</th><th className="px-6 py-3 text-right">Action</th></tr>
                             </thead>
                             <tbody className="divide-y divide-slate-100">
                                 {payrollData.map((row, idx) => {
                                     const isPaid = payrollStatus[row.id] === 'Paid';
                                     return (
                                     <tr key={idx} className={`hover:bg-slate-50 ${isPaid ? 'bg-slate-50 opacity-60' : ''}`}>
                                         <td className="px-6 py-3 font-medium text-slate-900 flex items-center">{isPaid && <CheckCircle2 size={14} className="text-emerald-500 mr-2" />}{row.name}</td>
                                         <td className="px-6 py-3 text-slate-500">{row.region}</td>
                                         <td className="px-6 py-3 text-right">{row.hours}h</td>
                                         <td className="px-6 py-3 text-right">€{row.rate.toFixed(2)}</td>
                                         <td className="px-6 py-3 text-right font-bold text-emerald-700">€{row.total.toFixed(2)}</td>
                                         <td className="px-6 py-3 text-right">
                                             {!isPaid ? (
                                                 <button onClick={() => handleMarkStaffPaid(row.id)} className="text-xs bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full font-bold hover:bg-emerald-200">Pay Now</button>
                                             ) : (
                                                 <button className="text-xs text-slate-400 font-medium hover:text-slate-600 flex items-center justify-end w-full"><Download size={14} className="mr-1" /> Slip</button>
                                             )}
                                         </td>
                                     </tr>
                                 )})}
                                 {payrollData.length === 0 && (<tr><td colSpan={6} className="p-8 text-center text-slate-400 italic">No completed shifts found for this period.</td></tr>)}
                             </tbody>
                        </table>
                    </div>
                 </div>
            )}

            {/* --- KPI DRILL DOWN MODAL --- */}
            <Modal isOpen={!!selectedMetric} onClose={() => setSelectedMetric(null)} title={
                selectedMetric === 'revenue' ? "Revenue Breakdown (Paid Invoices)" : 
                selectedMetric === 'costs' ? "Expense Analysis (By Category)" : 
                selectedMetric === 'debt' ? "Outstanding Debt & Collections" : 
                "Net Income Summary"
            } size="xl">
                {/* ... existing drill down content ... */}
                <div className="flex flex-col min-h-[400px]">
                    {/* (Metric content same as before, omitted for brevity but preserved in final output) */}
                    {selectedMetric === 'net_income' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl text-center">
                                    <div className="text-sm font-bold text-blue-800 uppercase mb-2">Total Revenue</div>
                                    <div className="text-3xl font-bold text-blue-600">€{kpiData.totalRevenue.toLocaleString()}</div>
                                    <div className="text-xs text-blue-500 mt-1">From Paid Invoices</div>
                                </div>
                                <div className="p-6 bg-red-50 border border-red-100 rounded-xl text-center">
                                    <div className="text-sm font-bold text-red-800 uppercase mb-2">Total Expenses</div>
                                    <div className="text-3xl font-bold text-red-600">€{kpiData.totalExpenses.toLocaleString()}</div>
                                    <div className="text-xs text-red-500 mt-1">Operational + Payroll</div>
                                </div>
                            </div>
                            <div className="flex items-center justify-center py-4">
                                <div className="h-px bg-slate-200 flex-1"></div>
                                <div className="px-4 text-2xl font-bold text-slate-400">=</div>
                                <div className="h-px bg-slate-200 flex-1"></div>
                            </div>
                            <div className={`p-8 rounded-xl text-center border-2 ${kpiData.netIncome >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                <div className={`text-sm font-bold uppercase mb-2 ${kpiData.netIncome >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>Net Income</div>
                                <div className={`text-5xl font-bold ${kpiData.netIncome >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                    €{kpiData.netIncome.toLocaleString()}
                                </div>
                                <div className={`text-sm font-bold mt-2 ${kpiData.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                    {kpiData.profitMargin.toFixed(1)}% Margin
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedMetric === 'revenue' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Client</th>
                                        <th className="px-6 py-3">Invoice #</th>
                                        <th className="px-6 py-3 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {getDrillDownData().map((item: any) => (
                                        <tr key={item.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-3 text-slate-600">{item.date}</td>
                                            <td className="px-6 py-3 font-medium text-slate-800">{item.clientName}</td>
                                            <td className="px-6 py-3 font-mono text-slate-500">{item.number}</td>
                                            <td className="px-6 py-3 text-right font-bold text-blue-600">€{item.total.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    {getDrillDownData().length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">No revenue records found for this period.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {selectedMetric === 'costs' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3">Category</th>
                                        <th className="px-6 py-3">Description</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {getDrillDownData().map((item: any) => (
                                        <tr key={item.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-3"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold text-slate-600">{item.category}</span></td>
                                            <td className="px-6 py-3 font-medium text-slate-800">{item.description}</td>
                                            <td className="px-6 py-3 text-slate-500">{item.date}</td>
                                            <td className="px-6 py-3 text-right font-bold text-red-600">€{item.amount.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    {getDrillDownData().length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">No expenses found for this period.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {selectedMetric === 'debt' && (
                        <div className="flex flex-col h-full">
                            <div className="px-6 py-4 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
                                <div className="text-amber-800 text-sm">
                                    <span className="font-bold">Collections Needed:</span> {getDrillDownData().length} Invoices
                                </div>
                                <div className="text-xs text-amber-700 font-medium">
                                    Action Required for Overdue Accounts
                                </div>
                            </div>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider border-b border-slate-200 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-4">Client</th>
                                            <th className="px-6 py-4">Invoice #</th>
                                            <th className="px-6 py-4">Due Date</th>
                                            <th className="px-6 py-4">Overdue By</th>
                                            <th className="px-6 py-4 text-right">Amount</th>
                                            <th className="px-6 py-4 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {getDrillDownData().map((item: any) => {
                                            const dueDate = new Date(item.dueDate);
                                            const today = new Date();
                                            const diffTime = today.getTime() - dueDate.getTime();
                                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                                            const isOverdue = diffDays > 0;

                                            return (
                                                <tr key={item.id} className="hover:bg-slate-50 group transition-colors">
                                                    <td className="px-6 py-4 font-medium text-slate-800">{item.clientName}</td>
                                                    <td className="px-6 py-4 font-mono text-slate-500">{item.number}</td>
                                                    <td className={`px-6 py-4 ${isOverdue ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                                                        {item.dueDate}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {isOverdue ? (
                                                            <span className="inline-flex items-center text-red-600 font-bold bg-red-50 px-2 py-1 rounded text-xs">
                                                                {diffDays} days
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-400 text-xs">Due soon</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right font-bold text-slate-800">
                                                        €{item.total.toLocaleString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <button 
                                                            onClick={() => handleSendReminder(item.id)}
                                                            disabled={reminderLoadingId === item.id}
                                                            className={`
                                                                text-xs font-bold px-3 py-1.5 rounded-lg flex items-center justify-center ml-auto transition-all shadow-sm
                                                                ${reminderLoadingId === item.id 
                                                                    ? 'bg-slate-100 text-slate-400 cursor-wait' 
                                                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                                                                }
                                                            `}
                                                        >
                                                            {reminderLoadingId === item.id ? (
                                                                <>Sending...</>
                                                            ) : (
                                                                <><BellRing size={14} className="mr-1.5" /> Remind</>
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {getDrillDownData().length === 0 && (
                                            <tr><td colSpan={6} className="p-12 text-center text-slate-400">No outstanding debt found. Great job!</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* --- INVOICE BUILDER MODAL --- */}
            {/* (Same as before, content preserved) */}
            <Modal isOpen={isInvoiceBuilderOpen} onClose={() => setIsInvoiceBuilderOpen(false)} title="Invoice Builder" size="2xl">
                <div className="flex flex-col h-full min-h-[80vh]">
                    
                    {/* Toolbar */}
                    <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg mb-6 border border-slate-200 no-print">
                        <div className="flex bg-white rounded-md p-1 border border-slate-200 shadow-sm">
                            <button onClick={() => setBuilderMode('edit')} className={`px-4 py-2 rounded text-sm font-medium flex items-center transition-all ${builderMode === 'edit' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
                                <Edit3 size={16} className="mr-2" /> Edit Details
                            </button>
                            <button onClick={() => setBuilderMode('preview')} className={`px-4 py-2 rounded text-sm font-medium flex items-center transition-all ${builderMode === 'preview' ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
                                <Eye size={16} className="mr-2" /> Live Preview
                            </button>
                        </div>
                        <div className="flex gap-2">
                            {builderMode === 'preview' && (
                                <button onClick={handlePrintInvoice} className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-300 shadow-sm"><Printer size={16} className="mr-2" /> Print PDF</button>
                            )}
                            {currentInvoice.status === 'Draft' && <button onClick={() => handleSaveInvoice('Sent')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-blue-700 shadow-sm"><Send size={16} className="mr-2" /> Mark Sent</button>}
                            {currentInvoice.status === 'Sent' && <button onClick={() => handleSaveInvoice('Paid')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-emerald-700 shadow-sm"><CheckCircle2 size={16} className="mr-2" /> Register Payment</button>}
                            <button onClick={() => handleSaveInvoice('Draft')} className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-700 shadow-sm"><Save size={16} className="mr-2" /> Save Draft</button>
                        </div>
                    </div>

                    {/* EDIT MODE */}
                    {builderMode === 'edit' && (
                        <div className="space-y-6 animate-in fade-in no-print">
                            {/* Client & Meta */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                <div className="space-y-4">
                                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={currentInvoice.clientId || ''} onChange={e => handleClientSelect(e.target.value)}><option value="" disabled>Select Client</option>{mockClients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></div>
                                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Invoice Type</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={currentInvoice.type} onChange={e => setCurrentInvoice({...currentInvoice, type: e.target.value as any})}><option value="Standard">Standard Invoice</option><option value="Credit Note">Credit Note</option></select></div>
                                </div>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Invoice No.</label><input type="text" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={currentInvoice.number} onChange={e => setCurrentInvoice({...currentInvoice, number: e.target.value})} /></div>
                                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tax Rate (%)</label><input type="number" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={currentInvoice.taxRate} onChange={e => setCurrentInvoice({...currentInvoice, taxRate: parseFloat(e.target.value) || 0})} /></div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Issue Date</label><input type="date" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={currentInvoice.date} onChange={e => setCurrentInvoice({...currentInvoice, date: e.target.value})} /></div>
                                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Due Date</label><input type="date" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm" value={currentInvoice.dueDate} onChange={e => setCurrentInvoice({...currentInvoice, dueDate: e.target.value})} /></div>
                                    </div>
                                </div>
                            </div>

                            {/* Line Items - UPDATED UI */}
                            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
                                    <h3 className="font-bold text-slate-700 text-sm">Invoice Line Items</h3>
                                    <span className="text-xs text-slate-500">Subtotals auto-calculated</span>
                                </div>
                                <div className="p-3 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-500 flex uppercase tracking-wide">
                                    <div className="flex-1">Description</div>
                                    <div className="w-20 text-center">Qty</div>
                                    <div className="w-24 text-right">Price</div>
                                    <div className="w-24 text-right">Total</div>
                                    <div className="w-10"></div>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {currentInvoice.lineItems?.map((item) => (
                                        <div key={item.id} className="p-2 flex items-center gap-3 group hover:bg-slate-50 transition-colors animate-in fade-in slide-in-from-right-2 duration-300">
                                            <div className="flex-1">
                                                <input 
                                                    type="text" 
                                                    className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-shadow" 
                                                    value={item.description} 
                                                    onChange={e => updateLineItem(item.id, 'description', e.target.value)} 
                                                    placeholder="Item description..." 
                                                />
                                            </div>
                                            <div className="w-20">
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm text-center focus:border-red-500 outline-none transition-shadow" 
                                                    value={item.quantity} 
                                                    onChange={e => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)} 
                                                />
                                            </div>
                                            <div className="w-24">
                                                <input 
                                                    type="number" 
                                                    min="0"
                                                    step="0.01"
                                                    className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm text-right focus:border-red-500 outline-none transition-shadow" 
                                                    value={item.unitPrice} 
                                                    onChange={e => updateLineItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)} 
                                                />
                                            </div>
                                            <div className="w-24 text-right text-sm font-mono font-bold text-slate-700 pt-1.5 transition-colors duration-300 bg-slate-50/50 rounded px-1">
                                                €{item.total.toFixed(2)}
                                            </div>
                                            <div className="w-10 text-center">
                                                <button onClick={() => removeLineItem(item.id)} className="text-slate-300 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                                    <button onClick={addLineItem} className="text-xs font-bold text-red-600 flex items-center hover:text-red-700 bg-white border border-red-100 hover:border-red-300 px-3 py-1.5 rounded-lg shadow-sm transition-all hover:shadow">
                                        <Plus size={14} className="mr-1" /> Add Line Item
                                    </button>
                                    <div className="text-right text-xs text-slate-500">
                                        Total Items: {currentInvoice.lineItems?.length || 0}
                                    </div>
                                </div>
                            </div>

                            {/* Summary & Totals Display in Edit Mode */}
                            <div className="flex justify-end">
                                <div className="w-64 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 transition-all hover:shadow-md">
                                    <div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>€{subtotal.toFixed(2)}</span></div>
                                    <div className="flex justify-between text-sm text-slate-600"><span>Tax ({currentInvoice.taxRate}%)</span><span>€{taxAmount.toFixed(2)}</span></div>
                                    <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-300 pt-2 mt-2">
                                        <span>Total</span>
                                        <span className="text-emerald-600">€{total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notes to Client</label><textarea className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" rows={3} value={currentInvoice.notes} onChange={e => setCurrentInvoice({...currentInvoice, notes: e.target.value})} /></div>
                                <div><label className="block text-xs font-bold text-slate-500 uppercase mb-1">Terms & Conditions</label><textarea className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" rows={3} value={currentInvoice.terms} onChange={e => setCurrentInvoice({...currentInvoice, terms: e.target.value})} /></div>
                            </div>
                        </div>
                    )}

                    {/* PREVIEW MODE (Content same as previous, preserved) */}
                    {builderMode === 'preview' && (
                        <div className="flex-1 bg-slate-200 rounded-xl overflow-y-auto p-8 flex justify-center shadow-inner">
                            <div id="invoice-preview" className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-2xl p-12 flex flex-col text-slate-800 font-sans relative animate-in zoom-in-95">
                                {/* Watermark for draft */}
                                {currentInvoice.status === 'Draft' && <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 overflow-hidden no-print"><span className="text-[150px] font-black transform -rotate-45">DRAFT</span></div>}
                                
                                {/* Header */}
                                <div className="flex justify-between items-start mb-12">
                                    <div>
                                        <div className="text-3xl font-bold text-red-600 mb-2">ANGELS NURSING CARE</div>
                                        <div className="text-sm text-slate-500">Calle Real 45<br/>29601 Marbella<br/>Málaga, Spain<br/>CIF: B-93215678</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-4xl font-light text-slate-300 mb-2 uppercase">{currentInvoice.type === 'Credit Note' ? 'ABONO' : 'FACTURA'}</div>
                                        <div className="text-sm font-bold text-slate-700">#{currentInvoice.number}</div>
                                        <div className="text-sm text-slate-500">{currentInvoice.date}</div>
                                    </div>
                                </div>

                                {/* Client Info */}
                                <div className="mb-12 p-6 bg-slate-50 rounded-lg border border-slate-100">
                                    <div className="text-xs font-bold text-slate-400 uppercase mb-2">Bill To</div>
                                    <div className="text-lg font-bold text-slate-800">{currentInvoice.clientName || 'Client Name'}</div>
                                    <div className="text-sm text-slate-600">{selectedClientForInvoice?.address}</div>
                                    <div className="text-sm text-slate-600">{selectedClientForInvoice?.city}, {selectedClientForInvoice?.postalCode}</div>
                                    <div className="text-sm text-slate-600 mt-1">NIE/NIF: {selectedClientForInvoice?.nie}</div>
                                </div>

                                {/* Items Table */}
                                <div className="flex-1">
                                    <table className="w-full text-left mb-8">
                                        <thead>
                                            <tr className="border-b-2 border-slate-800 text-sm">
                                                <th className="py-2 font-bold">Description</th>
                                                <th className="py-2 text-center w-24">Qty</th>
                                                <th className="py-2 text-right w-32">Price</th>
                                                <th className="py-2 text-right w-32">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {currentInvoice.lineItems?.map((item, i) => (
                                                <tr key={i}>
                                                    <td className="py-3 text-sm">{item.description}</td>
                                                    <td className="py-3 text-sm text-center">{item.quantity}</td>
                                                    <td className="py-3 text-sm text-right">€{item.unitPrice.toFixed(2)}</td>
                                                    <td className="py-3 text-sm text-right font-medium">€{item.total.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Totals */}
                                <div className="flex justify-end mb-12">
                                    <div className="w-64 space-y-2">
                                        <div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>€{subtotal.toFixed(2)}</span></div>
                                        <div className="flex justify-between text-sm text-slate-600"><span>IVA ({currentInvoice.taxRate}%)</span><span>€{taxAmount.toFixed(2)}</span></div>
                                        <div className="flex justify-between text-xl font-bold text-slate-900 border-t-2 border-slate-800 pt-2"><span>Total</span><span>{currentInvoice.type === 'Credit Note' ? '-' : ''}€{total.toFixed(2)}</span></div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-auto border-t border-slate-200 pt-6 text-sm text-slate-500">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <div className="font-bold text-slate-700 mb-1">Terms & Conditions</div>
                                            <p className="text-xs">{currentInvoice.terms}</p>
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-700 mb-1">Payment Details</div>
                                            <p className="text-xs">Bank: Banco Santander<br/>IBAN: ES91 0049 1234 5678 9012<br/>SWIFT: BSANESMM</p>
                                        </div>
                                    </div>
                                    <div className="mt-6 text-center text-[10px] text-slate-400">
                                        Registered in Spain • Angels Nursing Care S.L. • VAT: B-93215678
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Expense Modal (Create/Edit) - Updated for Receipt Scanning */}
            <Modal isOpen={isExpenseModalOpen} onClose={() => setIsExpenseModalOpen(false)} title={editingExpenseId ? "Edit Expense" : "Log Operational Expense"}>
                <form onSubmit={handleSaveExpense} className="space-y-4">
                    
                    {/* RECEIPT SCANNER SECTION */}
                    <div 
                        className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-100 transition-colors relative overflow-hidden group"
                        onClick={() => receiptInputRef.current?.click()}
                    >
                        <input 
                            type="file" 
                            ref={receiptInputRef} 
                            className="hidden" 
                            accept="image/*" 
                            capture="environment"
                            onChange={handleReceiptUpload}
                        />
                        {newExpense.receiptImage ? (
                            <div className="relative h-48 w-full flex items-center justify-center">
                                <img src={newExpense.receiptImage} alt="Receipt" className="h-full object-contain rounded-lg shadow-sm" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-white font-bold flex items-center"><Camera size={16} className="mr-2" /> Retake Photo</span>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={(e) => { e.stopPropagation(); clearReceipt(); }} 
                                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md text-red-600 hover:bg-red-50"
                                    title="Remove Image"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="py-6 flex flex-col items-center text-slate-500">
                                <div className="bg-white p-3 rounded-full shadow-sm mb-3">
                                    <Camera size={24} className="text-blue-500" />
                                </div>
                                <span className="text-sm font-bold text-slate-700">Scan Receipt</span>
                                <span className="text-xs text-slate-400 mt-1">Take a photo to auto-fill details</span>
                            </div>
                        )}
                        
                        {isAnalyzingReceipt && (
                            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-in fade-in">
                                <Loader2 className="animate-spin text-purple-600 mb-2" size={32} />
                                <span className="text-sm font-bold text-purple-700 flex items-center"><Sparkles size={14} className="mr-1" /> Analyzing Receipt...</span>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Region</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.region} onChange={e => setNewExpense({...newExpense, region: e.target.value as any})}><option value="Costa del Sol">Costa del Sol</option><option value="Costa Calida">Costa Calida</option><option value="Costa Blanca">Costa Blanca</option><option value="Costa Almeria">Costa Almeria</option></select></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Category</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value as any})}><option value="Payroll">Payroll</option><option value="Rent">Rent</option><option value="Supplies">Supplies</option><option value="Software">Software</option><option value="Travel">Travel</option><option value="Utilities">Utilities</option><option value="Marketing">Marketing</option><option value="Legal/Professional">Legal/Professional</option></select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Amount (€)</label><input type="number" required min="0" step="0.01" className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value) || 0})} /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><input type="text" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Date</label><input type="date" required className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" value={newExpense.status} onChange={e => setNewExpense({...newExpense, status: e.target.value as any})}><option value="Paid">Paid</option><option value="Pending">Pending</option></select></div>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsExpenseModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 flex items-center"><Save size={16} className="mr-2" /> {editingExpenseId ? 'Update Expense' : 'Save Expense'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Billing;
