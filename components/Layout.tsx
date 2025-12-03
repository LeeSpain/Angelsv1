import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  CalendarDays, 
  FileText, 
  Settings, 
  Menu, 
  X,
  LogOut,
  Bell,
  CheckCircle,
  Files,
  Bot
} from 'lucide-react';
import { User } from '../types';
import ChatBot from './ChatBot';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const location = useLocation();

  const [notifications, setNotifications] = useState([
      { id: 1, title: 'New Shift Request', message: 'David M. requested swap for Tue 13th', type: 'info', time: '10 min ago' },
      { id: 2, title: 'Missed Visit Alert', message: 'System detected no check-in for Client C1', type: 'alert', time: '1 hr ago' },
      { id: 3, title: 'Invoice Paid', message: 'Invoice #ANC-2023-1001 paid by Arthur T.', type: 'success', time: '2 hrs ago' }
  ]);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Clients', href: '/clients', icon: Users },
    { name: 'Staff & HR', href: '/staff', icon: Stethoscope },
    { name: 'Schedule', href: '/schedule', icon: CalendarDays },
    { name: 'Documents', href: '/documents', icon: Files },
    { name: 'Billing', href: '/billing', icon: FileText }, 
    { name: 'AI Assistant', href: '/ai-assistant', icon: Bot },
    { name: 'Settings', href: '/settings', icon: Settings }, 
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Improved title matching logic
  const currentNav = navigation.find(n => n.href === location.pathname);
  const pageTitle = currentNav ? currentNav.name : (location.pathname === '/' ? 'Dashboard' : 'Angels Nursing');

  const handleDismissNotification = (id: number) => {
      setNotifications(notifications.filter(n => n.id !== id));
  };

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

        <div className="p-4 border-t border-slate-700 bg-slate-950">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
              {user?.name.charAt(0)}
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
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {pageTitle}
            </h2>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center space-x-4 self-end md:self-auto">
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
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden animate-in fade-in slide-in-from-top-2">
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
            <div className="hidden md:flex items-center px-3 py-1 bg-red-50 text-red-700 text-xs font-semibold rounded-full border border-red-100">
              Costa del Sol Region
            </div>
          </div>
        </header>
        {children}
        {/* ChatBot Overlay */}
        <ChatBot />
      </main>
    </div>
  );
};

export default Layout;