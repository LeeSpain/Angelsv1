
import React, { useMemo, useState, useEffect } from 'react';
import { 
    PieChart, Wallet, Users, AlertTriangle, Calendar, 
    TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, FileText, Briefcase,
    ShieldCheck, UserCheck, MapPin, Activity, DollarSign, BarChart3,
    Layers, Clock, Loader2, Sparkles, Target, Zap, Bot, Mic, Send as SendIcon,
    ChevronRight, BrainCircuit, Wand2
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    PieChart as RePieChart, Pie, Cell, AreaChart, Area, ComposedChart, Line
} from 'recharts';
import { api } from '../services/api';
import { Region, Staff, Client, Expense, Shift, Invoice } from '../types';
import StatCard from '../components/StatCard';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';

const HRFinanceDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
    const [loading, setLoading] = useState(true);
    const [aiAvatar, setAiAvatar] = useState<string>('');
    const [aiName, setAiName] = useState<string>('Daisy');
    
    // AI INTERFACE STATE
    const [isDaisyOpen, setIsDaisyOpen] = useState(false);
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
        { role: 'bot', text: t('ai.greeting'), timestamp: new Date() }
    ]);
    
    // LIVE DATA STATE
    const [staff, setStaff] = useState<Staff[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);

    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            try {
                const storedName = localStorage.getItem('aiName') || 'Daisy';
                const storedAvatar = localStorage.getItem('aiAvatar') || '';
                setAiName(storedName);
                setAiAvatar(storedAvatar);

                const [s, c, e, sh, inv] = await Promise.all([
                    api.staff.list(),
                    api.clients.list(),
                    api.expenses.list(),
                    api.shifts.list(),
                    api.invoices.list()
                ]);
                setStaff(s);
                setClients(c);
                setExpenses(e);
                setShifts(sh);
                setInvoices(inv);
            } catch (err) {
                console.error("Dashboard sync error", err);
            } finally {
                setLoading(false);
            }
        };
        loadAllData();

        const handleAIChange = () => {
            setAiName(localStorage.getItem('aiName') || 'Daisy');
            setAiAvatar(localStorage.getItem('aiAvatar') || '');
        };
        window.addEventListener('ai-settings-changed', handleAIChange);
        return () => window.removeEventListener('ai-settings-changed', handleAIChange);
    }, []);

    const filteredStaff = useMemo(() => selectedRegion === 'All' ? staff : staff.filter(s => s.region === selectedRegion), [selectedRegion, staff]);
    
    const regionalPerformance = useMemo(() => {
        const regions: Region[] = ['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'];
        return regions.map(r => {
            const revenue = invoices
                .filter(inv => inv.clientRegion === r && inv.status === 'Paid')
                .reduce((sum, inv) => sum + inv.total, 0);
            const regionExpenses = expenses
                .filter(e => e.region === r)
                .reduce((sum, e) => sum + e.amount, 0);

            return {
                region: r,
                Revenue: revenue,
                Expenses: regionExpenses,
                Profit: revenue - regionExpenses,
                Margin: revenue > 0 ? Math.round(((revenue - regionExpenses) / revenue) * 100) : 0
            };
        }).sort((a,b) => b.Revenue - a.Revenue);
    }, [invoices, expenses]);

    const pipelineData = useMemo(() => {
        const regionInvoices = selectedRegion === 'All' ? invoices : invoices.filter(i => i.clientRegion === selectedRegion);
        let draft = 0, sent = 0, overdue = 0, paid = 0;
        
        regionInvoices.forEach(inv => {
            if (inv.status === 'Draft') draft += inv.total;
            if (inv.status === 'Sent') sent += inv.total;
            if (inv.status === 'Overdue') overdue += inv.total;
            if (inv.status === 'Paid') paid += inv.total;
        });

        const unbilledValue = shifts
            .filter(s => s.status === 'Completed') 
            .length * 100;

        return [
            { stage: 'Unbilled Work', value: unbilledValue, color: '#94a3b8' },
            { stage: 'Draft Invoices', value: draft, color: '#60a5fa' },
            { stage: 'Outstanding', value: sent, color: '#f59e0b' },
            { stage: 'Overdue', value: overdue, color: '#ef4444' },
            { stage: 'Collected', value: paid, color: '#10b981' }
        ];
    }, [selectedRegion, invoices, shifts]);

    const staffEfficiency = useMemo(() => {
        return filteredStaff.slice(0, 10).map(s => {
            const hoursWorked = shifts.filter(sh => sh.staffId === s.id && sh.status === 'Completed').length * 4;
            const cost = hoursWorked * (s.hourlyRate || 15);
            const revenue = hoursWorked * 35;
            return {
                name: `${s.firstName} ${(s.lastName || '').charAt(0)}`,
                Efficiency: cost > 0 ? Math.round((revenue / cost) * 100) : 0,
                Revenue: revenue,
                Cost: cost
            };
        }).sort((a,b) => b.Efficiency - a.Efficiency);
    }, [filteredStaff, shifts]);

    const kpiTotals = useMemo(() => {
        const net = regionalPerformance.reduce((a,b) => a + b.Profit, 0);
        const rev = regionalPerformance.reduce((a,b) => a + b.Revenue, 0);
        return { net, rev, margin: rev > 0 ? (net/rev)*100 : 0 };
    }, [regionalPerformance]);

    const handleChatSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        const userMsg = chatInput;
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: new Date() }]);
        setChatInput('');
        try {
            const response = await api.ai.query({ query: userMsg, language });
            setChatMessages(prev => [...prev, { role: 'bot', text: response.answer, timestamp: new Date() }]);
        } catch (e) {
            setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error. Using local backup.", timestamp: new Date() }]);
        }
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center -m-8 bg-slate-50 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="text-[10px] font-bold uppercase tracking-[0.3em]">Processing Strategic Matrix...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden">
            {/* PREMIUM HEADER - MATCHED TO ADMIN DASHBOARD */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight uppercase">HR & Strategic Finance</h1>
                    <div className="flex gap-6 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Target size={12} className="mr-1.5 text-red-500" /> Operational ROI</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><MapPin size={12} className="mr-1.5 text-blue-500" /> Census Context: {selectedRegion}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* HIGH-FIDELITY AI DAISY BUTTON - RESTORED DESIGN */}
                    <button 
                        onClick={() => setIsDaisyOpen(true)} 
                        className="flex items-center gap-3 bg-slate-950 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-900 transition-all group group-hover:scale-[1.02] active:scale-95"
                    >
                        <div className="h-12 w-12 rounded-2xl bg-white/5 border-2 border-purple-500/30 flex items-center justify-center text-white shadow-lg group-hover:border-purple-500 transition-all overflow-hidden bg-slate-800 relative">
                            <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent"></div>
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-1.5">
                                <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                            </p>
                            <p className="text-xs font-black text-white tracking-tight uppercase">{t('ai.title')}</p>
                        </div>
                    </button>

                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-white border border-slate-300 text-slate-700 py-2.5 pl-10 pr-10 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 shadow-sm cursor-pointer"
                        >
                            <option value="All">All Regions (HQ)</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-red-500" size={18} />
                    </div>
                    
                    <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg active:scale-95">
                        Export Projections
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-8 bg-slate-50/50 custom-scrollbar">
                {/* KPI GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Net Regional Income" value={`€${kpiTotals.net.toLocaleString()}`} trend={`${kpiTotals.margin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                    <StatCard title="Personnel Strength" value={filteredStaff.length} trend="Active Contracts" trendUp={true} icon={Users} color="blue" />
                    <StatCard title="Gross Pipeline" value={`€${kpiTotals.rev.toLocaleString()}`} trend="Realized Rev" trendUp={true} icon={Zap} color="purple" />
                    <StatCard title="Unbilled Backlog" value={`€${pipelineData[0].value.toLocaleString()}`} trend="WIP" trendUp={false} icon={Clock} color="orange" />
                </div>

                {/* CHARTS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.2em] mb-8 flex items-center"><Activity size={20} className="mr-2 text-red-500" /> Revenue vs. Direct OpEx</h3>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regionalPerformance}>
                                    <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="Expenses" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.2em] mb-8">Personnel Yield (ROI)</h3>
                        <div className="space-y-4 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                            {staffEfficiency.map((s, i) => (
                                <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-100 transition-colors">
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">{s.name}</p>
                                        <div className="flex gap-3 mt-1">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">Rev: €{s.Revenue}</span>
                                            <span className="text-[9px] font-bold text-slate-400 uppercase">Cost: €{s.Cost}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-sm font-black ${s.Efficiency > 200 ? 'text-emerald-600' : 'text-blue-600'}`}>{s.Efficiency}%</div>
                                        <div className="text-[8px] font-bold text-slate-400 uppercase">Return</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* AI INTELLIGENCE MODAL */}
            <Modal isOpen={isDaisyOpen} onClose={() => setIsDaisyOpen(false)} title="Intelligence Laboratory" size="xl">
                <div className="flex flex-col lg:flex-row h-[700px] -m-6">
                    <div className="flex-1 flex flex-col border-r border-slate-100 bg-slate-50/30 relative">
                        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            {chatMessages.map((m, i) => (
                                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed ${m.role === 'user' ? 'bg-slate-900 text-white rounded-br-none shadow-xl' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>
                                        {m.role === 'bot' && (
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-5 h-5 rounded-lg bg-purple-100 flex items-center justify-center"><Bot size={12} className="text-purple-600"/></div>
                                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{aiName}</span>
                                            </div>
                                        )}
                                        <div className="font-medium">{m.text}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-white border-t border-slate-100">
                            <form onSubmit={handleChatSend} className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-300">
                                    <Mic size={20} className="hover:text-purple-600 cursor-pointer transition-colors" />
                                </div>
                                <input 
                                    type="text" 
                                    value={chatInput} 
                                    onChange={e => setChatInput(e.target.value)} 
                                    className="w-full pl-12 pr-16 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-bold focus:bg-white focus:border-purple-300 focus:ring-8 focus:ring-purple-500/5 transition-all outline-none" 
                                    placeholder={t('ai.chat_placeholder')} 
                                />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all active:scale-95 group-focus-within:bg-purple-600">
                                    <SendIcon size={20}/>
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="w-full lg:w-[350px] p-8 space-y-8 overflow-y-auto custom-scrollbar bg-white">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                <BrainCircuit size={14} className="text-purple-600" /> Neural Context
                            </h4>
                            <div className="p-5 bg-purple-50 rounded-[1.8rem] border border-purple-100 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><Users size={18} className="text-purple-600" /></div>
                                    <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Active Census</p><p className="text-lg font-black text-purple-900 leading-none">{clients.length} Records</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm"><ShieldCheck size={18} className="text-emerald-500" /></div>
                                    <div><p className="text-[10px] font-black uppercase text-purple-400 tracking-tighter">Compliance</p><p className="text-lg font-black text-purple-900 leading-none">Vetted</p></div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Suggested Queries</h4>
                            <div className="space-y-2">
                                {[
                                    "Project next month's payroll",
                                    "Audit Costa del Sol margins",
                                    "Verify staff Social Security status",
                                    "Export annual P&L summary"
                                ].map((q, i) => (
                                    <button 
                                        key={i} 
                                        onClick={() => setChatInput(q)}
                                        className="w-full p-4 text-left bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-2xl transition-all group"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900">{q}</span>
                                            <ChevronRight size={14} className="text-slate-300 group-hover:text-purple-600" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-8 border-t border-slate-100 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                                <Wand2 size={32} className="text-slate-200" />
                            </div>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                Context: RAG Pipeline v2.1<br/>Model: Gemini 3.0 Pro
                            </p>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default HRFinanceDashboard;
