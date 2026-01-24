import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    Image as ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2
} from 'lucide-react';
import { api } from '../services/api';
import { User as UserType, Region } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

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
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'profile' | 'agency' | 'images' | 'finance'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const heroBgInputRef = useRef<HTMLInputElement>(null);
  const heroSecondaryInputRef = useRef<HTMLInputElement>(null);

  const [siteSettings, setSiteSettings] = useState({
      site_hero_bg: "",
      site_hero_bg_opacity: 70,
      site_hero_secondary: "",
      agency_name: "Angels Nursing Care S.L.",
      agency_nif: "B-12345678",
      agency_address: "Nueva Andalucia, Marbella",
      agency_email: "office@angelsnursing.es",
      default_iva: 21,
      invoice_prefix: "ANC-2025-",
      fiscal_year_start: "2025-01-01"
  });

  useEffect(() => {
      const load = async () => {
          const settings = await api.settings.get();
          setSiteSettings(prev => ({
              ...prev,
              site_hero_bg: settings.site_hero_bg,
              site_hero_bg_opacity: settings.site_hero_bg_opacity,
              site_hero_secondary: settings.site_hero_secondary
          }));
      };
      load();
  }, []);

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          showToast('Global configuration locked.');
      } catch (e) {
          alert("Save failed. Try again.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleRestoreDefaults = async () => {
      if (window.confirm("Restore system default imagery? Your custom uploads will be cleared.")) {
          await api.settings.reset();
          const settings = await api.settings.get();
          setSiteSettings(prev => ({
              ...prev,
              site_hero_bg: settings.site_hero_bg,
              site_hero_bg_opacity: settings.site_hero_bg_opacity,
              site_hero_secondary: settings.site_hero_secondary
          }));
          showToast('System defaults restored.');
      }
  };

  const handleFileUpload = (type: 'site_hero_bg' | 'site_hero_secondary', e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              if (typeof reader.result === 'string') {
                  setSiteSettings(prev => ({ ...prev, [type]: reader.result as string }));
              }
          };
          reader.readAsDataURL(file);
      }
  };

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all shadow-inner";
  const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      {/* HEADER SECTION - Standardized Layout Detail Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
          <div>
              <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Configuration</h1>
                  <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Admin Access Only</span>
                  </div>
              </div>
              <div className="flex gap-6 mt-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><ShieldCheck size={12} className="mr-1.5 text-red-500" /> Security Tier: Root</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center"><Database size={12} className="mr-1.5 text-blue-500" /> Node Status: Online</span>
              </div>
          </div>

          <div className="flex items-center gap-3">
              <button 
                onClick={handleSaveAll}
                disabled={isLoading}
                className="bg-slate-950 hover:bg-slate-800 text-white px-8 py-3 rounded-xl text-xs font-bold shadow-xl shadow-slate-200 flex items-center transition-all active:scale-95 disabled:opacity-50"
              >
                  {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} 
                  Lock System Changes
              </button>
          </div>
      </div>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-[280px] bg-white border-r border-slate-200 flex flex-col shrink-0">
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              {[
                  { id: 'profile', label: 'My Personal Profile', icon: User, desc: 'Identity & Access' },
                  { id: 'images', label: 'Site Visual Assets', icon: ImageIcon, desc: 'Branding & UI' },
                  { id: 'agency', label: 'Agency Legal Entity', icon: Building, desc: 'NIF, Address, Contacts' },
                  { id: 'finance', label: 'Fiscal Architecture', icon: Calculator, desc: 'Taxes, IVA, Templates' },
              ].map(tab => (
                  <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as any)} 
                    className={`w-full group flex flex-col p-4 rounded-2xl text-left transition-all ${
                        activeTab === tab.id 
                        ? 'bg-slate-900 text-white shadow-2xl' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                      <div className="flex items-center gap-3 mb-1">
                          <tab.icon size={18} className={activeTab === tab.id ? 'text-red-500' : 'text-slate-400 group-hover:text-slate-600'} />
                          <span className="text-sm font-bold">{tab.label}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${activeTab === tab.id ? 'text-slate-400' : 'text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                          {tab.desc}
                      </span>
                  </button>
              ))}
          </nav>

          <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold border-2 border-white shadow-sm">
                      {user.name.charAt(0)}
                  </div>
                  <div>
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{user.name}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Verified Super-Admin</p>
                  </div>
              </div>
              <button className="w-full py-2.5 bg-white border border-slate-200 text-red-600 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-red-50 transition-all flex items-center justify-center gap-2">
                  <LogOut size={14} /> Security Exit
              </button>
          </div>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-8 md:p-12 bg-slate-50/50 custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-12">
                
                {/* TAB: PROFILE */}
                {activeTab === 'profile' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700"><User size={150} /></div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3">
                                <User size={24} className="text-red-500" /> Identity Management
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className={labelClasses}>Full Legal Name</label>
                                    <input className={inputClasses} value={user.name} onChange={e => onUpdateUser({ name: e.target.value })} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Primary Email Address</label>
                                    <input className={inputClasses} value={user.email} onChange={e => onUpdateUser({ email: e.target.value })} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>System Role Hierarchy</label>
                                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-inner">
                                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400">
                                            <Shield size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-800 capitalize">{user.role.replace('_', ' ')}</p>
                                            <p className="text-xs text-slate-500">Maximum system permissions (Root Access)</p>
                                        </div>
                                        <span className="ml-auto bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border border-blue-100">Permanent Role</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                                <Lock size={18} className="text-slate-400" /> Security Credentials
                            </h3>
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <label className={labelClasses}>New Password</label>
                                        <input type="password" className={inputClasses} placeholder="••••••••" />
                                    </div>
                                    <div>
                                        <label className={labelClasses}>Confirm Password</label>
                                        <input type="password" className={inputClasses} placeholder="••••••••" />
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 italic">Passwords must contain at least 12 characters including a specialist clinical character.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: SITE VISUALS */}
                {activeTab === 'images' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-10 pb-6 border-b border-slate-50">
                              <div>
                                  <h2 className="text-2xl font-bold text-slate-900 mb-1 flex items-center gap-3">
                                      <ImageIcon size={24} className="text-red-500" /> Platform Visual Identity
                                  </h2>
                                  <p className="text-sm text-slate-500">These assets define the first impression for new patients and staff.</p>
                              </div>
                              <button onClick={handleRestoreDefaults} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-400 hover:text-red-600 transition-colors">
                                  <RotateCcw size={14} /> Reset Imagery
                              </button>
                            </div>
                            
                            <div className="space-y-12">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                    <div className="lg:col-span-1 space-y-6">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Primary Hero Wall</h3>
                                            <p className="text-xs text-slate-500 leading-relaxed">The main background image used across the landing page and authentication portals.</p>
                                        </div>
                                        <input type="file" ref={heroBgInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('site_hero_bg', e)} />
                                        <button onClick={() => heroBgInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"><Upload size={14} /> Update Backdrop</button>
                                        <div className="pt-4"><label className={labelClasses}>Overlay Opacity ({siteSettings.site_hero_bg_opacity}%)</label><input type="range" min="0" max="100" value={siteSettings.site_hero_bg_opacity} onChange={e => setSiteSettings({...siteSettings, site_hero_bg_opacity: parseInt(e.target.value)})} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600 shadow-inner" /></div>
                                    </div>
                                    <div className="lg:col-span-2">
                                        <div className="aspect-video w-full rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden relative group">
                                            {siteSettings.site_hero_bg ? <img src={siteSettings.site_hero_bg} style={{ opacity: siteSettings.site_hero_bg_opacity / 100 }} className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={48} /></div>}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-12 border-t border-slate-50">
                                    <div className="lg:col-span-1 space-y-6">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Director's Portrait</h3>
                                            <p className="text-xs text-slate-500 leading-relaxed">The professional clinical portrait used in the regional leadership sections.</p>
                                        </div>
                                        <input type="file" ref={heroSecondaryInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('site_hero_secondary', e)} />
                                        <button onClick={() => heroSecondaryInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm active:scale-95"><Upload size={14} /> Replace Portrait</button>
                                    </div>
                                    <div className="lg:col-span-2">
                                        <div className="aspect-[4/5] w-64 rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden group">
                                            {siteSettings.site_hero_secondary ? <img src={siteSettings.site_hero_secondary} className="w-full h-full object-cover transition-transform duration-[5s] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={32} /></div>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: AGENCY */}
                {activeTab === 'agency' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3">
                                <Building size={24} className="text-red-500" /> Agency Legal Profile
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Corporate Name</label>
                                    <input className={inputClasses} value={siteSettings.agency_name} onChange={e => setSiteSettings({...siteSettings, agency_name: e.target.value})} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Tax Identification (NIF/CIF)</label>
                                    <input className={inputClasses} value={siteSettings.agency_nif} onChange={e => setSiteSettings({...siteSettings, agency_nif: e.target.value})} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Primary Contact Email</label>
                                    <input className={inputClasses} value={siteSettings.agency_email} onChange={e => setSiteSettings({...siteSettings, agency_email: e.target.value})} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClasses}>Registered Fiscal Address</label>
                                    <textarea className={`${inputClasses} h-24 pt-4`} value={siteSettings.agency_address} onChange={e => setSiteSettings({...siteSettings, agency_address: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group/regions">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover/regions:rotate-12 transition-transform duration-700"><MapPin size={120} className="text-white" /></div>
                            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
                                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div> Operational Regions
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {['Costa del Sol', 'Costa Blanca', 'Costa Almeria', 'Costa Calida'].map(r => (
                                    <div key={r} className="p-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
                                        <p className="text-white font-bold text-xs">{r}</p>
                                        <p className="text-[9px] text-slate-400 uppercase font-black tracking-tighter mt-1">Status: Active</p>
                                    </div>
                                ))}
                                <button className="p-4 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all">
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: FINANCE */}
                {activeTab === 'finance' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3">
                                <Calculator size={24} className="text-red-500" /> Fiscal Configuration
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className={labelClasses}>Standard VAT Rate (%)</label>
                                    <input type="number" className={inputClasses} value={siteSettings.default_iva} onChange={e => setSiteSettings({...siteSettings, default_iva: parseInt(e.target.value)})} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Invoice Number Prefix</label>
                                    <input className={inputClasses} value={siteSettings.invoice_prefix} onChange={e => setSiteSettings({...siteSettings, invoice_prefix: e.target.value})} />
                                </div>
                                <div>
                                    <label className={labelClasses}>Fiscal Year Start</label>
                                    <input type="date" className={inputClasses} value={siteSettings.fiscal_year_start} onChange={e => setSiteSettings({...siteSettings, fiscal_year_start: e.target.value})} />
                                </div>
                                <div className="flex flex-col justify-end">
                                    <button className="w-full bg-slate-50 border border-slate-200 text-slate-600 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
                                        <FileImage size={16} className="text-slate-400" /> Customize PDF Template
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[2.5rem] flex gap-6">
                            <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-emerald-600 shrink-0">
                                <BadgeCheck size={32} />
                            </div>
                            <div>
                                <h4 className="text-emerald-900 font-bold text-lg">Electronic Billing Compliance</h4>
                                <p className="text-emerald-700 text-sm leading-relaxed mt-1">Your current configuration complies with the Spanish "Ley Crea y Crece" for mandatory electronic invoicing. Digital signatures are enabled for all generated PDF ledgers.</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
      </div>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;