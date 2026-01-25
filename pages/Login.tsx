import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  HeartHandshake, AlertCircle, ArrowRight, Loader2, Info, 
  Key, TrendingUp, Zap, Calculator, UserCheck, Shield 
} from 'lucide-react';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { t, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [email, setEmail] = useState('wakemanlee20@gmail.com');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('Nicola Wakeman');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);

    try {
      if (isSetupMode) {
        await api.auth.setup({ 
          name: name || 'Nicola Wakeman', 
          email, 
          password 
        });
      }

      const res = await api.auth.login(email, password);

      // Store auth for the app
      localStorage.setItem("token", res.token);
      localStorage.setItem("angels_platform_user", JSON.stringify(res.user));
      
      onLogin(res.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Check the Dev Mode box below.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * handleDirectLogin
   * Restored to be purely local for "Dev Mode" to prevent "Failed to Fetch"
   * and provide instant dashboard testing.
   */
  const handleDirectLogin = (role: UserRole, userName: string, userEmail: string) => {
    setIsLoading(true);
    
    // Simulate instantaneous local login
    const mockUser: User = {
      id: `dev_${role}`,
      name: userName,
      email: userEmail,
      role: role
    };

    // Store dummy token and user
    localStorage.setItem("token", "dev-session-bypass");
    localStorage.setItem("angels_platform_user", JSON.stringify(mockUser));
    
    // Automatic language switching for regional/finance roles
    if (role === 'accountant' || role === 'hr_finance') {
        setLanguage('es');
    } else {
        setLanguage('en');
    }

    setTimeout(() => {
        onLogin(mockUser);
        navigate("/dashboard");
        setIsLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="mb-8 flex flex-col items-center">
        <Link to="/" className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg mb-4 hover:scale-105 transition-transform">
            <HeartHandshake className="text-white w-10 h-10" />
        </Link>
        <h1 className="text-3xl font-bold text-slate-900">{isSetupMode ? "Create Admin Account" : t('login.title')}</h1>
        <p className="text-slate-500 mt-2">{isSetupMode ? "Set up your master credentials" : t('login.subtitle')}</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center text-red-700 text-sm">
                <AlertCircle size={16} className="mr-2" /> {error}
            </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          {isSetupMode && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  placeholder="e.g. Nicola Wakeman"
                  required={isSetupMode}
                />
              </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('login.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('login.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center shadow-md shadow-red-900/10"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              isSetupMode ? "Complete Setup" : t('login.signin')
            )}
          </button>
        </form>
        
        <div className="mt-6 flex justify-between items-center text-xs">
            <button 
              type="button"
              onClick={() => { setIsSetupMode(!isSetupMode); setError(null); }} 
              className="text-slate-400 hover:text-red-600 font-bold flex items-center gap-1 transition-colors"
            >
                {isSetupMode ? "Back to Login" : "Admin Setup"}
            </button>
            <a href="#" className="text-slate-400 hover:text-red-600 hover:underline">{t('login.forgot')}</a>
        </div>
      </div>

      {!isSetupMode && (
          <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                    <Key size={16} className="text-amber-500" />
                    Dev Mode Access
                </div>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold uppercase tracking-widest">Quick Switch</span>
              </div>
              
              <div className="grid grid-cols-1 gap-2.5">
                  {/* SUPER ADMIN */}
                  <button 
                    onClick={() => handleDirectLogin('super_admin', 'Nicola Wakeman', 'wakemanlee20@gmail.com')} 
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-red-100 transition-all text-left group"
                  >
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-50 text-red-600 rounded-lg group-hover:bg-red-600 group-hover:text-white transition-colors">
                            <Shield size={14}/>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-800">Super Admin (HQ)</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Main Command Center</p>
                          </div>
                      </div>
                      <Zap size={14} className="text-slate-200 group-hover:text-red-600 transition-colors" />
                  </button>

                  {/* HR / FINANCE */}
                  <button 
                    onClick={() => handleDirectLogin('hr_finance', 'HR Director', 'hr@angelsnursing.es')} 
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-blue-100 transition-all text-left group"
                  >
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <TrendingUp size={14}/>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-800">HR & Finance Manager</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Personnel & Strategy</p>
                          </div>
                      </div>
                      <Zap size={14} className="text-slate-200 group-hover:text-blue-600 transition-colors" />
                  </button>

                  {/* STAFF PORTAL */}
                  <button 
                    onClick={() => handleDirectLogin('nurse', 'Elena Rodriguez', 'elena.r@angels.es')} 
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-orange-100 transition-all text-left group"
                  >
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-50 text-orange-600 rounded-lg group-hover:bg-orange-600 group-hover:text-white transition-colors">
                            <UserCheck size={14}/>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-800">Clinical Staff</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Mobile Portal View</p>
                          </div>
                      </div>
                      <Zap size={14} className="text-slate-200 group-hover:text-orange-600 transition-colors" />
                  </button>

                  {/* ACCOUNTANT */}
                  <button 
                    onClick={() => handleDirectLogin('accountant', 'External Accountant', 'billing@external.es')} 
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 hover:border-emerald-100 transition-all text-left group"
                  >
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <Calculator size={14}/>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-800">Auditor / Accountant</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Fiscal Compliance View</p>
                          </div>
                      </div>
                      <Zap size={14} className="text-slate-200 group-hover:text-emerald-600 transition-colors" />
                  </button>
              </div>

              <p className="mt-4 text-[10px] text-slate-400 italic flex items-center gap-1 justify-center text-center">
                  <Info size={10} /> Clicking a profile above bypasses network authentication for testing.
              </p>
          </div>
      )}

      <div className="mt-8 text-center max-w-md w-full">
          <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center">
                  <span className="bg-slate-50 px-2 text-xs text-slate-400 uppercase tracking-widest font-bold">{t('login.new_patient')}</span>
              </div>
          </div>
          <div className="mt-4">
              <Link 
                to="/appointment-request" 
                className="group flex items-center justify-center p-4 bg-white border border-emerald-100 rounded-xl shadow-sm hover:shadow-md hover:border-emerald-200 transition-all"
              >
                  <div className="flex items-center text-emerald-700 font-bold">
                      {t('login.book_assessment')} <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
              </Link>
          </div>
      </div>
      
      <p className="mt-8 text-xs text-gray-400 text-center">
        {t('login.footer')}
      </p>
    </div>
  );
};

export default Login;