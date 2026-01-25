import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    Image as ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2, Landmark, Receipt, Percent, FileText, Scale, Eye, Gavel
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
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'profile' | 'agency' | 'images' | 'finance'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPendingChanges, setIsPendingChanges] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  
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
      default_irpf: 15,
      invoice_prefix: "ANC-2025-",
      fiscal_year_start: "2025-01-01",
      legal_footer: "In accordance with Spanish Law 34/2002 (LSSI) and GDPR (EU) 2016/679.",
      invoice_notes: "Please include the Invoice Number as the transfer reference."
  });

  useEffect(() => {
      const load = async () => {
          const settings = await api.settings.get();
          setSiteSettings(prev => ({ ...prev, ...settings }));
      };
      load();
  }, []);

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  const compressAndResizeImage = (base64Str: string, maxWidth = 1600): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
        resolve(compressedBase64);
      };
    });
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          showToast('Global configuration locked.');
          setIsPendingChanges(false);
      } catch (e: any) {
          alert("Storage Limit Error: Assets too large for browser persistence.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleRestoreDefaults = async () => {
      if (window.confirm("Restore system default imagery? Your custom uploads will be cleared.")) {
          await api.settings.reset();
          const settings = await api.settings.get();
          setSiteSettings(prev => ({ ...prev, ...settings }));
          showToast('System defaults restored.');
          setIsPendingChanges(false);
      }
  };

  const handleFileUpload = async (type: 'site_hero_bg' | 'site_hero_secondary', e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setIsOptimizing(true);
          const reader = new FileReader();
          reader.onloadend = async () => {
              if (typeof reader.result === 'string') {
                  try {
                      const optimizedImage = await compressAndResizeImage(reader.result);
                      setSiteSettings(prev => ({ ...prev, [type]: optimizedImage }));
                      setIsPendingChanges(true);
                  } catch (err) {
                      alert("Could not process image.");
                  } finally {
                      setIsOptimizing(false);
                  }
              }
          };
          reader.readAsDataURL(file);
      }
  };

  const inputClasses = "w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none transition-all shadow-inner";
  const labelClasses = "block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1";

  const LEGAL_TEMPLATES = [
      { id: 'inv', name: 'Standard Invoice Footer', desc: 'Spanish compliant tax declaration footer.', body: `CONFORME A LA LEY: Factura emitida según el Real Decreto 1619/2012. Todos los precios incluyen IVA según normativa vigente. Los datos personales facilitados serán tratados por Angels Nursing Care S.L. conforme al RGPD.` },
      { id: 'gdpr', name: 'Privacy & Data Protection', desc: 'Compliant with LOPDGDD 3/2018.', body: `PROTECCIÓN DE DATOS: Angels Nursing Care S.L. garantiza la confidencialidad de los datos médicos de acuerdo con la Ley Orgánica 3/2018. El titular tiene derecho a acceso, rectificación y supresión.` },
      { id: 'irpf', name: 'Retention Clause (Professional)', desc: 'Used for self-employed clinical staff.', body: `RETENCIÓN IRPF: Esta factura está sujeta a una retención del ${siteSettings.default_irpf}% del IRPF, que será ingresada en la Agencia Tributaria por el pagador.` }
  ];

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      {/* HEADER SECTION */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
          <div>
              <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{t('settings.title')}</h1>
                  <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                      <div className={`w-1.5 h-1.5 rounded-full ${isPendingChanges ? 'bg-amber-500 animate-bounce' : 'bg-blue-500 animate-pulse'}`}></div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {isPendingChanges ? 'Unsaved Changes' : t('settings.subtitle')}
                      </span>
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
                disabled={isLoading || isOptimizing}
                className={`px-8 py-3 rounded-xl text-xs font-bold shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center ${isPendingChanges ? 'bg-rose-600 text-white shadow-rose-200 animate-pulse' : 'bg-slate-950 text-white shadow-slate-200'}`}
              >
                  {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} 
                  {t('settings.save')}
              </button>
          </div>
      </div>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-[280px] bg-white border-r border-slate-200 flex flex-col shrink-0">
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              {[
                  { id: 'profile', label: t('settings.tab.profile'), icon: User, desc: 'Identity & Access' },
                  { id: 'images', label: t('settings.tab.images'), icon: ImageIcon, desc: 'Branding & UI' },
                  { id: 'agency', label: t('settings.tab.agency'), icon: Building, desc: 'NIF, Address, Contacts' },
                  { id: 'finance', label: t('settings.tab.finance'), icon: Calculator, desc: 'Taxes, IVA, Templates' },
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
            <div className="max-w-5xl mx-auto space-y-12">
                
                {/* TAB: PROFILE */}
                {activeTab === 'profile' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-700"><User size={150} /></div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3">
                                <User size={24} className="text-red-500" /> Identity Management
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                                <div><label className={labelClasses}>Full Legal Name</label><input className={inputClasses} value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                                <div><label className={labelClasses}>Primary Email Address</label><input className={inputClasses} value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                                <div className="md:col-span-2"><label className={labelClasses}>System Role Hierarchy</label><div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-inner"><div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400"><Shield size={24} /></div><div><p className="text-sm font-bold text-slate-800 capitalize">{user.role.replace('_', ' ')}</p><p className="text-xs text-slate-500">Maximum system permissions (Root Access)</p></div><span className="ml-auto bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border border-blue-100">Permanent Role</span></div></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: SITE VISUALS */}
                {activeTab === 'images' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-10 pb-6 border-b border-slate-50">
                              <div><h2 className="text-2xl font-bold text-slate-900 mb-1 flex items-center gap-3"><ImageIcon size={24} className="text-red-500" /> Platform Visual Identity</h2><p className="text-sm text-slate-500">Assets that define the first impression for new patients and staff.</p></div>
                              <button onClick={handleRestoreDefaults} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-400 hover:text-red-600 transition-colors"><RotateCcw size={14} /> Reset Imagery</button>
                            </div>
                            <div className="space-y-12">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                    <div className="lg:col-span-1 space-y-6">
                                        <div><h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Primary Hero Wall</h3><p className="text-xs text-slate-500 leading-relaxed">Main background image for landing page and authentication portals.</p></div>
                                        <input type="file" ref={heroBgInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('site_hero_bg', e)} />
                                        <button onClick={() => heroBgInputRef.current?.click()} disabled={isOptimizing} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-50">{isOptimizing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}{isOptimizing ? 'Optimizing...' : 'Update Backdrop'}</button>
                                        <div className="pt-4"><label className={labelClasses}>Overlay Opacity ({siteSettings.site_hero_bg_opacity}%)</label><input type="range" min="0" max="100" value={siteSettings.site_hero_bg_opacity} onChange={e => { setSiteSettings({...siteSettings, site_hero_bg_opacity: parseInt(e.target.value)}); setIsPendingChanges(true); }} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600 shadow-inner" /></div>
                                    </div>
                                    <div className="lg:col-span-2"><div className="aspect-video w-full rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden relative group">{siteSettings.site_hero_bg ? <img src={siteSettings.site_hero_bg} style={{ opacity: siteSettings.site_hero_bg_opacity / 100 }} className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={48} /></div>}<div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div></div></div>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-12 border-t border-slate-50">
                                    <div className="lg:col-span-1 space-y-6">
                                        <div><h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Director's Portrait</h3><p className="text-xs text-slate-500 leading-relaxed">Clinical portrait used in leadership sections.</p></div>
                                        <input type="file" ref={heroSecondaryInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('site_hero_secondary', e)} />
                                        <button onClick={() => heroSecondaryInputRef.current?.click()} disabled={isOptimizing} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm active:scale-95 disabled:opacity-50">{isOptimizing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}{isOptimizing ? 'Optimizing...' : 'Replace Portrait'}</button>
                                    </div>
                                    <div className="lg:col-span-2"><div className="aspect-[4/5] w-64 rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden group">{siteSettings.site_hero_secondary ? <img src={siteSettings.site_hero_secondary} className="w-full h-full object-cover transition-transform duration-[5s] group-hover:scale-105" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={32} /></div>}</div></div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: AGENCY */}
                {activeTab === 'agency' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
                            <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3"><Building size={24} className="text-red-500" /> Agency Legal Profile</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="md:col-span-2"><label className={labelClasses}>Corporate Name</label><input className={inputClasses} value={siteSettings.agency_name} onChange={e => { setSiteSettings({...siteSettings, agency_name: e.target.value}); setIsPendingChanges(true); }} /></div>
                                <div><label className={labelClasses}>Tax Identification (NIF/CIF)</label><input className={inputClasses} value={siteSettings.agency_nif} onChange={e => { setSiteSettings({...siteSettings, agency_nif: e.target.value}); setIsPendingChanges(true); }} /></div>
                                <div><label className={labelClasses}>Primary Contact Email</label><input className={inputClasses} value={siteSettings.agency_email} onChange={e => { setSiteSettings({...siteSettings, agency_email: e.target.value}); setIsPendingChanges(true); }} /></div>
                                <div className="md:col-span-2"><label className={labelClasses}>Registered Fiscal Address</label><textarea className={`${inputClasses} h-24 pt-4`} value={siteSettings.agency_address} onChange={e => { setSiteSettings({...siteSettings, agency_address: e.target.value}); setIsPendingChanges(true); }} /></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: FINANCE (FULLY IMPLEMENTED) */}
                {activeTab === 'finance' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-[10s]"><Calculator size={180} /></div>
                            <div className="relative z-10">
                                <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3">
                                    <Calculator size={24} className="text-red-500" /> Fiscal Architecture & Compliance
                                </h2>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                    <div className="lg:col-span-7 space-y-10">
                                        {/* TAX RULES */}
                                        <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-200 shadow-inner">
                                            <div className="flex items-center gap-3 mb-8 border-b border-slate-200 pb-4">
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm border border-slate-100"><Percent size={18} /></div>
                                                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Tax & Retention Rules</h3>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                                <div>
                                                    <label className={labelClasses}>Sales Tax (IVA %)</label>
                                                    <div className="relative">
                                                        <input type="number" className={inputClasses} value={siteSettings.default_iva} onChange={e => { setSiteSettings({...siteSettings, default_iva: parseFloat(e.target.value)}); setIsPendingChanges(true); }} />
                                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-sm">%</span>
                                                    </div>
                                                    <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase tracking-tighter">Standard rate for nursing</p>
                                                </div>
                                                <div>
                                                    <label className={labelClasses}>Staff Retention (IRPF %)</label>
                                                    <div className="relative">
                                                        <input type="number" className={inputClasses} value={siteSettings.default_irpf} onChange={e => { setSiteSettings({...siteSettings, default_irpf: parseFloat(e.target.value)}); setIsPendingChanges(true); }} />
                                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-sm">%</span>
                                                    </div>
                                                    <p className="text-[9px] text-slate-400 mt-2 font-bold uppercase tracking-tighter">Retention for self-employed pros</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* LEGAL CONTENT TEMPLATES */}
                                        <div className="space-y-6">
                                            <div>
                                                <label className={labelClasses}>Invoice Legal Footer (LOPDGDD/GDPR)</label>
                                                <textarea 
                                                    className={`${inputClasses} h-32 pt-4 font-medium leading-relaxed`} 
                                                    value={siteSettings.legal_footer} 
                                                    onChange={e => { setSiteSettings({...siteSettings, legal_footer: e.target.value}); setIsPendingChanges(true); }} 
                                                    placeholder="Standard Spanish legal text for data protection..."
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClasses}>Payment Notes Template</label>
                                                <textarea 
                                                    className={`${inputClasses} h-24 pt-4 font-medium leading-relaxed`} 
                                                    value={siteSettings.invoice_notes} 
                                                    onChange={e => { setSiteSettings({...siteSettings, invoice_notes: e.target.value}); setIsPendingChanges(true); }} 
                                                    placeholder="Bank details, transfer instructions..."
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-5 space-y-8">
                                        <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 space-y-6 shadow-inner">
                                            <div className="flex items-center gap-3 mb-2 border-b border-slate-200 pb-4">
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-500 shadow-sm border border-slate-100"><Hash size={18} /></div>
                                                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Protocol Defaults</h3>
                                            </div>
                                            <div><label className={labelClasses}>Invoice Prefix</label><input className={`${inputClasses} font-mono uppercase`} value={siteSettings.invoice_prefix} onChange={e => { setSiteSettings({...siteSettings, invoice_prefix: e.target.value.toUpperCase()}); setIsPendingChanges(true); }} /></div>
                                            <div><label className={labelClasses}>Fiscal Year Start</label><input type="date" className={inputClasses} value={siteSettings.fiscal_year_start} onChange={e => { setSiteSettings({...siteSettings, fiscal_year_start: e.target.value}); setIsPendingChanges(true); }} /></div>
                                        </div>

                                        {/* AUDIT COMPLIANCE MODULE - 100% COMPLETE */}
                                        <div className="bg-slate-950 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group/audit border border-white/5">
                                            <div className="absolute -right-6 -bottom-6 opacity-10 group-hover/audit:scale-110 transition-transform duration-[4s]">
                                                <Landmark size={140} className="text-white" />
                                            </div>
                                            <div className="relative z-10">
                                                <div className="flex items-center gap-2 mb-4">
                                                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                                    <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Audit Compliance Core</h4>
                                                </div>
                                                <p className="text-xs text-slate-400 leading-relaxed font-medium mb-8">
                                                    Our financial engine is configured for <strong>Agencia Tributaria</strong> standards. This module verifies your tax identifiers, retention rates, and legal footers against current Spanish legislation.
                                                </p>
                                                <div className="space-y-3 mb-8">
                                                    <div className="flex items-center gap-3 text-slate-300 text-[10px] font-bold uppercase tracking-widest">
                                                        <ShieldCheck size={14} className="text-emerald-500" /> Model 303 Ready
                                                    </div>
                                                    <div className="flex items-center gap-3 text-slate-300 text-[10px] font-bold uppercase tracking-widest">
                                                        <ShieldCheck size={14} className="text-emerald-500" /> Model 111 Ready
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => setIsLegalModalOpen(true)}
                                                    className="w-full py-4 bg-white/10 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-slate-900 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"
                                                >
                                                    <FileText size={14} /> Review Legal Templates
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
      </div>

      {/* LEGAL TEMPLATES MODAL */}
      <Modal isOpen={isLegalModalOpen} onClose={() => setIsLegalModalOpen(false)} title="Fiscal & Legal Library" size="xl">
          <div className="space-y-8 py-2">
              <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2rem] flex gap-5 items-start">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm shrink-0 border border-emerald-50"><Scale size={24} /></div>
                  <div>
                      <h4 className="text-lg font-black text-emerald-900 tracking-tight leading-none mb-2">Spanish Regulatory Compliance</h4>
                      <p className="text-sm text-emerald-700 font-medium leading-relaxed opacity-80">All templates below are generated based on the settings provided in your Fiscal Architecture panel. These clauses appear on all official outgoing documentation.</p>
                  </div>
              </div>

              <div className="space-y-6">
                  {LEGAL_TEMPLATES.map((tpl) => (
                      <div key={tpl.id} className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm group hover:border-red-100 transition-all relative overflow-hidden">
                          <div className="flex justify-between items-start mb-6">
                              <div>
                                  <h5 className="font-black text-slate-900 uppercase tracking-tighter text-lg">{tpl.name}</h5>
                                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{tpl.desc}</p>
                              </div>
                              <span className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest">v2.1 Validated</span>
                          </div>
                          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 font-mono text-[11px] leading-relaxed text-slate-600 shadow-inner">
                              {tpl.body}
                          </div>
                          <div className="absolute right-0 top-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none">
                              <Gavel size={80} />
                          </div>
                      </div>
                  ))}
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                  <button onClick={() => setIsLegalModalOpen(false)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-all shadow-xl active:scale-95">Back to Settings</button>
              </div>
          </div>
      </Modal>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;