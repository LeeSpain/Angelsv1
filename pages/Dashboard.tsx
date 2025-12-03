import React, { useState, useMemo } from 'react';
import { 
  Users, UserCheck, Calendar, AlertTriangle, MapPin, 
  TrendingUp, Activity, BarChart3, PieChart, ArrowRight,
  Briefcase, HeartPulse, FileText, CalendarClock, AlertCircle, Clock, User
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, Cell, PieChart as RePieChart, Pie 
} from 'recharts';
import StatCard from '../components/StatCard';
import { mockClients, mockStaff, mockShifts } from '../services/mockData';
import { Region } from '../types';
import Modal from '../components/Modal';

const Dashboard: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [isQuickRosterOpen, setIsQuickRosterOpen] = useState(false);

  // --- DATA PROCESSING ---

  // 1. Filtered Data Sets
  const filteredClients = useMemo(() => {
    return selectedRegion === 'All' 
      ? mockClients 
      : mockClients.filter(c => c.region === selectedRegion);
  }, [selectedRegion]);

  const filteredStaff = useMemo(() => {
    return selectedRegion === 'All'
      ? mockStaff
      : mockStaff.filter(s => s.region === selectedRegion);
  }, [selectedRegion]);

  const filteredShifts = useMemo(() => {
    if (selectedRegion === 'All') return mockShifts;
    // Filter shifts based on Client's region
    const clientIdsInRegion = new Set(mockClients.filter(c => c.region === selectedRegion).map(c => c.id));
    return mockShifts.filter(s => clientIdsInRegion.has(s.clientId));
  }, [selectedRegion]);

  // 2. KPI Calculations
  const kpis = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const upcomingShifts = filteredShifts.filter(s => s.status === 'Scheduled').length;
    
    // Mock Incident Logic (using flagged notes as proxy)
    const incidents = filteredClients.reduce((acc, client) => 
      acc + client.recentNotes.filter(n => n.isFlagged).length, 0);

    // Capacity Calculation
    const staffClientRatio = activeClients > 0 ? (activeStaff / activeClients).toFixed(2) : '0';

    return { activeClients, activeStaff, upcomingShifts, incidents, staffClientRatio };
  }, [filteredClients, filteredStaff, filteredShifts]);

  // 3. Document Compliance Logic (New Feature)
  const complianceStats = useMemo(() => {
      const today = new Date();
      const warningDate = new Date();
      warningDate.setDate(today.getDate() + 30); // 30 days lookahead

      let staffExpiring = 0;
      let clientExpiring = 0;

      filteredStaff.forEach(s => {
          s.documents.forEach(d => {
              if (d.expiryDate) {
                  const exp = new Date(d.expiryDate);
                  if (exp < warningDate && exp >= today) staffExpiring++;
              }
          });
          s.qualifications.forEach(q => {
              if (q.expiryDate) {
                  const exp = new Date(q.expiryDate);
                  if (exp < warningDate && exp >= today) staffExpiring++;
              }
          });
      });

      filteredClients.forEach(c => {
          c.documents.forEach(d => {
              if (d.expiryDate) {
                  const exp = new Date(d.expiryDate);
                  if (exp < warningDate && exp >= today) clientExpiring++;
              }
          });
      });

      return { staffExpiring, clientExpiring, total: staffExpiring + clientExpiring };
  }, [filteredStaff, filteredClients]);

  // 4. Chart Data: Visit Volume (Mock Trend)
  const volumeData = useMemo(() => {
    const base = selectedRegion === 'All' ? 50 : 15;
    return [
      { name: 'Mon', visits: base + Math.floor(Math.random() * 10) },
      { name: 'Tue', visits: base + Math.floor(Math.random() * 15) },
      { name: 'Wed', visits: base + Math.floor(Math.random() * 12) },
      { name: 'Thu', visits: base + Math.floor(Math.random() * 20) },
      { name: 'Fri', visits: base + Math.floor(Math.random() * 18) },
      { name: 'Sat', visits: base - Math.floor(Math.random() * 5) },
      { name: 'Sun', visits: base - Math.floor(Math.random() * 8) },
    ];
  }, [selectedRegion]);

  // 5. Care Level Distribution
  const careLevelData = useMemo(() => {
    const levels = { Low: 0, Medium: 0, High: 0, Palliative: 0 };
    filteredClients.forEach(c => {
      if (c.careLevel) levels[c.careLevel]++;
    });
    return Object.entries(levels).map(([name, value]) => ({ name, value }));
  }, [filteredClients]);

  // Helper to get highest demand safely without mutating the memoized array
  const highestDemandCare = useMemo(() => {
      if (careLevelData.length === 0) return 'None';
      return [...careLevelData].sort((a,b) => b.value - a.value)[0]?.name;
  }, [careLevelData]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {selectedRegion === 'All' ? 'Global Command Center' : `${selectedRegion} Hub`}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time operational oversight and performance metrics.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsQuickRosterOpen(true)}
            className="flex items-center bg-white border border-slate-300 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 hover:border-slate-400 transition-all"
          >
            <CalendarClock size={18} className="mr-2 text-purple-600" />
            Quick Roster
          </button>

          <div className="relative">
            <select 
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value as any)}
              className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm hover:border-red-300 transition-colors cursor-pointer"
            >
              <option value="All">All Regions (HQ)</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500" size={18} />
          </div>
          {selectedRegion !== 'All' && (
             <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full animate-in fade-in">
                Live View
             </span>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Clients" 
          value={kpis.activeClients} 
          trend={selectedRegion === 'All' ? "Total Census" : "Regional Census"} 
          trendUp={true} 
          icon={Users} 
          color="blue" 
        />
        <StatCard 
          title="Active Staff" 
          value={kpis.activeStaff} 
          trend={`ratio: ${kpis.staffClientRatio} staff/client`}
          trendUp={parseFloat(kpis.staffClientRatio) > 0.5} 
          icon={UserCheck} 
          color="green" 
        />
        <StatCard 
          title="Scheduled Visits" 
          value={kpis.upcomingShifts} 
          trend="Next 7 Days" 
          trendUp={true} 
          icon={Calendar} 
          color="purple" 
        />
        <StatCard 
          title="Critical Actions" 
          value={kpis.incidents} 
          trend="Incidents / Alerts" 
          trendUp={kpis.incidents === 0} 
          icon={AlertTriangle} 
          color={kpis.incidents > 0 ? 'red' : 'green'} 
        />
      </div>

      {/* Regional Comparison (Only for HQ View) */}
      {selectedRegion === 'All' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4">
           {['Costa del Sol', 'Costa Blanca', 'Costa Almeria'].map(region => {
              const rClients = mockClients.filter(c => c.region === region && c.status === 'Active').length;
              const rStaff = mockStaff.filter(s => s.region === region && s.status === 'Active').length;
              const rRevenue = rClients * 2450; // Est. monthly value
              
              return (
                <div key={region} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-red-200 transition-colors group cursor-pointer" onClick={() => setSelectedRegion(region as Region)}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-slate-800 flex items-center">
                            <MapPin size={16} className="mr-2 text-slate-400 group-hover:text-red-500 transition-colors" />
                            {region}
                        </h3>
                        <ArrowRight size={16} className="text-slate-300 group-hover:text-red-500 transition-colors" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-50 p-2 rounded-lg">
                            <div className="text-xs text-slate-500 mb-1">Clients</div>
                            <div className="font-bold text-slate-800">{rClients}</div>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg">
                            <div className="text-xs text-slate-500 mb-1">Staff</div>
                            <div className="font-bold text-slate-800">{rStaff}</div>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg">
                            <div className="text-xs text-slate-500 mb-1">Est. Rev</div>
                            <div className="font-bold text-emerald-600">€{(rRevenue/1000).toFixed(1)}k</div>
                        </div>
                    </div>
                </div>
              );
           })}
        </div>
      )}

      {/* Main Analytical Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Volume Trend */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center">
             <Activity size={20} className="mr-2 text-red-500" />
             Weekly Visit Volume ({selectedRegion === 'All' ? 'Global' : selectedRegion})
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="visits" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Client/Care Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center">
             <HeartPulse size={20} className="mr-2 text-purple-500" />
             Client Dependency Levels
          </h3>
          <div className="h-56 w-full relative">
             <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                    <Pie
                        data={careLevelData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {careLevelData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </RePieChart>
             </ResponsiveContainer>
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-10 text-center">
                <div className="text-3xl font-bold text-slate-800">{filteredClients.length}</div>
                <div className="text-xs text-slate-400 font-bold uppercase">Total Clients</div>
             </div>
          </div>
          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-xs text-slate-500 text-center">
              Highest demand in <strong>{highestDemandCare}</strong> care.
          </div>
        </div>
      </div>

      {/* Operational Feed & Compliance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                  <Briefcase size={18} className="mr-2 text-emerald-600" /> Recent Shifts
              </h3>
              <div className="space-y-4">
                  {filteredShifts.slice(0, 4).map((shift, idx) => (
                      <div key={idx} className="flex items-start pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                          <div className={`mt-1.5 w-2 h-2 rounded-full mr-3 shrink-0 ${
                              shift.status === 'Completed' ? 'bg-emerald-500' : 
                              shift.status === 'In Progress' ? 'bg-blue-500' : 'bg-slate-300'
                          }`}></div>
                          <div>
                              <div className="text-sm font-medium text-slate-800">
                                  {mockClients.find(c => c.id === shift.clientId)?.firstName} • {shift.type}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                  {shift.date} • {shift.startTime}
                              </div>
                          </div>
                          <div className="ml-auto text-xs bg-slate-50 px-2 py-1 rounded text-slate-500 font-medium">
                              {mockStaff.find(s => s.id === shift.staffId)?.firstName || 'Unassigned'}
                          </div>
                      </div>
                  ))}
                  {filteredShifts.length === 0 && <div className="text-slate-400 text-sm italic">No recent shifts in this region.</div>}
              </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                  <AlertTriangle size={18} className="mr-2 text-orange-500" /> Pending Actions
              </h3>
              <div className="space-y-3">
                  {/* Global Document Compliance Alert */}
                  {complianceStats.total > 0 && (
                      <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-lg animate-pulse">
                          <div className="flex items-center">
                              <FileText size={16} className="text-red-600 mr-2" />
                              <span className="text-sm font-medium text-red-900">
                                  {complianceStats.total} Documents Expiring Soon
                              </span>
                          </div>
                          <div className="text-xs text-red-700 font-medium">
                              {complianceStats.staffExpiring > 0 && <span>{complianceStats.staffExpiring} Staff</span>}
                              {complianceStats.staffExpiring > 0 && complianceStats.clientExpiring > 0 && <span> • </span>}
                              {complianceStats.clientExpiring > 0 && <span>{complianceStats.clientExpiring} Clients</span>}
                          </div>
                      </div>
                  )}

                  {filteredClients.filter(c => c.status === 'Assessment').map(client => (
                      <div key={client.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-100 rounded-lg">
                          <div className="flex items-center">
                              <UserCheck size={16} className="text-orange-600 mr-2" />
                              <span className="text-sm font-medium text-orange-900">New Admission: {client.firstName} {client.lastName}</span>
                          </div>
                          <button className="text-xs bg-white border border-orange-200 text-orange-700 px-2 py-1 rounded font-medium hover:bg-orange-100">
                              Assess
                          </button>
                      </div>
                  ))}
                  
                  {filteredStaff.filter(s => s.complianceStatus !== 'Compliant').slice(0, 2).map(staff => (
                      <div key={staff.id} className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-lg">
                          <div className="flex items-center">
                              <AlertTriangle size={16} className="text-amber-600 mr-2" />
                              <span className="text-sm font-medium text-amber-900">HR Review: {staff.firstName} {staff.lastName}</span>
                          </div>
                          <button className="text-xs bg-white border border-amber-200 text-amber-700 px-2 py-1 rounded font-medium hover:bg-amber-100">
                              Review
                          </button>
                      </div>
                  ))}

                  {filteredClients.filter(c => c.status === 'Assessment').length === 0 && 
                   filteredStaff.filter(s => s.complianceStatus !== 'Compliant').length === 0 && 
                   complianceStats.total === 0 && (
                      <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                          <UserCheck size={32} className="mb-2 opacity-50" />
                          <p className="text-sm">All clear! No pending actions.</p>
                      </div>
                  )}
              </div>
          </div>
      </div>

      {/* QUICK 3-DAY ROSTER MODAL */}
      <Modal isOpen={isQuickRosterOpen} onClose={() => setIsQuickRosterOpen(false)} title="3-Day Operations Glance" size="xl">
          {(() => {
              const today = new Date('2025-11-30'); // Using the demo date, or new Date() in production
              const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
              const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

              const days = [
                  { label: 'Yesterday', dateObj: yesterday, dateStr: yesterday.toISOString().split('T')[0], isPast: true },
                  { label: 'Today', dateObj: today, dateStr: today.toISOString().split('T')[0], isToday: true },
                  { label: 'Tomorrow', dateObj: tomorrow, dateStr: tomorrow.toISOString().split('T')[0], isFuture: true },
              ];

              return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[600px]">
                      {days.map((day, idx) => {
                          const dayShifts = filteredShifts
                              .filter(s => s.date === day.dateStr)
                              .sort((a, b) => a.startTime.localeCompare(b.startTime));
                          
                          const unassignedCount = dayShifts.filter(s => !s.staffId).length;

                          return (
                              <div key={idx} className={`flex flex-col h-full rounded-xl border overflow-hidden ${
                                  day.isToday ? 'border-blue-200 bg-blue-50/30' : 'border-slate-200 bg-slate-50/30'
                              }`}>
                                  {/* Column Header */}
                                  <div className={`p-3 border-b ${day.isToday ? 'border-blue-200 bg-blue-100/50' : 'border-slate-200 bg-slate-100'} flex justify-between items-center`}>
                                      <div>
                                          <h4 className={`font-bold text-sm ${day.isToday ? 'text-blue-800' : 'text-slate-700'}`}>{day.label}</h4>
                                          <p className="text-xs text-slate-500">{day.dateObj.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                                      </div>
                                      <div className="text-[10px] font-bold bg-white/80 px-2 py-1 rounded text-slate-600 border border-slate-200">
                                          {dayShifts.length} Shifts {unassignedCount > 0 && <span className="text-amber-600">• {unassignedCount} Open</span>}
                                      </div>
                                  </div>

                                  {/* Shift List */}
                                  <div className="p-2 flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                                      {dayShifts.map(shift => {
                                          const client = mockClients.find(c => c.id === shift.clientId);
                                          const staff = mockStaff.find(s => s.id === shift.staffId);
                                          const isUnassigned = !shift.staffId;

                                          return (
                                              <div key={shift.id} className={`p-2.5 rounded-lg border text-xs transition-shadow hover:shadow-md ${
                                                  isUnassigned ? 'bg-amber-50 border-amber-300 border-dashed' : 'bg-white border-slate-200 shadow-sm'
                                              }`}>
                                                  <div className="flex justify-between items-center mb-1.5">
                                                      <div className="flex items-center text-slate-700 font-bold">
                                                          <Clock size={10} className="mr-1" />
                                                          {shift.startTime} - {shift.endTime}
                                                      </div>
                                                      {isUnassigned ? (
                                                          <AlertCircle size={12} className="text-amber-600" />
                                                      ) : (
                                                          <span className="text-[9px] uppercase text-slate-400 font-bold">{shift.type === 'Visit' ? 'VIS' : 'LIVE'}</span>
                                                      )}
                                                  </div>
                                                  
                                                  <div className="font-medium text-slate-900 mb-1 truncate" title={`${client?.firstName} ${client?.lastName}`}>
                                                      {client?.firstName} {client?.lastName}
                                                  </div>
                                                  
                                                  <div className={`flex items-center truncate pt-1.5 border-t border-slate-100 ${isUnassigned ? 'text-amber-700 font-bold' : 'text-slate-500'}`}>
                                                      {isUnassigned ? (
                                                          <>UNASSIGNED</>
                                                      ) : (
                                                          <>
                                                              <User size={10} className="mr-1" />
                                                              {staff?.firstName} {staff?.lastName}
                                                          </>
                                                      )}
                                                  </div>
                                              </div>
                                          );
                                      })}
                                      {dayShifts.length === 0 && (
                                          <div className="h-full flex flex-col items-center justify-center text-slate-400 italic opacity-60">
                                              <Calendar size={24} className="mb-2" />
                                              No shifts
                                          </div>
                                      )}
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              );
          })()}
      </Modal>
    </div>
  );
};

export default Dashboard;