
import { StaffTranslator } from './components/StaffTranslator';
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import AccountantDashboard from './pages/AccountantDashboard';
import Clients from './pages/Clients';
import Applications from './pages/Applications';
import Legal from './pages/Legal';
import HRPersonnel from './pages/HRPersonnel';
import FinanceROI from './pages/FinanceROI';
import Schedule from './pages/Schedule';
import Messages from './pages/Messages';
import Login from './pages/Login';
import Settings from './pages/Settings';
import Documents from './pages/Documents';
import AIAssistant from './pages/AIAssistant';
import StaffPortal from './pages/StaffPortal';
import StaffVisitApp from './pages/StaffVisitApp';
import ClientOnboarding from './pages/ClientOnboarding';
import StaffOnboarding from './pages/StaffOnboarding';
import RequestCare from './pages/RequestCare';
import JoinTeam from './pages/JoinTeam';
import LandingPage from './pages/LandingPage';
import NotFound from './pages/NotFound';
import RegionPage from './pages/RegionPage';
import GetPrices from './pages/GetPrices';
import Prices from './pages/Prices';
import BookAssessment from './pages/BookAssessment';
import RequestAssessment from './pages/RequestAssessment';
import Careers from './pages/Careers';
import ServicePage from './pages/ServicePage';
import AppPage from './pages/AppPage';
import AskAngels from './pages/AskAngels';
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

  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('angels_platform_user');
    localStorage.removeItem('token');
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} />
        <Route path="/appointment-request" element={<RequestCare />} />
        <Route path="/careers/apply" element={<JoinTeam />} />
        <Route path="/get-prices" element={<GetPrices />} />
        <Route path="/prices" element={<Prices />} />
        <Route path="/book" element={<BookAssessment />} />
        <Route path="/request" element={<RequestAssessment />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/app" element={<AppPage />} />
        <Route path="/ask-angels" element={<AskAngels />} />
        
        {/* PROTECTED ROUTES */}
        <Route path="/dashboard" element={user ? (user.role === 'nurse' || user.role === 'carer' ? <StaffTranslator className="staff-skin"><StaffPortal onLogout={handleLogout} /></StaffTranslator> : <Layout user={user} onLogout={handleLogout}><Dashboard user={user} /></Layout>) : <Navigate to="/auth" replace />} />
        <Route path="/clients" element={user ? <Layout user={user} onLogout={handleLogout}><Clients /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* CONSOLIDATED HR & FINANCE MODULES */}
        <Route path="/hr-personnel" element={user ? <Layout user={user} onLogout={handleLogout}><HRPersonnel /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/finance-roi" element={user ? <Layout user={user} onLogout={handleLogout}><FinanceROI /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* REDIRECTS FOR DEPRECATED PATHS */}
        <Route path="/staff" element={<Navigate to="/hr-personnel" replace />} />
        <Route path="/billing" element={<Navigate to="/finance-roi" replace />} />

        <Route path="/schedule" element={user ? <Layout user={user} onLogout={handleLogout}><Schedule /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/applications" element={user ? <Layout user={user} onLogout={handleLogout}><Applications user={user} /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/legal/:doc" element={<Legal />} />
        <Route path="/messages" element={user ? <Layout user={user} onLogout={handleLogout}><Messages /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/documents" element={user ? <Layout user={user} onLogout={handleLogout}><Documents /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/settings" element={user ? <Layout user={user} onLogout={handleLogout}><Settings user={user} onUpdateUser={()=>{}} /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/ai-assistant" element={user ? <Layout user={user} onLogout={handleLogout}><AIAssistant /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/accountant" element={user ? <Layout user={user} onLogout={handleLogout}><AccountantDashboard /></Layout> : <Navigate to="/auth" replace />} />
        
        <Route path="/staff-portal" element={user ? <StaffTranslator className="staff-skin"><StaffPortal onLogout={handleLogout} /></StaffTranslator> : <Navigate to="/auth" replace />} />
        <Route path="/visit/:visitsId" element={user ? <StaffTranslator className="staff-skin"><StaffVisitApp /></StaffTranslator> : <Navigate to="/auth" replace />} />

        <Route path="/regions/:slug" element={<RegionPage />} />
        <Route path="/onboarding/:id" element={<StaffTranslator className="staff-skin"><ClientOnboarding /></StaffTranslator>} />
        <Route path="/staff-onboarding/:id" element={<StaffTranslator className="staff-skin"><StaffOnboarding /></StaffTranslator>} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

function App() { return <AppContent />; }
export default App;
