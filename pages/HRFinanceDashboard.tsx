import React, { useMemo, useState, useEffect } from 'react';
import { 
    PieChart, Wallet, Users, AlertTriangle, Calendar, 
    TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, FileText, Briefcase,
    ShieldCheck, UserCheck, MapPin, Activity, DollarSign, BarChart3,
    Layers, Clock, Loader2, Sparkles, Target, Zap, Bot, Mic, Send as SendIcon,
    ChevronRight, BrainCircuit, Wand2, HelpCircle, Info, BookOpen, CheckCircle2,
    // Added LayoutList to imports to fix line 303 error
    Microscope, Gavel, Landmark, ClipboardCheck, Layout, Lightbulb, Compass, LayoutList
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
    
    // UI MODAL STATES
    const [isDaisyOpen, setIsDaisyOpen] = useState(false);
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    
    // DATA STATE
    const [staff, setStaff] = useState<Staff[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);

    // CHAT STATE
    const [chatInput, setChatInput] = useState('');
    const [chatMessages, setChatMessages] = useState<{role: 'user'|'bot', text: string, timestamp: Date}[]>([
        { role: 'bot', text: "Finance Core active. Regional yield looks stable. How can I help?", timestamp: new Date() }
    ]);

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
    }, []);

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
            setChatMessages(prev => [...prev, { role: 'bot', text: "Neural synchronization error.", timestamp: new Date() }]);
        }
    };

    const currentAiAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-20 bg-slate-50 text-slate-400">
                <Loader2 size={48} className="animate-spin mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Calibrating Financial Matrix...</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
            {/* --- PREMIUM DASHBOARD HEADER --- */}
            <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">Welcome back, HR</h1>
                    <div className="flex items-center gap-6 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                            <Compass size={12} className="mr-1.5 text-red-500" /> 
                            Global Command Center • {selectedRegion === 'All' ? 'All Regions' : selectedRegion}
                        </span>
                        <button 
                            onClick={() => setIsGuideOpen(true)}
                            className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group"
                        >
                            <Info size={12} className="group-hover:rotate-12 transition-transform" />
                            Complete Overview
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    {/* QUICK START / GUIDE BUTTON */}
                    <button 
                        onClick={() => setIsGuideOpen(true)}
                        className="flex items-center gap-3 bg-white border-2 border-slate-100 hover:border-red-200 p-2.5 pr-5 rounded-2xl shadow-sm transition-all active:scale-95 group"
                    >
                        <div className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
                            <BookOpen size={18} />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Intelligence</p>
                            <p className="text-xs font-black text-slate-900 uppercase">System Guide</p>
                        </div>
                    </button>

                    {/* AI ASSISTANT BUTTON */}
                    <button 
                        onClick={() => setIsDaisyOpen(true)} 
                        className="flex items-center gap-3 bg-slate-900 p-2 pr-6 rounded-3xl border border-slate-800 shadow-2xl hover:bg-slate-800 transition-all group group-hover:scale-[1.02] active:scale-95"
                    >
                        <div className="h-10 w-10 rounded-2xl bg-white/5 border border-purple-500/30 flex items-center justify-center overflow-hidden">
                            <img src={currentAiAvatar} className="w-full h-full object-cover" alt="AI Avatar" />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-1.5">
                                <Sparkles size={8} className="text-purple-400 animate-pulse" /> {aiName} Core
                            </p>
                            <p className="text-xs font-black text-white tracking-tight uppercase">Neural Analysis</p>
                        </div>
                    </button>

                    <div className="relative">
                        <select 
                            value={selectedRegion}
                            onChange={(e) => setSelectedRegion(e.target.value as any)}
                            className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-3.5 pl-10 pr-10 rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-red-500/5 cursor-pointer shadow-inner"
                        >
                            <option value="All">Global HQ</option>
                            <option value="Costa del Sol">Costa del Sol</option>
                            <option value="Costa Blanca">Costa Blanca</option>
                            <option value="Costa Almeria">Costa Almeria</option>
                            <option value="Costa Calida">Costa Calida</option>
                        </select>
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500" size={14} />
                    </div>
                </div>
            </div>

            {/* DASHBOARD CONTENT */}
            <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10 bg-slate-50/50 custom-scrollbar">
                {/* KPI STRIP */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Net Regional Income" value={`€${kpiTotals.net.toLocaleString()}`} trend={`${kpiTotals.margin.toFixed(1)}% Margin`} trendUp={true} icon={TrendingUp} color="green" />
                    <StatCard title="Personnel Strength" value={staff.length} trend="Active Registry" trendUp={true} icon={Users} color="blue" />
                    <StatCard title="Gross Pipeline" value={`€${kpiTotals.rev.toLocaleString()}`} trend="Realized Revenue" trendUp={true} icon={Zap} color="purple" />
                    <StatCard title="Direct OpEx" value={`€${expenses.reduce((a,b)=>a+b.amount,0).toLocaleString()}`} trend="Burn Rate" trendUp={false} icon={Clock} color="orange" />
                </div>

                {/* VISUAL DATA */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
                    <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.3em] mb-10 flex items-center gap-3">
                            <Activity size={18} className="text-red-500" /> Revenue vs. Operational Expenditure
                        </h3>
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regionalPerformance}>
                                    <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                    <Tooltip contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)'}} />
                                    <Bar dataKey="Revenue" fill="#ef4444" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="Expenses" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col h-full">
                        <h3 className="font-black text-slate-800 text-[10px] uppercase tracking-[0.3em] mb-8">Personnel Yield & Performance</h3>
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                            {staff.slice(0, 8).map((member, i) => (
                                <div key={i} className="p-5 bg-slate-50 rounded-[1.8rem] border border-slate-100 flex justify-between items-center group hover:bg-white hover:border-red-100 transition-all cursor-default">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center font-black text-slate-500 uppercase">{member.firstName[0]}</div>
                                        <div>
                                            <p className="text-sm font-black text-slate-800 uppercase tracking-tighter truncate w-32">{member.firstName} {member.lastName}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{member.role}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${member.complianceStatus === 'Compliant' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{member.complianceStatus}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* AI INTERFACE MODAL */}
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
                                    placeholder="Analyze margins or compliance status..." 
                                />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-slate-950 text-white rounded-2xl shadow-xl hover:bg-purple-600 transition-all active:scale-95 group-focus-within:bg-purple-600">
                                    <SendIcon size={20}/>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* --- COMPLETE OVERVIEW & STEP-BY-STEP GUIDE MODAL --- */}
            <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="HR & Strategic Finance Overview" size="lg">
                <div className="space-y-10 py-6">
                    {/* Mission Header */}
                    <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Target size={120} /></div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Strategic Mission</h3>
                            <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">Global Personnel <br/><span className="text-red-600 italic font-serif lowercase">and</span> Yield Command.</h4>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium">This dashboard is the centralized intelligence hub for managing the clinical human resources and regional fiscal health of Angels Nursing Care. It is built to balance high-standard care with operational ROI.</p>
                        </div>
                    </div>

                    {/* Step-by-Step Guide */}
                    <div className="space-y-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2">
                            <LayoutList size={14} className="text-red-500" /> Professional Workflow Guide
                        </h3>
                        
                        <div className="space-y-4">
                            {[
                                { 
                                    step: "01", 
                                    title: "Analyze Regional Performance", 
                                    desc: "Start with 'Revenue vs. Direct OpEx'. Ensure each coastline maintains a healthy margin above 25% to support elite care delivery.",
                                    icon: TrendingUp,
                                    color: "text-blue-600 bg-blue-50"
                                },
                                { 
                                    step: "02", 
                                    title: "Audit Personnel Strength", 
                                    desc: "Verify that 'Personnel Strength' matches the clinical demand of the active census. Cross-check compliance status in the detailed staff view.",
                                    icon: ShieldCheck,
                                    color: "text-emerald-600 bg-emerald-50"
                                },
                                { 
                                    step: "03", 
                                    title: "Review Fiscal Pipeline", 
                                    desc: "Audit the 'Gross Pipeline' and 'Regional EBITDA' to project next-month cash flows and payroll obligations.",
                                    icon: Landmark,
                                    color: "text-purple-600 bg-purple-50"
                                },
                                { 
                                    step: "04", 
                                    title: "Coordinate with AI Core", 
                                    desc: "Use Daisy (Neural Agent) to run instant compliance audits on employment contracts or to summarize regional labor cost trends in natural language.",
                                    icon: BrainCircuit,
                                    color: "text-red-600 bg-red-50"
                                }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm transition-all group-hover:scale-110 ${item.color}`}>
                                            <item.icon size={20} />
                                        </div>
                                        {idx < 3 && <div className="w-0.5 h-12 bg-slate-100 my-2" />}
                                    </div>
                                    <div className="pt-1">
                                        <div className="flex items-center gap-3 mb-1.5">
                                            <span className="text-[10px] font-black text-slate-300 font-mono tracking-tighter">PHASE_{item.step}</span>
                                            <h5 className="font-black text-slate-900 uppercase tracking-tight text-base">{item.title}</h5>
                                        </div>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Branding Footer */}
                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Lightbulb size={20} />
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-[220px]">Real-time synchronization with Spanish fiscal and clinical registers.</p>
                        </div>
                        <button 
                            onClick={() => setIsGuideOpen(false)}
                            className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-red-600 transition-all active:scale-95"
                        >
                            Understood • Close Guide
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default HRFinanceDashboard;