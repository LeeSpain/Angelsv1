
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
import ClientFile from './pages/app/ClientFile';
import CarerVisit from './pages/app/CarerVisit';
import LiveInTablet from './pages/app/LiveInTablet';
import Family from './pages/app/Family';
import Member from './pages/app/Member';
import MemberTablet from './pages/app/MemberTablet';
import AdminEmails from './pages/app/AdminEmails';
import RemoteCalls from './pages/app/RemoteCalls';
import { VideoCallPhone, VideoCareReview, VideoIncomingTablet } from './pages/app/VideoScreens';
import { VIEW_AS } from './config/appNav';
import AppClients from './pages/app/AppClients';
import AppRota from './pages/app/AppRota';
import AppTeam from './pages/app/AppTeam';
import AppMoney from './pages/app/AppMoney';
import AppDocuments from './pages/app/AppDocuments';
import AppRecruiting from './pages/app/AppRecruiting';
import AppSettings from './pages/app/AppSettings';
import CarerMore from './pages/app/CarerMore';
import LinkNotActive from './pages/app/LinkNotActive';
import AppEnquiries from './pages/app/AppEnquiries';
import AppIncidents from './pages/app/AppIncidents';
import AppRequests from './pages/app/AppRequests';
import { CarerIncident, CarerMessages } from './pages/app/CarerExtras';
import { FamilyMessages, FamilyNotifications } from './pages/app/FamilyExtras';
import { MemberMessages, MemberPlan } from './pages/app/MemberExtras';
import ApplicationStatus from './pages/ApplicationStatus';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Legal from './pages/Legal';
import Login from './pages/Login';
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

  /** Name and sign-in email from Settings. Kept the same way the sign-in keeps the user. */
  const updateUser = (data: Partial<User>) => { if (user) handleLogin({ ...user, ...data }); };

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

  /** Every signed-in office screen sits in the same frame. */
  const fresh = (el: React.ReactNode) => (user ? <AppShell user={user} onLogout={handleLogout}>{el}</AppShell> : toLogin);

  const dashboard = () => {
    if (!user) return toLogin;
    switch (group) {
      case 'owner': return fresh(<OwnerHome user={user} />);
      case 'senior': return fresh(<NickiHome />);
      case 'leadNurse': return fresh(<LeadNurseHome />);
      case 'office': return fresh(<TracySignOff />);
      case 'remote': return fresh(<RemoteCalls />);
      case 'carer': return <CarerToday user={user} onLogout={handleLogout} />;
      case 'family': return <Family user={user} onLogout={handleLogout} />;
      case 'member': return <Member user={user} onLogout={handleLogout} />;
      case 'hr': return fresh(<AppTeam user={user} />);
      case 'accountant': return fresh(<AppMoney readOnly />);
      default: return fresh(<AppTeam user={user} />);
    }
  };
  const OFFICE = ['owner', 'senior', 'leadNurse', 'office', 'hr'];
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
        <Route path="/careers/application" element={<ApplicationStatus />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/app" element={<AppPage />} />
        <Route path="/ask-angels" element={<AskAngels />} />
        
        {/* SIGNED-IN APP: each role has its own home (config/appNav.ts) */}
        <Route path="/dashboard" element={dashboard()} />
        <Route path="/all-regions" element={only(['owner', 'senior'], fresh(<NickiHome owner={group === 'owner'} />))} />
        <Route path="/client-record" element={<Navigate to="/clients" replace />} />
        <Route path="/diary" element={only(['leadNurse'], fresh(<LeadNurseDiary />))} />
        <Route path="/care-review" element={only(['leadNurse'], fresh(<VideoCareReview />))} />
        <Route path="/messages" element={only(OFFICE, fresh(<AppMessages oversight={group === 'owner' || group === 'senior'} userName={user ? user.name : ''} />))} />
        <Route path="/sign-off" element={only(['owner', 'office'], fresh(<TracySignOff />))} />
        <Route path="/joining" element={only(OFFICE, fresh(<StaffJoining />))} />
        <Route path="/emails" element={only(['owner', 'senior'], fresh(<AdminEmails readOnly={group !== 'owner'} />))} />
        <Route path="/remote-calls" element={<Navigate to="/dashboard" replace />} />
        <Route path="/enquiries" element={only(['owner', 'senior', 'leadNurse', 'office'], fresh(<AppEnquiries />))} />
        <Route path="/incidents" element={user ? only(['owner', 'senior', 'leadNurse', 'office'], fresh(<AppIncidents user={user} />)) : toLogin} />
        <Route path="/requests" element={user ? only(OFFICE, fresh(<AppRequests user={user} />)) : toLogin} />
        <Route path="/visit-app" element={only(['carer'], <CarerVisit />)} />
        <Route path="/carer-messages" element={user ? only(['carer'], <CarerMessages user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/report-incident" element={user ? only(['carer'], <CarerIncident user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/family/messages" element={user ? only(['family'], <FamilyMessages user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/family/notifications" element={user ? only(['family'], <FamilyNotifications user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/member/plan" element={user ? only(['member'], <MemberPlan user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/member/messages" element={user ? only(['member'], <MemberMessages user={user} onLogout={handleLogout} />) : toLogin} />
        <Route path="/home-tablet" element={only(['carer'], <LiveInTablet onLogout={handleLogout} />)} />
        <Route path="/family/call" element={only(['family', 'member'], <VideoCallPhone />)} />
        <Route path="/member/tablet" element={only(['member'], <MemberTablet onLogout={handleLogout} />)} />
        <Route path="/member/tablet/call" element={only(['member'], <VideoIncomingTablet />)} />

        {/* WORKING SCREENS: real records, same frame and layout as the role screens */}
        <Route path="/clients" element={only(OFFICE, fresh(<AppClients />))} />
        <Route path="/clients/:id" element={user ? only(OFFICE, fresh(<ClientFile user={user} canMoney={group === 'owner' || group === 'office' || group === 'senior'} />)) : toLogin} />
        <Route path="/rota" element={only(OFFICE, fresh(<AppRota />))} />
        <Route path="/team" element={user ? only(OFFICE, fresh(<AppTeam user={user} />)) : toLogin} />
        <Route path="/recruiting" element={user ? only(OFFICE, fresh(<AppRecruiting user={user} />)) : toLogin} />
        <Route path="/money" element={only(['owner', 'office', 'accountant', 'senior'], fresh(<AppMoney readOnly={group === 'accountant' || group === 'senior'} />))} />
        <Route path="/documents" element={only([...OFFICE, 'accountant'], fresh(<AppDocuments />))} />
        <Route path="/settings" element={user ? only([...OFFICE, 'accountant'], fresh(<AppSettings user={user} onUpdateUser={updateUser} onLogout={handleLogout} showEmails={group === 'owner' || group === 'senior'} />)) : toLogin} />
        <Route path="/my-rota" element={user ? only(['carer'], <CarerMore user={user} onLogout={handleLogout} tab="rota" />) : toLogin} />
        <Route path="/me" element={user ? only(['carer'], <CarerMore user={user} onLogout={handleLogout} tab="me" />) : toLogin} />
        <Route path="/legal/:doc" element={<Legal />} />

        {/* Old addresses still work */}
        <Route path="/schedule" element={<Navigate to="/rota" replace />} />
        <Route path="/hr-personnel" element={<Navigate to="/team" replace />} />
        <Route path="/staff" element={<Navigate to="/team" replace />} />
        <Route path="/applications" element={<Navigate to="/recruiting" replace />} />
        <Route path="/finance-roi" element={<Navigate to="/money" replace />} />
        <Route path="/billing" element={<Navigate to="/money" replace />} />
        <Route path="/accountant" element={<Navigate to="/money" replace />} />
        <Route path="/ai-assistant" element={<Navigate to="/dashboard" replace />} />
        <Route path="/staff-portal" element={<Navigate to="/my-rota" replace />} />
        <Route path="/visit/:visitsId" element={<Navigate to="/visit-app" replace />} />

        <Route path="/regions/:slug" element={<RegionPage />} />
        <Route path="/onboarding/:id" element={<LinkNotActive />} />
        <Route path="/staff-onboarding/:id" element={<LinkNotActive />} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

function App() { return <AppStateProvider><AppContent /></AppStateProvider>; }
export default App;
