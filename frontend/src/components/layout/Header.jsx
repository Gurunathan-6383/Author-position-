import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Mail, Menu, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { classNames, whatsappLink } from '../../lib/format';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/book-chapters', label: 'Book Chapters' },
  { to: '/research-papers', label: 'Research Paper Titles' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Header() {
  const { settings } = useSettings();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="hidden border-b border-white/10 bg-navy-900 text-[#D1D1D1] sm:block">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-[11.5px] font-medium">
          <div className="flex items-center gap-5">
            <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail size={12} /> {settings.email}
            </a>
            <a href={`tel:${settings.mobile}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone size={12} /> {settings.mobile}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-[#D1D1D1]">
              <ShieldCheck size={13} className="text-gold" />
              Payment only after acceptance
            </span>
            <span className="h-3 w-px bg-white/15" />
            <Link to="/admin/login" className="hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy/95 backdrop-blur supports-[backdrop-filter]:bg-navy/90">
        <div className="container-x flex h-[70px] items-center justify-between gap-4">
          <Logo light />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  classNames('nav-link', isActive && 'nav-link-active font-semibold')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <a
              href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline btn-sm"
            >
              <MessageCircle size={15} className="text-royal" />
              WhatsApp
            </a>
            <Link to="/book-chapters" className="btn btn-primary btn-sm">
              Reserve a position
              <ArrowRight size={15} />
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white transition hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open ? (
          <div className="border-t border-white/10 bg-navy lg:hidden">
            <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    classNames(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white',
                      isActive && 'bg-white/10 text-gold'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <MessageCircle size={15} className="text-royal" /> WhatsApp
                </a>
                <Link to="/book-chapters" className="btn btn-primary btn-sm">
                  Reserve <ArrowRight size={15} />
                </Link>
              </div>
              <div className="mt-3 flex flex-col gap-1.5 border-t border-white/10 pt-3 text-xs text-[#B8B8B8]">
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2">
                  <Mail size={13} /> {settings.email}
                </a>
                <a href={`tel:${settings.mobile}`} className="inline-flex items-center gap-2">
                  <Phone size={13} /> {settings.mobile}
                </a>
              </div>
            </nav>
          </div>
        ) : null}
      </header>
    </>
  );
}
