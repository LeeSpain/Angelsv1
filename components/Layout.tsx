
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserCog, Calendar, FileText, 
  Settings, LogOut, Calculator, ChevronRight,
  Menu, X, HeartHandshake, UserCheck, MessageSquare,
  BadgeEuro, Bot
} from 'lucide-react';
import { User } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();

  const isAdmin = user.role === 'super_admin' || user.role === 'admin';
  const isHR = user.role === 'hr_finance' || isAdmin;

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/messages', label: t('nav.messages'), icon: MessageSquare },
    { path: '/staff', label: 'Personnel & HR', icon: UserCog }, 
    { path: '/billing', label: 'Finance & ROI', icon: BadgeEuro, hrOnly: true },
    { path: '/clients', label: t('nav.clients'), icon: Users },
    { path: '/schedule', label: t('nav.schedule'), icon: Calendar },
    { path: '/documents', label: t('nav.documents'), icon: FileText },
    { path: '/ai-assistant', label: t('nav.ai'), icon: Bot, adminOnly: true },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ].filter(item => {
    if (item.adminOnly && !isAdmin) return false;
    // @ts-ignore
    if (item.hrOnly && !isHR) return false;
    // Accountant now has access to Schedule and Staff to verify payroll and contracts
    return true;
  });

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col
      `}>
        <div className="p-6 flex items-center justify-between border-b">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <HeartHandshake className="text-primary-foreground h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Angels Nursing</span>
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
                  flex items-center px-3 py-2 rounded-lg text-sm transition-colors group
                  ${isActive 
                    ? 'bg-primary/10 text-primary font-semibold' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground font-medium'}
                `}
              >
                <item.icon className={`mr-2.5 h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold border border-border overflow-hidden">
               {user.avatarUrl ? <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" /> : (user?.name || '?').charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{t(`role.${user.role}`) || user.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center px-3 py-2 bg-muted text-foreground text-sm font-medium rounded-lg hover:bg-muted/80 transition-colors border"
          >
            <LogOut className="mr-2 h-4 w-4" /> {t('nav.logout')}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-muted/30">
        <header className="md:hidden bg-card border-b p-4 flex items-center justify-between shrink-0 z-20 shadow-sm">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
              <HeartHandshake size={18} />
            </div>
            <span className="font-bold text-lg">Angels Nursing</span>
          </Link>
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-muted-foreground p-2 bg-muted rounded-lg hover:bg-muted/80 active:scale-90 transition-all">
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 overflow-auto relative w-full">
            {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
