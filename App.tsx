
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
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
import { User } from './types';
import { useLanguage } from './contexts/LanguageContext';

function AppContent() {
  const { setLanguage } = useLanguage();
  // Initialize user from localStorage to persist session across refreshes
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
    
    // Auto-switch language for Accountant / HR roles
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

  return (
    <HashRouter>
      <Routes>
        <Route 
          path="/login" 
          element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" replace />} 
        />
        
        {/* Public/Standalone Routes */}
        <Route path="/appointment-request" element={<PublicAppointmentRequest />} />
        <Route path="/staff-portal" element={<StaffPortal />} />
        <Route path="/onboarding/:id" element={<ClientOnboarding />} />
        <Route path="/staff-onboarding/:id" element={<StaffOnboarding />} />
        
        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                {user.role === 'hr_finance' ? <HRFinanceDashboard /> : user.role === 'accountant' ? <AccountantDashboard /> : <Dashboard user={user} />}
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/accountant" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <AccountantDashboard />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/messages" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Messages />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/clients" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Clients />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/staff" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Staff />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/schedule" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Schedule />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/documents" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Documents />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/billing" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Billing />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/ai-assistant" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <AIAssistant />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/settings" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                <Settings user={user} onUpdateUser={handleUpdateUser} />
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

function App() {
  return <AppContent />;
}

export default App;
    