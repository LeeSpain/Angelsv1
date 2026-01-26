
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw, MapPin, BadgeCheck, ShieldCheck, Mail, Phone, Hash,
    Briefcase, Calendar, Calculator, Sparkles, Database, HeartHandshake, ChevronRight,
    Loader2, Landmark, Receipt, Percent, FileText, Scale, Eye, Gavel, Sun, Waves, Mountain,
    Compass,
    UserCircle, Landmark as BankIcon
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
  const [activeTab, setActiveTab] = useState<'profile' | 'agency' | 'branding' | 'finance'>('profile');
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

  const ImageSlot = ({ label, assetKey, aspectRatio }: any) => (
    <div className="space-y-4">
        <div className="flex justify-between items-end px-1">
            <label className={labelClasses}>{label}</label>
            <button className="text-[9px] font-black text-red-600 uppercase tracking-widest hover:underline">Replace Vector</button>
        </div>
        <div className={`${aspectRatio} w-full bg-slate-100 rounded-3xl border-2 border-slate-100 overflow-hidden relative shadow-inner group cursor-pointer`}>
            {siteSettings[assetKey] ? (
                <img src={siteSettings[assetKey]} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2"><ImageOff size={24} /><span className="text-[8px] font-black uppercase">Asset Missing</span></div>
            )}
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera className="text-white" size={32} />
            </div>
        </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col -m-4 md:-m-8 bg-slate-50 overflow-hidden font-sans">
      <div className="bg-white border-b border-slate-200 px-6 py-5 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 z-30 shadow-sm">
          <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">System Logistics</h1>
              <div className="flex items-center gap-6 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center">
                      <Compass size={12} className="mr-1.5 text-red-500" /> 
                      Global Command Center • Admin Parameters
                  </span>
              </div>
          </div>
          <button onClick={handleSaveAll} disabled={isLoading} className={`px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center ${isPendingChanges ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-950 text-white'}`}>
              {isLoading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />} 
              Commit Changes
          </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-[300px] bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-xl z-10">
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              {[
                  { id: 'profile', label: 'Identity', icon: User, desc: 'Personal Access' },
                  { id: 'branding', label: 'Branding', icon: ImageIcon, desc: 'Visual Identity' },
                  { id: 'agency', label: 'Legal Entity', icon: Building, desc: 'Corporate Records' },
                  { id: 'finance', label: 'Fiscal Setup', icon: Calculator, desc: 'IVA & Banking' },
              ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`w-full group flex flex-col p-5 rounded-[2rem] text-left transition-all border-2 ${activeTab === tab.id ? 'bg-slate-900 border-slate-900 text-white shadow-2xl' : 'bg-white text-slate-600 border-white hover:bg-slate-50 hover:border-slate-100'}`}>
                      <div className="flex items-center gap-3 mb-1">
                          <tab.icon size={18} className={activeTab === tab.id ? 'text-red-500' : 'text-slate-400'} />
                          <span className="text-sm font-black uppercase tracking-widest">{tab.label}</span>
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{tab.desc}</span>
                  </button>
              ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto p-12 bg-slate-50/50 custom-scrollbar">
            <div className="max-w-5xl mx-auto space-y-12 pb-24">
                {activeTab === 'profile' && (
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                        <h2 className="text-2xl font-black text-slate-900 mb-10 border-b border-slate-50 pb-6 uppercase tracking-tighter">Personal Administrative Profile</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div><label className={labelClasses}>Legal Name</label><input className={inputClasses} value={user.name} onChange={e => { onUpdateUser({ name: e.target.value }); setIsPendingChanges(true); }} /></div>
                            <div><label className={labelClasses}>Primary Contact Email</label><input className={inputClasses} value={user.email} onChange={e => { onUpdateUser({ email: e.target.value }); setIsPendingChanges(true); }} /></div>
                        </div>
                    </div>
                )}

                {activeTab === 'branding' && (
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2">
                         <h2 className="text-2xl font-black text-slate-900 mb-10 border-b border-slate-50 pb-6 uppercase tracking-tighter">Visual Identity Assets</h2>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <ImageSlot label="Main Site Hero" assetKey="site_hero_bg" aspectRatio="aspect-video" />
                            <ImageSlot label="Portal Logo Vector" assetKey="site_hero_secondary" aspectRatio="aspect-square" />
                         </div>
                    </div>
                )}

                {activeTab === 'agency' && (
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 space-y-10">
                        <h2 className="text-2xl font-black text-slate-900 border-b border-slate-50 pb-6 uppercase tracking-tighter">Corporate Dossier</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div><label className={labelClasses}>Full Agency Name</label><input className={inputClasses} value={siteSettings.agency_name} onChange={e => { setSiteSettings({...siteSettings, agency_name: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div><label className={labelClasses}>Tax Identity (NIF/CIF)</label><input className={inputClasses} value={siteSettings.agency_nif} onChange={e => { setSiteSettings({...siteSettings, agency_nif: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div className="md:col-span-2"><label className={labelClasses}>Legal Registered Address</label><input className={inputClasses} value={siteSettings.agency_address} onChange={e => { setSiteSettings({...siteSettings, agency_address: e.target.value}); setIsPendingChanges(true); }} /></div>
                        </div>
                    </div>
                )}

                {activeTab === 'finance' && (
                    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2">
                        <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm grid grid-cols-2 gap-10">
                            <div><label className={labelClasses}>Default IVA (%)</label><input type="number" className={inputClasses} value={siteSettings.default_iva} onChange={e => { setSiteSettings({...siteSettings, default_iva: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div><label className={labelClasses}>Default IRPF (%)</label><input type="number" className={inputClasses} value={siteSettings.default_irpf} onChange={e => { setSiteSettings({...siteSettings, default_irpf: e.target.value}); setIsPendingChanges(true); }} /></div>
                            <div><label className={labelClasses}>Invoice Serial Prefix</label><input className={inputClasses} value={siteSettings.invoice_prefix} onChange={e => { setSiteSettings({...siteSettings, invoice_prefix: e.target.value}); setIsPendingChanges(true); }} /></div>
                        </div>
                        <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden group">
                             <div className="absolute top-0 right-0 p-8 opacity-10"><BankIcon size={140} /></div>
                             <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-8">Settlement Account</h4>
                             <div className="grid grid-cols-2 gap-10">
                                <div><label className="text-[9px] font-black text-slate-500 uppercase block mb-1">IBAN String</label><input className="bg-white/5 border border-white/10 rounded-xl p-4 w-full outline-none focus:border-red-500 font-mono" value="ES91 XXXX XXXX XXXX XXXX" /></div>
                                <div><label className="text-[9px] font-black text-slate-500 uppercase block mb-1">SWIFT / BIC</label><input className="bg-white/5 border border-white/10 rounded-xl p-4 w-full outline-none focus:border-red-500 font-mono" value="XXXXESMM" /></div>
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
