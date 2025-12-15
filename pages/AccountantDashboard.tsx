
import React, { useState } from 'react';
import { 
    Briefcase, Users, FileText, CheckCircle2, AlertTriangle, 
    Upload, Download, Search, Filter, Calendar, CreditCard,
    DollarSign, PenTool, Clock, ShieldCheck, File, Building, Archive, FileSpreadsheet
} from 'lucide-react';
import { mockStaff, mockPayroll, mockContracts, mockClients, mockCompanyDocs, mockExpenses } from '../services/mockData';
import { PayrollMonth, Invoice, Contract } from '../types';
import ContractManager from '../components/ContractManager';
import Modal from '../components/Modal';

// Mock Invoice Ledger for Accountant
const ALL_INVOICES = mockClients.flatMap(c => 
    c.invoices.map(i => ({ ...i, clientName: `${c.firstName} ${c.lastName}`, clientId: c.id }))
);

const AccountantDashboard: React.FC = () => {
    // Navigation State
    const [activeTab, setActiveTab] = useState<'overview' | 'staff' | 'payroll' | 'contracts' | 'invoices' | 'docs' | 'exports'>('overview');
    
    // Modal & Selection State
    const [selectedPayrollMonth, setSelectedPayrollMonth] = useState<PayrollMonth | null>(null);
    const [staffSearch, setStaffSearch] = useState('');
    const [invoiceLang, setInvoiceLang] = useState<'ES' | 'EN'>('ES');
    const [exportDateRange, setExportDateRange] = useState({ start: '', end: '' });
    const [isExporting, setIsExporting] = useState(false);

    // --- AGGREGATED DATA FOR WIDGETS ---
    const pendingContracts = mockStaff.filter(s => s.activeContractId && s.contracts?.some(c => c.status === 'READY_TO_SIGN')).length;
    const missingNie = mockStaff.filter(s => !s.nif).length;
    const currentPayrollMonth = mockPayroll.find(p => p.status === 'SUBMITTED');
    const totalRevenueYTD = ALL_INVOICES.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);

    // --- EXPORT LOGIC ---
    const downloadCSV = (content: string, filename: string) => {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleInspectionExport = (type: 'Full' | 'Ledger') => {
        setIsExporting(true);
        setTimeout(() => {
            // Generate Mock CSV Data
            const headers = ['Date', 'Type', 'Reference', 'Entity', 'Tax ID', 'Base', 'Tax', 'Total', 'Status'].join(',');
            const invoiceRows = ALL_INVOICES.map(i => 
                `${i.date},Sale,${i.number},"${i.clientName}",${i.recipientNif || ''},${i.subtotal},${i.taxAmount},${i.total},${i.status}`
            );
            const expenseRows = mockExpenses.map(e => 
                `${e.date},Expense,${e.id},"${e.description}",-,${e.amount},${(e.amount * (e.taxRate/100)).toFixed(2)},${(e.amount * (1 + e.taxRate/100)).toFixed(2)},${e.status}`
            );
            
            const csvContent = [headers, ...invoiceRows, ...expenseRows].join('\n');
            downloadCSV(csvContent, `ANC_Inspection_${type}_${new Date().toISOString().split('T')[0]}.csv`);
            
            setIsExporting(false);
            alert(`✅ ${type} Export downloaded successfully for inspection.`);
        }, 1500);
    };

    const handlePayrollDownload = (month: PayrollMonth) => {
        const headers = ['Staff Name', 'NIE', 'Hours', 'Gross Pay', 'Net Pay', 'Company Cost'].join(',');
        const rows = month.entries.map(e => 
            `"${e.staffName}",${e.staffNie},${e.regularHours},${e.grossTotal},${e.netPay},${e.companyCost || 0}`
        ).join('\n');
        
        downloadCSV([headers, rows].join('\n'), `Payroll_Pack_${month.year}_${month.month}.csv`);
    };

    return (
        <div className="h-full flex flex-col space-y-6">
            
            {/* Header / Sub-Nav */}
            <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex gap-1 overflow-x-auto w-full md:w-auto p-1 no-scrollbar">
                    {[
                        { id: 'overview', label: 'Overview', icon: Briefcase },
                        { id: 'staff', label: 'Staff & Salaries', icon: Users },
                        { id: 'contracts', label: 'Contracts', icon: PenTool },
                        { id: 'payroll', label: 'Payroll Packs', icon: Archive },
                        { id: 'invoices', label: 'Invoices', icon: FileText },
                        { id: 'docs', label: 'Company Docs', icon: File },
                        { id: 'exports', label: 'Exports', icon: Download }
                    ].map(tab => (
                        <button 
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center px-4 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
                                activeTab === tab.id 
                                ? 'bg-slate-800 text-white shadow-md' 
                                : 'bg-transparent text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <tab.icon size={16} className="mr-2" /> {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- 1. OVERVIEW TAB --- */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Payroll Status</div>
                            <div className="text-lg font-bold text-slate-800">{currentPayrollMonth ? `Oct '23: ${currentPayrollMonth.status}` : 'No Pending Payroll'}</div>
                        </div>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><DollarSign size={24} /></div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pending Contracts</div>
                            <div className="text-2xl font-bold text-amber-600">{pendingContracts}</div>
                            <div className="text-xs text-slate-500">Awaiting Signature</div>
                        </div>
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><PenTool size={24} /></div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Data Alerts</div>
                            <div className="text-2xl font-bold text-red-600">{missingNie}</div>
                            <div className="text-xs text-slate-500">Missing NIE/SSN</div>
                        </div>
                        <div className="p-3 bg-red-50 text-red-600 rounded-lg"><AlertTriangle size={24} /></div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">YTD Revenue</div>
                            <div className="text-xl font-bold text-emerald-600">€{(totalRevenueYTD / 1000).toFixed(1)}k</div>
                            <div className="text-xs text-slate-500">Invoiced</div>
                        </div>
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><CreditCard size={24} /></div>
                    </div>
                </div>
            )}

            {/* --- 2. STAFF & SALARIES TAB --- */}
            {activeTab === 'staff' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-bold text-slate-800">Staff Payroll Data</h3>
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                type="text" placeholder="Search staff..." 
                                className="pl-9 pr-4 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={staffSearch} onChange={e => setStaffSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                                <tr>
                                    <th className="p-4">Name</th>
                                    <th className="p-4">Role</th>
                                    <th className="p-4">NIE / DNI</th>
                                    <th className="p-4">Social Security</th>
                                    <th className="p-4">IBAN</th>
                                    <th className="p-4 text-right">Base Salary/Rate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {mockStaff.filter(s => s.firstName.toLowerCase().includes(staffSearch.toLowerCase())).map(staff => (
                                    <tr key={staff.id} className="hover:bg-slate-50">
                                        <td className="p-4 font-bold text-slate-800">{staff.firstName} {staff.lastName}</td>
                                        <td className="p-4 text-slate-600">{staff.role}</td>
                                        <td className={`p-4 font-mono ${!staff.nif ? 'text-red-500 bg-red-50' : 'text-slate-600'}`}>{staff.nif || 'MISSING'}</td>
                                        <td className={`p-4 font-mono ${!staff.socialSecurityNumber ? 'text-red-500 bg-red-50' : 'text-slate-600'}`}>{staff.socialSecurityNumber || 'MISSING'}</td>
                                        <td className="p-4 font-mono text-slate-500 text-xs">{staff.bankDetails?.iban || '---'}</td>
                                        <td className="p-4 text-right font-mono font-bold text-slate-800">€{staff.hourlyRate?.toFixed(2) || '0.00'}/hr</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- 3. CONTRACTS TAB --- */}
            {activeTab === 'contracts' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col animate-in fade-in">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-bold text-slate-800 flex items-center"><Briefcase size={18} className="mr-2 text-slate-500"/> Contract Lifecycle</h3>
                        <div className="flex gap-2">
                            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-bold">{pendingContracts} Pending Signatures</span>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {mockStaff.map(staff => (
                            <div key={staff.id} className="border border-slate-200 rounded-xl p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600">
                                            {staff.firstName[0]}{staff.lastName[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800">{staff.firstName} {staff.lastName}</h4>
                                            <p className="text-xs text-slate-500">{staff.role}</p>
                                        </div>
                                    </div>
                                    <div className="text-right text-xs">
                                        <div className={`font-bold ${staff.status === 'Active' ? 'text-emerald-600' : 'text-amber-600'}`}>{staff.status}</div>
                                    </div>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <ContractManager 
                                        staff={staff} 
                                        contracts={staff.contracts || []} 
                                        onUpdate={(updated) => console.log('Update contracts', updated)}
                                        userRole="accountant"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* --- 4. PAYROLL PACKS TAB --- */}
            {activeTab === 'payroll' && (
                <div className="space-y-6 animate-in fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mockPayroll.map(month => (
                            <div key={month.id} onClick={() => setSelectedPayrollMonth(month)} className={`p-6 rounded-xl border-2 cursor-pointer transition-all hover:scale-[1.02] ${month.status === 'FILED' ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-white border-blue-100 shadow-md'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">{new Date(month.year, month.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${month.status === 'FILED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{month.status}</span>
                                    </div>
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-full"><DollarSign size={24} /></div>
                                </div>
                                <div className="space-y-2 text-sm text-slate-600">
                                    <div className="flex justify-between"><span>Gross Total:</span> <span className="font-bold">€{month.totals.gross.toLocaleString()}</span></div>
                                    <div className="flex justify-between"><span>Seg. Social:</span> <span className="font-bold text-red-600">€{month.totals.ssCompany.toLocaleString()}</span></div>
                                    <div className="flex justify-between border-t border-slate-100 pt-2"><span>Staff Count:</span> <span>{month.entries.length}</span></div>
                                </div>
                            </div>
                        ))}
                        <div className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-6 text-slate-400 hover:bg-slate-50 hover:border-slate-400 cursor-pointer transition-colors">
                            <Upload size={32} className="mb-2" />
                            <span className="font-bold">Upload New Payroll Data</span>
                            <span className="text-xs">CSV / Excel Import</span>
                        </div>
                    </div>
                </div>
            )}

            {/* --- 5. INVOICES TAB --- */}
            {activeTab === 'invoices' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full animate-in fade-in">
                    <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                        <div className="flex items-center gap-4">
                            <h3 className="font-bold text-slate-800 flex items-center"><FileText size={20} className="mr-2 text-slate-500" /> Invoice Ledger</h3>
                            <div className="flex bg-white rounded-lg border border-slate-300 p-0.5">
                                <button onClick={() => setInvoiceLang('ES')} className={`px-3 py-1 rounded text-xs font-bold ${invoiceLang === 'ES' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>ES</button>
                                <button onClick={() => setInvoiceLang('EN')} className={`px-3 py-1 rounded text-xs font-bold ${invoiceLang === 'EN' ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>EN</button>
                            </div>
                        </div>
                        <button onClick={() => handleInspectionExport('Ledger')} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-50 shadow-sm">
                            <FileSpreadsheet size={16} className="mr-2" /> Export Ledger CSV
                        </button>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200 sticky top-0">
                                <tr>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Number</th>
                                    <th className="p-4">Client / NIF</th>
                                    <th className="p-4">Concept (Bilingual)</th>
                                    <th className="p-4 text-right">Base</th>
                                    <th className="p-4 text-right">IVA</th>
                                    <th className="p-4 text-right">Total</th>
                                    <th className="p-4 text-center">PDF</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {ALL_INVOICES.map(inv => (
                                    <tr key={inv.id} className="hover:bg-slate-50">
                                        <td className="p-4 text-slate-600">{inv.date}</td>
                                        <td className="p-4 font-mono font-medium text-slate-800">{inv.number}</td>
                                        <td className="p-4"><div className="font-bold text-slate-700">{inv.clientName}</div><div className="text-xs text-slate-400">{inv.recipientNif || 'N/A'}</div></td>
                                        <td className="p-4 text-xs text-slate-600 max-w-xs truncate">{invoiceLang === 'ES' ? (inv.lineItems?.[0]?.description_es || inv.lineItems?.[0]?.description) : inv.lineItems?.[0]?.description}</td>
                                        <td className="p-4 text-right font-mono">€{inv.subtotal.toFixed(2)}</td>
                                        <td className="p-4 text-right font-mono text-slate-500">€{inv.taxAmount.toFixed(2)}</td>
                                        <td className="p-4 text-right font-mono font-bold text-slate-900">€{inv.total.toFixed(2)}</td>
                                        <td className="p-4 text-center"><button className="text-red-600 hover:bg-red-50 p-1.5 rounded"><FileText size={16} /></button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- 6. COMPANY DOCS TAB --- */}
            {activeTab === 'docs' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h3 className="font-bold text-slate-800 flex items-center"><Building size={18} className="mr-2 text-slate-500"/> Legal & Tax Documents</h3>
                        <div className="flex gap-2">
                            <button className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded hover:bg-slate-700 flex items-center"><Upload size={12} className="mr-1"/> Upload Tax Form</button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                                <tr>
                                    <th className="p-4">Document</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {mockCompanyDocs.filter(d => ['Legal', 'Finance', 'Tax'].includes(d.category) || d.department === 'Finance' || d.department === 'Admin').map(doc => (
                                    <tr key={doc.id} className="hover:bg-slate-50">
                                        <td className="p-4"><div className="font-bold text-slate-800">{doc.title}</div><div className="text-xs text-slate-500">{doc.description}</div></td>
                                        <td className="p-4"><span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">{doc.category}</span></td>
                                        <td className="p-4 text-slate-600">{doc.uploadDate}</td>
                                        <td className="p-4"><button className="text-blue-600 hover:underline flex items-center"><Download size={14} className="mr-1"/> PDF</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- 7. EXPORTS TAB --- */}
            {activeTab === 'exports' && (
                <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in">
                    <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
                            <ShieldCheck size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Inspection Mode Export</h2>
                        <p className="text-slate-500 mb-6 text-sm">Generate a comprehensive data dump for tax authorities (Agencia Tributaria) or external auditors.</p>
                        
                        <div className="flex gap-4 items-center justify-center bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 max-w-lg mx-auto">
                            <div className="text-left">
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Start Date</label>
                                <input type="date" className="bg-white border border-slate-300 rounded px-3 py-2 text-sm" value={exportDateRange.start} onChange={e => setExportDateRange({...exportDateRange, start: e.target.value})} />
                            </div>
                            <div className="text-slate-400 font-bold">-</div>
                            <div className="text-left">
                                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">End Date</label>
                                <input type="date" className="bg-white border border-slate-300 rounded px-3 py-2 text-sm" value={exportDateRange.end} onChange={e => setExportDateRange({...exportDateRange, end: e.target.value})} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                            <button 
                                onClick={() => handleInspectionExport('Full')}
                                disabled={isExporting}
                                className="bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold shadow-lg flex items-center justify-center transition-colors"
                            >
                                {isExporting ? 'Generating...' : <><Archive size={18} className="mr-2" /> Download Full Archive (ZIP)</>}
                            </button>
                            <button 
                                onClick={() => handleInspectionExport('Ledger')}
                                disabled={isExporting}
                                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 py-3 rounded-lg font-bold flex items-center justify-center transition-colors"
                            >
                                <FileSpreadsheet size={18} className="mr-2" /> Export CSV Ledgers Only
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payroll Modal */}
            <Modal isOpen={!!selectedPayrollMonth} onClose={() => setSelectedPayrollMonth(null)} title="Payroll Month Details" size="xl">
                {selectedPayrollMonth && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="text-xs font-bold text-slate-400 uppercase">Total Gross</div>
                                <div className="text-2xl font-bold text-slate-800">€{selectedPayrollMonth.totals.gross.toLocaleString()}</div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="text-xs font-bold text-slate-400 uppercase">Total Net Pay</div>
                                <div className="text-2xl font-bold text-emerald-600">€{selectedPayrollMonth.totals.net.toLocaleString()}</div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="text-xs font-bold text-slate-400 uppercase">SS Company Cost</div>
                                <div className="text-2xl font-bold text-red-600">€{selectedPayrollMonth.totals.ssCompany.toLocaleString()}</div>
                            </div>
                        </div>

                        <div className="overflow-x-auto border rounded-xl">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-100 font-bold text-slate-600">
                                    <tr>
                                        <th className="p-3">Staff / NIE</th>
                                        <th className="p-3 text-right">Hours</th>
                                        <th className="p-3 text-right">Gross</th>
                                        <th className="p-3 text-right">Net</th>
                                        <th className="p-3 text-center">Payslip</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {selectedPayrollMonth.entries.map(entry => (
                                        <tr key={entry.id}>
                                            <td className="p-3">
                                                <div className="font-medium">{entry.staffName}</div>
                                                <div className="text-xs text-slate-400">{entry.staffNie}</div>
                                            </td>
                                            <td className="p-3 text-right">{entry.regularHours}h</td>
                                            <td className="p-3 text-right">€{entry.grossTotal?.toLocaleString()}</td>
                                            <td className="p-3 text-right font-bold">€{entry.netPay?.toLocaleString()}</td>
                                            <td className="p-3 text-center">
                                                <button className="text-blue-600 hover:underline text-xs">View PDF</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                            <button 
                                onClick={() => handlePayrollDownload(selectedPayrollMonth)}
                                className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-50"
                            >
                                <Download size={16} className="mr-2" /> Download Accountant Pack (CSV)
                            </button>
                            <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-emerald-700 shadow-sm">
                                <CheckCircle2 size={16} className="mr-2" /> Mark as Filed
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AccountantDashboard;
