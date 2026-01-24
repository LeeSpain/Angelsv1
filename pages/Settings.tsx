
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera,
    Image as ImageIcon, Link as LinkIcon, X, FileImage, Globe, SlidersHorizontal,
    ImageOff, RotateCcw
} from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => (
    <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-in slide-in-from-bottom-5 fade-in">
        <CheckCircle2 className="text-emerald-400" size={20} />
        <span className="font-medium text-sm">{message}</span>
    </div>
);

interface SettingsProps {
    user: UserType;
    onUpdateUser: (data: Partial<UserType>) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateUser }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'profile' | 'organization' | 'images' | 'platform'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const heroBgInputRef = useRef<HTMLInputElement>(null);
  const heroSecondaryInputRef = useRef<HTMLInputElement>(null);

  const [siteImages, setSiteImages] = useState({
      heroBg: "",
      heroBgOpacity: 70,
      heroSecondary: ""
  });

  useEffect(() => {
      const load = async () => {
          const settings = await api.settings.get();
          setSiteImages({
              heroBg: settings.site_hero_bg,
              heroBgOpacity: settings.site_hero_bg_opacity,
              heroSecondary: settings.site_hero_secondary
          });
      };
      load();
  }, []);

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveSiteImages = async () => {
      await api.settings.save({
          site_hero_bg: siteImages.heroBg,
          site_hero_bg_opacity: siteImages.heroBgOpacity,
          site_hero_secondary: siteImages.heroSecondary
      });
      showToast('Website visual assets saved. Changes are now permanent.');
  };

  const handleRestoreDefaults = async () => {
      if (window.confirm("Restore system default imagery? Your custom uploads will be cleared.")) {
          await api.settings.reset();
          const settings = await api.settings.get();
          setSiteImages({
              heroBg: settings.site_hero_bg,
              heroBgOpacity: settings.site_hero_bg_opacity,
              heroSecondary: settings.site_hero_secondary
          });
          showToast('System defaults restored.');
      }
  };

  const handleFileUpload = (type: 'heroBg' | 'heroSecondary', e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              if (typeof reader.result === 'string') {
                  setSiteImages(prev => ({ ...prev, [type]: reader.result as string }));
              }
          };
          reader.readAsDataURL(file);
      }
  };

  return (
    <div className="h-full flex flex-col md:flex-row -m-4 md:-m-8 overflow-hidden bg-slate-50">
      <div className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 overflow-y-auto">
          <div className="p-6 border-b border-slate-100">
              <h1 className="text-xl font-bold text-slate-800">Admin Control</h1>
          </div>
          <nav className="p-4 space-y-1">
              {[
                  { id: 'profile', label: 'My Profile', icon: User },
                  { id: 'images', label: 'Site Visuals', icon: ImageIcon },
                  { id: 'organization', label: 'Agency Profile', icon: Building },
                  { id: 'platform', label: 'Finance Config', icon: Sliders },
              ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`w-full flex items-center p-3 rounded-lg text-left transition-all ${activeTab === tab.id ? 'bg-slate-800 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}><tab.icon size={18} className="mr-3" /><span className="text-sm font-semibold">{tab.label}</span></button>
              ))}
          </nav>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10">
          {activeTab === 'images' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">Platform Imagery</h2>
                            <p className="text-sm text-slate-500">Manage branding visuals. These stay as your default until you change them.</p>
                        </div>
                        <button onClick={handleRestoreDefaults} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-400 hover:text-red-600 transition-colors">
                            <RotateCcw size={14} /> Restore Defaults
                        </button>
                      </div>
                      
                      <div className="space-y-12">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                              <div className="lg:col-span-1">
                                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Hero Background</h3>
                                  <p className="text-xs text-slate-500 mb-4">The primary landscape visual for the landing page.</p>
                                  <input type="file" ref={heroBgInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('heroBg', e)} />
                                  <button onClick={() => heroBgInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 border rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-200 transition-all"><Upload size={14} /> Replace File</button>
                                  <div className="mt-6"><label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Overlay Opacity ({siteImages.heroBgOpacity}%)</label><input type="range" min="0" max="100" value={siteImages.heroBgOpacity} onChange={e => setSiteImages({...siteImages, heroBgOpacity: parseInt(e.target.value)})} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600" /></div>
                              </div>
                              <div className="lg:col-span-2"><div className="aspect-video w-full rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden relative shadow-inner">{siteImages.heroBg ? <img src={siteImages.heroBg} style={{ opacity: siteImages.heroBgOpacity / 100 }} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={40} /></div>}</div></div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                              <div className="lg:col-span-1">
                                  <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Lead Nurse Profile</h3>
                                  <p className="text-xs text-slate-500 mb-4">The clinical portrait used in the "Meet our Team" section.</p>
                                  <input type="file" ref={heroSecondaryInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload('heroSecondary', e)} />
                                  <button onClick={() => heroSecondaryInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 border rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-200 transition-all"><Upload size={14} /> Replace File</button>
                              </div>
                              <div className="lg:col-span-2"><div className="aspect-[4/5] w-48 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shadow-md">{siteImages.heroSecondary ? <img src={siteImages.heroSecondary} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageOff size={24} /></div>}</div></div>
                          </div>
                      </div>

                      <div className="mt-12 pt-8 border-t border-slate-100 flex justify-end">
                          <button onClick={handleSaveSiteImages} className="bg-slate-950 text-white px-10 py-4 rounded-2xl font-bold text-xs uppercase tracking-[0.2em] hover:bg-rose-600 transition-all shadow-2xl active:scale-95 flex items-center gap-3"><Save size={18} /> Lock in Imagery</button>
                      </div>
                  </div>
              </div>
          )}
      </div>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;
