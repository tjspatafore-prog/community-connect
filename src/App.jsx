import { useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { captureUtm } from '@/lib/utm';
import Home from '@/pages/Home';
import Children from '@/pages/Children';
import ChildDetail from '@/pages/ChildDetail';
import Donate from '@/pages/Donate';
import Catalog from '@/pages/Catalog';
import GiftDetail from '@/pages/GiftDetail';
import Campaigns from '@/pages/Campaigns';
import CampaignDetail from '@/pages/CampaignDetail';
import CreateCampaign from '@/pages/CreateCampaign';
import About from '@/pages/About';
import Blog from '@/pages/Blog';
import BlogPostDetail from '@/pages/BlogPostDetail';
import Gallery from '@/pages/Gallery';
import PrayerWall from '@/pages/PrayerWall';
import Volunteer from '@/pages/Volunteer';
import SponsorLanding from '@/pages/SponsorLanding';
import GiveLanding from '@/pages/GiveLanding';
import Portal from '@/pages/Portal';
import Admin from '@/pages/Admin';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Team from '@/pages/Team';
import TeamRegister from '@/pages/TeamRegister';
import Contact from '@/pages/Contact';
import MessageReply from '@/pages/MessageReply';
import PenPal from '@/pages/PenPal';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
    {/* Auth routes (standalone) */}
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/reset-password" element={<ResetPassword />} />
    <Route path="/team/register" element={<TeamRegister />} />

    {/* Public pages */}
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/children" element={<Children />} />
      <Route path="/children/:id" element={<ChildDetail />} />
      <Route path="/donate" element={<Donate />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/catalog/:id" element={<GiftDetail />} />
      <Route path="/campaigns" element={<Campaigns />} />
      <Route path="/campaigns/create" element={<CreateCampaign />} />
      <Route path="/campaigns/:id" element={<CampaignDetail />} />
      <Route path="/about" element={<About />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogPostDetail />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/prayer-wall" element={<PrayerWall />} />
      <Route path="/volunteer" element={<Volunteer />} />
      <Route path="/sponsor-a-child" element={<SponsorLanding />} />
      <Route path="/give" element={<GiveLanding />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/messages/:token" element={<MessageReply />} />

      {/* Gated: sponsor portal + admin */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/portal" element={<Portal />} />
        <Route path="/penpal" element={<PenPal />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/team" element={<Team />} />
      </Route>
    </Route>

    <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  useEffect(() => { captureUtm(); }, []);

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App