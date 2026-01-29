
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Dashboard from './pages/Dashboard';
import AccountantDashboard from './pages/AccountantDashboard';
import Clients from './pages/Clients';
import Staff from './pages/Staff';
import HRManagement from './pages/HRManagement';
import HRFinanceDashboard from './pages/HRFinanceDashboard';
import HRPersonnel from './pages/HRPersonnel';
import FinanceROI from './pages/FinanceROI';
import Schedule from './pages/Schedule';
import Messages from './pages/Messages';
import Login from './pages/Login';
import Billing from './pages/Billing';
import Settings from './pages/Settings';
import Documents from './pages/Documents';
import AIAssistant from './pages/AIAssistant';
import StaffPortal from './pages/StaffPortal';
import StaffVisitApp from './pages/StaffVisitApp';
import ClientOnboarding from './pages/ClientOnboarding';
import StaffOnboarding from './pages/StaffOnboarding';
import PublicAppointmentRequest from './pages/PublicAppointmentRequest';
import PublicJobApplication from './pages/PublicJobApplication';
import LandingPage from './pages/LandingPage';
import RegionCostaDelSol from './pages/RegionCostaDelSol';
import RegionCostaBlanca from './pages/RegionCostaBlanca';
import RegionCostaAlmeria from './pages/RegionCostaAlmeria';
import RegionCostaCalida from './pages/RegionCostaCalida';
import { User } from './types';
import { useLanguage } from './contexts/LanguageContext';

function AppContent() {
  const { setLanguage } = useLanguage();
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('angels_platform_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) { return null; }
  });

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('angels_platform_user', JSON.stringify(loggedInUser));
    if (loggedInUser.role === 'accountant' || loggedInUser.role === 'hr_finance') setLanguage('es');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('angels_platform_user');
    localStorage.removeItem('token');
  };

  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} />
        <Route path="/appointment-request" element={<PublicAppointmentRequest />} />
        <Route path="/careers/apply" element={<PublicJobApplication />} />
        
        {/* PROTECTED ROUTES */}
        <Route path="/dashboard" element={user ? (user.role === 'nurse' || user.role === 'carer' ? <StaffPortal onLogout={handleLogout} /> : <Layout user={user} onLogout={handleLogout}><Dashboard user={user} /></Layout>) : <Navigate to="/auth" replace />} />
        <Route path="/clients" element={user ? <Layout user={user} onLogout={handleLogout}><Clients /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* RESTRUCTURED HR & FINANCE HUB */}
        <Route path="/joint-overview" element={user ? <Layout user={user} onLogout={handleLogout}><HRFinanceDashboard /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/hr-personnel" element={user ? <Layout user={user} onLogout={handleLogout}><HRPersonnel /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/finance-roi" element={user ? <Layout user={user} onLogout={handleLogout}><FinanceROI /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* DEPRECATED ROUTES REDIRECTS */}
        <Route path="/staff" element={<Navigate to="/hr-personnel" replace />} />
        <Route path="/billing" element={<Navigate to="/finance-roi" replace />} />

        <Route path="/schedule" element={user ? <Layout user={user} onLogout={handleLogout}><Schedule /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/messages" element={user ? <Layout user={user} onLogout={handleLogout}><Messages /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/documents" element={user ? <Layout user={user} onLogout={handleLogout}><Documents /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/settings" element={user ? <Layout user={user} onLogout={handleLogout}><Settings user={user} onUpdateUser={()=>{}} /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/ai-assistant" element={user ? <Layout user={user} onLogout={handleLogout}><AIAssistant /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/accountant" element={user ? <Layout user={user} onLogout={handleLogout}><AccountantDashboard /></Layout> : <Navigate to="/auth" replace />} />
        
        <Route path="/staff-portal" element={user ? <StaffPortal onLogout={handleLogout} /> : <Navigate to="/auth" replace />} />
        <Route path="/visit/:visitsId" element={user ? <StaffVisitApp /> : <Navigate to="/auth" replace />} />

        <Route path="/regions/costa-del-sol" element={<RegionCostaDelSol />} />
        <Route path="/regions/costa-blanca" element={<RegionCostaBlanca />} />
        <Route path="/regions/costa-almeria" element={<RegionCostaAlmeria />} />
        <Route path="/regions/costa-calida" element={<RegionCostaCalida />} />
        <Route path="/onboarding/:id" element={<ClientOnboarding />} />
        <Route path="/staff-onboarding/:id" element={<StaffOnboarding />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

function App() { return <AppContent />; }
export default App;
