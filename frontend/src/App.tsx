import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import HomePage from '@/pages/public/HomePage';
import AboutPage from '@/pages/public/AboutPage';
import FounderPage from '@/pages/public/FounderPage';
import LeadershipPage from '@/pages/public/LeadershipPage';
import NationalGatesPage from '@/pages/public/NationalGatesPage';
import GateDetailPage from '@/pages/public/GateDetailPage';
import InternationalGatesPage from '@/pages/public/InternationalGatesPage';
import MinistryActivitiesPage from '@/pages/public/MinistryActivitiesPage';
import MissionsPage from '@/pages/public/MissionsPage';
import MissionDetailPage from '@/pages/public/MissionDetailPage';
import EventsPage from '@/pages/public/EventsPage';
import EventDetailPage from '@/pages/public/EventDetailPage';
import DailyWordPage from '@/pages/public/DailyWordPage';
import DailyWordDetailPage from '@/pages/public/DailyWordDetailPage';
import PartnerPage from '@/pages/public/PartnerPage';
import GivePage from '@/pages/public/GivePage';
import ContactPage from '@/pages/public/ContactPage';
import TestimoniesPage from '@/pages/public/TestimoniesPage';
import SearchPage from '@/pages/public/SearchPage';
import PrivacyPage from '@/pages/public/PrivacyPage';
import TermsPage from '@/pages/public/TermsPage';
import NotFoundPage from '@/pages/public/NotFoundPage';
import LoginPage from '@/pages/authentication/LoginPage';
import RegisterPage from '@/pages/authentication/RegisterPage';
import ForgotPasswordPage from '@/pages/authentication/ForgotPasswordPage';
import { useAuth } from '@/contexts/AuthContext';
import MemberDashboard from '@/pages/member/MemberDashboard';
import MemberMessagesPage from '@/pages/member/MemberMessagesPage';
import MemberProfilePage from '@/pages/member/MemberProfilePage';
import CommunityPage from '@/pages/member/CommunityPage';
import TemporaryVersesPage from '@/pages/member/TemporaryVersesPage';
import CallsPage from '@/pages/member/CallsPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import OfficeDashboard from '@/pages/admin/OfficeDashboard';
import AdminContentPage from '@/pages/admin/AdminContentPage';
import AdminDepartmentsPage from '@/pages/admin/AdminDepartmentsPage';
import AdminEventsPage from '@/pages/admin/AdminEventsPage';
import AdminDailyWordsPage from '@/pages/admin/AdminDailyWordsPage';
import AdminDonationsPage from '@/pages/admin/AdminDonationsPage';
import AdminMessagesPage from '@/pages/admin/AdminMessagesPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';
import AdminChatbotPage from '@/pages/admin/AdminChatbotPage';
import AccountSecurityPage from '@/pages/admin/AccountSecurityPage';

function Protected({ children, roles }: { children: JSX.Element; roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-midnight text-ivory font-display text-xl">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !user.roles.some(r => roles.includes(r) || r === 'super_admin')) return <Navigate to="/" replace />;
  return children;
}

const OFFICE_ROLES = ['founder', 'board_chair', 'committee_chair', 'finance_officer'];

function AdminHome() {
  const { user } = useAuth();
  const hasOffice = !!user?.roles?.some(role => OFFICE_ROLES.includes(role));
  return hasOffice ? <OfficeDashboard /> : <AdminDashboard />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/founder" element={<FounderPage />} />
        <Route path="/about/leadership" element={<LeadershipPage />} />
        <Route path="/gates/national" element={<NationalGatesPage />} />
        <Route path="/gates/national/:slug" element={<GateDetailPage type="national" />} />
        <Route path="/gates/international" element={<InternationalGatesPage />} />
        <Route path="/gates/international/:slug" element={<GateDetailPage type="international" />} />
        <Route path="/ministry/activities" element={<MinistryActivitiesPage />} />
        <Route path="/ministry/missions" element={<MissionsPage />} />
        <Route path="/ministry/missions/:slug" element={<MissionDetailPage />} />
        <Route path="/ministry/testimonies" element={<TestimoniesPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:slug" element={<EventDetailPage />} />
        <Route path="/daily-word" element={<DailyWordPage />} />
        <Route path="/daily-word/:id" element={<DailyWordDetailPage />} />
        <Route path="/verses" element={<div className="bg-pearl py-8 sm:py-12"><div className="container-shell"><TemporaryVersesPage publicView /></div></div>} />
        <Route path="/partner" element={<PartnerPage />} />
        <Route path="/give" element={<GivePage />} />
        <Route path="/give/success" element={<GivePage success />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/portal" element={<Protected><DashboardLayout scope="member" /></Protected>}>
        <Route index element={<MemberDashboard />} />
        <Route path="messages" element={<MemberMessagesPage />} />
        <Route path="community" element={<CommunityPage />} />
        <Route path="verses" element={<TemporaryVersesPage />} />
        <Route path="calls" element={<CallsPage />} />
        <Route path="profile" element={<MemberProfilePage />} />
      </Route>

      <Route path="/admin" element={<Protected roles={['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']}><DashboardLayout scope="admin" /></Protected>}>
        <Route index element={<AdminHome />} />
        <Route path="security" element={<AccountSecurityPage />} />
        <Route path="website" element={<AdminContentPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="departments" element={<AdminDepartmentsPage />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="daily-words" element={<AdminDailyWordsPage />} />
        <Route path="donations" element={<AdminDonationsPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="chatbot" element={<AdminChatbotPage />} />
      </Route>
    </Routes>
  );
}
