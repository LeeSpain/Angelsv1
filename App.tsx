
import { StaffTranslator } from './components/StaffTranslator';
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppShell, { AppStateProvider, useAppState } from './components/app/AppShell';
import { groupForRole } from './config/appNav';
import OwnerHome from './pages/app/OwnerHome';
import NickiHome from './pages/app/NickiHome';
import LeadNurseHome from './pages/app/LeadNurseHome';
import TracySignOff from './pages/app/TracySignOff';
import CarerToday from './pages/app/CarerToday';
import LeadNurseDiary from './pages/app/LeadNurseDiary';
import AppMessages from './pages/app/AppMessages';
import StaffJoining from './pages/app/StaffJoining';
import ClientRecord from './pages/app/ClientRecord';
import CarerVisit from './pages/app/CarerVisit';
import LiveInTablet from './pages/app/LiveInTablet';
import Family from './pages/app/Family';
import Member from './pages/app/Member';
import MemberTablet from './pages/app/MemberTablet';
import AdminEmails from './pages/app/AdminEmails';
import RemoteCalls from './pages/app/RemoteCalls';
import { VideoCallPhone, VideoCareReview, VideoIncomingTablet } from './pages/app/VideoScreens';
import { VIEW_AS } from './config/appNav';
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

  // The owner can look at the app as another role ("View as"). Held in memory only.
  const { viewAs } = useAppState();
  const view = user && user.role === 'super_admin' && viewAs ? VIEW_AS.find((v) => v.key === viewAs) : undefined;
  const group = user ? (view ? view.group : groupForRole(user.role)) : null;
  const toLogin = <Navigate to="/auth" replace />;
  const home = <Navigate to="/dashboard" replace />;

  /** A screen rebuilt from the dashboards canvas (docs/design/app/). */
  const fresh = (el: React.ReactNode) => (user ? <AppShell user={user} onLogout={handleLogout}>{el}</AppShell> : toLogin);
  /** A screen from the old dashboards, shown in the new frame until it is rebuilt. */
  const legacy = (el: React.ReactNode) => (user ? <AppShell user={user} onLogout={handleLogout} legacy>{el}</AppShell> : toLogin);

  const dashboard = () => {
    if (!user) return toLogin;
    switch (group) {
      case 'owner': return fresh(<OwnerHome user={user} />);
      case 'senior': return fresh(<NickiHome />);
      case 'leadNurse': return fresh(<LeadNurseHome />);
      case 'office': return fresh(<TracySignOff />);
      case 'remote': return fresh(<RemoteCalls />);
      case 'carer': return <CarerToday user={user} onLogout={handleLogout} />;
      case 'family': return <Family onLogout={handleLogout} />;
      case 'member': return <Member onLogout={handleLogout} />;
      default: return legacy(<Dashboard user={user} />);
    }
  };
  /** Show a screen only to the groups it belongs to; everyone else goes to their own home. */
  const only = (groups: string[], el: React.ReactNode) => (!user ? toLogin : group && groups.includes(group) ? el : home);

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
        
        {/* SIGNED-IN APP: each role has its own home (config/appNav.ts) */}
        <Route path="/dashboard" element={dashboard()} />
        <Route path="/all-regions" element={only(['owner', 'senior'], fresh(<NickiHome />))} />
        <Route path="/client-record" element={only(['owner', 'senior'], fresh(<ClientRecord />))} />
        <Route path="/diary" element={only(['leadNurse'], fresh(<LeadNurseDiary />))} />
        <Route path="/care-review" element={only(['leadNurse', 'senior'], fresh(<VideoCareReview />))} />
        <Route path="/messages" element={fresh(<AppMessages />)} />
        <Route path="/sign-off" element={only(['owner', 'office'], fresh(<TracySignOff />))} />
        <Route path="/joining" element={only(['owner', 'office'], fresh(<StaffJoining />))} />
        <Route path="/emails" element={only(['owner'], fresh(<AdminEmails />))} />
        <Route path="/remote-calls" element={only(['senior', 'remote'], fresh(<RemoteCalls />))} />
        <Route path="/visit-app" element={only(['carer'], <CarerVisit />)} />
        <Route path="/home-tablet" element={only(['carer'], <LiveInTablet onLogout={handleLogout} />)} />
        <Route path="/family/call" element={only(['family', 'member'], <VideoCallPhone />)} />
        <Route path="/member/tablet" element={only(['member'], <MemberTablet onLogout={handleLogout} />)} />
        <Route path="/member/tablet/call" element={only(['member'], <VideoIncomingTablet />)} />

        {/* OLD DASHBOARD SCREENS, in the new frame until each is rebuilt from the canvas */}
        <Route path="/clients" element={legacy(<Clients />)} />
        <Route path="/hr-personnel" element={legacy(<HRPersonnel />)} />
        <Route path="/finance-roi" element={legacy(<FinanceROI />)} />
        <Route path="/staff" element={<Navigate to="/hr-personnel" replace />} />
        <Route path="/billing" element={<Navigate to="/finance-roi" replace />} />
        <Route path="/schedule" element={legacy(<Schedule />)} />
        <Route path="/applications" element={user ? legacy(<Applications user={user} />) : toLogin} />
        <Route path="/legal/:doc" element={<Legal />} />
        <Route path="/documents" element={legacy(<Documents />)} />
        <Route path="/settings" element={user ? legacy(<Settings user={user} onUpdateUser={()=>{}} />) : toLogin} />
        <Route path="/ai-assistant" element={legacy(<AIAssistant />)} />
        <Route path="/accountant" element={legacy(<AccountantDashboard />)} />

        <Route path="/staff-portal" element={user ? <StaffTranslator className="staff-skin"><StaffPortal onLogout={handleLogout} /></StaffTranslator> : toLogin} />
        <Route path="/visit/:visitsId" element={user ? <StaffTranslator className="staff-skin"><StaffVisitApp /></StaffTranslator> : toLogin} />

        <Route path="/regions/:slug" element={<RegionPage />} />
        <Route path="/onboarding/:id" element={<StaffTranslator className="staff-skin"><ClientOnboarding /></StaffTranslator>} />
        <Route path="/staff-onboarding/:id" element={<StaffTranslator className="staff-skin"><StaffOnboarding /></StaffTranslator>} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

function App() { return <AppStateProvider><AppContent /></AppStateProvider>; }
export default App;
