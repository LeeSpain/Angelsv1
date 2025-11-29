import React, { useState } from 'react';
import { Mail, Phone, MoreVertical, FileCheck, AlertCircle, Save } from 'lucide-react';
import { mockStaff } from '../services/mockData';
import { Staff as StaffType } from '../types';
import Modal from '../components/Modal';

const Staff: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffType[]>(mockStaff);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({
    firstName: '',
    lastName: '',
    role: 'Care Assistant' as const,
    phone: '',
    region: 'Costa del Sol' as const,
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const staff: StaffType = {
        id: `s${Date.now()}`,
        ...newStaff,
        status: 'Active',
        complianceStatus: 'Non-Compliant' // Default for new staff until docs are added
    };
    setStaffList([staff, ...staffList]);
    setIsModalOpen(false);
    setNewStaff({ firstName: '', lastName: '', role: 'Care Assistant', phone: '', region: 'Costa del Sol' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Staff Management</h1>
        <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm transition-all"
        >
          Onboard New Staff
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {staffList.map((staff) => (
          <div key={staff.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex items-center">
                  <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-lg border border-slate-200">
                    {staff.firstName[0]}{staff.lastName[0]}
                  </div>
                  <div className="ml-4">
                    <h3 className="font-bold text-gray-900">{staff.firstName} {staff.lastName}</h3>
                    <p className="text-sm text-gray-500">{staff.role}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreVertical size={20} />
                </button>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Phone size={16} className="mr-3 text-gray-400" />
                  {staff.phone || 'N/A'}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Mail size={16} className="mr-3 text-gray-400" />
                  {staff.firstName.toLowerCase()}@angelsnursing.es
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center">
                   {staff.complianceStatus === 'Compliant' ? (
                     <div className="flex items-center text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-md">
                       <FileCheck size={14} className="mr-1" /> Compliant
                     </div>
                   ) : (
                     <div className="flex items-center text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded-md">
                        <AlertCircle size={14} className="mr-1" /> {staff.complianceStatus}
                     </div>
                   )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  staff.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {staff.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Onboard New Staff Member"
      >
          <form onSubmit={handleAddStaff} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newStaff.firstName}
                        onChange={e => setNewStaff({...newStaff, firstName: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                    <input 
                        type="text" required
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newStaff.lastName}
                        onChange={e => setNewStaff({...newStaff, lastName: e.target.value})}
                    />
                  </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newStaff.role}
                        onChange={e => setNewStaff({...newStaff, role: e.target.value as any})}
                    >
                        <option value="Registered Nurse">Registered Nurse</option>
                        <option value="Senior Carer">Senior Carer</option>
                        <option value="Care Assistant">Care Assistant</option>
                    </select>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Region *</label>
                    <select 
                        className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        value={newStaff.region}
                        onChange={e => setNewStaff({...newStaff, region: e.target.value as any})}
                    >
                        <option value="Costa del Sol">Costa del Sol</option>
                        <option value="Costa Blanca">Costa Blanca</option>
                    </select>
                  </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <input 
                    type="tel" required
                    placeholder="+34..."
                    className="w-full rounded-lg border-slate-300 border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newStaff.phone}
                    onChange={e => setNewStaff({...newStaff, phone: e.target.value})}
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
                    <Save size={16} className="mr-2" /> Add Staff Member
                </button>
            </div>
          </form>
      </Modal>
    </div>
  );
};

export default Staff;