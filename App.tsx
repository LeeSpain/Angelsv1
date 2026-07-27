
import React, { useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import { User } from './types';
import { useLanguage } from './contexts/LanguageContext';

/* ------------------------------------------------------------------------- */
/* Route-level code splitting                                                 */
/*                                                                            */
/* The public marketing pages are what a visiting family loads first, so they  */
/* stay in the main chunk — no loading flash on the landing page. Everything   */
/* behind /auth (the legacy dashboard, charts, staff apps) is lazy: a family   */
/* reading about dementia care has no reason to download the finance module.   */
/* ------------------------------------------------------------------------- */
import LandingPage from './pages/LandingPage';
import RequestCare from './pages/RequestCare';
import JoinTeam from './pages/JoinTeam';
import RegionPage from './pages/RegionPage';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';

const Layout = lazy(() => import('./components/Layout'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AccountantDashboard = lazy(() => import('./pages/AccountantDashboard'));
const Clients = lazy(() => import('./pages/Clients'));
const HRPersonnel = lazy(() => import('./pages/HRPersonnel'));
const FinanceROI = lazy(() => import('./pages/FinanceROI'));
const Schedule = lazy(() => import('./pages/Schedule'));
const Messages = lazy(() => import('./pages/Messages'));
const Settings = lazy(() => import('./pages/Settings'));
const Documents = lazy(() => import('./pages/Documents'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const StaffPortal = lazy(() => import('./pages/StaffPortal'));
const StaffVisitApp = lazy(() => import('./pages/StaffVisitApp'));
const ClientOnboarding = lazy(() => import('./pages/ClientOnboarding'));
const StaffOnboarding = lazy(() => import('./pages/StaffOnboarding'));

/** Shown while a lazy route chunk downloads. Deliberately quiet. */
function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-red-dark" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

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
    <BrowserRouter>
      <ScrollToTop />
      <ErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" replace />} />
        <Route path="/appointment-request" element={<RequestCare />} />
        <Route path="/careers/apply" element={<JoinTeam />} />
        <Route path="/privacy" element={<Privacy />} />
        
        {/* PROTECTED ROUTES */}
        <Route path="/dashboard" element={user ? (user.role === 'nurse' || user.role === 'carer' ? <StaffPortal onLogout={handleLogout} /> : <Layout user={user} onLogout={handleLogout}><Dashboard user={user} /></Layout>) : <Navigate to="/auth" replace />} />
        <Route path="/clients" element={user ? <Layout user={user} onLogout={handleLogout}><Clients /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* CONSOLIDATED HR & FINANCE MODULES */}
        <Route path="/hr-personnel" element={user ? <Layout user={user} onLogout={handleLogout}><HRPersonnel /></Layout> : <Navigate to="/auth" replace />} />
        <Route path="/finance-roi" element={user ? <Layout user={user} onLogout={handleLogout}><FinanceROI /></Layout> : <Navigate to="/auth" replace />} />
        
        {/* REDIRECTS FOR DEPRECATED PATHS */}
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

        <Route path="/regions/:slug" element={<RegionPage />} />
        <Route path="/onboarding/:id" element={<ClientOnboarding />} />
        <Route path="/staff-onboarding/:id" element={<StaffOnboarding />} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

function App() { return <AppContent />; }
export default App;
