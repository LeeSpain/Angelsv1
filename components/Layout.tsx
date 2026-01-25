
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserCog, Calendar, FileText, 
  Receipt, Bot, Settings, LogOut, Calculator, ChevronRight,
  Menu, X, HeartHandshake, TrendingUp, UserCheck, MessageSquare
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

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/messages', label: t('nav.messages'), icon: MessageSquare },
    { path: '/clients', label: t('nav.clients'), icon: Users },
    { path: '/staff', label: t('nav.staff'), icon: UserCog },
    { path: '/schedule', label: t('nav.schedule'), icon: Calendar },
    { path: '/documents', label: t('nav.documents'), icon: FileText },
    { path: '/billing', label: t('nav.billing'), icon: Receipt },
    { path: '/ai-assistant', label: t('nav.ai'), icon: Bot, adminOnly: true },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ].filter(item => {
    // Strict Role-Based Navigation Filtering
    if (item.adminOnly && !isAdmin) return false;
    
    // Hide specific operational pages for the external Accountant view
    if (user.role === 'accountant' && (item.path === '/staff' || item.path === '/schedule')) return false;
    
    return true;
  });

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-white transition-transform duration-300 ease-in-out shadow-2xl
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col md:w-60
      `}>
        {/* Logo */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/50">
              <HeartHandshake className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-base tracking-tight text-slate-100 whitespace-nowrap">Angels Nursing</span>
          </Link>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Language Switcher */}
        <div className="px-3 py-3 border-b border-slate-800">
            <div className="flex bg-slate-800 p-0.5 rounded-lg">
                <button 
                    onClick={() => setLanguage('en')}
                    className={`flex-1 flex items-center justify-center py-1 rounded text-[10px] font-bold transition-colors ${language === 'en' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    🇬🇧 EN
                </button>
                <button 
                    onClick={() => setLanguage('es')}
                    className={`flex-1 flex items-center justify-center py-1 rounded text-[10px] font-bold transition-colors ${language === 'es' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    🇪🇸 ES
                </button>
            </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`
                  flex items-center px-3 py-2 rounded-lg text-sm transition-all duration-200 group
                  ${isActive 
                    ? 'bg-red-600 text-white shadow-md font-bold' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white font-medium'}
                `}
              >
                <item.icon size={18} className={`mr-2.5 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
                {item.label}
              </Link>
            );
          })}

          {/* ACCESS SECTION - RESTRICTED TO ADMINS */}
          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-slate-800 space-y-2 px-1">
               <div className="px-3 mb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t('nav.access')}</div>
               
                <Link 
                  to="/hr-finance"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 text-[11px] font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-600 group mb-2`}
                >
                    <span className="flex items-center">
                      <TrendingUp size={14} className="mr-2 text-blue-400" /> 
                      {t('nav.hr_dashboard')}
                    </span>
                    <ChevronRight size={12} className="text-slate-400 group-hover:text-white transition-colors" />
                </Link>

                <Link 
                  to="/accountant"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 text-[11px] font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-600 group mb-2`}
                >
                    <span className="flex items-center">
                      <Calculator size={14} className="mr-2 text-emerald-400" /> 
                      {t('nav.accountant')}
                    </span>
                    <ChevronRight size={12} className="text-slate-400 group-hover:text-white transition-colors" />
                </Link>

                <Link 
                  to="/staff-portal"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 text-[11px] font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-600 group`}
                >
                    <span className="flex items-center">
                        <UserCheck size={14} className="mr-2 text-orange-400" /> 
                        {t('nav.staff_portal')}
                    </span>
                    <ChevronRight size={12} className="text-slate-400 group-hover:text-white transition-colors" />
                </Link>
            </div>
          )}
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold border border-slate-600 overflow-hidden">
               {user.avatarUrl ? <img src={user.avatarUrl} alt="User" className="w-full h-full object-cover" /> : (user?.name || '?').charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate capitalize">{t(`role.${user.role}`) || user.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium rounded-lg transition-colors border border-slate-700"
          >
            <LogOut size={14} className="mr-2" /> {t('nav.logout')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between shrink-0 z-20 shadow-sm">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <HeartHandshake size={18} />
            </div>
            <span className="font-bold text-slate-800 text-lg">Angels Nursing</span>
          </Link>
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-600 p-2 bg-slate-100 rounded-lg hover:bg-slate-200 active:scale-95 transition-all">
            <Menu size={24} />
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8 relative scroll-smooth w-full">
          <div className="max-w-[1600px] mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
