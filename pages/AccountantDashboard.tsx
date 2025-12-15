import React, { useState, useMemo } from 'react';
import { 
    ShieldAlert, Download, FileText, Wallet, TrendingUp, 
    ArrowUpRight, ArrowDownRight, Search, Filter, CheckCircle, 
    AlertCircle, Building, FileSpreadsheet, Euro, Printer, Eye, Users
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    LineChart, Line 
} from 'recharts';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { api } from '../services/api';
import { mockClients, mockExpenses, mockStaff, mockPayroll, ALL_INVOICES } from '../services/mockData';
import { useLanguage } from '../contexts/LanguageContext';

const AccountantDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payroll' | 'compliance'>('overview');
    
    // --- STATE & MODALS ---
    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // --- DATA CALCULATIONS ---
    
    // Financial Aggregates
    const stats = useMemo(() => {
        const totalRevenue = ALL_INVOICES.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
        const outstanding = ALL_INVOICES.filter(i => i.status === 'Sent' || i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);
        const totalExpenses = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
        
        // Simple VAT Estimation (Mock 21%)
        const vatCollected = totalRevenue * 0.21;
        const vatDeductible = totalExpenses * 0.21;
        const vatPayable = vatCollected - vatDeductible;

        return { totalRevenue, outstanding, totalExpenses, vatPayable };
    }, []);

    // Filtered Lists
    const filteredInvoices = useMemo(() => {
        return ALL_INVOICES.filter(i => 
            i.number.toLowerCase().includes(searchTerm.toLowerCase()) || 
            i.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const filteredExpenses = useMemo(() => {
        return mockExpenses.filter(e => 
            e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    // Mock Cash Flow Data
    const cashFlowData = [
        { month: 'Jan', In: 4000, Out: 2400 },
        { month: 'Feb', In: 3000, Out: 1398 },
        { month: 'Mar', In: 2000, Out: 9800 },
        { month: 'Apr', In: 2780, Out: 3908 },
        { month: 'May', In: 1890, Out: 4800 },
        { month: 'Jun', In: 2390, Out: 3800 },
    ];

    // --- ACTIONS ---
    const handleExport = async () => {
        try {
            await api.exports.inspection(startDate, endDate);
            alert("Export started. Check your downloads folder for the ZIP file.");
            setIsInspectionOpen(false);
        } catch (e) {
            console.error(e);
            alert("Export simulation failed.");
        }
    };

    return (
        <div className="space-y-6 pb-20">
            {/* TOP HEADER */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                        <Building className="mr-3 text-slate-600" size={28} /> {t('nav.accountant')}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Financial Control • Tax Compliance • Reconciliation
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button 
                        onClick={() => setIsInspectionOpen(true)}
                        className="bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 shadow-sm transition-all"
                    >
                        <ShieldAlert size={16} className="mr-2 text-yellow-400" /> Labor Inspection Export
                    </button>
                </div>
            </div>

            {/* NAVIGATION TABS */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
                {[
                    { id: 'overview', label: 'Overview', icon: TrendingUp },
                    { id: 'invoices', label: 'Sales (Invoices)', icon: ArrowUpRight },
                    { id: 'expenses', label: 'Purchases (Expenses)', icon: ArrowDownRight },
                    { id: 'payroll', label: 'Payroll', icon: Users },
                    { id: 'compliance', label: 'Taxes & Docs', icon: FileText },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center px-5 py-3 text-sm font-bold rounded-t-xl transition-all ${
                            activeTab === tab.id 
                            ? 'bg-white text-blue-700 border-b-2 border-blue-600 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        <tab.icon size={16} className={`mr-2 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* --- DASHBOARD CONTENT --- */}
            
            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard title="Total Revenue (YTD)" value={`€${stats.totalRevenue.toLocaleString()}`} trend="+12% vs LY" trendUp={true} icon={Wallet} color="green" />
                        <StatCard title="Outstanding Debt" value={`€${stats.outstanding.toLocaleString()}`} trend="Needs Attention" trendUp={false} icon={AlertCircle} color="orange" />
                        <StatCard title="Total Expenses" value={`€${stats.totalExpenses.toLocaleString()}`} trend="Under Budget" trendUp={true} icon={ArrowDownRight} color="red" />
                        <StatCard title="Est. VAT Payable" value={`€${stats.vatPayable.toLocaleString()}`} trend="Next Qtr" trendUp={true} icon={Euro} color="blue" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Cash Flow Chart */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-6">Cash Flow Analysis</h3>
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={cashFlowData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                        <Bar dataKey="In" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                                        <Bar dataKey="Out" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Quick Actions / Alerts */}
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-slate-800 mb-4">Pending Actions</h3>
                            <div className="space-y-3">
                                <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg flex items-start">
                                    <AlertCircle size={16} className="text-amber-600 mt-0.5 mr-2 shrink-0" />
                                    <div>
                                        <div className="text-sm font-bold text-amber-800">5 Unreconciled Invoices</div>
                                        <div className="text-xs text-amber-600">Please match with bank feed.</div>
                                    </div>
                                </div>
                                <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-start">
                                    <FileText size={16} className="text-blue-600 mt-0.5 mr-2 shrink-0" />
                                    <div>
                                        <div className="text-sm font-bold text-blue-800">Payroll Approval</div>
                                        <div className="text-xs text-blue-600">October payroll ready for review.</div>
                                    </div>
                                </div>
                                <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg flex items-start">
                                    <ShieldAlert size={16} className="text-slate-600 mt-0.5 mr-2 shrink-0" />
                                    <div>
                                        <div className="text-sm font-bold text-slate-800">Tax Filing (Mod 303)</div>
                                        <div className="text-xs text-slate-500">Due in 15 days.</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- INVOICES TAB --- */}
            {activeTab === 'invoices' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search invoices..." 
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button className="text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-lg text-sm font-bold flex items-center">
                                <Filter size={14} className="mr-2" /> Filter
                            </button>
                            <button className="text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-lg text-sm font-bold flex items-center">
                                <Download size={14} className="mr-2" /> Export CSV
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Date</th>
                                    <th className="px-6 py-3 font-medium">Invoice #</th>
                                    <th className="px-6 py-3 font-medium">Client</th>
                                    <th className="px-6 py-3 font-medium text-right">Net</th>
                                    <th className="px-6 py-3 font-medium text-right">VAT (21%)</th>
                                    <th className="px-6 py-3 font-medium text-right">Total</th>
                                    <th className="px-6 py-3 font-medium">Status</th>
                                    <th className="px-6 py-3 font-medium text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredInvoices.map(inv => (
                                    <tr key={inv.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-3 text-slate-500">{inv.date}</td>
                                        <td className="px-6 py-3 font-bold text-slate-700">{inv.number}</td>
                                        <td className="px-6 py-3 text-slate-700">{inv.clientName}</td>
                                        <td className="px-6 py-3 text-right text-slate-600 font-mono">€{inv.subtotal.toFixed(2)}</td>
                                        <td className="px-6 py-3 text-right text-slate-500 font-mono">€{inv.taxAmount.toFixed(2)}</td>
                                        <td className="px-6 py-3 text-right font-bold text-slate-800 font-mono">€{inv.total.toFixed(2)}</td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                                                inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                                inv.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                                                'bg-amber-100 text-amber-700'
                                            }`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <button className="text-blue-600 hover:underline text-xs font-bold">View</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- EXPENSES TAB --- */}
            {activeTab === 'expenses' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search expenses..." 
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-medium">Date</th>
                                    <th className="px-6 py-3 font-medium">Category</th>
                                    <th className="px-6 py-3 font-medium">Description</th>
                                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                                    <th className="px-6 py-3 font-medium text-center">Receipt</th>
                                    <th className="px-6 py-3 font-medium text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredExpenses.map(exp => (
                                    <tr key={exp.id} className="hover:bg-slate-50">
                                        <td className="px-6 py-3 text-slate-500">{exp.date}</td>
                                        <td className="px-6 py-3"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-medium text-slate-600">{exp.category}</span></td>
                                        <td className="px-6 py-3 text-slate-700">{exp.description}</td>
                                        <td className="px-6 py-3 text-right font-bold text-slate-800 font-mono">€{exp.amount.toFixed(2)}</td>
                                        <td className="px-6 py-3 text-center">
                                            {exp.receiptImage ? <CheckCircle size={16} className="text-emerald-500 inline" /> : <span className="text-slate-300">-</span>}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                exp.status === 'Paid' ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'
                                            }`}>
                                                {exp.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- PAYROLL TAB --- */}
            {activeTab === 'payroll' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {mockPayroll.map(run => (
                            <div key={run.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{run.month}</h3>
                                        <p className="text-xs text-slate-500">Payroll Run</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${run.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                                        {run.status}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="bg-slate-50 p-3 rounded-lg">
                                        <div className="text-xs text-slate-500 font-bold uppercase">Total Cost</div>
                                        <div className="text-lg font-bold text-slate-800">€{run.totalAmount.toLocaleString()}</div>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-lg">
                                        <div className="text-xs text-slate-500 font-bold uppercase">Employees</div>
                                        <div className="text-lg font-bold text-slate-800">{run.staffCount}</div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded-lg text-xs font-bold flex items-center justify-center hover:bg-slate-50">
                                        <FileSpreadsheet size={14} className="mr-2" /> Download SEPA
                                    </button>
                                    <button className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded-lg text-xs font-bold flex items-center justify-center hover:bg-slate-50">
                                        <Printer size={14} className="mr-2" /> Payslips
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- COMPLIANCE TAB --- */}
            {activeTab === 'compliance' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl flex items-start mb-6">
                        <ShieldAlert className="text-blue-600 mr-4 shrink-0" size={32} />
                        <div>
                            <h3 className="font-bold text-blue-900 text-lg">Tax & Labor Compliance</h3>
                            <p className="text-blue-700 text-sm mt-1">
                                Generate official reports for the Spanish Tax Agency (Agencia Tributaria) and Labor Inspectorate.
                                All exports are formatted according to current regulations.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h4 className="font-bold text-slate-800 mb-2">Modelo 303 (IVA)</h4>
                            <p className="text-xs text-slate-500 mb-4">Quarterly VAT return. Aggregates all sales and expense data.</p>
                            <button className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-700">Generate Report</button>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h4 className="font-bold text-slate-800 mb-2">Modelo 111 (IRPF)</h4>
                            <p className="text-xs text-slate-500 mb-4">Quarterly withholding tax for employees and professionals.</p>
                            <button className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-bold hover:bg-slate-700">Generate Report</button>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <h4 className="font-bold text-slate-800 mb-2">Labor Inspection File</h4>
                            <p className="text-xs text-slate-500 mb-4">Complete dump of contracts, time logs, and payroll for authorities.</p>
                            <button onClick={() => setIsInspectionOpen(true)} className="w-full bg-red-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-red-700">Open Export Tool</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Inspection Modal */}
            <Modal isOpen={isInspectionOpen} onClose={() => setIsInspectionOpen(false)} title="Labor Inspection Export">
                <div className="space-y-4">
                    <div className="bg-amber-50 p-4 rounded-lg border border-amber-100 flex items-start text-xs text-amber-800">
                        <AlertCircle size={16} className="mr-2 shrink-0" />
                        This will generate a ZIP file containing CSV logs of all shift times (Check-in/Check-out), staff contracts, and payroll summaries for the selected period.
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
                            <input 
                                type="date" 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                value={startDate} 
                                onChange={e => setStartDate(e.target.value)} 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End Date</label>
                            <input 
                                type="date" 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                value={endDate} 
                                onChange={e => setEndDate(e.target.value)} 
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 gap-2 border-t border-slate-100 mt-4">
                        <button onClick={() => setIsInspectionOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                        <button onClick={handleExport} className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-slate-800 shadow-md flex items-center">
                            <Download size={16} className="mr-2" /> Generate Report
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AccountantDashboard;