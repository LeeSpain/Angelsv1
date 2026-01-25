import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    Image as ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2, Landmark, Receipt, Percent, FileText, Scale, Eye, Gavel, Sun, Waves, Mountain,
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
  
  const [siteSettings, setSiteSettings] = useState<any>({
      site_hero_bg: "",
      site_hero_bg_opacity: 70,
      site_hero_secondary: "",
      site_careers_img: "",
      region_sol_bg: "",
      region_sol_bg_opacity: 50,
      region_sol_card: "",
      region_sol_portrait: "",
      region_blanca_bg: "",
      region_blanca_bg_opacity: 50,
      region_blanca_card: "",
      region_blanca_portrait: "",
      region_almeria_bg: "",
      region_almeria_bg_opacity: 50,
      region_almeria_card: "",
      region_almeria_portrait: "",
      region_calida_bg: "",
      region_calida_bg_opacity: 50,
      region_calida_card: "",
      region_calida_portrait: "",
      agency_name: "Angels Nursing Care S.L.",
      agency_nif: "B-12345678",
      agency_address: "Nueva Andalucia, Marbella",
      agency_email: "office@angelsnursing.es",
      default_iva: 21,
      default_irpf: 15,
      invoice_prefix: "ANC-2025-",
      fiscal_year_start: "2025-01-01"
  });

  useEffect(() => {
      const load = async () => {
          const settings = await api.settings.get();
          setSiteSettings((prev: any) => ({ ...prev, ...settings }));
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
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7); 
        resolve(compressedBase64);
      };
    });
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          showToast('Platform Identity Synchronized.');
          setIsPendingChanges(false);
      } catch (e: any) {
          alert("Storage Limit Reached. Use higher compression.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleRestoreDefaults = async () => {
      if (window.confirm("Restore system default imagery?")) {
          await api.settings.reset();
          const settings = await api.settings.get();
          setSiteSettings((prev: any) => ({ ...prev, ...settings }));
          showToast('Defaults restored.');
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
                      setSiteSettings((prev: any) => ({ ...prev, [key]: optimizedImage }));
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

  const ImageSlot = ({ label, assetKey, aspectRatio, opacityKey }: { label: string, assetKey: string, aspectRatio: string, opacityKey?: string }) => (
    <div className="space-y-4">
        <div className="flex justify-between items-end">
            <label className={labelClasses}>{label}</label>
            <button 
                onClick={() => document.getElementById(`input-${assetKey}`)?.click()} 
                className="text-[9px] font-black text-red-600 uppercase tracking-widest hover:underline"
            >
                Upload
            </button>
        </div>
        <input type="file" id={`input-${assetKey}`} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(assetKey, e)} />
        <div className={`${aspectRatio} w-full bg-slate-100 rounded-2xl border-2 border-slate-100 overflow-hidden relative shadow-inner group-hover:border-slate-200 transition-all`}>
            {siteSettings[assetKey] ? (
                <img 
                    src={siteSettings[assetKey]} 
                    className="w-full h-full object-cover transition-opacity duration-300" 
                    style={{ opacity: opacityKey ? (siteSettings[opacityKey] || 100) / 100 : 1 }}
                />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                    <ImageOff size={24} strokeWidth={1.5} />
                    <span className="text-[8px] font-black uppercase tracking-widest">Placeholder</span>
                </div>
            )}
            
            {opacityKey && siteSettings[assetKey] && (
                <div className="absolute inset-x-0 bottom-0 p-4 bg-slate-900/40 backdrop-blur-md border-t border-white/10 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-widest text-white/70">
                        <span>Transparency</span>
                        <span>{siteSettings[opacityKey]}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={siteSettings[opacityKey] || 100} 
                        onChange={e => { setSiteSettings((prev: any) => ({ ...prev, [opacityKey]: parseInt(e.target.value) })); setIsPendingChanges(true); }}
                        className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-white" 
                    />
                </div>
            )}
        </div>
    </div>
  );

  const RegionalBranding = ({ title, bgKey, bgOpacityKey, cardKey, portraitKey, icon: Icon, desc }: any) => (
    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm space-y-10 group hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start border-b border-slate-50 pb-6">
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 shadow-sm"><Icon size={28} /></div>
                <div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">{title} Assets</h3>
                    <p className="text-xs text-slate-500 font-medium">{desc}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">3 Active Slots</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <ImageSlot label="01. Hero Backdrop" assetKey={bgKey} aspectRatio="aspect-[16/9]" opacityKey={bgOpacityKey} />
            <ImageSlot label="02. Floating Hero Card" assetKey={cardKey} aspectRatio="aspect-[4/5]" />
            <ImageSlot label="03. Lead Nurse Portrait" assetKey={portraitKey} aspectRatio="aspect-[4/5]" />
        </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-20 shadow-sm">
          <div>
              <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{t('settings.title')}</h1>
                  <div className="flex items-center gap-2 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                      <div className={`w-1.5 h-1.5 rounded-full ${isPendingChanges ? 'bg-amber-500 animate-bounce' : 'bg-blue-500 animate-pulse'}`}></div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {isPendingChanges ? 'Unsaved Assets' : t('settings.subtitle')}
                      </span>
                  </div>
              </div>
          </div>
          <div className="flex items-center gap-3">
              <button onClick={handleSaveAll} disabled={isLoading || isOptimizing} className={`px-8 py-3 rounded-xl text-xs font-bold shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center ${isPendingChanges ? 'bg-rose-600 text-white shadow-rose-200 animate-pulse' : 'bg-slate-950 text-white shadow-slate-200'}`}>
                  {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} 
                  Sync Global Branding
              </button>
          </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[280px] bg-white border-r border-slate-200 flex flex-col shrink-0">
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              {[
                  { id: 'profile', label: 'My Identity', icon: User, desc: 'Access & Profile' },
                  { id: 'images', label: 'Platform Visuals', icon: ImageIcon, desc: 'Site-wide Media Control' },
                  { id: 'agency', label: 'Legal Entity', icon: Building, desc: 'Corporate Records' },
                  { id: 'finance', label: 'Fiscal Setup', icon: Calculator, desc: 'Taxes & IVA' },
              ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`w-full group flex flex-col p-4 rounded-2xl text-left transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-600 hover:bg-slate-50'}`}>
                      <div className="flex items-center gap-3 mb-1">
                          <tab.icon size={18} className={activeTab === tab.id ? 'text-red-500' : 'text-slate-400 group-hover:text-slate-600'} />
                          <span className="text-sm font-bold">{tab.label}</span>
                      </div>
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${activeTab === tab.id ? 'text-slate-400' : 'text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity'}`}>{tab.desc}</span>
                  </button>
              ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-8 md:p-12 bg-slate-50/50 custom-scrollbar">
            <div className="max-w-6xl mx-auto space-y-12 pb-20">
                {activeTab === 'profile' && (
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-50 pb-6 flex items-center gap-3"><User size={24} className="text-red-500" /> Administrative User</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                            <div><label className={labelClasses}>Full Legal Name</label><input className={inputClasses} value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                            <div><label className={labelClasses}>Primary Email Address</label><input className={inputClasses} value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                        </div>
                    </div>
                )}

                {activeTab === 'images' && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex justify-between items-end px-2">
                            <div>
                                <h2 className="text-4xl font-serif font-bold text-slate-900 tracking-tight">Platform Visual Identity.</h2>
                                <p className="text-slate-500 mt-2 font-medium">Coordinate high-impact media across the main portal and all regional operation pages.</p>
                            </div>
                            <button onClick={handleRestoreDefaults} className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-600 transition-colors">
                                <RotateCcw size={14} /> Restore Defaults
                            </button>
                        </div>

                        <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-[10s]"><Globe size={200} /></div>
                             <div className="relative z-10">
                                <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.4em] mb-10 flex items-center gap-3"><div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div> Global Site Entry Assets</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                                    <ImageSlot label="Main Site Hero (Wide)" assetKey="site_hero_bg" aspectRatio="aspect-[21/9]" opacityKey="site_hero_bg_opacity" />
                                    <ImageSlot label="Primary Interaction Media" assetKey="site_hero_secondary" aspectRatio="aspect-[4/3]" />
                                    <ImageSlot label="Careers Section Image" assetKey="site_careers_img" aspectRatio="aspect-[4/3]" />
                                </div>
                             </div>
                        </div>

                        <div className="space-y-8">
                            <RegionalBranding title="Costa del Sol" desc="Media for Marbella, Málaga & Estepona." bgKey="region_sol_bg" bgOpacityKey="region_sol_bg_opacity" cardKey="region_sol_card" portraitKey="region_sol_portrait" icon={Sun} />
                            <RegionalBranding title="Costa Blanca" desc="Media for Alicante, Benidorm & Torrevieja." bgKey="region_blanca_bg" bgOpacityKey="region_blanca_bg_opacity" cardKey="region_blanca_card" portraitKey="region_blanca_portrait" icon={Waves} />
                            <RegionalBranding title="Costa Almería" desc="Media for Mojácar & Almería City." bgKey="region_almeria_bg" bgOpacityKey="region_almeria_bg_opacity" cardKey="region_almeria_card" portraitKey="region_almeria_portrait" icon={Mountain} />
                            <RegionalBranding title="Costa Cálida" desc="Media for Murcia & Mar Menor." bgKey="region_calida_bg" bgOpacityKey="region_calida_bg_opacity" cardKey="region_calida_card" portraitKey="region_calida_portrait" icon={Sparkles} />
                        </div>
                    </div>
                )}
                
                {/* Agency & Finance placeholders for stability */}
                {activeTab === 'agency' && <div className="p-20 text-center font-bold text-slate-400 uppercase tracking-widest text-[10px]">Legal Entity Context Locked</div>}
                {activeTab === 'finance' && <div className="p-20 text-center font-bold text-slate-400 uppercase tracking-widest text-[10px]">Fiscal Layer Initialized</div>}
            </div>
        </main>
      </div>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;