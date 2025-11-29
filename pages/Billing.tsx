import React, { useState } from 'react';
import { Download, Filter, Search, Plus, CreditCard, DollarSign, Clock, Save } from 'lucide-react';
import { mockClients } from '../services/mockData';
import Modal from '../components/Modal';
import { Invoice } from '../types';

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

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newInvoice, setNewInvoice] = useState({
        clientName: 'Arthur Thompson',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
    });

    const handleCreateInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        const invoice = {
            id: `inv${Date.now()}`,
            number: `ANC-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`,
            clientId: 'c1', // Mock ID
            status: 'Draft' as const,
            ...newInvoice
        };
        setInvoices([invoice, ...invoices]);
        setIsModalOpen(false);
        setNewInvoice({
            clientName: 'Arthur Thompson',
            amount: 0,
            date: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
        });
    };

    const totalOutstanding = invoices
        .filter(i => i.status !== 'Paid')
        .reduce((sum, i) => sum + i.amount, 0);
        
    const totalPaidMonth = invoices
        .filter(i => i.status === 'Paid' && i.date.startsWith('2023-10')) // Mock date check
        .reduce((sum, i) => sum + i.amount, 0);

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
                         <p className="text-sm text-gray-500">Revenue (Oct)</p>
                         <p className="text-2xl font-bold text-gray-900">€{totalPaidMonth.toLocaleString('en-EU', {minimumFractionDigits: 2})}</p>
                     </div>
                 </div>
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                     <div className="p-3 bg-blue-50 text-blue-600 rounded-lg mr-4"><CreditCard size={24} /></div>
                     <div>
                         <p className="text-sm text-gray-500">Invoices Sent</p>
                         <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
                     </div>
                 </div>
            </div>

            {/* Invoice List */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <div className="flex items-center space-x-2">
                        <Search size={16} className="text-gray-400" />
                        <input type="text" placeholder="Search invoices..." className="bg-transparent border-none text-sm focus:ring-0 text-gray-700" />
                    </div>
                    <button className="text-gray-500 hover:text-gray-700"><Filter size={18} /></button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-3">Invoice #</th>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Due Date</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoices.map(inv => (
                                <tr key={inv.id} className="hover:bg-gray-50 animate-in fade-in">
                                    <td className="px-6 py-4 font-medium text-blue-600">{inv.number}</td>
                                    <td className="px-6 py-4">{inv.clientName}</td>
                                    <td className="px-6 py-4 text-gray-500">{inv.date}</td>
                                    <td className="px-6 py-4 text-gray-500">{inv.dueDate}</td>
                                    <td className="px-6 py-4 font-mono">€{inv.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                             inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' :
                                             inv.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                                         }`}>{inv.status}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-gray-400 hover:text-blue-600"><Download size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                            {invoices.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center py-8 text-gray-500">No invoices found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Generate New Invoice">
                <form onSubmit={handleCreateInvoice} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Client</label>
                        <select 
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newInvoice.clientName}
                            onChange={e => setNewInvoice({...newInvoice, clientName: e.target.value})}
                        >
                            <option>Arthur Thompson</option>
                            <option>Maria Garcia</option>
                            <option>John Smith</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                            <input 
                                type="date" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                value={newInvoice.date}
                                onChange={e => setNewInvoice({...newInvoice, date: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                            <input 
                                type="date" required
                                className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                value={newInvoice.dueDate}
                                onChange={e => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount (€)</label>
                        <input 
                            type="number" min="0" step="0.01" required
                            className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            value={newInvoice.amount}
                            onChange={e => setNewInvoice({...newInvoice, amount: parseFloat(e.target.value)})}
                        />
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
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center"
                        >
                            <Save size={16} className="mr-2" /> Generate
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Billing;