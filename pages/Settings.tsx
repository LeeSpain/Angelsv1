
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2, Landmark, Receipt, Percent, FileText, Scale, Eye, Gavel, Sun, Waves, Mountain,
    Compass, UserCircle, Landmark as BankIcon, Cpu, Activity, Server, Key, ShieldAlert,
    LayoutList, Target, BookOpen, Info, TrendingUp, RefreshCw, Layers, Check, MoreHorizontal,
    Lightbulb, Radio, FileUp
} from 'lucide-react';
import { api } from '../services/api';
import { User as UserType, Region } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import Modal from '../components/Modal';

const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => (
    <div className="fixed bottom-10 right-10 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 z-[100] animate-in slide-in-from-right-10 fade-in border border-white/10">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <CheckCircle2 className="text-white" size={18} />
        </div>
        <span className="font-bold text-xs uppercase tracking-widest">{message}</span>
    </div>
);

interface SettingsProps {
    user: UserType;
    onUpdateUser: (data: Partial<UserType>) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateUser }) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'profile' | 'agency' | 'branding' | 'finance' | 'regions' | 'security'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPendingChanges, setIsPendingChanges] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [systemUsers, setSystemUsers] = useState<any[]>([
      { id: 'u1', name: 'Nicola Wakeman', email: 'nicola@angelsnursing.es', role: 'Super Admin', status: 'Active' },
      { id: 'u2', name: 'Sarah Evans', email: 'finance@angelsnursing.es', role: 'Accountant', status: 'Active' },
      { id: 'u3', name: 'James Carter', email: 'james@angelsnursing.es', role: 'Regional Manager', status: 'Active' }
  ]);

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    const settings = await api.settings.get();
    setSiteSettings(settings);
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          setToastMessage('Global Architecture Synchronized.');
          setIsPendingChanges(false);
          setTimeout(() => setToastMessage(null), 3000);
      } catch (e: any) {
          alert("Synchronization Error.");
      } finally {
          setIsLoading(false);
      }
  };

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-black text-slate-800 focus:ring-8 focus:ring-red-500/5 focus:border-red-500 outline-none transition-all shadow-inner";
  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1";

  const handleLocalFileUpload = (key: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result as string;
        setSiteSettings(prev => ({ ...prev, [key]: base64String }));
        setIsPendingChanges(true);
    };
    reader.readAsDataURL(file);
  };

  const ImageAssetControl = ({ label, assetKey, opacityKey, aspectRatio }: { label: string, assetKey: string, opacityKey?: string, aspectRatio: string }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="bg-slate-50 border border-slate-100 p-8 rounded-[2.5rem] space-y-6 group hover:border-red-100 transition-all">
            <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">{label}</label>
                {opacityKey && (
                    <div className="flex items-center gap-3">
                        <span className="text-[8px] font-black text-slate-400 uppercase">Opacity</span>
                        <input 
                            type="range" 
                            min="0" max="100" 
                            value={siteSettings[opacityKey] || 100} 
                            onChange={(e) => { setSiteSettings({...siteSettings, [opacityKey]: parseInt(e.target.value)}); setIsPendingChanges(true); }}
                            className="w-20 accent-red-600 h-1 rounded-full cursor-pointer"
                        />
                    </div>
                )}
            </div>
            
            <div className={`${aspectRatio} w-full bg-white rounded-2xl border border-slate-200 overflow-hidden relative shadow-inner flex items-center justify-center group/preview`}>
                {siteSettings[assetKey] ? (
                    <img 
                        src={siteSettings[assetKey]} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                        style={{ opacity: opacityKey ? (siteSettings[opacityKey] / 100) : 1 }}
                        alt={label} 
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-300">
                        <ImageOff size={32} strokeWidth={1} />
                        <span className="text-[8px] font-black uppercase tracking-widest">No Vector Loaded</span>
                    </div>
                )}
                
                {/* UPLOAD OVERLAY */}
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-white text-slate-900 px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-2xl flex items-center gap-2 hover:bg-red-600 hover:text-white transition-all active:scale-95"
                    >
                        <FileUp size={16} /> Update Attachment
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden" 
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleLocalFileUpload(assetKey, file);
                    }}
                />
                
                <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 flex items-center gap-2">
                        <LinkIcon size={14} />
                    </div>
                    <input 
                        type="text"
                        value={siteSettings[assetKey] || ''}
                        onChange={(e) => { setSiteSettings({...siteSettings, [assetKey]: e.target.value}); setIsPendingChanges(true); }}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-[11px] font-bold text-slate-600 outline-none focus:border-red-500 transition-all"
                        placeholder="Or provide direct Asset URL..."
                    />
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      {/* PREMIUM LOGISTICS HEADER */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
          <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">System Logistics</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • Infrastructure Management
                  </span>
                  <button onClick={() => setIsGuideOpen(true)} className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline flex items-center gap-1.5 transition-all group">
                      <Info size={12} className="group-hover:rotate-12 transition-transform" />
                      Protocol Overview
                  </button>
              </div>
          </div>
          <div className="flex items-center gap-4">
              <button onClick={() => setIsGuideOpen(true)} className="hidden md:flex items-center gap-3 bg-white border-2 border-slate-100 p-2.5 pr-5 rounded-2xl shadow-sm hover:border-red-200 transition-all active:scale-95 group">
                  <div className="h-9 w-9 rounded-xl bg-red-50 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all"><BookOpen size={18} /></div>
                  <div className="text-left"><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">System</p><p className="text-xs font-black text-slate-900 uppercase">Documentation</p></div>
              </button>

              <button 
                onClick={handleSaveAll} 
                disabled={isLoading} 
                className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center gap-3 ${isPendingChanges ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-950 text-white hover:bg-slate-800'}`}
              >
                  {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                  Commit Changes
              </button>
          </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* LOGISTICS SIDEBAR */}
        <aside className="w-[340px] bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-xl z-10">
          <nav className="flex-1 p-6 space-y-2 overflow-y-auto custom-scrollbar">
              <div className="px-4 mb-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Core Architecture</div>
              {[
                  { id: 'profile', label: 'Identity & Access', icon: UserCircle, desc: 'Personal Admin Profile' },
                  { id: 'branding', label: 'Visual Branding', icon: ImageIcon, desc: 'Assets & Color Theory' },
                  { id: 'agency', label: 'Corporate Registry', icon: Building, desc: 'Legal Entity Dossier' },
                  { id: 'finance', label: 'Fiscal Setup', icon: Calculator, desc: 'IVA & Invoicing Rules' },
                  { id: 'regions', label: 'Regional Logistics', icon: MapPin, desc: 'Operating Hub Config' },
                  { id: 'security', label: 'Security & Integrity', icon: ShieldCheck, desc: 'Logs & API Health' },
              ].map(tab => (
                  <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as any)} 
                    className={`w-full group flex flex-col p-5 rounded-[2.5rem] text-left transition-all border-2 ${activeTab === tab.id ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-[1.02]' : 'bg-white text-slate-600 border-white hover:bg-slate-50 hover:border-slate-100'}`}
                  >
                      <div className="flex items-center gap-3 mb-1.5">
                          <tab.icon size={20} className={activeTab === tab.id ? 'text-red-500' : 'text-slate-400 group-hover:text-red-500'} />
                          <span className="text-sm font-black uppercase tracking-tight">{tab.label}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${activeTab === tab.id ? 'text-slate-500' : 'text-slate-400'}`}>{tab.desc}</span>
                  </button>
              ))}
          </nav>
        </aside>

        {/* MAIN CONFIG WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-12 bg-slate-50/50 custom-scrollbar relative">
            <div className="max-w-5xl mx-auto space-y-12 pb-32">
                
                {/* IDENTITY & ACCESS TAB */}
                {activeTab === 'profile' && (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm">
                            <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Personal Administrative Profile</h2>
                            <p className="text-slate-400 text-sm font-medium mb-12 border-b border-slate-50 pb-8">Manage your individual system credentials and primary contact details.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-2"><label className={labelClasses}>Legal Admin Name</label><input className={inputClasses} value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                                <div className="space-y-2"><label className={labelClasses}>Primary Login Email</label><input className={inputClasses} value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-10 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div><h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Privileged System Roster</h3><p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Management Access List</p></div>
                                <button className="bg-slate-950 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-red-600 transition-all active:scale-95 flex items-center gap-2"><Plus size={16} /> New Admin</button>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {systemUsers.map(u => (
                                    <div key={u.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 font-black text-lg group-hover:bg-red-50 group-hover:text-red-600 transition-colors">{u.name[0]}</div>
                                            <div><p className="font-black text-slate-900 uppercase text-sm tracking-tight">{u.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{u.role} • {u.email}</p></div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[8px] font-black uppercase border border-emerald-100 shadow-sm">{u.status}</span>
                                            <button className="p-3 text-slate-300 hover:text-red-600 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-100"><MoreHorizontal size={20} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* BRANDING TAB - UPGRADED WITH FILE ATTACHMENTS */}
                {activeTab === 'branding' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm">
                            <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Visual Identity Assets</h2>
                            <p className="text-slate-400 text-sm font-medium border-b border-slate-50 pb-8 mb-10">Configure the global aesthetic parameters for the public landing pages and management portal. Attach local JPEGs/PNGs or use external URLs.</p>
                            
                            <div className="space-y-12">
                                {/* SECTION: CORE HOMEPAGE */}
                                <div className="space-y-6">
                                    <h3 className="text-[10px] font-black text-red-600 uppercase tracking-[0.4em] ml-1">Landing Page Core</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <ImageAssetControl label="Primary Hero Background" assetKey="site_hero_bg" opacityKey="site_hero_bg_opacity" aspectRatio="aspect-video" />
                                        <ImageAssetControl label="Hero Secondary Image (Logo/Product)" assetKey="site_hero_secondary" aspectRatio="aspect-square" />
                                    </div>
                                </div>

                                {/* SECTION: MEDICAL TECHNOLOGY */}
                                <div className="space-y-6 pt-6 border-t border-slate-50">
                                    <h3 className="text-[10px] font-black text-purple-600 uppercase tracking-[0.4em] ml-1">Medical Technology Hub</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <ImageAssetControl label="Care Pendant Product Visual" assetKey="product_pendant_img" aspectRatio="aspect-square" />
                                        <ImageAssetControl label="Product Showcase Background" assetKey="product_pendant_bg" opacityKey="product_pendant_bg_opacity" aspectRatio="aspect-video" />
                                    </div>
                                </div>

                                {/* SECTION: CAREERS */}
                                <div className="space-y-6 pt-6 border-t border-slate-50">
                                    <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em] ml-1">Recruitment Hub</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <ImageAssetControl label="Careers Section Visual" assetKey="site_careers_img" aspectRatio="aspect-video" />
                                        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col justify-center relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-8 opacity-10"><Briefcase size={80} /></div>
                                            <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-2">Visual Logic</p>
                                            <h4 className="text-xl font-black uppercase tracking-tight">Staff Vetting Visuals</h4>
                                            <p className="text-slate-400 text-xs mt-2 font-medium leading-relaxed">Ensure recruitment assets highlight clinical excellence and professionalism.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION: REGIONAL COASTAL CUSTOMIZATION */}
                                <div className="space-y-6 pt-6 border-t border-slate-50">
                                    <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] ml-1">Regional Coastal Customization</h3>
                                    
                                    {/* COSTA DEL SOL */}
                                    <div className="space-y-6">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-red-500 pl-3">Costa del Sol</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <ImageAssetControl label="Hero BG" assetKey="region_sol_bg" opacityKey="region_sol_bg_opacity" aspectRatio="aspect-video" />
                                            <ImageAssetControl label="Featured Card" assetKey="region_sol_card" aspectRatio="aspect-[4/3]" />
                                            <ImageAssetControl label="Lead Nurse Portrait" assetKey="region_sol_portrait" aspectRatio="aspect-[3/4]" />
                                        </div>
                                    </div>

                                    {/* COSTA BLANCA */}
                                    <div className="space-y-6 pt-4">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-indigo-500 pl-3">Costa Blanca</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <ImageAssetControl label="Hero BG" assetKey="region_blanca_bg" opacityKey="region_blanca_bg_opacity" aspectRatio="aspect-video" />
                                            <ImageAssetControl label="Featured Card" assetKey="region_blanca_card" aspectRatio="aspect-[4/3]" />
                                            <ImageAssetControl label="Lead Nurse Portrait" assetKey="region_blanca_portrait" aspectRatio="aspect-[3/4]" />
                                        </div>
                                    </div>

                                    {/* COSTA ALMERIA */}
                                    <div className="space-y-6 pt-4">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-orange-500 pl-3">Costa Almeria</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <ImageAssetControl label="Hero BG" assetKey="region_almeria_bg" opacityKey="region_almeria_bg_opacity" aspectRatio="aspect-video" />
                                            <ImageAssetControl label="Featured Card" assetKey="region_almeria_card" aspectRatio="aspect-[4/3]" />
                                            <ImageAssetControl label="Lead Nurse Portrait" assetKey="region_almeria_portrait" aspectRatio="aspect-[3/4]" />
                                        </div>
                                    </div>

                                    {/* COSTA CALIDA */}
                                    <div className="space-y-6 pt-4">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-teal-500 pl-3">Costa Calida</p>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <ImageAssetControl label="Hero BG" assetKey="region_calida_bg" opacityKey="region_calida_bg_opacity" aspectRatio="aspect-video" />
                                            <ImageAssetControl label="Featured Card" assetKey="region_calida_card" aspectRatio="aspect-[4/3]" />
                                            <ImageAssetControl label="Lead Nurse Portrait" assetKey="region_calida_portrait" aspectRatio="aspect-[3/4]" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-950 p-10 rounded-[3rem] text-white flex justify-between items-center relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Sparkles size={140} /></div>
                             <div className="relative z-10">
                                 <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-2">Theme Logic</p>
                                 <h4 className="text-2xl font-black uppercase tracking-tighter">Global Color Scheme</h4>
                                 <p className="text-slate-400 text-xs mt-2 font-medium">Core palette is locked for Spanish accessibility compliance.</p>
                             </div>
                             <div className="relative z-10 flex gap-4">
                                <div className="w-10 h-10 rounded-xl bg-red-600 border border-white/20 shadow-xl"></div>
                                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/20 shadow-xl"></div>
                                <div className="w-10 h-10 rounded-xl bg-white border border-white/20 shadow-xl"></div>
                             </div>
                        </div>
                    </div>
                )}

                {/* CORPORATE REGISTRY TAB */}
                {activeTab === 'agency' && (
                    <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-12">
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Corporate Dossier</h2>
                            <p className="text-slate-400 text-sm font-medium border-b border-slate-50 pb-8">Essential legal information used for contracts, invoices, and authority communications.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-2"><label className={labelClasses}>Registered Legal Name</label><input className={inputClasses} value={siteSettings.agency_name} onChange={e => { setSiteSettings({...siteSettings, agency_name: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Tax Identity (NIF/CIF)</label><input className={inputClasses} value={siteSettings.agency_nif} onChange={e => { setSiteSettings({...siteSettings, agency_nif: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="md:col-span-2 space-y-2"><label className={labelClasses}>Principal Business Address (Fiscal Home)</label><input className={inputClasses} value={siteSettings.agency_address} onChange={e => { setSiteSettings({...siteSettings, agency_address: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Official Corporate Email</label><input className={inputClasses} value={siteSettings.agency_email} onChange={e => { setSiteSettings({...siteSettings, agency_email: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Registry License Number</label><input className={inputClasses} placeholder="Junta de Andalucía Reg #" /></div>
                        </div>
                    </div>
                )}

                {/* FISCAL ARCHITECTURE TAB */}
                {activeTab === 'finance' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="md:col-span-2"><h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">System Fiscal Logic</h3><p className="text-slate-400 text-xs font-bold uppercase mt-1 tracking-widest">Taxation & Invoicing Rules</p></div>
                            <div className="space-y-2"><label className={labelClasses}>Default IVA (%)</label><input type="number" className={inputClasses} value={siteSettings.default_iva} onChange={e => { setSiteSettings({...siteSettings, default_iva: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Default IRPF Withholding (%)</label><input type="number" className={inputClasses} value={siteSettings.default_irpf} onChange={e => { setSiteSettings({...siteSettings, default_irpf: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Invoice Serial Sequence Prefix</label><input className={inputClasses} value={siteSettings.invoice_prefix} onChange={e => { setSiteSettings({...siteSettings, invoice_prefix: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-2"><label className={labelClasses}>Current Fiscal Cycle Start</label><input type="date" className={inputClasses} value={siteSettings.fiscal_year_start} onChange={e => { setSiteSettings({...siteSettings, fiscal_year_start: e.target.value}); setIsPendingChanges(true); }} /></div>
                        </div>

                        <div className="bg-slate-900 p-12 rounded-[3.5rem] text-white shadow-xl relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><BankIcon size={180} /></div>
                             <div className="relative z-10 flex justify-between items-end mb-12">
                                <div>
                                    <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-4">Corporate Banking</h4>
                                    <p className="text-4xl font-black tracking-tighter uppercase leading-none">Settlement <br/>Gateway</p>
                                </div>
                                <ShieldCheck size={48} className="text-emerald-500" />
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                                <div className="space-y-2"><label className="text-[9px] font-black text-slate-500 uppercase block mb-1 ml-1">International IBAN</label><input className="bg-white/5 border border-white/10 rounded-2xl p-5 w-full outline-none focus:border-red-500 font-mono text-lg tracking-widest shadow-inner" defaultValue="ES91 0000 0000 0000 0000 0000" /></div>
                                <div className="space-y-2"><label className="text-[9px] font-black text-slate-500 uppercase block mb-1 ml-1">SWIFT / BIC Code</label><input className="bg-white/5 border border-white/10 rounded-2xl p-5 w-full outline-none focus:border-red-500 font-mono text-lg tracking-widest shadow-inner" defaultValue="ABCDESMMXXX" /></div>
                             </div>
                        </div>
                    </div>
                )}

                {/* REGIONAL LOGISTICS TAB */}
                {activeTab === 'regions' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-sm">
                             <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Operating Hub Configuration</h2>
                             <p className="text-slate-400 text-sm font-medium mb-12 border-b border-slate-50 pb-8">Configure regional-specific metadata and local coordination contacts.</p>
                             
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'].map(region => (
                                    <div key={region} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 hover:border-red-100 transition-all group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-red-500 shadow-sm group-hover:bg-red-600 group-hover:text-white transition-all"><MapPin size={22} /></div>
                                                <h4 className="text-lg font-black uppercase tracking-tight text-slate-800">{region}</h4>
                                            </div>
                                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[8px] font-black uppercase">Active Hub</span>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-xs font-bold"><span className="text-slate-400 uppercase">Coordination</span><span className="text-slate-800">Lead Nurse Assigned</span></div>
                                            <div className="flex justify-between items-center text-xs font-bold"><span className="text-slate-400 uppercase">Emergency Ph</span><span className="text-slate-800 font-mono">+34 951 XXX XXX</span></div>
                                            <button className="w-full mt-4 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-600 hover:border-red-200 transition-all">Hub Logistics Dossier</button>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                )}

                {/* SECURITY & INTEGRITY TAB */}
                {activeTab === 'security' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                             <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-6 shadow-inner"><Cpu size={32} /></div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gemini AI Pipeline</h4>
                                <p className="text-2xl font-black text-slate-900 tracking-tighter">Healthy</p>
                                <p className="text-[9px] font-bold text-emerald-500 uppercase mt-2 tracking-widest">Neural Sync OK</p>
                             </div>
                             <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-inner"><Lock size={32} /></div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">2FA Protocol</h4>
                                <p className="text-2xl font-black text-slate-900 tracking-tighter">Mandatory</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Global Policy Active</p>
                             </div>
                             <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-6 shadow-inner"><Activity size={32} /></div>
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">GDPR Audit Log</h4>
                                <p className="text-2xl font-black text-slate-900 tracking-tighter">Verifying</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase mt-2 tracking-widest">14k Records Held</p>
                             </div>
                        </div>

                        <div className="bg-white rounded-[3.5rem] border border-slate-200 shadow-sm overflow-hidden">
                             <div className="p-10 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <div><h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Global Integrity Logs</h3><p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Real-time system interactions</p></div>
                                <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-red-600 transition-all shadow-sm"><RefreshCw size={20} /></button>
                             </div>
                             <div className="divide-y divide-slate-50">
                                {[
                                    { action: 'Identity Change', user: 'Nicola Wakeman', time: '2m ago', details: 'Updated Corporate Address' },
                                    { action: 'API Authentication', user: 'System Engine', time: '14m ago', details: 'Gemini 3.0 Pro Handshake' },
                                    { action: 'Resource Upload', user: 'Sarah Evans', time: '1h ago', details: 'New Tax Logic applied to invoices' }
                                ].map((log, i) => (
                                    <div key={i} className="p-8 flex items-center gap-8 hover:bg-slate-50 transition-colors">
                                        <div className="w-1 h-12 bg-red-500 rounded-full"></div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start mb-1">
                                                <p className="font-black text-slate-900 uppercase text-xs tracking-tight">{log.action}</p>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.time}</span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 font-medium">{log.details} • Modified by {log.user}</p>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
      </div>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

      {/* SYSTEM LOGISTICS GUIDE MODAL */}
      <Modal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="System Logistics Protocol" size="lg">
                <div className="space-y-10 py-6">
                    <div className="bg-slate-950 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><Target size={120} /></div>
                        <div className="relative z-10">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-4">Operational Mandate</h3>
                            <h4 className="text-3xl font-black tracking-tighter uppercase mb-6 leading-none">System Logic <br/><span className="text-red-600 italic font-serif lowercase">and</span> Infrastructure Guardrails.</h4>
                            <p className="text-sm text-slate-400 leading-relaxed font-medium">This workspace defines the global behavioral parameters of the Angels Nursing platform, from clinical regions to tax sequence logic.</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 px-2"><LayoutList size={14} className="text-red-500" /> Administrative Protocol</h3>
                        <div className="space-y-4">
                            {[
                                { step: "01", title: "Identity Synchronization", desc: "Ensure the personal admin profile matches legal records for signature non-repudiation.", icon: UserCircle, color: "text-blue-600 bg-blue-50" },
                                { step: "02", title: "Visual Asset Integrity", desc: "Branding assets must adhere to established provincial standards for public trust.", icon: ImageIcon, color: "text-purple-600 bg-purple-50" },
                                { step: "03", title: "Fiscal Sequence Lockdown", desc: "Tax rates and invoice serials are globally enforced. Changes require full audit sign-off.", icon: Calculator, color: "text-emerald-600 bg-emerald-50" },
                                { step: "04", title: "Regional Hub Coordination", desc: "Monitor regional logistics data to ensure localized emergency contact strings are accurate.", icon: MapPin, color: "text-red-600 bg-red-50" }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-6 items-start group">
                                    <div className="flex flex-col items-center shrink-0">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm transition-all group-hover:scale-110 ${item.color}`}><item.icon size={20} /></div>
                                        {idx < 3 && <div className="w-0.5 h-12 bg-slate-100 my-2" />}
                                    </div>
                                    <div className="pt-1">
                                        <div className="flex items-center gap-3 mb-1.5"><span className="text-[10px] font-black text-slate-300 font-mono">STEP_{item.step}</span><h5 className="font-black text-slate-900 uppercase tracking-tight text-base">{item.title}</h5></div>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400"><Lightbulb size={20} /></div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-[200px]">Data redundancy active across all regional hubs.</p>
                        </div>
                        <button onClick={() => setIsGuideOpen(false)} className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-red-600 transition-all active:scale-95">Understood • Close Protocol</button>
                    </div>
                </div>
            </Modal>
    </div>
  );
};

export default Settings;
