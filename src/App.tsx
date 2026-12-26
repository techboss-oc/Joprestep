import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import { HotelProvider, useHotel } from './context/HotelContext';
import { ErrorBoundary, ScrollProgressBar } from './components/BrandMark';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { RoomsPage } from './pages/RoomsPage';
import { BookingPage } from './pages/BookingPage';
import { DiningPage } from './pages/DiningPage';
import { DigitalMenuPage } from './pages/DigitalMenuPage';
import { GuestPortalPage } from './pages/GuestPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  AboutPage,
  ContactPage,
  EventsPage,
  ExperiencesPage,
  GalleryPage,
  LegalPage,
  OffersPage,
} from './pages/SecondaryPages';

function AppShell() {
  const { currentPage, cmsContent, lastNotification } = useHotel();
  const [mapsQuotaHit, setMapsQuotaHit] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(() => {
    try {
      return window.localStorage.getItem('joprestep_cookie_ack') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onQuota = () => setMapsQuotaHit(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const acceptCookies = () => {
    setCookieDismissed(true);
    try {
      window.localStorage.setItem('joprestep_cookie_ack', '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  const whatsappUrl = `https://wa.me/${cmsContent.contact.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello JOPRESTEP HOTELS LIMITED Concierge, I need assistance.',
  )}`;

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'rooms':
        return <RoomsPage />;
      case 'dining':
        return <DiningPage />;
      case 'menu':
        return <DigitalMenuPage />;
      case 'experiences':
        return <ExperiencesPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'offers':
        return <OffersPage />;
      case 'events':
        return <EventsPage />;
      case 'contact':
        return <ContactPage />;
      case 'booking':
        return <BookingPage />;
      case 'portal':
        return <GuestPortalPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'privacy':
        return <LegalPage type="privacy" />;
      case 'terms':
        return <LegalPage type="terms" />;
      default:
        return <HomePage />;
    }
  };

  const isStandaloneApp = currentPage === 'menu' || currentPage === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#081224]">
      <ScrollProgressBar />

      {mapsQuotaHit && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm no-print">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      {/* Subtle Floating WhatsApp Concierge Button on Public Website */}
      {!isStandaloneApp && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with JOPRESTEP Concierge on WhatsApp"
          className="fixed bottom-5 right-5 z-30 w-12 h-12 bg-[#081224] text-[#DFC388] border border-[#C5A25D]/40 shadow-lg hover:bg-[#0F1F3D] flex items-center justify-center transition-colors no-print"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {lastNotification && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            className="fixed bottom-5 left-5 z-50 bg-[#081224] text-[#FCFBF8] border border-[#C5A25D]/45 px-5 py-3 text-xs font-medium shadow-xl max-w-sm no-print"
          >
            {lastNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle Bottom Cookie Bar (Non-blocking, compact) */}
      {!cookieDismissed && !isStandaloneApp && (
        <div className="fixed bottom-5 left-4 right-20 sm:left-auto sm:right-20 sm:max-w-sm z-30 bg-[#081224]/95 text-[#FCFBF8] border border-[#C5A25D]/35 shadow-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs no-print">
          <span className="text-slate-200 leading-snug">
            Essential cookies preserve booking dates and currency settings.
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={acceptCookies}
              className="px-3 py-1 bg-[#C5A25D] text-[#081224] hover:bg-[#D5B679] font-semibold transition-colors"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={acceptCookies}
              aria-label="Dismiss cookie notice"
              className="p-1 text-slate-400 hover:text-[#FCFBF8]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HotelProvider>
        <AppShell />
      </HotelProvider>
    </ErrorBoundary>
  );
}
