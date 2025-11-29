import React from 'react';
import { Users, UserCheck, Calendar, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import { mockKPIs, mockShifts } from '../services/mockData';

const Dashboard: React.FC = () => {
  // Mock data for chart
  const chartData = [
    { name: 'Mon', visits: 40 },
    { name: 'Tue', visits: 52 },
    { name: 'Wed', visits: 48 },
    { name: 'Thu', visits: 61 },
    { name: 'Fri', visits: 55 },
    { name: 'Sat', visits: 38 },
    { name: 'Sun', visits: 32 },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Clients" 
          value={mockKPIs.activeClients} 
          trend="12%" 
          trendUp={true} 
          icon={Users} 
          color="blue" 
        />
        <StatCard 
          title="Active Staff" 
          value={mockKPIs.activeStaff} 
          trend="4%" 
          trendUp={true} 
          icon={UserCheck} 
          color="green" 
        />
        <StatCard 
          title="Upcoming Shifts" 
          value={mockKPIs.upcomingShifts} 
          trend="2%" 
          trendUp={false} 
          icon={Calendar} 
          color="purple" 
        />
        <StatCard 
          title="Pending Actions" 
          value={mockKPIs.pendingIncidents} 
          trend="Fixed 3" 
          trendUp={true} 
          icon={AlertTriangle} 
          color="orange" 
        />
      </div>

      {/* Main Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Visit Volume</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="visits" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {mockShifts.slice(0, 4).map((shift, idx) => (
              <div key={idx} className="flex items-start pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                <div className={`w-2 h-2 mt-2 rounded-full mr-3 ${
                  shift.status === 'Completed' ? 'bg-green-500' : 
                  shift.status === 'In Progress' ? 'bg-blue-500' : 'bg-gray-300'
                }`}></div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {shift.type} - {shift.status}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Staff {shift.staffId} at Client {shift.clientId}
                  </p>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full mt-2 inline-block">
                    {shift.startTime}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;