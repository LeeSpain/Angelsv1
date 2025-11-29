import React from 'react';
import { User, Bell, Lock, Globe, Save } from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">Account Settings</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center">
            <User className="text-blue-600 mr-3" size={24} />
            <div>
                <h2 className="text-lg font-bold text-gray-800">Profile Information</h2>
                <p className="text-sm text-gray-500">Update your personal details</p>
            </div>
        </div>
        <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input type="text" defaultValue="Dr. Sarah Connor" className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input type="email" defaultValue="admin@angelsnursing.es" className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
            </div>
        </div>
        <div className="p-4 bg-gray-50 text-right">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center ml-auto">
                <Save size={16} className="mr-2" /> Save Changes
            </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center">
            <Bell className="text-orange-600 mr-3" size={24} />
            <div>
                <h2 className="text-lg font-bold text-gray-800">Notifications</h2>
                <p className="text-sm text-gray-500">Manage how you receive alerts</p>
            </div>
        </div>
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-medium text-gray-800">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive daily summaries and critical alerts via email.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
            </div>
             <div className="flex items-center justify-between">
                <div>
                    <p className="font-medium text-gray-800">Shift Updates</p>
                    <p className="text-xs text-gray-500">Immediate alerts for missed shifts or incidents.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;