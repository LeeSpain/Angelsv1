
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, UserCheck, AlertTriangle, MapPin, 
  Activity, ArrowRight, Briefcase, Clock, 
  Bot, Sparkles, Loader2, ClipboardList, ChevronRight, BookOpen, Compass, Calendar, Globe
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Region, User, Shift, Client, Staff } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import DashboardPage from '../components/dashboard/DashboardPage';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [loading, setLoading] = useState(true);
  
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [appCount, setAppCount] = useState(0);

  // Expanded permission check for dashboard shortcuts
  const isAdminOrHR = user.role === 'super_admin' || user.role === 'admin' || user.role === 'hr_finance' || user.role === 'accountant';

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [cRes, sRes, shRes, appRes] = await Promise.all([
          api.clients.list(),
          api.staff.list(),
          api.shifts.list(),
          api.recruitment.list()
        ]);
        setClients(cRes);
        setStaff(sRes);
        setShifts(shRes);
        setAppCount(appRes?.length || 0);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredClients = useMemo(() => selectedRegion === 'All' ? clients : clients.filter(c => c.region === selectedRegion), [selectedRegion, clients]);
  const filteredStaff = useMemo(() => selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion), [selectedRegion, staff]);
  
  const kpiData = useMemo(() => {
    const activeClients = filteredClients.filter(c => c.status === 'Active').length;
    const activeStaff = filteredStaff.filter(s => s.status === 'Active').length;
    const incidents = filteredClients.reduce((acc, client) => acc + (client.recentNotes?.filter(n => n.isFlagged).length || 0), 0);
    return { activeClients, activeStaff, incidents };
  }, [filteredClients, filteredStaff]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-12 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
        <p className="text-sm font-medium uppercase tracking-widest">{t('dash.sync_context')}</p>
      </div>
    );
  }

  return (
    <DashboardPage 
      title="Operational Overview" 
      subtitle="Global Command Center • High-Fidelity Clinical Monitoring"
      actions={
        <div className="flex items-center gap-3">
          <div className="relative">
            <select 
              value={selectedRegion} 
              onChange={(e) => setSelectedRegion(e.target.value as any)} 
              className="appearance-none bg-background border rounded-lg pl-9 pr-8 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="All">{t('common.all_regions')}</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          </div>
          <button className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Run Neural Analysis
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard title={t('dash.active_clients')} value={kpiData.activeClients} icon={Users} status="Active" />
        <KpiCard title={t('dash.active_staff')} value={kpiData.activeStaff} icon={UserCheck} status="Healthy" />
        <KpiCard title="Recruitment Pipeline" value={appCount} icon={Briefcase} status={appCount > 0 ? "Attention" : "Up-to-date"} variant={appCount > 0 ? "warning" : "active"} />
        <KpiCard title={t('dash.critical_actions')} value={kpiData.incidents} icon={AlertTriangle} status={kpiData.incidents === 0 ? "None" : "Urgent"} variant={kpiData.incidents > 0 ? "error" : "active"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                {t('dash.op_volume')}
              </h3>
            </div>
            <div className="p-6 h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                    { name: 'Mon', visits: 50 }, { name: 'Tue', visits: 65 }, { name: 'Wed', visits: 58 },
                    { name: 'Thu', visits: 72 }, { name: 'Fri', visits: 68 }, { name: 'Sat', visits: 25 }, { name: 'Sun', visits: 18 },
                ]}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="hsl(var(--muted))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}} 
                  />
                  <Area type="monotone" dataKey="visits" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorVisits)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isAdminOrHR && (
              <div 
                onClick={() => navigate('/staff')} 
                className="p-6 bg-card border rounded-xl flex items-center justify-between cursor-pointer group hover:bg-muted/30 transition-all shadow-sm"
              >
                <div className="flex items-center gap-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <ClipboardList className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold">Compliance Audit</h4>
                    <p className="text-muted-foreground text-xs">Verify active clinical dossiers.</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
              </div>
            )}

            {isAdminOrHR && (
              <div 
                onClick={() => navigate('/schedule')} 
                className="p-6 bg-card border rounded-xl flex items-center justify-between cursor-pointer group hover:bg-muted/30 transition-all shadow-sm"
              >
                <div className="flex items-center gap-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold">Rota Management</h4>
                    <p className="text-muted-foreground text-xs">Plan and publish regional rosters.</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all group-hover:translate-x-1" />
              </div>
            )}
          </div>
        </div>

        <div className="bg-card border rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold flex items-center gap-2 text-foreground">
              <Clock className="h-5 w-5 text-primary" />
              {t('dash.recent_shifts')}
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {shifts.slice(0, 10).map((s, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/30 transition-all group">
                <div className={`h-2 w-2 rounded-full ${s.status === 'Completed' ? 'bg-status-active' : 'bg-primary'}`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate text-foreground">
                    {clients.find(c => c.id === s.clientId)?.firstName} • {s.type}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{s.startTime} - {s.endTime}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardPage>
  );
};

const KpiCard = ({ title, value, icon: Icon, status, variant = 'active' }: any) => {
  const colors = {
    active: 'bg-status-active/10 text-status-active',
    warning: 'bg-status-warning/10 text-status-warning',
    error: 'bg-status-error/10 text-status-error',
  };
  
  return (
    <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${colors[variant as keyof typeof colors]}`}>
          {status}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-3xl font-bold tracking-tight text-foreground">{value}</h3>
      </div>
    </div>
  );
};

export default Dashboard;
