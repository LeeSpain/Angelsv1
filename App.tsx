
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import HRFinanceDashboard from './pages/HRFinanceDashboard';
import Clients from './pages/Clients';
import Staff from './pages/Staff';
import Schedule from './pages/Schedule';
import Login from './pages/Login';
import Billing from './pages/Billing';
import Settings from './pages/Settings';
import Documents from './pages/Documents';
import AIAssistant from './pages/AIAssistant';
import StaffPortal from './pages/StaffPortal';
import ClientOnboarding from './pages/ClientOnboarding';
import { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleUpdateUser = (updatedData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updatedData });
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
        <Route path="/staff-portal" element={<StaffPortal />} />
        <Route path="/onboarding/:id" element={<ClientOnboarding />} />
        
        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            user ? (
              <Layout user={user} onLogout={handleLogout}>
                {user.role === 'hr_finance' ? <HRFinanceDashboard /> : <Dashboard user={user} />}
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

export default App;
