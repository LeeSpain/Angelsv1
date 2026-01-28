
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, ImageIcon, Building, ShieldCheck, Mail, Phone,
    Save, Plus, Trash2, FileUp, Link as LinkIcon, ImageOff,
    Loader2, Calculator, MapPin, UserCircle, Landmark as BankIcon,
    Cpu, RefreshCw, Key, ShieldAlert, Target, Info, CheckCircle2,
    // Fix: Added missing Star icon import
    Palette, Moon, Sun, Monitor, Sparkles, RotateCcw, ChevronDown, ChevronUp, Star
} from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import DashboardPage from '../components/dashboard/DashboardPage';
import { DashboardThemeMode, saveDashboardTheme, loadDashboardTheme } from '../lib/theme';

const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => (
    <div className="fixed bottom-10 right-10 bg-slate-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 z-[100] animate-in slide-in-from-right-10 fade-in border border-white/10">
        <div className="w-8 h-8 bg-status-active rounded-lg flex items-center justify-center">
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
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'branding' | 'agency' | 'finance' | 'regions' | 'security'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPendingChanges, setIsPendingChanges] = useState(false);
  
  const [siteSettings, setSiteSettings] = useState<any>({});
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['brand', 'landing', 'regions']));

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    const settings = await api.settings.get();
    setSiteSettings(settings);
  };

  const toggleSection = (id: string) => {
    setExpandedSections(prev => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
    });
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          await api.settings.save(siteSettings);
          saveDashboardTheme({
            mode: siteSettings.settings_theme_mode || 'system',
            brandColor: siteSettings.dashboard_brand_color || '#E74C3C'
          });
          window.dispatchEvent(new CustomEvent('site-settings-changed', { detail: siteSettings }));
          setToastMessage('System Architecture Synchronized.');
          setIsPendingChanges(false);
          setTimeout(() => setToastMessage(null), 3000);
      } catch (e: any) {
          alert("Synchronization Error.");
      } finally {
          setIsLoading(false);
      }
  };

  const handleLocalFileUpload = (key: string, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result as string;
        setSiteSettings(prev => ({ ...prev, [key]: base64String }));
        setIsPendingChanges(true);
    };
    reader.readAsDataURL(file);
  };

  const ImageAssetControl = ({ label, assetKey, opacityKey, aspectRatio, desc }: { label: string, assetKey: string, opacityKey?: string, aspectRatio: string, desc?: string }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const hasData = !!siteSettings[assetKey];
    
    return (
        <div className="bg-card border p-6 rounded-[2rem] space-y-4 shadow-sm hover:shadow-md transition-all group border-slate-200">
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block">{label}</label>
                    {desc && <p className="text-[10px] text-slate-500 font-medium leading-none">{desc}</p>}
                </div>
                {opacityKey && hasData && (
                    <div className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-lg border">
                        <span className="text-[8px] font-black text-slate-500 uppercase">Alpha: {siteSettings[opacityKey] || 100}%</span>
                        <input 
                            type="range" min="0" max="100" 
                            value={siteSettings[opacityKey] || 100} 
                            onChange={(e) => { setSiteSettings({...siteSettings, [opacityKey]: parseInt(e.target.value)}); setIsPendingChanges(true); }}
                            className="w-12 h-1 accent-primary"
                        />
                    </div>
                )}
            </div>
            
            {/* Transparency Grid Background for PNGs */}
            <div 
                className={`${aspectRatio} w-full rounded-2xl overflow-hidden relative flex items-center justify-center group border border-slate-100 bg-white`}
                style={{
                    backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
                    backgroundSize: '10px 10px'
                }}
            >
                {siteSettings[assetKey] ? (
                    <img 
                        src={siteSettings[assetKey]} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        style={{ opacity: opacityKey ? (siteSettings[opacityKey] / 100) : 1 }} 
                        alt={label} 
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 opacity-20">
                        <ImageOff className="h-8 w-8 text-slate-400" />
                        <span className="text-[9px] font-black uppercase tracking-widest">No Asset Loaded</span>
                    </div>
                )}
                
                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <button onClick={() => fileInputRef.current?.click()} className="bg-white text-slate-900 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 active:scale-95 transition-all">
                        <FileUp className="h-4 w-4" /> Inject New Asset
                    </button>
                </div>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleLocalFileUpload(assetKey, file); }} />
        </div>
    );
  };

  const SectionHeader = ({ id, label, icon: Icon }: { id: string, label: string, icon: any }) => (
    <button 
        onClick={() => toggleSection(id)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 border rounded-2xl mb-4 group hover:bg-white transition-all"
    >
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                <Icon size={16} />
            </div>
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-600">{label}</h3>
        </div>
        {expandedSections.has(id) ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
    </button>
  );

  return (
    <DashboardPage 
        title="System Logistics" 
        subtitle="Global Command Center • Infrastructure Management"
        actions={
            <button 
                onClick={handleSaveAll} 
                disabled={isLoading} 
                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center gap-3 ${isPendingChanges ? 'bg-primary text-white animate-pulse' : 'bg-white border text-slate-400 hover:text-slate-900'}`}
            >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Synchronize Pattern
            </button>
        }
    >
      <div className="flex h-[calc(100vh-180px)] border rounded-[2rem] bg-card shadow-2xl overflow-hidden relative">
        <aside className="w-64 border-r flex flex-col shrink-0 bg-slate-50/50">
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
              <div className="px-3 mb-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] pt-4">Neural Architecture</div>
              {[
                  { id: 'profile', label: 'Identity & Access', icon: UserCircle },
                  { id: 'appearance', label: 'Theme Context', icon: Palette },
                  { id: 'branding', label: 'Visual Assets', icon: ImageIcon },
                  { id: 'agency', label: 'Corporate Dossier', icon: Building },
                  { id: 'finance', label: 'Fiscal Setup', icon: Calculator },
                  { id: 'security', label: 'Security & Integrity', icon: ShieldCheck },
              ].map(tab => (
                  <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as any)} 
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-white text-primary shadow-lg shadow-primary/5 border border-primary/10' : 'text-slate-400 hover:bg-white hover:text-slate-900'}`}
                  >
                      <tab.icon className="h-4 w-4" /> {tab.label}
                  </button>
              ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
            <div className="max-w-5xl mx-auto space-y-10 pb-20">
                {activeTab === 'branding' && (
                    <div className="space-y-12 animate-in fade-in duration-500">
                        <div className="flex justify-between items-end border-b border-slate-100 pb-8">
                            <div className="space-y-1">
                                <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none">Visual Asset Hub</h2>
                                <p className="text-slate-500 text-sm font-medium">Inject custom clinical and regional imagery into the platform matrix.</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => api.settings.reset().then(loadSettings)} className="text-[10px] font-black text-slate-400 uppercase hover:text-red-600 transition-colors flex items-center gap-2"><RefreshCw size={12} /> Reset to System Defaults</button>
                            </div>
                        </div>

                        {/* CATEGORY: GLOBAL BRAND */}
                        <div className="space-y-6">
                            <SectionHeader id="brand" label="Master Corporate Branding" icon={Award} />
                            {expandedSections.has('brand') && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                                    <ImageAssetControl label="Official Logo (Transparent)" assetKey="brand_logo_transparent" aspectRatio="aspect-video" desc="High-res PNG with transparency for headers." />
                                    <ImageAssetControl label="Login Backdrop" assetKey="site_login_bg" aspectRatio="aspect-video" desc="Atmospheric clinical imagery for portal access." />
                                </div>
                            )}
                        </div>

                        {/* CATEGORY: LANDING PAGE */}
                        <div className="space-y-6">
                            <SectionHeader id="landing" label="Public Landing Assets" icon={Sparkles} />
                            {expandedSections.has('landing') && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                                    <ImageAssetControl label="Primary Hero" assetKey="site_hero_bg" opacityKey="site_hero_bg_opacity" aspectRatio="aspect-video" desc="Main visual for landing section ingress." />
                                    <ImageAssetControl label="Interaction Evidence" assetKey="site_hero_secondary" aspectRatio="aspect-square" desc="Close-up clinical care or family support image." />
                                    <ImageAssetControl label="Emergency Hardware" assetKey="product_pendant_img" aspectRatio="aspect-square" desc="Official Angels SOS pendant product image." />
                                    <ImageAssetControl label="Careers Banner" assetKey="site_careers_img" aspectRatio="aspect-video" desc="Team recruitment and clinical community banner." />
                                </div>
                            )}
                        </div>

                        {/* CATEGORY: REGIONAL HUBS */}
                        <div className="space-y-6">
                            <SectionHeader id="regions" label="Regional Hub Visuals" icon={MapPin} />
                            {expandedSections.has('regions') && (
                                <div className="space-y-12">
                                    <div className="bg-slate-50 p-8 rounded-[3rem] space-y-6">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Costa del Sol Hub</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <ImageAssetControl label="Hub BG" assetKey="region_sol_bg" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Hero Card" assetKey="region_sol_card" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Lead Portrait" assetKey="region_sol_portrait" aspectRatio="aspect-square" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-8 rounded-[3rem] space-y-6">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Costa Blanca Hub</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <ImageAssetControl label="Hub BG" assetKey="region_blanca_bg" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Hero Card" assetKey="region_blanca_card" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Lead Portrait" assetKey="region_blanca_portrait" aspectRatio="aspect-square" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-8 rounded-[3rem] space-y-6">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Costa Almeria Hub</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <ImageAssetControl label="Hub BG" assetKey="region_almeria_bg" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Hero Card" assetKey="region_almeria_card" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Lead Portrait" assetKey="region_almeria_portrait" aspectRatio="aspect-square" />
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-8 rounded-[3rem] space-y-6">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Costa Calida Hub</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <ImageAssetControl label="Hub BG" assetKey="region_calida_bg" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Hero Card" assetKey="region_calida_card" aspectRatio="aspect-square" />
                                            <ImageAssetControl label="Lead Portrait" assetKey="region_calida_portrait" aspectRatio="aspect-square" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                
                {/* ... other tabs ... */}
                {activeTab === 'profile' && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                        <div className="bg-card border rounded-xl p-6 shadow-sm border-slate-200">
                            <h2 className="text-xl font-bold mb-6">Personal Administrative Profile</h2>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Admin Name</label><input className="w-full bg-slate-50 border rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 outline-none transition-all" value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                                <div className="space-y-1.5"><label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Login Email</label><input className="w-full bg-slate-50 border rounded-xl p-3 text-sm font-bold focus:ring-4 focus:ring-primary/5 outline-none transition-all" value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'appearance' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="bg-card border rounded-[2.5rem] p-10 shadow-sm space-y-8 border-slate-200">
                            <h2 className="text-xl font-bold border-b pb-4">Internal Interface Control</h2>
                            <div className="grid grid-cols-3 gap-6">
                                {[
                                    { id: 'light', label: 'Light Mode', icon: Sun, desc: 'Professional clarity.' },
                                    { id: 'dark', label: 'Dark Mode', icon: Moon, desc: 'Reduced eye strain.' },
                                    { id: 'system', label: 'Company Brand', icon: Sparkles, desc: 'Dynamic identity.' },
                                ].map(mode => (
                                    <button
                                        key={mode.id}
                                        onClick={() => { setSiteSettings({...siteSettings, settings_theme_mode: mode.id}); setIsPendingChanges(true); }}
                                        className={`p-6 rounded-[2rem] border-2 flex flex-col items-center text-center gap-4 transition-all ${siteSettings.settings_theme_mode === mode.id ? 'border-primary bg-primary/5 ring-8 ring-primary/5 shadow-xl' : 'border-slate-100 hover:bg-slate-50'}`}
                                    >
                                        <mode.icon className={`h-8 w-8 ${siteSettings.settings_theme_mode === mode.id ? 'text-primary' : 'text-slate-300'}`} />
                                        <span className="text-[10px] font-black uppercase tracking-widest leading-none">{mode.label}</span>
                                    </button>
                                ))}
                            </div>

                            {siteSettings.settings_theme_mode === 'system' && (
                                <div className="pt-10 border-t border-slate-100 space-y-8 animate-in slide-in-from-top-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Master Brand Color Token</label>
                                    <div className="flex gap-10 items-center bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                                        <input 
                                            type="color" 
                                            value={siteSettings.dashboard_brand_color || '#E74C3C'} 
                                            onChange={(e) => { setSiteSettings({...siteSettings, dashboard_brand_color: e.target.value}); setIsPendingChanges(true); }}
                                            className="w-20 h-20 rounded-[1.5rem] border-4 border-white shadow-2xl cursor-pointer shrink-0"
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-black uppercase tracking-tight text-slate-800 mb-1">Regional Color Mapping</p>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-sm">This color propagates as the primary accent across the administrative dashboard context. Default is Angels Red.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
      </div>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </DashboardPage>
  );
};

// Fix: Award component now correctly uses the imported Star icon
const Award = ({ size }: { size: number }) => <Star size={size} />;

export default Settings;
