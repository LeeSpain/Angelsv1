
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, ImageIcon, Building, ShieldCheck, Mail, Phone,
    Save, Plus, Trash2, FileUp, Link as LinkIcon, ImageOff,
    Loader2, Calculator, MapPin, UserCircle, Landmark as BankIcon,
    Cpu, RefreshCw, Key, ShieldAlert, Target, Info, CheckCircle2,
    Palette, Moon, Sun, Monitor, Sparkles, RotateCcw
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
  
  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    const settings = await api.settings.get();
    setSiteSettings(settings);
  };

  const handleSaveAll = async () => {
      setIsLoading(true);
      try {
          // Persist choices in Master DB
          await api.settings.save(siteSettings);
          
          // Save locally for instant persistence of dashboard theme
          saveDashboardTheme({
            mode: siteSettings.settings_theme_mode || 'system',
            brandColor: siteSettings.dashboard_brand_color || '#E74C3C'
          });

          // Force broadcast to Layout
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

  const resetBranding = () => {
    setSiteSettings({
        ...siteSettings,
        dashboard_brand_color: '#E74C3C'
    });
    setIsPendingChanges(true);
  };

  const inputClasses = "w-full bg-background border rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all";
  const labelClasses = "text-sm font-medium text-muted-foreground block mb-1.5";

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
        <div className="bg-card border p-6 rounded-xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</label>
                {opacityKey && (
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-muted-foreground">Opacity: {siteSettings[opacityKey] || 100}%</span>
                        <input 
                            type="range" min="0" max="100" 
                            value={siteSettings[opacityKey] || 100} 
                            onChange={(e) => { setSiteSettings({...siteSettings, [opacityKey]: parseInt(e.target.value)}); setIsPendingChanges(true); }}
                            className="w-16 h-1 accent-primary"
                        />
                    </div>
                )}
            </div>
            <div className={`${aspectRatio} w-full bg-muted rounded-lg overflow-hidden relative flex items-center justify-center group border`}>
                {siteSettings[assetKey] ? (
                    <img src={siteSettings[assetKey]} className="w-full h-full object-cover" style={{ opacity: opacityKey ? (siteSettings[opacityKey] / 100) : 1 }} alt={label} />
                ) : <ImageOff className="h-8 w-8 text-muted-foreground/30" />}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <button onClick={() => fileInputRef.current?.click()} className="bg-primary text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm">
                        <FileUp className="h-4 w-4 inline mr-2" /> Update Asset
                    </button>
                </div>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleLocalFileUpload(assetKey, file); }} />
        </div>
    );
  };

  return (
    <DashboardPage 
        title="System Logistics" 
        subtitle="Global Command Center • Infrastructure Management"
        actions={
            <button 
                onClick={handleSaveAll} 
                disabled={isLoading} 
                className={`px-6 py-2 rounded-lg text-sm font-semibold shadow-sm transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 ${isPendingChanges ? 'bg-primary text-white animate-pulse' : 'bg-background border text-foreground hover:bg-muted'}`}
            >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Commit Changes
            </button>
        }
    >
      <div className="flex h-[calc(100vh-180px)] border rounded-xl bg-card shadow-sm overflow-hidden">
        <aside className="w-64 border-r flex flex-col shrink-0">
          <nav className="flex-1 p-2 space-y-1 overflow-y-auto custom-scrollbar">
              <div className="px-3 mb-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest pt-2">Architecture</div>
              {[
                  { id: 'profile', label: 'Identity & Access', icon: UserCircle },
                  { id: 'appearance', label: 'Dashboard Theme', icon: Palette },
                  { id: 'branding', label: 'Visual Assets', icon: ImageIcon },
                  { id: 'agency', label: 'Corporate Registry', icon: Building },
                  { id: 'finance', label: 'Fiscal Setup', icon: Calculator },
                  { id: 'regions', label: 'Regional Logistics', icon: MapPin },
                  { id: 'security', label: 'Security & Integrity', icon: ShieldCheck },
              ].map(tab => (
                  <button 
                    key={tab.id} 
                    onClick={() => setActiveTab(tab.id as any)} 
                    className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg text-sm transition-all ${activeTab === tab.id ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:bg-muted'}`}
                  >
                      <tab.icon className="h-4 w-4" /> {tab.label}
                  </button>
              ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-muted/10">
            <div className="max-w-4xl space-y-6">
                {activeTab === 'profile' && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                        <div className="bg-card border rounded-xl p-6 shadow-sm">
                            <h2 className="text-xl font-bold mb-6">Personal Administrative Profile</h2>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1.5"><label className={labelClasses}>Admin Name</label><input className={inputClasses} value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                                <div className="space-y-1.5"><label className={labelClasses}>Login Email</label><input className={inputClasses} value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'appearance' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-8">
                            <h2 className="text-xl font-bold border-b pb-4">Internal Interface Control</h2>
                            
                            <div className="space-y-4">
                                <label className={labelClasses}>Dashboard Render Mode</label>
                                <div className="grid grid-cols-3 gap-4">
                                    {[
                                        { id: 'light', label: 'Light Mode', icon: Sun, desc: 'High-contrast professional surfaces.' },
                                        { id: 'dark', label: 'Dark Mode', icon: Moon, desc: 'Reduced eye strain for night ops.' },
                                        { id: 'system', label: 'Company Branding', icon: Sparkles, desc: 'Master visual identity (Default).' },
                                    ].map(mode => (
                                        <button
                                            key={mode.id}
                                            onClick={() => { setSiteSettings({...siteSettings, settings_theme_mode: mode.id}); setIsPendingChanges(true); }}
                                            className={`p-5 rounded-2xl border-2 flex flex-col items-center text-center gap-3 transition-all ${siteSettings.settings_theme_mode === mode.id ? 'border-primary bg-primary/5 ring-4 ring-primary/10' : 'border-border hover:bg-muted/50'}`}
                                        >
                                            <mode.icon className={`h-8 w-8 mb-1 ${siteSettings.settings_theme_mode === mode.id ? 'text-primary' : 'text-muted-foreground'}`} />
                                            <span className="text-xs font-black uppercase tracking-widest leading-none">{mode.label}</span>
                                            <p className="text-[10px] text-muted-foreground font-medium leading-tight">{mode.desc}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {siteSettings.settings_theme_mode === 'system' && (
                                <div className="space-y-6 pt-6 border-t animate-in slide-in-from-top-2">
                                    <div className="flex justify-between items-end">
                                        <label className={labelClasses}>Master Branding Token (Primary Color)</label>
                                        <button onClick={resetBranding} className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"><RotateCcw size={10} /> Reset to Angels Red</button>
                                    </div>
                                    <div className="flex gap-6 items-center bg-muted/30 p-6 rounded-2xl border">
                                        <input 
                                            type="color" 
                                            value={siteSettings.dashboard_brand_color || '#E74C3C'} 
                                            onChange={(e) => { setSiteSettings({...siteSettings, dashboard_brand_color: e.target.value}); setIsPendingChanges(true); }}
                                            className="w-16 h-16 rounded-xl border-4 border-white shadow-xl cursor-pointer"
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-bold uppercase tracking-tight mb-1">Company Color Matrix</p>
                                            <p className="text-xs text-muted-foreground font-medium leading-relaxed">This color will be applied as the primary dashboard palette. It does not affect the protected brand logo.</p>
                                            <input 
                                                type="text" 
                                                value={siteSettings.dashboard_brand_color || '#E74C3C'} 
                                                onChange={(e) => { setSiteSettings({...siteSettings, dashboard_brand_color: e.target.value}); setIsPendingChanges(true); }}
                                                className="mt-3 bg-card border rounded px-3 py-1.5 text-xs font-mono font-bold uppercase"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex gap-4">
                            <Info className="h-6 w-6 text-primary shrink-0" />
                            <div className="space-y-1">
                                <p className="text-sm font-bold text-primary">Operational Isolation</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">Dashboard themes are isolated to the administrative suite. Public-facing pages maintain the master corporate branding for SEO and visitor trust consistency.</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'branding' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <ImageAssetControl label="Landing Hero Image" assetKey="site_hero_bg" opacityKey="site_hero_bg_opacity" aspectRatio="aspect-video" />
                            <ImageAssetControl label="Secondary Interaction Image" assetKey="site_hero_secondary" aspectRatio="aspect-square" />
                            <ImageAssetControl label="Emergency Care Pendant" assetKey="product_pendant_img" aspectRatio="aspect-square" />
                            <ImageAssetControl label="Careers Hero Banner" assetKey="site_careers_img" aspectRatio="aspect-video" />
                        </div>
                    </div>
                )}

                {activeTab === 'agency' && (
                    <div className="bg-card border rounded-xl p-6 shadow-sm animate-in fade-in duration-500">
                        <h2 className="text-xl font-bold mb-6">Corporate Dossier</h2>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1.5"><label className={labelClasses}>Legal Name</label><input className={inputClasses} value={siteSettings.agency_name} onChange={e => { setSiteSettings({...siteSettings, agency_name: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="space-y-1.5"><label className={labelClasses}>CIF / NIF</label><input className={inputClasses} value={siteSettings.agency_nif} onChange={e => { setSiteSettings({...siteSettings, agency_nif: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="col-span-2 space-y-1.5"><label className={labelClasses}>Fiscal Address</label><input className={inputClasses} value={siteSettings.agency_address} onChange={e => { setSiteSettings({...siteSettings, agency_address: e.target.value}); setIsPendingChanges(true); }} /></div>
                        </div>
                    </div>
                )}
                
                {activeTab === 'security' && (
                    <div className="space-y-6 animate-in fade-in duration-500">
                        <div className="grid grid-cols-3 gap-4">
                             <SecurityCard icon={Cpu} label="Gemini AI" status="Healthy" color="text-primary" />
                             <SecurityCard icon={Key} label="2FA Protocol" status="Enforced" color="text-status-active" />
                             <SecurityCard icon={ShieldAlert} label="GDPR Log" status="Audited" color="text-status-warning" />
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

const SecurityCard = ({ icon: Icon, label, status, color }: any) => (
    <div className="bg-card border rounded-xl p-4 flex flex-col items-center text-center shadow-sm">
        <Icon className={`h-6 w-6 mb-2 ${color}`} />
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{label}</p>
        <p className="text-sm font-bold">{status}</p>
    </div>
);

export default Settings;
