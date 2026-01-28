
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  HeartHandshake, AlertCircle, ArrowRight, Loader2, Info, 
  Key, TrendingUp, Zap, Calculator, UserCheck, Shield, Globe 
} from 'lucide-react';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const { t, setLanguage, language } = useLanguage();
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
      localStorage.setItem("token", res.token);
      localStorage.setItem("angels_platform_user", JSON.stringify(res.user));
      
      onLogin(res.user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectLogin = (role: UserRole, userName: string, userEmail: string) => {
    setIsLoading(true);
    const mockUser: User = { id: `dev_${role}`, name: userName, email: userEmail, role: role };
    localStorage.setItem("token", "dev-session-bypass");
    localStorage.setItem("angels_platform_user", JSON.stringify(mockUser));
    
    if (role === 'accountant' || role === 'hr_finance') setLanguage('es');
    else setLanguage('en');

    setTimeout(() => {
        onLogin(mockUser);
        navigate("/dashboard");
        setIsLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-6 font-sans antialiased relative">
      {/* Top Navigation / Language Toggle */}
      <div className="absolute top-6 right-6">
        <div className="flex p-0.5 bg-card rounded-lg border shadow-sm">
          <button 
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded text-[10px] font-black tracking-widest transition-all ${language === 'en' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            EN
          </button>
          <button 
            onClick={() => setLanguage('es')}
            className={`px-3 py-1 rounded text-[10px] font-black tracking-widest transition-all ${language === 'es' ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            ES
          </button>
        </div>
      </div>

      <Link to="/" className="mb-10 flex flex-col items-center group transition-transform active:scale-95">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-6 group-hover:scale-105 transition-all">
            <HeartHandshake className="text-primary-foreground w-10 h-10" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground group-hover:text-primary transition-colors">{isSetupMode ? "Clinical Architecture Setup" : "Angels Nursing Care"}</h1>
        <p className="text-muted-foreground mt-2 font-medium">{isSetupMode ? "Initialize your master administrative profile" : "Spain South Management Infrastructure"}</p>
      </Link>

      <div className="bg-card border rounded-xl shadow-xl w-full max-w-md p-8 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary/20"></div>
        
        {error && (
            <div className="mb-6 p-4 bg-status-error/10 border border-status-error/20 rounded-lg flex items-center text-status-error text-sm font-semibold animate-in shake">
                <AlertCircle size={18} className="mr-3 shrink-0" /> {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {isSetupMode && (
              <div className="animate-in slide-in-from-top-2 duration-300">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2 ml-1">Full Administrative Identity</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-muted/30 border border-input rounded-lg p-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  placeholder="Nicola Wakeman"
                  required={isSetupMode}
                />
              </div>
          )}
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2 ml-1">Secure Email Access</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-muted/30 border border-input rounded-lg p-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2 ml-1">Credential Passphrase</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-muted/30 border border-input rounded-lg p-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center shadow-lg active:scale-95"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : isSetupMode ? "Synchronize Architecture" : "Establish Session"}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-border flex justify-between items-center">
            <button 
              type="button"
              onClick={() => { setIsSetupMode(!isSetupMode); setError(null); }} 
              className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
            >
                {isSetupMode ? "Back to Login" : "Administrative Setup"}
            </button>
            <a href="#" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:underline">Recovery</a>
        </div>
      </div>

      {!isSetupMode && (
          <div className="mt-8 bg-card border rounded-xl p-6 w-full max-w-md shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-foreground font-bold text-sm">
                    <Key size={16} className="text-status-warning" />
                    Neural Quick-Access
                </div>
                <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground font-black uppercase tracking-widest">Dev Protocol</span>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                  {[
                    { role: 'super_admin', label: 'Super Admin (HQ)', name: 'Nicola Wakeman', email: 'wakemanlee20@gmail.com', icon: Shield, color: 'text-primary' },
                    { role: 'hr_finance', label: 'HR Manager', name: 'HR Director', email: 'hr@angelsnursing.es', icon: TrendingUp, color: 'text-blue-500' },
                    { role: 'nurse', label: 'Clinical Staff', name: 'Elena Rodriguez', email: 'elena.r@angels.es', icon: UserCheck, color: 'text-status-warning' },
                    { role: 'accountant', label: 'Auditor View', name: 'External Accountant', email: 'billing@external.es', icon: Calculator, color: 'text-status-active' }
                  ].map(p => (
                    <button 
                        key={p.role}
                        onClick={() => handleDirectLogin(p.role as UserRole, p.name, p.email)} 
                        className="w-full flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-all text-left group"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-2 bg-muted rounded-lg group-hover:bg-primary group-hover:text-primary-foreground transition-colors`}>
                                <p.icon size={16}/>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-foreground">{p.label}</p>
                                <p className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter">{p.name}</p>
                            </div>
                        </div>
                        <Zap size={14} className="text-muted opacity-20 group-hover:opacity-100 group-hover:text-primary transition-all" />
                    </button>
                  ))}
              </div>

              <p className="mt-4 text-[10px] text-muted-foreground italic flex items-center gap-2 justify-center text-center">
                  <Info size={12} /> Bypassing standard authentication logic for rapid testing.
              </p>
          </div>
      )}

      <div className="mt-10 text-center max-w-md w-full">
          <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
              <div className="relative flex justify-center"><span className="bg-muted/30 px-4 text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-black">Patient Ingress</span></div>
          </div>
          <Link 
            to="/appointment-request" 
            className="group flex items-center justify-center p-4 bg-card border rounded-xl shadow-sm hover:border-status-active/40 hover:bg-status-active/5 transition-all"
          >
              <div className="flex items-center text-status-active font-bold text-sm uppercase tracking-widest">
                  Secure Intake Portal <ArrowRight size={16} className="ml-3 group-hover:translate-x-1 transition-transform" />
              </div>
          </Link>
      </div>
      
      <p className="mt-12 text-[10px] text-muted-foreground font-black uppercase tracking-widest text-center">
        {t('login.footer')}
      </p>
    </div>
  );
};

export default Login;
