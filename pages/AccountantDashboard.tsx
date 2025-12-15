
import React, { useState, useEffect } from 'react';
import { 
    PenTool, Calendar, FileText, CheckCircle2, AlertTriangle, 
    Download, Briefcase, Coins, Building, ArrowRight, Upload, Plus, FileDown, ShieldAlert,
    Users, User, Search, ExternalLink, ChevronRight, Receipt
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockStaff, mockExpenses, mockClients } from '../services/mockData';
import { api } from '../services/api';
import Modal from '../components/Modal';

const AccountantDashboard: React.FC = () => {
    // --- STATE ---
    const [activeTab, setActiveTab] = useState<'overview' | 'payroll' | 'invoices' | 'staff_list' | 'client_list' | 'compliance'>('overview');
    const [payrollMonths, setPayrollMonths] = useState<any[]>([]);
    const [invoices, setInvoices] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // Modal States
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [selectedMonthId, setSelectedMonthId] = useState<string | null>(null);
    
    // Inspection Form
    const [inspectionDates, setInspectionDates] = useState({
        start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Start of current year
        end: new Date().toISOString().split('T')[0]
    });

    // --- FETCH DATA ---
    useEffect(() => {
        const loadData = async () => {
            try {
                const [months, invs] = await Promise.all([
                    api.payroll.listMonths(),
                    api.invoices.list()
                ]);
                setPayrollMonths(months);
                setInvoices(invs);
            } catch (e) {
                console.error("Failed to load accountant data", e);
            }
        };
        loadData();
    }, []);

    // --- ACTIONS ---
    const handleCreatePayrollMonth = async () => {
        const date = new Date();
        const month = date.getMonth() + 1; 
        const year = date.getFullYear();
        try {
            await api.payroll.createMonth(month, year);
            const updated = await api.payroll.listMonths();
            setPayrollMonths(updated);
        } catch (e) {
            alert("Could not create month. It might already exist.");
        }
    };

    const handleUploadCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!selectedMonthId || !e.target.files?.[0]) return;
        const formData = new FormData();
        formData.append('file', e.target.files[0]);
        try {
            setIsLoading(true);
            await api.payroll.uploadCsv(selectedMonthId, formData);
            alert("Payroll CSV uploaded and processed successfully.");
            setIsUploadOpen(false);
            const updated = await api.payroll.listMonths();
            setPayrollMonths(updated);
        } catch (e) { alert("Upload failed."); } finally { setIsLoading(false); }
    };

    const handleExportCsv = async (id: string) => {
        try {
            const csvContent = await api.payroll.exportCsv(id);
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `payroll_export_${id}.csv`;
            a.click();
        } catch (e) { alert("Export failed"); }
    };

    const handleDownloadInvoicePdf = async (id: string) => {
        try {
            const htmlContent = await api.invoices.getPdf(id, 'es');
            const newWindow = window.open('', '_blank');
            if (newWindow) {
                newWindow.document.write(htmlContent);
                newWindow.document.close();
            }
        } catch (e) { alert("PDF generation failed"); }
    };

    const handleInspectionExport = async () => {
        try {
            setIsLoading(true);
            const blob = await api.exports.inspection(inspectionDates.start, inspectionDates.end);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Inspection_Package_${inspectionDates.start}_to_${inspectionDates.end}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setIsInspectionOpen(false);
        } catch (e) {
            console.error(e);
            alert("Failed to generate inspection package. Ensure backend is running.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- AGGREGATED DATA ---
    const pendingContracts = mockStaff.filter(s => s.contracts?.some(c => c.status === 'AWAITING_ACCOUNTANT_CONFIRMATION')).length;
    const missingNie = mockStaff.filter(s => !s.nif).length;
    const pendingExpenses = mockExpenses.filter(e => e.status === 'Pending').reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-10">
            {/* Header */}
            <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Accountant Workspace</h1>
                    <p className="text-slate-500 text-sm mt-1">Financial Reconciliation & Compliance (Spain)</p>
                </div>
                <div className="flex gap-2">
                    <Link to="/staff" className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-50 shadow-sm transition-colors">
                        <Users size={16} className="mr-2 text-slate-500" /> Staff List
                    </Link>
                    <button 
                        onClick={() => setIsInspectionOpen(true)}
                        className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 border border-slate-700 shadow-sm"
                    >
                        <ShieldAlert size={16} className="mr-2 text-yellow-400" /> Labor Inspection Export
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 border-b border-slate-200 overflow-x-auto no-scrollbar">
                {[
                    { id: 'overview', label: 'Overview', icon: Briefcase },
                    { id: 'payroll', label: 'Payroll', icon: Coins },
                    { id: 'invoices', label: 'Invoices', icon: FileText },
                    { id: 'staff_list', label: 'Staff Directory', icon: User },
                    { id: 'client_list', label: 'Client Registry', icon: Users },
                    { id: 'compliance', label: 'Tax & Compliance', icon: Building },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                            activeTab === tab.id
                                ? 'border-blue-600 text-blue-700 bg-blue-50/50'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                        <tab.icon size={16} className="mr-2" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* TAB CONTENT */}
            
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
                    <div className="lg:col-span-3 space-y-6">
                        {/* Action Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Payroll Batches</div>
                                <div className="flex justify-between items-center">
                                    <div className="text-2xl font-bold text-slate-800">{payrollMonths.length}</div>
                                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Coins size={20} /></div>
                                </div>
                            </div>
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pending Contracts</div>
                                <div className="flex justify-between items-center">
                                    <div className="text-2xl font-bold text-amber-600">{pendingContracts}</div>
                                    <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><PenTool size={20} /></div>
                                </div>
                            </div>
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Expense Claims</div>
                                <div className="flex justify-between items-center">
                                    <div className="text-2xl font-bold text-red-600">€{pendingExpenses.toLocaleString()}</div>
                                    <div className="p-2 bg-red-50 text-red-600 rounded-lg"><Briefcase size={20} /></div>
                                </div>
                            </div>
                             <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Missing NIEs</div>
                                <div className="flex justify-between items-center">
                                    <div className="text-2xl font-bold text-slate-800">{missingNie}</div>
                                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><ShieldAlert size={20} /></div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Invoices */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800 text-sm flex items-center">
                                    <FileText size={16} className="mr-2 text-slate-500" /> Recent Invoices
                                </h3>
                                <button onClick={() => setActiveTab('invoices')} className="text-xs text-blue-600 font-bold hover:underline">View All</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {invoices.slice(0, 5).map(inv => (
                                    <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                        <div>
                                            <div className="text-sm font-bold text-slate-800">{inv.number}</div>
                                            <div className="text-xs text-slate-500">{inv.client?.firstName || 'Client'} • {new Date(inv.date).toLocaleDateString()}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-mono font-bold text-slate-700">€{inv.total.toFixed(2)}</div>
                                            <span className={`text-[10px] font-bold uppercase ${inv.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{inv.status}</span>
                                        </div>
                                    </div>
                                ))}
                                {invoices.length === 0 && <div className="p-6 text-center text-slate-400 text-sm">No recent invoices.</div>}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. PAYROLL TAB */}
            {activeTab === 'payroll' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-lg flex items-center">
                                <Coins size={20} className="mr-2 text-slate-500" /> Monthly Payroll Packs
                            </h3>
                            <button onClick={handleCreatePayrollMonth} className="text-xs bg-slate-800 text-white px-3 py-2 rounded-lg font-bold flex items-center hover:bg-slate-700">
                                <Plus size={14} className="mr-1"/> New Month
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="p-3">Period</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {payrollMonths.map(pm => (
                                        <tr key={pm.id} className="hover:bg-slate-50">
                                            <td className="p-3 font-bold text-slate-700">{pm.month}/{pm.year}</td>
                                            <td className="p-3"><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">{pm.status}</span></td>
                                            <td className="p-3 flex gap-2">
                                                <button 
                                                    onClick={() => { setSelectedMonthId(pm.id); setIsUploadOpen(true); }}
                                                    className="text-slate-500 hover:text-blue-600 text-xs flex items-center border border-slate-200 px-2 py-1 rounded"
                                                >
                                                    <Upload size={12} className="mr-1"/> Upload CSV
                                                </button>
                                                <button 
                                                    onClick={() => handleExportCsv(pm.id)}
                                                    className="text-slate-500 hover:text-emerald-600 text-xs flex items-center border border-slate-200 px-2 py-1 rounded"
                                                >
                                                    <Download size={12} className="mr-1"/> Export
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {payrollMonths.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-slate-400">No payroll months active.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. INVOICES TAB */}
            {activeTab === 'invoices' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                                <FileText size={20} className="mr-2 text-slate-500" /> All Invoices
                            </h3>
                            <button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700">+ Create Invoice</button>
                        </div>
                        <div className="space-y-3">
                            {invoices.length > 0 ? invoices.map(inv => (
                                <div key={inv.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><FileText size={20} /></div>
                                        <div>
                                            <div className="font-bold text-sm text-slate-800">{inv.number}</div>
                                            <div className="text-xs text-slate-500">{new Date(inv.date).toLocaleDateString()} • {inv.client?.firstName} {inv.client?.lastName}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="text-right">
                                            <div className="font-mono font-bold text-slate-700">€{inv.total.toFixed(2)}</div>
                                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span>
                                        </div>
                                        <button onClick={() => handleDownloadInvoicePdf(inv.id)} className="p-2 text-slate-400 hover:text-red-600 rounded bg-slate-50 border border-slate-200" title="Download PDF (ES)">
                                            <FileDown size={16} />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center text-slate-400 py-6">No invoices found.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* 4. STAFF DIRECTORY TAB (New Restoration) */}
            {activeTab === 'staff_list' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 flex items-center">
                                <Users size={20} className="mr-2 text-slate-500" /> Staff Directory (Payroll Context)
                            </h3>
                            <div className="flex gap-2">
                                <input type="text" placeholder="Search staff or NIF..." className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-500" />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="p-3">Staff Name</th>
                                        <th className="p-3">Role</th>
                                        <th className="p-3">NIF/NIE</th>
                                        <th className="p-3">SS Number</th>
                                        <th className="p-3">Contract Status</th>
                                        <th className="p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {mockStaff.map(staff => (
                                        <tr key={staff.id} className="hover:bg-slate-50">
                                            <td className="p-3 font-bold text-slate-700">{staff.firstName} {staff.lastName}</td>
                                            <td className="p-3 text-slate-500">{staff.role}</td>
                                            <td className="p-3 font-mono text-xs">{staff.nif || <span className="text-red-500">Missing</span>}</td>
                                            <td className="p-3 font-mono text-xs">{staff.socialSecurityNumber || <span className="text-red-500">Missing</span>}</td>
                                            <td className="p-3">
                                                {staff.contracts?.[0] ? (
                                                    <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-xs font-bold">{staff.contracts[0].status.replace(/_/g, ' ')}</span>
                                                ) : <span className="text-slate-400 italic">No Contract</span>}
                                            </td>
                                            <td className="p-3">
                                                <Link to="/staff" className="text-blue-600 hover:underline flex items-center text-xs font-bold">
                                                    Manage <ChevronRight size={12} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* 5. CLIENT LIST TAB (New Restoration) */}
            {activeTab === 'client_list' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 flex items-center">
                                <Users size={20} className="mr-2 text-slate-500" /> Client Registry (Billing Context)
                            </h3>
                            <div className="flex gap-2">
                                <input type="text" placeholder="Search clients..." className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-500" />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="p-3">Client Name</th>
                                        <th className="p-3">Region</th>
                                        <th className="p-3">Billing Type</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {mockClients.map(client => (
                                        <tr key={client.id} className="hover:bg-slate-50">
                                            <td className="p-3 font-bold text-slate-700">{client.firstName} {client.lastName}</td>
                                            <td className="p-3 text-slate-500">{client.region}</td>
                                            <td className="p-3">{client.billingType}</td>
                                            <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${client.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{client.status}</span></td>
                                            <td className="p-3">
                                                <Link to="/clients" className="text-blue-600 hover:underline flex items-center text-xs font-bold">
                                                    Details <ChevronRight size={12} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* 6. COMPLIANCE TAB */}
            {activeTab === 'compliance' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                            <Building size={20} className="mr-2 text-slate-500" /> Tax & Compliance
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-sm text-slate-800">Modelo 111 (IRPF)</div>
                                    <div className="text-xs text-slate-500">Quarterly Withholding Tax</div>
                                </div>
                                <button className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded font-bold hover:bg-slate-300">Generate</button>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-sm text-slate-800">Modelo 303 (IVA)</div>
                                    <div className="text-xs text-slate-500">Quarterly VAT Return</div>
                                </div>
                                <button className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded font-bold hover:bg-slate-300">Generate</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* UPLOAD MODAL */}
            <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Payroll CSV">
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">Upload a CSV containing staff payroll data. Required columns: <code>dni, name, gross, net, ss, irpf</code>.</p>
                    <input 
                        type="file" 
                        accept=".csv"
                        onChange={handleUploadCsv}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {isLoading && <p className="text-xs text-blue-600 animate-pulse">Processing...</p>}
                </div>
            </Modal>

            {/* INSPECTION MODAL */}
            <Modal isOpen={isInspectionOpen} onClose={() => setIsInspectionOpen(false)} title="Labor Inspection Export">
                <div className="space-y-6">
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg text-sm">
                        <div className="flex items-start">
                            <ShieldAlert size={20} className="mr-2 shrink-0" />
                            <div>
                                <p className="font-bold mb-1">Official Government Request Mode</p>
                                <p>This will bundle all Payroll records, signed Contracts, and Invoices within the selected period into a single ZIP file for auditing purposes.</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                            <input 
                                type="date" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                value={inspectionDates.start}
                                onChange={e => setInspectionDates({...inspectionDates, start: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                            <input 
                                type="date" 
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                value={inspectionDates.end}
                                onChange={e => setInspectionDates({...inspectionDates, end: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                        <button 
                            onClick={handleInspectionExport}
                            disabled={isLoading}
                            className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 flex items-center disabled:opacity-50"
                        >
                            {isLoading ? "Generating Package..." : "Generate & Download ZIP"}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AccountantDashboard;
