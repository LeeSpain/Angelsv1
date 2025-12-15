
import React, { useState, useEffect, useRef } from 'react';
import { 
    User, Bell, Lock, Save, Building, Shield, 
    CreditCard, Users, Sliders, Smartphone,
    History, LogOut, CheckCircle2, Plus, Trash2, Upload, AlertCircle, Camera
} from 'lucide-react';
import Modal from '../components/Modal';
import { User as UserType } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

// Simple Toast Notification Component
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
  const [activeTab, setActiveTab] = useState<'profile' | 'organization' | 'team' | 'platform' | 'security'>('profile');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- STATE: Profile ---
  // Initialize from global user prop
  const [profile, setProfile] = useState({
      firstName: user.name.split(' ')[0] || '',
      lastName: user.name.split(' ').slice(1).join(' ') || '',
      email: user.email,
      phone: '+34 600 123 456',
      avatarUrl: user.avatarUrl || ''
  });

  // Sync state if user prop changes
  useEffect(() => {
      setProfile({
          firstName: user.name.split(' ')[0] || '',
          lastName: user.name.split(' ').slice(1).join(' ') || '',
          email: user.email,
          phone: '+34 600 123 456',
          avatarUrl: user.avatarUrl || ''
      });
  }, [user]);

  // --- STATE: Organization ---
  const [org, setOrg] = useState({
      name: 'Angels Nursing Care S.L.',
      cif: 'B-93215678',
      address: 'Calle Real 45, Marbella, 29601',
      email: 'billing@angelsnursing.es',
      phone: '+34 952 000 000',
      website: 'www.angelsnursing.es'
  });

  // --- STATE: Team ---
  const [teamMembers, setTeamMembers] = useState([
      { id: 1, name: 'Dr. Sarah Connor', email: 'admin@angelsnursing.es', role: 'Super Admin', status: 'Active', lastActive: 'Now' },
      { id: 2, name: 'James Rodriguez', email: 'james.r@angelsnursing.es', role: 'Scheduler', status: 'Active', lastActive: '2h ago' },
      { id: 3, name: 'Emily Blunt', email: 'emily.b@angelsnursing.es', role: 'Billing Manager', status: 'Away', lastActive: '1d ago' },
  ]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'Scheduler' });

  // --- STATE: Platform Config (Rates) ---
  const [rates, setRates] = useState(() => {
      const saved = localStorage.getItem('platform_rates');
      return saved ? JSON.parse(saved) : [
        { id: 1, service: 'Visit', region: 'Costa del Sol', rate: 25.00 },
        { id: 2, service: 'Night Shift', region: 'Costa del Sol', rate: 150.00 },
        { id: 3, service: 'Live-in', region: 'Costa del Sol', rate: 180.00 },
        { id: 4, service: 'Nursing Procedure', region: 'All Regions', rate: 45.00 },
      ];
  });

  // --- ACTIONS ---
  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveProfile = () => {
      const fullName = `${profile.firstName} ${profile.lastName}`.trim();
      // Persist changes to Global App State (which persists to localStorage)
      onUpdateUser({ 
          name: fullName, 
          email: profile.email,
          avatarUrl: profile.avatarUrl 
      });
      showToast('Personal profile updated successfully.');
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 500 * 1024) { // 500KB Limit for LocalStorage safety
              alert("Image is too large. Please use an image under 500KB.");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              if (typeof reader.result === 'string') {
                  setProfile(prev => ({ ...prev, avatarUrl: reader.result as string }));
              }
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSaveOrg = () => showToast('Organization details saved.');
  
  const handleSavePlatformConfig = () => {
      localStorage.setItem('platform_rates', JSON.stringify(rates));
      showToast('Rate cards and platform rules saved.');
  }
  
  const handleInviteUser = (e: React.FormEvent) => {
      e.preventDefault();
      setTeamMembers([...teamMembers, {
          id: Date.now(),
          name: newMember.name,
          email: newMember.email,
          role: newMember.role,
          status: 'Pending',
          lastActive: '-'
      }]);
      setIsInviteModalOpen(false);
      setNewMember({ name: '', email: '', role: 'Scheduler' });
      showToast(`Invitation sent to ${newMember.email}`);
  };

  const handleUpdateRate = (id: number, field: string, value: any) => {
      setRates(rates.map(r => r.id === id ? { ...r, [field]: value } : r));
  }

  const handleDeleteRate = (id: number) => {
      setRates(rates.filter(r => r.id !== id));
  };

  const handleAddRate = () => {
      setRates([...rates, { id: Date.now(), service: 'New Service', region: 'All Regions', rate: 0 }]);
  }

  return (
    <div className="h-full flex flex-col md:flex-row -m-4 md:-m-8 overflow-hidden bg-slate-50">
      
      {/* Settings Navigation Sidebar */}
      <div className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 overflow-y-auto z-10">
          <div className="p-6 border-b border-slate-100">
              <h1 className="text-xl font-bold text-slate-800">{t('settings.title')}</h1>
              <p className="text-xs text-slate-500 mt-1">{t('settings.subtitle')}</p>
          </div>
          <nav className="p-4 space-y-1">
              {[
                  { id: 'profile', label: t('settings.tab.profile'), icon: User, desc: 'Personal details' },
                  { id: 'organization', label: t('settings.tab.org'), icon: Building, desc: 'Legal entity & branding' },
                  { id: 'team', label: t('settings.tab.team'), icon: Users, desc: 'Roles & permissions' },
                  { id: 'platform', label: t('settings.tab.platform'), icon: Sliders, desc: 'Rates & rules' },
                  { id: 'security', label: 'Security', icon: Shield, desc: '2FA & Audit' },
              ].map(tab => (
                  <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center p-3 rounded-lg text-left transition-all ${
                          activeTab === tab.id 
                          ? 'bg-slate-800 text-white shadow-md' 
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                  >
                      <div className={`p-2 rounded-md mr-3 ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-200'}`}>
                          <tab.icon size={18} />
                      </div>
                      <div>
                          <div className="text-sm font-semibold">{tab.label}</div>
                          <div className={`text-[10px] ${activeTab === tab.id ? 'text-slate-300' : 'text-slate-400'}`}>{tab.desc}</div>
                      </div>
                  </button>
              ))}
          </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-4xl mx-auto space-y-6">
              
              {/* --- PROFILE SETTINGS --- */}
              {activeTab === 'profile' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                           <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                              <User className="mr-2 text-red-600" size={20} /> Personal Information
                          </h2>
                          <div className="flex flex-col md:flex-row gap-8">
                              <div className="flex flex-col items-center">
                                  <div 
                                    className="w-28 h-28 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4 border-4 border-white shadow-lg relative group cursor-pointer overflow-hidden"
                                    onClick={() => fileInputRef.current?.click()}
                                  >
                                      {profile.avatarUrl ? (
                                          <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                      ) : (
                                          <User size={48} />
                                      )}
                                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Camera className="text-white" size={24} />
                                      </div>
                                  </div>
                                  <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={handleAvatarUpload}
                                  />
                                  <div className="text-center">
                                      <p className="text-sm text-slate-700 font-bold">{user.name}</p>
                                      <p className="text-xs text-slate-400 capitalize">{user.role.replace('_', ' ')}</p>
                                  </div>
                              </div>
                              <div className="flex-1 space-y-4">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">First Name</label>
                                          <input 
                                            type="text" 
                                            value={profile.firstName} 
                                            onChange={e => setProfile({...profile, firstName: e.target.value})}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all" 
                                          />
                                      </div>
                                      <div>
                                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Last Name</label>
                                          <input 
                                            type="text" 
                                            value={profile.lastName} 
                                            onChange={e => setProfile({...profile, lastName: e.target.value})}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all" 
                                          />
                                      </div>
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                                      <input 
                                        type="email" 
                                        value={profile.email} 
                                        onChange={e => setProfile({...profile, email: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all" 
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                                      <input 
                                        type="tel" 
                                        value={profile.phone} 
                                        onChange={e => setProfile({...profile, phone: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 outline-none transition-all" 
                                      />
                                  </div>
                              </div>
                          </div>
                          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                              <button onClick={handleSaveProfile} className="bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-red-700 flex items-center shadow-sm transition-colors">
                                  <Save size={16} className="mr-2" /> {t('settings.save')}
                              </button>
                          </div>
                      </div>

                      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                              <Bell className="mr-2 text-orange-500" size={20} /> Notification Preferences
                          </h2>
                          <div className="space-y-4">
                              {[
                                  { label: 'Daily Shift Summary', desc: 'Receive an email every morning with the day\'s roster.' },
                                  { label: 'Critical Incident Alerts', desc: 'Immediate notification for high-severity incidents.' },
                                  { label: 'Billing Updates', desc: 'Weekly financial performance digest.' }
                              ].map((item, i) => (
                                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                                      <div>
                                          <div className="text-sm font-bold text-slate-800">{item.label}</div>
                                          <div className="text-xs text-slate-500">{item.desc}</div>
                                      </div>
                                      <label className="relative inline-flex items-center cursor-pointer">
                                          <input type="checkbox" defaultChecked className="sr-only peer" />
                                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                                      </label>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>
              )}

              {/* --- ORGANIZATION SETTINGS --- */}
              {activeTab === 'organization' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                       <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex justify-between items-center mb-6">
                              <h2 className="text-lg font-bold text-slate-800 flex items-center">
                                  <Building className="mr-2 text-blue-600" size={20} /> Company Details
                              </h2>
                              <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold flex items-center">
                                  <CheckCircle2 size={12} className="mr-1" /> Verified Entity
                              </span>
                          </div>
                          
                          <div className="flex flex-col md:flex-row gap-8 mb-6">
                              {/* Logo Upload Mock */}
                              <div className="w-full md:w-48 shrink-0">
                                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Company Logo</label>
                                  <div className="w-full aspect-video bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer group">
                                      <Upload size={24} className="mb-2 group-hover:text-blue-500" />
                                      <span className="text-xs group-hover:text-blue-600">Upload SVG/PNG</span>
                                  </div>
                              </div>

                              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="col-span-full">
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Legal Name</label>
                                      <input 
                                        type="text" 
                                        value={org.name}
                                        onChange={e => setOrg({...org, name: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">CIF (Tax ID)</label>
                                      <input 
                                        type="text" 
                                        value={org.cif}
                                        onChange={e => setOrg({...org, cif: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website</label>
                                      <input 
                                        type="text" 
                                        value={org.website}
                                        onChange={e => setOrg({...org, website: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                                  <div className="col-span-full">
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Registered Address</label>
                                      <input 
                                        type="text" 
                                        value={org.address}
                                        onChange={e => setOrg({...org, address: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Billing Email</label>
                                      <input 
                                        type="email" 
                                        value={org.email}
                                        onChange={e => setOrg({...org, email: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                                      <input 
                                        type="tel" 
                                        value={org.phone}
                                        onChange={e => setOrg({...org, phone: e.target.value})}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                                      />
                                  </div>
                              </div>
                          </div>
                          
                          <div className="p-4 bg-blue-50 rounded-lg text-xs text-blue-800 border border-blue-100 flex items-start">
                              <AlertCircle size={16} className="mr-2 shrink-0 mt-0.5" />
                              These details will appear on all generated invoices (Facturas) and official compliance reports. Ensure they match your Registro Mercantil filing exactly.
                          </div>
                          
                          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                              <button onClick={handleSaveOrg} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center shadow-sm transition-colors">
                                  <Save size={16} className="mr-2" /> {t('settings.save')}
                              </button>
                          </div>
                      </div>
                  </div>
              )}

              {/* --- TEAM ACCESS --- */}
              {activeTab === 'team' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                              <div>
                                  <h2 className="text-lg font-bold text-slate-800">Team Members</h2>
                                  <p className="text-xs text-slate-500">Manage access to the admin dashboard</p>
                              </div>
                              <button 
                                onClick={() => setIsInviteModalOpen(true)}
                                className="bg-slate-800 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-700 flex items-center shadow-sm"
                              >
                                  <Plus size={16} className="mr-2" /> Invite User
                              </button>
                          </div>
                          <div className="overflow-x-auto">
                              <table className="w-full text-left text-sm">
                                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                      <tr>
                                          <th className="px-6 py-3 font-medium">User</th>
                                          <th className="px-6 py-3 font-medium">Role</th>
                                          <th className="px-6 py-3 font-medium">Status</th>
                                          <th className="px-6 py-3 font-medium">Last Active</th>
                                          <th className="px-6 py-3 font-medium text-right">Actions</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                      {teamMembers.map(member => (
                                          <tr key={member.id} className="hover:bg-slate-50">
                                              <td className="px-6 py-4">
                                                  <div className="font-bold text-slate-900">{member.name}</div>
                                                  <div className="text-xs text-slate-500">{member.email}</div>
                                              </td>
                                              <td className="px-6 py-4">
                                                  <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-medium border border-slate-200">
                                                      {member.role}
                                                  </span>
                                              </td>
                                              <td className="px-6 py-4">
                                                  <span className={`flex items-center text-xs font-bold ${member.status === 'Active' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                      <span className={`w-2 h-2 rounded-full mr-2 ${member.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                      {member.status}
                                                  </span>
                                              </td>
                                              <td className="px-6 py-4 text-slate-500 text-xs">{member.lastActive}</td>
                                              <td className="px-6 py-4 text-right">
                                                  <button className="text-slate-400 hover:text-red-600 text-xs font-medium">Revoke</button>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  </div>
              )}

              {/* --- PLATFORM CONFIG --- */}
              {activeTab === 'platform' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                      
                      {/* Rate Cards */}
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                              <div>
                                  <h2 className="text-lg font-bold text-slate-800">Service Rate Cards</h2>
                                  <p className="text-xs text-slate-500">Standard pricing for billing automation</p>
                              </div>
                              <button onClick={handleAddRate} className="text-xs bg-white border border-slate-300 px-3 py-1.5 rounded hover:bg-slate-50 text-slate-700 font-medium">
                                  + Add Rate
                              </button>
                          </div>
                          <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                                  <tr>
                                      <th className="px-6 py-3 font-medium">Service Type</th>
                                      <th className="px-6 py-3 font-medium">Region</th>
                                      <th className="px-6 py-3 font-medium">Standard Rate (€)</th>
                                      <th className="px-6 py-3 font-medium text-right">Action</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {rates.map(rate => (
                                      <tr key={rate.id} className="hover:bg-slate-50">
                                          <td className="px-6 py-3 font-medium text-slate-800">
                                              <input 
                                                type="text" 
                                                value={rate.service} 
                                                onChange={(e) => handleUpdateRate(rate.id, 'service', e.target.value)}
                                                className="bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none w-full"
                                              />
                                          </td>
                                          <td className="px-6 py-3 text-slate-600">
                                              <select 
                                                value={rate.region} 
                                                onChange={(e) => handleUpdateRate(rate.id, 'region', e.target.value)}
                                                className="bg-transparent outline-none"
                                              >
                                                  <option value="All Regions">All Regions</option>
                                                  <option value="Costa del Sol">Costa del Sol</option>
                                                  <option value="Costa Blanca">Costa Blanca</option>
                                              </select>
                                          </td>
                                          <td className="px-6 py-3 font-mono font-bold text-slate-900">
                                               <input 
                                                type="number" 
                                                value={rate.rate} 
                                                onChange={(e) => handleUpdateRate(rate.id, 'rate', parseFloat(e.target.value))}
                                                className="bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none w-24"
                                              />
                                          </td>
                                          <td className="px-6 py-3 text-right">
                                              <button onClick={() => handleDeleteRate(rate.id)} className="text-slate-400 hover:text-red-600">
                                                  <Trash2 size={16} />
                                              </button>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Financial Defaults */}
                          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                              <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                                  <CreditCard size={18} className="mr-2 text-purple-600" /> Financial Settings
                              </h3>
                              <div className="space-y-4">
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Invoice Series Prefix</label>
                                      <div className="flex gap-2">
                                          <input type="text" defaultValue="ANC-" className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                                          <input type="text" defaultValue="2024" className="w-20 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-slate-50" disabled />
                                      </div>
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Default IVA Rate (%)</label>
                                      <input type="number" defaultValue="21" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Default Due Date (Days)</label>
                                      <input type="number" defaultValue="30" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                                  </div>
                              </div>
                          </div>

                          {/* Operational Rules */}
                          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                              <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                                  <Sliders size={18} className="mr-2 text-indigo-600" /> Operational Rules
                              </h3>
                              <div className="space-y-4">
                                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                                      <div>
                                          <div className="text-sm font-bold text-slate-700">Max Shift Length</div>
                                          <div className="text-xs text-slate-500">Alert if exceeded</div>
                                      </div>
                                      <div className="flex items-center">
                                          <input type="number" defaultValue="12" className="w-12 px-1 py-1 text-center rounded border border-slate-300 text-sm mr-2" />
                                          <span className="text-xs text-slate-500">hours</span>
                                      </div>
                                  </div>
                                  <div className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                                      <div>
                                          <div className="text-sm font-bold text-slate-700">Min Rest Period</div>
                                          <div className="text-xs text-slate-500">Between shifts</div>
                                      </div>
                                      <div className="flex items-center">
                                          <input type="number" defaultValue="12" className="w-12 px-1 py-1 text-center rounded border border-slate-300 text-sm mr-2" />
                                          <span className="text-xs text-slate-500">hours</span>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                      
                      <div className="flex justify-end">
                          <button onClick={handleSavePlatformConfig} className="bg-slate-800 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-700 shadow-sm transition-colors">
                              {t('settings.save')}
                          </button>
                      </div>
                  </div>
              )}

              {/* --- SECURITY SETTINGS --- */}
              {activeTab === 'security' && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                      {/* ... Security Content (Unchanged) ... */}
                      <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm text-center text-slate-500">
                          Security Settings Panel
                      </div>
                  </div>
              )}

          </div>
      </div>

      {/* Invite User Modal */}
      <Modal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} title="Invite Team Member">
          <form onSubmit={handleInviteUser} className="space-y-4">
             {/* ... Form inputs ... */}
              <div className="pt-4 flex justify-end gap-3">
                  <button 
                      type="button" 
                      onClick={() => setIsInviteModalOpen(false)}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                      {t('common.cancel')}
                  </button>
                  <button 
                      type="submit" 
                      className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 flex items-center"
                  >
                      Send Invitation
                  </button>
              </div>
          </form>
      </Modal>

      {/* Toast Notification */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
};

export default Settings;
