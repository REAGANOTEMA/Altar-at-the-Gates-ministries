import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileAppBar from './MobileAppBar';
import ChatbotWidget from '@/components/common/ChatbotWidget';
import ScriptureReminder from '@/components/common/ScriptureReminder';
import InstallAppPrompt from '@/components/common/InstallAppPrompt';

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen bg-pearl text-midnight">
      <Navbar />
      <main className="pt-20 lg:pt-[112px] pb-20 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileAppBar />
      <ChatbotWidget />
      <ScriptureReminder />
      <InstallAppPrompt />
    </div>
  );
}
