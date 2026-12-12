import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { useSettings } from '../../context/SettingsContext';
import { whatsappLink } from '../../lib/format';

function WhatsAppFab() {
  const { settings } = useSettings();
  return (
    <a
      href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
      target="_blank"
      rel="noreferrer"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#F47721] p-3.5 text-navy-900 shadow-[0_12px_30px_-8px_rgba(244,119,33,0.55)] transition hover:bg-[#DF6417] sm:bottom-6 sm:right-6"
      aria-label="Enquire on WhatsApp"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#F47721]-200/70" />
      <MessageCircle size={22} />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-[160px] group-hover:pr-1 sm:inline">
        WhatsApp enquiry
      </span>
    </a>
  );
}

export default function PublicLayout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-light text-navy-900">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
