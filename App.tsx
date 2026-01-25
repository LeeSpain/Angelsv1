import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import Dashboard from './pages/Dashboard';
import HRFinanceDashboard from './pages/HRFinanceDashboard';
import AccountantDashboard from './pages/AccountantDashboard';
import Clients from './pages/Clients';
import Staff from './pages/Staff';
import Schedule from './pages/Schedule';
import Messages from './pages/Messages';
import Login from './pages/Login';
import Billing from './pages/Billing';
import Settings from './pages/Settings';
import Documents from './pages/Documents';
import AIAssistant from './pages/AIAssistant';
import StaffPortal from './pages/StaffPortal';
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
    } catch (e) {
      console.error("Failed to load user from storage", e);
      return null;
    }
  });

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('angels_platform_user', JSON.stringify(loggedInUser));
    if (loggedInUser.role === 'accountant' || loggedInUser.role === 'hr_finance') {
        setLanguage('es');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('angels_platform_user');
    localStorage.removeItem('token');
  };

  const handleUpdateUser = (updatedData: Partial<User>) => {
    if (user) {
      const newUser = { ...user, ...updatedData };
      setUser(newUser);
      localStorage.setItem('angels_platform_user', JSON.stringify(newUser));
    }
  };

  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';

  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} />
        
        {/* Public Routes */}
        <Route path="/appointment-request" element={<PublicAppointmentRequest />} />
        <Route path="/careers/apply" element={<PublicJobApplication />} />
        
        {/* Protected Dashboard Route with Intelligent Role-Based Switching */}
        <Route 
          path="/dashboard" 
          element={
            user ? (
              user.role === 'nurse' || user.role === 'carer' 
                ? <StaffPortal onLogout={handleLogout} /> 
                : (
                  <Layout user={user} onLogout={handleLogout}>
                    {user.role === 'hr_finance' ? <HRFinanceDashboard /> : user.role === 'accountant' ? <AccountantDashboard /> : <Dashboard user={user} />}
                  </Layout>
                )
            ) : (
              <Navigate to="/auth" replace />
            )
          } 
        />

        {/* Specialized Admin Routes */}
        <Route path="/accountant" element={user ? <Layout user={user} onLogout={handleLogout}><AccountantDashboard /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/hr-finance" element={user ? <Layout user={user} onLogout={handleLogout}><HRFinanceDashboard /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/staff-portal" element={user ? <StaffPortal onLogout={handleLogout} /> : <Navigate to="/auth" replace />} />
        
        {/* Core Operational Routes */}
        <Route path="/messages" element={user ? <Layout user={user} onLogout={handleLogout}><Messages /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/clients" element={user ? <Layout user={user} onLogout={handleLogout}><Clients /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/staff" element={user ? <Layout user={user} onLogout={handleLogout}><Staff /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/schedule" element={user ? <Layout user={user} onLogout={handleLogout}><Schedule /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/documents" element={user ? <Layout user={user} onLogout={handleLogout}><Documents /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/billing" element={user ? <Layout user={user} onLogout={handleLogout}><Billing /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* AI Assistant Protected Route */}
        <Route 
          path="/ai-assistant" 
          element={
            user && isAdmin 
              ? <Layout user={user} onLogout={handleLogout}><AIAssistant /></Layout> 
              : <Navigate to="/dashboard" replace />
          } 
        />
        
        <Route path="/settings" element={user ? <Layout user={user} onLogout={handleLogout}><Settings user={user} onUpdateUser={handleUpdateUser} /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* Onboarding & Regional Pages */}
        <Route path="/onboarding/:id" element={<ClientOnboarding />} />
        <Route path="/staff-onboarding/:id" element={<StaffOnboarding />} />
        <Route path="/regions/costa-del-sol" element={<RegionCostaDelSol />} />
        <Route path="/regions/costa-blanca" element={<RegionCostaBlanca />} />
        <Route path="/regions/costa-almeria" element={<RegionCostaAlmeria />} />
        <Route path="/regions/costa-calida" element={<RegionCostaCalida />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

function App() {
  return <AppContent />;
}

export default App;