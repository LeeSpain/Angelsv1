
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Stethoscope, CalendarDays, FileText, 
  Settings, Menu, X, LogOut, Bell, CheckCircle, Files, Bot, Smartphone,
  Search, ChevronRight, PieChart, User as UserIcon, Calculator, Briefcase
} from 'lucide-react';
import { User } from '../types';
import ChatBot from './ChatBot';
import { mockClients, mockStaff } from '../services/mockData';
import { usePermissions } from '../hooks/usePermissions';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();

  const [notifications, setNotifications] = useState([
      { id: 1, title: 'New Shift Request', message: 'David M. requested swap for Tue 13th', type: 'info', time: '10 min ago' },
      { id: 2, title: 'Missed Visit Alert', message: 'System detected no check-in for Client C1', type: 'alert', time: '1 hr ago' },
      { id: 3, title: 'Invoice Paid', message: 'Invoice #ANC-2023-1001 paid by Arthur T.', type: 'success', time: '2 hrs ago' }
  ]);

  // Define Navigation Items with Permission Checks
  const mainNavigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, visible: true },
    { name: 'Clients', href: '/clients', icon: Users, visible: user?.role !== 'accountant' }, // Accountants don't need deep client clinical access
    { name: 'Staff & HR', href: '/staff', icon: Stethoscope, visible: can('staff:view_all') },
    { name: 'Schedule', href: '/schedule', icon: CalendarDays, visible: user?.role !== 'accountant' },
    { name: 'Documents', href: '/documents', icon: Files, visible: true },
    { name: 'Billing', href: '/billing', icon: FileText, visible: can('invoice:view_all') }, 
    { name: 'AI Assistant', href: '/ai-assistant', icon: Bot, visible: user?.role === 'super_admin' || user?.role === 'admin' },
    { name: 'Settings', href: '/settings', icon: Settings, visible: user?.role === 'super_admin' || user?.role === 'admin' || user?.role === 'hr_finance' }, 
  ];

  const navigation = mainNavigation.filter(item => item.visible);

  // --- GLOBAL SEARCH LOGIC ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const filteredResults = searchQuery ? [
     ...mockClients.filter(c => c.firstName.toLowerCase().includes(searchQuery.toLowerCase()) || c.lastName.toLowerCase().includes(searchQuery.toLowerCase())).map(c => ({ type: 'Client', name: `${c.firstName} ${c.lastName}`, sub: c.city, link: `/clients?id=${c.id}` })),
     ...mockStaff.filter(s => s.firstName.toLowerCase().includes(searchQuery.toLowerCase()) || s.lastName.toLowerCase().includes(searchQuery.toLowerCase())).map(s => ({ type: 'Staff', name: `${s.firstName} ${s.lastName}`, sub: s.role, link: `/staff?id=${s.id}` })),
     ...navigation.filter(n => n.name.toLowerCase().includes(searchQuery.toLowerCase())).map(n => ({ type: 'Page', name: n.name, sub: 'Navigate', link: n.href }))
  ] : [];

  const handleSearchResultClick = (link: string) => {
      setIsSearchOpen(false);
      setSearchQuery('');
      navigate(link);
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const currentNav = navigation.find(n => n.href === location.pathname) || navigation[0];
  
  // Dynamic Title Logic
  let pageTitle = currentNav ? currentNav.name : (location.pathname === '/' ? 'Dashboard' : 'Angels Nursing');
  if (location.pathname === '/accountant') pageTitle = 'Accountant Dashboard';

  const handleDismissNotification = (id: number) => { setNotifications(notifications.filter(n => n.id !== id)); };

  return (
    <div className="h-screen flex flex-col md:flex-row bg-gray-50 overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-20 shrink-0">
        <div className="font-bold text-xl text-primary-700">Angels Nursing</div>
        <button onClick={toggleSidebar} className="p-2 rounded-md hover:bg-gray-100">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition duration-200 ease-in-out
        z-30 w-64 bg-slate-900 text-white flex flex-col shadow-xl shrink-0
      `}>
        <div className="p-6 border-b border-slate-700 hidden md:block">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 to-orange-300 bg-clip-text text-transparent">
            Angels Nursing
          </h1>
          <p className="text-xs text-slate-400 mt-1">Care Platform (Spain)</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center px-4 py-3 rounded-lg transition-colors
                  ${isActive 
                    ? 'bg-primary-600 text-white' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <item.icon size={20} className="mr-3" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tools & Systems Footer Section */}
        <div className="p-4 border-t border-slate-700 bg-slate-950 space-y-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 px-1">Tools & Systems</div>
          
          {/* Accountant Dashboard Entry - Visible to Admins & Accountants */}
          {(user?.role === 'super_admin' || user?.role === 'admin' || user?.role === 'accountant' || user?.role === 'hr_finance') && (
              <Link 
                to="/accountant"
                className={`flex items-center justify-between px-4 py-3 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-600 group ${location.pathname === '/accountant' ? 'ring-2 ring-emerald-500' : ''}`}
              >
                 <span className="flex items-center">
                    <Calculator size={16} className="mr-2 text-emerald-400" /> 
                    Accountant Panel
                 </span>
                 <ChevronRight size={14} className="text-slate-400 group-hover:text-white transition-colors" />
              </Link>
          )}

          {/* Staff App Entry - Hidden for Accountant, Visible for others */}
          {user?.role !== 'accountant' && (
              <Link 
                to="/staff-portal"
                className="flex items-center justify-between px-4 py-3 text-xs font-bold text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors border border-white/10 group"
              >
                 <span className="flex items-center">
                    <Smartphone size={16} className="mr-2 group-hover:text-red-300 transition-colors" /> 
                    Open Staff App
                 </span>
                 <ChevronRight size={14} className="text-slate-400 group-hover:text-white transition-colors" />
              </Link>
          )}

          <div className="flex items-center mb-4 pt-4 border-t border-slate-800 mt-4">
            <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold overflow-hidden border border-white/10">
              {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                  user?.name.charAt(0)
              )}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-red-300 hover:bg-red-900/30 rounded-md transition-colors"
          >
            <LogOut size={16} className="mr-2" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-full bg-gray-50 p-4 md:p-8 scroll-smooth relative">
        
        {/* GLOBAL HEADER with DAISY */}
        <header className="flex flex-col xl:flex-row justify-between items-center mb-8 gap-6 relative z-20">
          
          {/* Left: Title & Date */}
          <div className="shrink-0 w-full xl:w-auto text-center xl:text-left">
            <h2 className="text-2xl font-bold text-gray-800">
              {pageTitle}
            </h2>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Center: Daisy AI Assistant (Static Card) - Only for Admin/Super Admin */}
          {(user?.role === 'super_admin' || user?.role === 'admin') && (
              <div className="flex-1 w-full max-w-md flex justify-center px-4">
                   <ChatBot />
              </div>
          )}
          {(user?.role === 'hr_finance' || user?.role === 'accountant' || user?.role === 'regional_manager') && <div className="flex-1"></div>}

          {/* Right: Actions */}
          <div className="flex items-center justify-center xl:justify-end space-x-4 shrink-0 w-full xl:w-auto">
            
            {/* Search Trigger */}
            <div className="relative hidden xl:block">
                <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="flex items-center gap-3 bg-white border border-slate-200 text-slate-400 px-4 py-2 rounded-full hover:border-red-300 hover:text-slate-600 transition-all text-sm w-48 shadow-sm"
                >
                    <Search size={16} />
                    <span className="flex-1 text-left">Global Search...</span>
                    <div className="flex gap-1 text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        <span>⌘</span><span>K</span>
                    </div>
                </button>
            </div>

            <div className="relative">
                <button 
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="relative p-2 text-gray-500 hover:bg-white hover:shadow-sm rounded-full transition-all"
                >
                    <Bell size={20} />
                    {notifications.length > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-gray-50"></span>
                    )}
                </button>
                {isNotificationsOpen && (
                    <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsNotificationsOpen(false)}></div>
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden animate-in fade-in slide-in-from-top-2 text-left">
                        <div className="p-3 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
                            <span className="font-bold text-sm text-gray-700">Notifications</span>
                            <span className="text-xs text-gray-400">{notifications.length} Unread</span>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length > 0 ? notifications.map(notif => (
                                <div key={notif.id} className="p-3 border-b border-gray-50 hover:bg-slate-50 relative group">
                                    <div className="flex items-start">
                                        <div className={`mt-1 w-2 h-2 rounded-full mr-3 shrink-0 ${
                                            notif.type === 'alert' ? 'bg-red-500' : notif.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'
                                        }`}></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{notif.title}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{notif.message}</p>
                                            <p className="text-[10px] text-gray-400 mt-1">{notif.time}</p>
                                        </div>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleDismissNotification(notif.id); }}
                                            className="absolute top-2 right-2 p-1 text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-8 text-center text-gray-400 text-sm">
                                    <CheckCircle size={24} className="mx-auto mb-2 opacity-30" />
                                    All caught up!
                                </div>
                            )}
                        </div>
                    </div>
                    </>
                )}
            </div>
          </div>
        </header>

        {children}
        
      </main>
      {/* Global Search Modal ... (Unchanged) */}
      {isSearchOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              {/* ... Modal Content ... */}
              <div className="bg-white w-full max-w-xl rounded-xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95">
                  <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                      <Search className="text-slate-400" size={20} />
                      <input 
                        ref={searchInputRef}
                        type="text" 
                        placeholder="Search..." 
                        className="flex-1 outline-none text-lg text-slate-800 placeholder-slate-300"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                      />
                      <button onClick={() => setIsSearchOpen(false)} className="p-1 text-slate-300 hover:text-slate-500"><X size={20} /></button>
                  </div>
                  <div className="max-h-[60vh] overflow-y-auto p-2">
                      {filteredResults.length > 0 ? (
                          <div className="space-y-1">
                              {filteredResults.map((res, i) => (
                                  <div key={i} onClick={() => handleSearchResultClick(res.link)} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg cursor-pointer group">
                                      <div className="flex items-center gap-3">
                                          <div className={`p-2 rounded-lg ${res.type === 'Client' ? 'bg-blue-50 text-blue-600' : res.type === 'Staff' ? 'bg-purple-50 text-purple-600' : 'bg-slate-100 text-slate-500'}`}>
                                              {res.type === 'Client' ? <Users size={18} /> : res.type === 'Staff' ? <Stethoscope size={18} /> : <LayoutDashboard size={18} />}
                                          </div>
                                          <div><div className="font-bold text-slate-800">{res.name}</div><div className="text-xs text-slate-500">{res.sub}</div></div>
                                      </div>
                                      <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                  </div>
                              ))}
                          </div>
                      ) : (
                          <div className="p-8 text-center text-slate-400">{searchQuery ? 'No results found.' : 'Type to search...'}</div>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Layout;
