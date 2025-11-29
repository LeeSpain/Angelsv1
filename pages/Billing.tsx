
import React, { useState } from 'react';
import { Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, Save, FileText, X } from 'lucide-react';
import { mockClients } from '../services/mockData';
import Modal from '../components/Modal';

const Billing: React.FC = () => {
    // Local state to hold invoices to allow "creating" new ones
    const [invoices, setInvoices] = useState(
        mockClients.flatMap(client => 
            (client.invoices || []).map(inv => ({
                ...inv,
                clientName: `${client.firstName} ${client.lastName}`,
                clientId: client.id
            }))
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    );

    const [filterStatus, setFilterStatus] = useState<'All' | 'Paid' | 'Overdue' | 'Sent' | 'Draft'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Updated state for new invoice calculation
    const [newInvoice, setNewInvoice] = useState({
        clientId: '',
        clientName: '',
        subtotal: 0,
        taxRate: 21,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
    });

    const handleCreateInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Find the full client object to ensure we have the name
        const selectedClient = mockClients.find(c => c.id === newInvoice.clientId);
        const clientName = selectedClient ? `${selectedClient.firstName} ${selectedClient.lastName}` : 'Unknown Client';

        // SEQUENTIAL NUMBERING LOGIC (ANC-YYYY-NNNNN)
        const year = new Date(newInvoice.date).getFullYear();
        const prefix = `ANC-${year}-`;
        
        // Find existing invoices for this year
        const yearInvoices = invoices.filter(inv => inv.number.startsWith(prefix));
        
        // Extract numbers and find max
        const existingNumbers = yearInvoices.map(inv => {
            const parts = inv.number.split('-');
            return parts.length === 3 ? parseInt(parts[2], 10) : 0;
        });
        
        const nextSequence = existingNumbers.length > 0 ? Math.max(...existingNumbers) + 1 : 1;
        // Pad with zeros to 5 digits (e.g. 00005)
        const sequenceString = nextSequence.toString().padStart(5, '0');
        const invoiceNumber = `${prefix}${sequenceString}`;

        // VAT CALCULATIONS
        const taxAmount = newInvoice.subtotal * (newInvoice.taxRate / 100);
        const total = newInvoice.subtotal + taxAmount;

        const invoice = {
            id: `inv${Date.now()}`,
            number: invoiceNumber,
            status: 'Draft' as const,
            clientId: newInvoice.clientId,
            clientName: clientName,
            date: newInvoice.date,
            dueDate: newInvoice.dueDate,
            subtotal: newInvoice.subtotal,
            taxRate: newInvoice.taxRate,
            taxAmount: taxAmount,
            total: total
        };
        
        // @ts-ignore - The invoice type is extended locally for the view
        setInvoices([invoice, ...invoices]);
        setIsModalOpen(false);
        setNewInvoice({
            clientId: '',
            clientName: '',
            subtotal: 0,
            taxRate: 21,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
        });
    };

    const handleDownload = (id: string) => {
        // Simulation of download
        alert(`Downloading invoice ${id}...`);
    };

    const totalOutstanding = invoices
        .filter(i => i.status !== 'Paid')
        .reduce((sum, i) => sum + i.total, 0);
        
    const totalPaidMonth = invoices
        .filter(i => i.status === 'Paid' && i.date.startsWith('2024')) // Filter for current year revenue mock
        .reduce((sum, i) => sum + i.total, 0);

    const filteredInvoices = invoices.filter(inv => {
        const matchesStatus = filterStatus === 'All' || inv.status === filterStatus;
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = inv.clientName.toLowerCase().includes(searchLower) || 
                              inv.number.toLowerCase().includes(searchLower);
        return matchesStatus && matchesSearch;
    });

    const calculatedTax = newInvoice.subtotal * (newInvoice.taxRate / 100);
    const calculatedTotal = newInvoice.subtotal + calculatedTax;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold text-gray-800">Billing & Invoices</h1>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center shadow-sm"
                >
                    <Plus size={16} className="mr-2" /> Create Invoice
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                     <div className="p-3 bg-red-50 text-red-600 rounded-lg mr-4"><Clock size={24} /></div>
                     <div>
                         <p className="text-sm text-gray-500">Outstanding</p>
                         <p className="text-2xl font-bold text-gray-900">€{totalOutstanding.toLocaleString('en-EU', {minimumFractionDigits: 2})}</p>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                     <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg mr-4"><DollarSign size={24} /></div>
                     <div>
                         <p className="text-sm text-gray-500">Revenue (YTD)</p>
                         <p className="text-2xl font-bold text-gray-900">€{totalPaidMonth.toLocaleString('en-EU', {minimumFractionDigits: 2})}</p>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                     <div className="p-3 bg-red-50 text-red-600 rounded-lg mr-4"><CreditCard size={24} /></div>
                     <div>
                         <p className="text-sm text-gray-500">Invoices Sent</p>
                         <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
                     </div>
                 </div>
            </div>

            {/* Invoice List */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-500 transition-all w-64">
                        <Search size={16} className="text-gray-400 shrink-0" />
                        <input 
                            type="text" 
                            placeholder="Search client or invoice #..." 
                            className="bg-transparent border-none text-sm focus:outline-none text-gray-700 w-full placeholder-gray-400" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <button 
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${filterStatus !== 'All' ? 'bg-red-50 text-red-600 border-red-100' : 'text-gray-600 bg-white border-gray-200 hover:bg-gray-50'}`}
                        >
                            <Filter size={16} />
                            <span>{filterStatus === 'All' ? 'Filter Status' : filterStatus}</span>
                        </button>
                        {isFilterOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-20 py-1 animate-in fade-in zoom-in-95 duration-200">
                                    {['All', 'Paid', 'Overdue', 'Sent', 'Draft'].map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => { setFilterStatus(status as any); setIsFilterOpen(false); }}
                                            className={`block w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center ${filterStatus === status ? 'text-red-600 font-medium bg-red-50/50' : 'text-gray-700'}`}
                                        >
                                            {status === 'All' ? 'All Invoices' : status}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-3">Invoice #</th>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Due Date</th>
                                <th className="px-6 py-3 text-right">Subtotal</th>
                                <th className="px-6 py-3 text-right">Tax (IVA)</th>
                                <th className="px-6 py-3 text-right">Total</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredInvoices.map(inv => (
                                <tr key={inv.id} className="hover:bg-gray-50 animate-in fade-in">
                                    <td className="px-6 py-4 font-medium text-red-600">{inv.number}</td>
                                    <td className="px-6 py-4">{inv.clientName}</td>
                                    <td className="px-6 py-4 text-gray-500">{inv.date}</td>
                                    <td className="px-6 py-4 text-gray-500">{inv.dueDate}</td>
                                    <td className="px-6 py-4 text-right font-mono text-gray-600">€{inv.subtotal.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right font-mono text-gray-500">
                                        €{inv.taxAmount.toFixed(2)}
                                        <span className="text-[10px] text-gray-400 block">({inv.taxRate}%)</span>
                                    </td>
                                    <td className="px-6 py-4 text-right font-mono font-bold text-gray-800">€{inv.total.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                             inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                             inv.status === 'Overdue' ? 'bg-red-100 text-red-700' : 
                                             inv.status === 'Sent' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                         }`}>{inv.status}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => handleDownload(inv.number)}
                                            className="text-gray-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                                            title="Download PDF"
                                        >
                                            <Download size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredInvoices.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="text-center py-12 text-gray-500">
                                        <FileText className="mx-auto mb-3 opacity-30" size={40} />
                                        <p>No invoices found matching your criteria.</p>
                                        <button 
                                            onClick={() => {setSearchTerm(''); setFilterStatus('All');}}
                                            className="text-red-600 text-xs font-medium hover:underline mt-2"
                                        >
                                            Clear Filters
                                        </button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Generate New Invoice (Factura)">
                <form onSubmit={handleCreateInvoice} className="space-y-4">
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
                                    {client.firstName} {client.lastName}
                                </option>
                            ))}
                        </select>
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
                    
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Subtotal (Base Imponible) €</label>
                                <input 
                                    type="number" min="0" step="0.01" required
                                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none"
                                    value={newInvoice.subtotal}
                                    onChange={e => setNewInvoice({...newInvoice, subtotal: parseFloat(e.target.value) || 0})}
                                />
                            </div>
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
                                 <span>Calculated IVA:</span>
                                 <span>€{calculatedTax.toFixed(2)}</span>
                             </div>
                             <div className="flex justify-between font-bold text-lg text-slate-800">
                                 <span>Total:</span>
                                 <span>€{calculatedTotal.toFixed(2)}</span>
                             </div>
                        </div>
                    </div>

                     <div className="pt-4 flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)}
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
        </div>
    );
};

export default Billing;
