
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, UserCheck, AlertTriangle, MapPin, 
  Activity, ArrowRight, Briefcase, Clock, 
  Bot, Sparkles, Loader2, ClipboardList, ChevronRight, 
  Calendar, Globe, TrendingUp, Landmark, Banknote, 
  ShieldAlert, ShieldCheck, Calculator, Zap
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Region, User, Shift, Client, Staff, Invoice, Expense } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import DashboardPage from '../components/dashboard/DashboardPage';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const isAdminOrHQ = user.role === 'super_admin' || user.role === 'admin' || user.role === 'hr_finance' || user.role === 'accountant';

  useEffect(() => {
    const loadMasterData = async () => {
      setLoading(true);
      try {
        const [cRes, sRes, shRes, invRes, expRes] = await Promise.all([
          api.clients.list(),
          api.staff.list(),
          api.shifts.list(),
          api.invoices.list(),
          api.expenses.list()
        ]);
        setClients(cRes);
        setStaff(sRes);
        setShifts(shRes);
        setInvoices(invRes);
        setExpenses(expRes);
      } catch (e) {
        console.error("Dashboard Synchronization Failed", e);
      } finally {
        setLoading(false);
      }
    };
    loadMasterData();
  }, []);

  const metrics = useMemo(() => {
    // Filter by region if not 'All'
    const fClients = selectedRegion === 'All' ? clients : clients.filter(c => c.region === selectedRegion);
    const fStaff = selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion);
    const fInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
    
    const rev = fInvoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
    const exp = expenses.filter(e => e.status === 'Paid' && (selectedRegion === 'All' || e.region === selectedRegion)).reduce((s, e) => s + e.totalAmount, 0);
    const receivables = fInvoices.filter(i => i.status !== 'Paid' && i.status !== 'Void').reduce((s, i) => s + i.total, 0);
    
    const activeClients = fClients.filter(c => c.status === 'Active').length;
    const activeStaff = fStaff.filter(s => s.status === 'Active').length;
    const nonCompliant = fStaff.filter(s => s.complianceStatus !== 'Compliant').length;
    const incidents = fClients.reduce((acc, client) => acc + (client.recentNotes?.filter(n => n.isFlagged).length || 0), 0);

    return { 
        activeClients, 
        activeStaff, 
        incidents, 
        ebitda: rev - exp, 
        receivables,
        nonCompliant,
        complianceExpiring: fStaff.filter(s => s.complianceStatus === 'Docs Expiring').length
    };
  }, [clients, staff, shifts, invoices, expenses, selectedRegion]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-12 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
        <p className="text-[10px] font-black uppercase tracking-widest">Synchronizing Command Center...</p>
      </div>
    );
  }

  return (
    <DashboardPage 
      title="Operations Command" 
      subtitle="Executive Intelligence • Global Roster & Fiscal Oversight"
      actions={
        <div className="flex items-center gap-3">
          <div className="relative">
            <select 
              value={selectedRegion} 
              onChange={(e) => setSelectedRegion(e.target.value as any)} 
              className="appearance-none bg-background border rounded-xl pl-9 pr-8 py-2 text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer shadow-sm"
            >
              <option value="All">{t('common.all_regions')}</option>
              <option value="Costa del Sol">Costa del Sol</option>
              <option value="Costa Blanca">Costa Blanca</option>
              <option value="Costa Almeria">Costa Almeria</option>
              <option value="Costa Calida">Costa Calida</option>
            </select>
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4" />
          </div>
          <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-primary transition-all flex items-center gap-2 active:scale-95">
            <Sparkles className="h-4 w-4" /> Run Neural Analysis
          </button>
        </div>
      }
    >
      <div className="space-y-10 animate-in fade-in duration-700">
        
        {/* EXECUTIVE KPI ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
            <JointKpi label="Active Personnel" value={metrics.activeStaff} icon={Users} onClick={() => navigate('/hr-personnel')} />
            <JointKpi label="Compliance Risk" value={metrics.nonCompliant} subValue={`${metrics.complianceExpiring} expiring`} icon={ShieldAlert} variant="error" onClick={() => navigate('/hr-personnel')} />
            <JointKpi label="Monthly EBITDA" value={`€${metrics.ebitda.toLocaleString()}`} icon={TrendingUp} variant="active" onClick={() => navigate('/finance-roi')} />
            <JointKpi label="Total Receivables" value={`€${metrics.receivables.toLocaleString()}`} icon={Landmark} variant="warning" onClick={() => navigate('/finance-roi')} />
            <JointKpi label="Active Patients" value={metrics.activeClients} subValue={`${metrics.incidents} active flags`} icon={UserCheck} variant="info" onClick={() => navigate('/clients')} />
        </div>

        {/* DEPARTMENTAL ALERT PANELS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <AlertBox 
                title="HR & Compliance Alerts" 
                icon={ShieldCheck} 
                color="text-red-600"
                items={[
                    { label: 'Unverified Dossiers', count: metrics.nonCompliant, action: () => navigate('/hr-personnel') },
                    { label: 'Documents Expiring (30d)', count: metrics.complianceExpiring, action: () => navigate('/hr-personnel') },
                    { label: 'Open HR Cases', count: 2, action: () => navigate('/hr-personnel') },
                    { label: 'Staff Training Overdue', count: 5, action: () => navigate('/hr-personnel') }
                ]}
            />
            <AlertBox 
                title="Finance & ROI Alerts" 
                icon={Calculator} 
                color="text-blue-600"
                items={[
                    { label: 'Overdue Invoices', count: 12, action: () => navigate('/finance-roi') },
                    { label: 'Accounts Maturity (60d+)', count: 3, action: () => navigate('/finance-roi') },
                    { label: 'Expenses Pending Approval', count: 5, action: () => navigate('/finance-roi') },
                    { label: 'VAT Position Generated', count: 'Ready', action: () => navigate('/finance-roi') }
                ]}
            />
        </div>

        {/* MONITORING HUB (VOLUMES & ACTIVITY) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm overflow-hidden relative group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-110 transition-transform"><Activity size={200}/></div>
                    <div className="flex justify-between items-center mb-8 relative z-10">
                        <div className="flex items-center gap-3">
                            <Activity className="text-primary" size={20} />
                            <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">Operational Yield Trend</h3>
                        </div>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black rounded-lg border border-emerald-100 uppercase tracking-widest">+12% Growth</span>
                        </div>
                    </div>
                    <div className="h-[300px] w-full relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { name: 'Mon', v: 400 }, { name: 'Tue', v: 520 }, { name: 'Wed', v: 480 },
                                { name: 'Thu', v: 610 }, { name: 'Fri', v: 590 }, { name: 'Sat', v: 310 }, { name: 'Sun', v: 240 },
                            ]}>
                                <defs>
                                    <linearGradient id="colVolume" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                                <Tooltip contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                <Area type="monotone" dataKey="v" stroke="#ef4444" strokeWidth={4} fill="url(#colVolume)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DashboardShortcut label="Audit Clinical Dossiers" desc="Regulatory verification loop." icon={ClipboardList} onClick={() => navigate('/hr-personnel')} />
                    <DashboardShortcut label="Master Rota Planner" desc="Regional shift orchestration." icon={Calendar} onClick={() => navigate('/schedule')} />
                </div>
            </div>

            {/* LIVE ACTIVITY SIDEBAR */}
            <div className="bg-white border border-slate-200 rounded-[3rem] shadow-sm flex flex-col overflow-hidden">
                <div className="p-8 border-b bg-slate-50/50">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 flex items-center gap-3">
                        <Clock className="text-primary" size={18} /> Live Shift Context
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                    {shifts.slice(0, 12).map((s, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-50 hover:bg-slate-50 hover:border-slate-100 transition-all group cursor-pointer">
                            <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${s.status === 'Completed' ? 'bg-emerald-500' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]'}`}></div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">
                                    {clients.find(c => c.id === s.clientId)?.firstName} • {s.type}
                                </p>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{s.startTime} - {s.endTime}</p>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-200 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </div>
                    ))}
                </div>
                <button onClick={() => navigate('/schedule')} className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors border-t border-slate-50 bg-slate-50/30">View Full Regional Rota</button>
            </div>
        </div>

      </div>
    </DashboardPage>
  );
};

// Internal Components
const JointKpi = ({ label, value, subValue, icon: Icon, variant = 'slate', onClick }: any) => {
    const vars = {
        slate: 'bg-white text-slate-900 border-slate-200',
        active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        warning: 'bg-amber-50 text-amber-700 border-amber-100',
        error: 'bg-red-50 text-red-700 border-red-100',
        info: 'bg-blue-50 text-blue-700 border-blue-100'
    };
    return (
        <button onClick={onClick} className={`p-6 rounded-[2rem] border-2 transition-all text-left flex flex-col gap-4 shadow-sm hover:shadow-xl hover:-translate-y-1 active:scale-95 w-full ${vars[variant as keyof typeof vars]}`}>
            <div className="flex justify-between items-start">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">{label}</p>
                <Icon size={16} className="opacity-40" />
            </div>
            <div>
                <p className="text-3xl font-black tracking-tighter leading-none">{value}</p>
                {subValue && <p className="text-[9px] font-bold uppercase opacity-50 mt-1">{subValue}</p>}
            </div>
        </button>
    );
};

const AlertBox = ({ title, icon: Icon, color, items }: any) => (
    <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
        <div className="flex items-center gap-3 mb-10">
            <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${color}`}><Icon size={20} /></div>
            <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">{title}</h3>
        </div>
        <div className="space-y-4">
            {items.map((item: any, i: number) => (
                <button key={i} onClick={item.action} className="w-full flex justify-between items-center p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:border-primary transition-all group">
                    <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 uppercase tracking-tight">{item.label}</span>
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-white border rounded-lg text-[10px] font-black shadow-sm">{item.count}</span>
                        <ChevronRight size={14} className="text-slate-300 group-hover:text-primary transition-colors" />
                    </div>
                </button>
            ))}
        </div>
    </div>
);

const DashboardShortcut = ({ label, desc, icon: Icon, onClick }: any) => (
    <button onClick={onClick} className="flex items-center justify-between p-8 bg-white border border-slate-200 rounded-[2rem] hover:shadow-xl hover:border-primary transition-all group shadow-sm">
        <div className="flex items-center gap-6">
            <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                <Icon size={24} />
            </div>
            <div className="text-left">
                <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">{label}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{desc}</p>
            </div>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-200 group-hover:text-primary transition-all group-hover:translate-x-1" />
    </button>
);

export default Dashboard;
