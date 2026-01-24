import React, { useState, useMemo, useEffect } from 'react';
import { 
    ShieldAlert, Download, FileText, Wallet, TrendingUp, 
    ArrowUpRight, ArrowDownRight, Search, Filter, CheckCircle, 
    AlertCircle, Building, FileSpreadsheet, Euro, Printer, Eye, Users, Loader2
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
} from 'recharts';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { Invoice, Expense, Staff } from '../types';

const AccountantDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'expenses' | 'payroll' | 'compliance'>('overview');
    const [loading, setLoading] = useState(true);
    
    // LIVE DATA
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [staff, setStaff] = useState<Staff[]>([]);
    
    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [inv, ex, st] = await Promise.all([
                    api.invoices.list(),
                    api.expenses.list(),
                    api.staff.list()
                ]);
                setInvoices(inv);
                setExpenses(ex);
                setStaff(st);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const stats = useMemo(() => {
        const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
        const outstanding = invoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').reduce((sum, i) => sum + i.total, 0);
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
        const vatPayable = (totalRevenue * 0.21) - (totalExpenses * 0.21);
        return { totalRevenue, outstanding, totalExpenses, vatPayable };
    }, [invoices, expenses]);

    const filteredInvoices = useMemo(() => {
        return invoices.filter(i => 
            i.number.toLowerCase().includes(searchTerm.toLowerCase()) || 
            i.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, invoices]);

    const filteredExpenses = useMemo(() => {
        return expenses.filter(e => 
            e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, expenses]);

    const handleExport = async () => {
        await api.exports.inspection(startDate, endDate);
        alert("Compliance file generated.");
        setIsInspectionOpen(false);
    };

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-12 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="font-bold text-slate-800">Authenticating Financial Ledgers...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                        <Building className="mr-3 text-slate-600" size={28} /> {t('nav.accountant')}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Certified Spanish Compliance & Tax Management</p>
                </div>
                <button onClick={() => setIsInspectionOpen(true)} className="bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 shadow-sm">
                    <ShieldAlert size={16} className="mr-2 text-yellow-400" /> Export Inspection File
                </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
                {['overview', 'invoices', 'expenses', 'payroll', 'compliance'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-5 py-3 text-sm font-bold rounded-t-xl transition-all capitalize ${activeTab === tab ? 'bg-white text-blue-700 border-b-2 border-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard title="Revenue (Paid)" value={`€${stats.totalRevenue.toLocaleString()}`} icon={Wallet} color="green" />
                        <StatCard title="Outstanding" value={`€${stats.outstanding.toLocaleString()}`} icon={AlertCircle} color="orange" />
                        <StatCard title="Fixed Costs" value={`€${stats.totalExpenses.toLocaleString()}`} icon={ArrowDownRight} color="red" />
                        <StatCard title="IVA Balance" value={`€${stats.vatPayable.toLocaleString()}`} icon={Euro} color="blue" />
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-6">Cash In vs Cash Out</h3>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[{name: 'Q1', In: stats.totalRevenue, Out: stats.totalExpenses}]}>
                                    <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="In" fill="#10b981" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Out" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'invoices' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2">
                    <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm" />
                        </div>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 border-b"><tr><th className="px-6 py-3">Invoice</th><th className="px-6 py-3">Client</th><th className="px-6 py-3 text-right">Total</th><th className="px-6 py-3">Status</th></tr></thead>
                        <tbody className="divide-y">
                            {filteredInvoices.map(inv => (
                                <tr key={inv.id} className="hover:bg-slate-50"><td className="px-6 py-4 font-bold">{inv.number}</td><td className="px-6 py-4">{inv.clientName}</td><td className="px-6 py-4 text-right font-mono">€{inv.total.toFixed(2)}</td><td className="px-6 py-4"><span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span></td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            
            <Modal isOpen={isInspectionOpen} onClose={() => setIsInspectionOpen(false)} title="Inspection Export Tool">
                <div className="space-y-4">
                    <div className="bg-amber-50 p-4 rounded-lg border border-amber-100 text-xs text-amber-800 flex gap-2"><AlertCircle size={16} /> This aggregates all signed contracts and time-logs into a compliance package for the Labor Inspectorate.</div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-xs font-bold text-slate-500 mb-1">From</label><input type="date" className="w-full border rounded-lg p-2 text-sm" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
                        <div><label className="block text-xs font-bold text-slate-500 mb-1">To</label><input type="date" className="w-full border rounded-lg p-2 text-sm" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
                    </div>
                    <button onClick={handleExport} className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 mt-4 hover:bg-slate-800"><Download size={18} /> Prepare Export Package</button>
                </div>
            </Modal>
        </div>
    );
};

export default AccountantDashboard;