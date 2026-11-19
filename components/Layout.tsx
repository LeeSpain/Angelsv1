
import { StaffTranslator } from './StaffTranslator';
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserCog, Calendar, FileText, 
  Settings, LogOut, ChevronRight, Menu, X, HeartHandshake, 
  MessageSquare, BadgeEuro, Bot, Sun, Moon, Activity, 
  ShieldCheck, Calculator
} from 'lucide-react';
import { User } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { loadDashboardTheme, saveDashboardTheme, DashboardThemeMode, hexToHsl } from '../lib/theme';
import { api } from '../services/api';
import { usePermissions } from '../hooks/usePermissions';
import { BRAND } from './public/PublicShell';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { can } = usePermissions();
  
  const [theme, setTheme] = useState(loadDashboardTheme());
  const [visuals, setVisuals] = useState<any>(null);
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);

  useEffect(() => {
    const handleThemeChange = () => {
        setTheme(loadDashboardTheme());
        loadVisuals();
    };
    
    const loadVisuals = async () => {
        const settings = await api.settings.get();
        setVisuals(settings);
    };

    loadVisuals();
    window.addEventListener('site-settings-changed', handleThemeChange);
    return () => window.removeEventListener('site-settings-changed', handleThemeChange);
  }, []);

  const toggleQuickTheme = () => {
    const nextMode: DashboardThemeMode = theme.mode === 'dark' ? 'light' : 'dark';
    const nextSettings = { ...theme, mode: nextMode };
    setTheme(nextSettings);
    saveDashboardTheme(nextSettings);
  };

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/messages', label: t('nav.messages'), icon: MessageSquare },
    { 
      path: '/hr-personnel', 
      label: language === 'es' ? 'Equipo' : 'Team', 
      icon: UserCog, 
      permission: 'staff:view_all' 
    },
    { 
      path: '/finance-roi', 
      label: language === 'es' ? 'Finanzas' : 'Money', 
      icon: Calculator, 
      permission: 'dashboard:view_finance' 
    },
    { path: '/applications', label: t('nav.applications'), icon: UserCog, permission: 'staff:view_all' },
    { path: '/clients', label: t('nav.clients'), icon: Users },
    { path: '/schedule', label: t('nav.schedule'), icon: Calendar },
    { path: '/documents', label: t('nav.documents'), icon: FileText },
    { path: '/ai-assistant', label: language === 'es' ? 'Asistente' : 'Assistant', icon: Bot, adminOnly: true },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ].filter(item => {
    if (item.adminOnly && user.role !== 'super_admin' && user.role !== 'admin') return false;
    if (item.permission && !can(item.permission as any)) return false;
    return true;
  });

  const hslValue = hexToHsl(theme.brandColor);
  const brandingStyles = theme.mode === 'system' ? {
    '--primary': hslValue,
    '--ring': hslValue,
  } as React.CSSProperties : {};

  const logoUrl = visuals?.brand_logo_transparent;

  return (
    <StaffTranslator className="contents">
    <div 
        className="dashboard-root flex h-screen bg-background text-foreground overflow-hidden font-sans transition-colors duration-300"
        data-dashboard-theme={theme.mode}
        style={brandingStyles}
    >
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-line transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col
      `}>
        <div className="p-6 flex items-center justify-between border-b border-line">
          <Link to="/" className="brand-logo-lock flex items-center gap-3">
            {logoUrl ? (
                <img src={logoUrl} alt="Angels" className="h-10 w-auto object-contain" />
            ) : !brandLogoFailed ? (
                <img src={BRAND.logo} alt="Angels Nursing Care" className="h-9 w-auto" onError={() => setBrandLogoFailed(true)} />
            ) : (
                <>
                    <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                        <HeartHandshake className="text-white h-5 w-5" />
                    </div>
                    <span className="font-black text-xl tracking-tighter uppercase">Angels Care</span>
                </>
            )}
          </Link>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center px-4 py-2.5 rounded-xl text-[15px] font-semibold transition-all group relative
                  ${isActive 
                    ? 'bg-red-soft text-red-dark' 
                    : 'text-ink-soft hover:bg-page hover:text-ink'}
                `}
              >
                <item.icon className={`mr-3 h-[18px] w-[18px] transition-colors ${isActive ? 'text-red-dark' : 'text-ink-mute group-hover:text-ink'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-line space-y-4 bg-page">
          <div className="flex items-center justify-between px-2 mb-2">
            <button 
              onClick={toggleQuickTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-primary flex items-center gap-2 w-full justify-start text-sm font-semibold"
            >
              {theme.mode === 'dark' ? <Sun size={16} className="text-primary" /> : <Moon size={16} className="text-primary" />}
              {theme.mode === 'dark' ? (language === 'es' ? 'Modo claro' : 'Light mode') : (language === 'es' ? 'Modo oscuro' : 'Dark mode')}
            </button>
          </div>
          
          <div className="flex items-center gap-3 px-2">
            <div className="h-10 w-10 rounded-xl bg-white border-2 border-primary/10 flex items-center justify-center text-xs font-black shadow-sm overflow-hidden text-primary">
               {user.avatarUrl ? <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" /> : (user?.name || '?').charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate text-ink">{user.name}</p>
              <p className="text-xs font-semibold text-red-dark truncate">{t(`role.${user.role}`) || user.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center px-4 py-2.5 bg-white text-ink-soft hover:text-red-dark text-sm font-semibold rounded-xl hover:bg-red-soft transition-all border border-line"
          >
            <LogOut className="mr-2 h-4 w-4 text-primary" /> {t('nav.logout')}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-muted/30">
        <header className="md:hidden bg-card border-b p-4 flex items-center justify-between shrink-0 z-20 shadow-sm">
          <Link to="/" className="brand-logo-lock flex items-center gap-2">
            {logoUrl ? (
                <img src={logoUrl} alt="Angels" className="h-8 w-auto object-contain" />
            ) : !brandLogoFailed ? (
                <img src={BRAND.logo} alt="Angels Nursing Care" className="h-7 w-auto" onError={() => setBrandLogoFailed(true)} />
            ) : (
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white"><HeartHandshake size={18} /></div>
            )}
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={toggleQuickTheme} className="text-muted-foreground p-2 bg-muted rounded-lg hover:bg-muted/80 active:scale-90 transition-all">
              {theme.mode === 'dark' ? <Sun size={20} className="text-primary" /> : <Moon size={20} className="text-primary" />}
            </button>
            <button onClick={() => setIsMobileMenuOpen(true)} className="text-muted-foreground p-2 bg-muted rounded-lg hover:bg-muted/80 active:scale-90 transition-all">
              <Menu size={24} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto relative w-full">
            {children}
        </main>
      </div>
    </div>
    </StaffTranslator>
  );
};

export default Layout;
