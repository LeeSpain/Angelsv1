import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2, Landmark, Receipt, Percent, FileText, Scale, Eye, Gavel, Sun, Waves, Mountain,
    // Fix: Import UserCircle which was missing
    UserCircle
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
  
  const [siteSettings, setSiteSettings] = useState({
      site_hero_bg: "",
      site_hero_bg_opacity: 70,
      site_hero_secondary: "",
      region_sol_bg: "",
      region_sol_portrait: "",
      region_blanca_bg: "",
      region_blanca_portrait: "",
      region_almeria_bg: "",
      region_almeria_portrait: "",
      region_calida_bg: "",
      region_calida_portrait: "",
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

  const compressAndResizeImage = (base64Str: string, maxWidth = 1200): Promise<string> => {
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
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75); // More aggressive compression for multi-region support
        resolve(compressedBase64);
      };
    });
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          showToast('Visual Identity Synchronized.');
          setIsPendingChanges(false);
      } catch (e: any) {
          alert("Storage Limit Reached. Please use smaller image files.");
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

  const handleFileUpload = async (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setIsOptimizing(true);
          const reader = new FileReader();
          reader.onloadend = async () => {
              if (typeof reader.result === 'string') {
                  try {
                      const optimizedImage = await compressAndResizeImage(reader.result);
                      setSiteSettings(prev => ({ ...prev, [key]: optimizedImage }));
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

  // Reusable component for image sections
  const ImageSection = ({ title, bgKey, portraitKey, icon: Icon, desc }: any) => (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-10 group">
        <div className="flex justify-between items-start border-b border-slate-50 pb-6">
            <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <Icon size={22} className="text-red-500" /> {title}
                </h3>
                <p className="text-sm text-slate-500 mt-1">{desc}</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">
                Live Preview Ready
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Background Image Column */}
            <div className="lg:col-span-8 space-y-4">
                <div className="flex justify-between items-end">
                    <label className={labelClasses}>Hero Backdrop</label>
                    <button 
                        onClick={() => document.getElementById(`input-${bgKey}`)?.click()} 
                        className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline"
                    >
                        Change Image
                    </button>
                </div>
                <input type="file" id={`input-${bgKey}`} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(bgKey, e)} />
                <div className="aspect-[21/9] w-full bg-slate-100 rounded-[2rem] border-2 border-slate-100 overflow-hidden relative shadow-inner">
                    {siteSettings[bgKey as keyof typeof siteSettings] ? (
                        <img src={siteSettings[bgKey as keyof typeof siteSettings] as string} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                            <ImageOff size={32} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">No Image Set</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Portrait Image Column */}
            <div className="lg:col-span-4 space-y-4">
                <div className="flex justify-between items-end">
                    <label className={labelClasses}>Clinical Portrait</label>
                    <button 
                        onClick={() => document.getElementById(`input-${portraitKey}`)?.click()} 
                        className="text-[10px] font-black text-red-600 uppercase tracking-widest hover:underline"
                    >
                        Change Image
                    </button>
                </div>
                <input type="file" id={`input-${portraitKey}`} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(portraitKey, e)} />
                <div className="aspect-[4/5] w-full bg-slate-100 rounded-[2rem] border-2 border-slate-100 overflow-hidden relative shadow-inner">
                    {siteSettings[portraitKey as keyof typeof siteSettings] ? (
                        <img src={siteSettings[portraitKey as keyof typeof siteSettings] as string} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                            <UserCircle size={32} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Default Icon</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );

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
                        {isPendingChanges ? 'Unsaved Branding Changes' : t('settings.subtitle')}
                      </span>
                  </div>
              </div>
          </div>

          <div className="flex items-center gap-3">
              <button 
                onClick={handleSaveAll}
                disabled={isLoading || isOptimizing}
                className={`px-8 py-3 rounded-xl text-xs font-bold shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center ${isPendingChanges ? 'bg-rose-600 text-white shadow-rose-200 animate-pulse' : 'bg-slate-950 text-white shadow-slate-200'}`}
              >
                  {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} 
                  Sync Platform Imagery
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
                  { id: 'images', label: 'Platform Visual Identity', icon: ImageIcon, desc: 'Global & Regional Branding' },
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
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTab === tab.id ? 'text-slate-400' : 'text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity'}`}>
                          {tab.desc}
                      </span>
                  </button>
              ))}
          </nav>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 overflow-y-auto p-8 md:p-12 bg-slate-50/50 custom-scrollbar">
            <div className="max-w-6xl mx-auto space-y-12 pb-20">
                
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
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: PLATFORM VISUAL IDENTITY */}
                {activeTab === 'images' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end">
                            <div>
                                <h2 className="text-4xl font-serif font-bold text-slate-900 tracking-tight">Platform Visual Identity.</h2>
                                <p className="text-slate-500 mt-2 font-medium">Manage all public-facing high-fidelity imagery for the global site and regional branches.</p>
                            </div>
                            <button onClick={handleRestoreDefaults} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-400 hover:text-red-600 transition-colors">
                                <RotateCcw size={14} /> Restore All Defaults
                            </button>
                        </div>

                        <ImageSection 
                            title="Global Presence (Landing)" 
                            desc="The first impression for international families on our main portal."
                            bgKey="site_hero_bg" 
                            portraitKey="site_hero_secondary" 
                            icon={Globe}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="p-6 bg-red-50 rounded-3xl border border-red-100 flex gap-4">
                                <Sparkles className="text-red-500 shrink-0" size={20} />
                                <p className="text-xs text-red-800 font-medium leading-relaxed">
                                    <strong>Automatic Scaling:</strong> Images are optimized for fast loading on Spanish mobile networks while maintaining clinical clarity.
                                </p>
                            </div>
                            <div className="p-6 bg-slate-900 rounded-3xl border border-white/5 flex gap-4 text-white">
                                <ShieldCheck className="text-blue-400 shrink-0" size={20} />
                                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                                    <strong>Region Inheritance:</strong> If a specific region backdrop is not provided, the system will fallback to the global background.
                                </p>
                            </div>
                        </div>

                        <ImageSection 
                            title="Costa del Sol" 
                            desc="Operational imagery for Marbella, Málaga, and Estepona."
                            bgKey="region_sol_bg" 
                            portraitKey="region_sol_portrait" 
                            icon={Sun}
                        />

                        <ImageSection 
                            title="Costa Blanca" 
                            desc="Visual branding for Alicante, Benidorm, and Torrevieja."
                            bgKey="region_blanca_bg" 
                            portraitKey="region_blanca_portrait" 
                            icon={Waves}
                        />

                        <ImageSection 
                            title="Costa Almería" 
                            desc="Branding for Mojácar, Almería City, and Roquetas."
                            bgKey="region_almeria_bg" 
                            portraitKey="region_almeria_portrait" 
                            icon={Mountain}
                        />

                        <ImageSection 
                            title="Costa Cálida" 
                            desc="Clinical imagery for Murcia, Cartagena, and Mar Menor."
                            bgKey="region_calida_bg" 
                            portraitKey="region_calida_portrait" 
                            icon={Sparkles}
                        />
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

                {/* TAB: FINANCE */}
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
                                                </div>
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

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;