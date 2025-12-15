
import React, { useState } from 'react';
import { ShieldAlert, Download, FileText } from 'lucide-react';
import Modal from '../components/Modal';
import { api } from '../services/api';

const AccountantDashboard: React.FC = () => {
    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleExport = async () => {
        try {
            await api.exports.inspection(startDate, endDate);
            alert("Export started. Check your downloads.");
            setIsInspectionOpen(false);
        } catch (e) {
            console.error(e);
            alert("Export failed.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Accountant Workspace</h1>
                    <p className="text-slate-500 text-sm mt-1">Financial Reconciliation & Compliance (Spain)</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setIsInspectionOpen(true)}
                        className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 border border-slate-700 shadow-sm"
                    >
                        <ShieldAlert size={16} className="mr-2 text-yellow-400" /> Labor Inspection Export
                    </button>
                </div>
            </div>

            {/* Dashboard Tiles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-bold text-slate-700 mb-2">Pending Invoices</h3>
                            <p className="text-3xl font-bold text-slate-900">12</p>
                            <p className="text-xs text-slate-500 mt-1">Requiring reconciliation</p>
                        </div>
                        <div className="p-2 bg-slate-100 rounded text-slate-600"><FileText size={20} /></div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-bold text-slate-700 mb-2">Payroll Status</h3>
                            <p className="text-3xl font-bold text-emerald-600">Ready</p>
                            <p className="text-xs text-slate-500 mt-1">For current month</p>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded text-emerald-600"><Download size={20} /></div>
                    </div>
                </div>
            </div>

            {/* Inspection Modal */}
            <Modal isOpen={isInspectionOpen} onClose={() => setIsInspectionOpen(false)} title="Labor Inspection Export">
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Generate a comprehensive data dump for labor authorities (Inspección de Trabajo). 
                        Includes time logs, contracts, and payroll data in compliant format.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start Date</label>
                            <input 
                                type="date" 
                                className="w-full border border-slate-300 rounded p-2 text-sm" 
                                value={startDate} 
                                onChange={e => setStartDate(e.target.value)} 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End Date</label>
                            <input 
                                type="date" 
                                className="w-full border border-slate-300 rounded p-2 text-sm" 
                                value={endDate} 
                                onChange={e => setEndDate(e.target.value)} 
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pt-4 gap-2">
                        <button onClick={() => setIsInspectionOpen(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                        <button onClick={handleExport} className="bg-slate-900 text-white px-4 py-2 rounded font-bold text-sm hover:bg-slate-800">
                            Generate Report
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default AccountantDashboard;
