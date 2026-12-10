import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { whatsappLink } from '../../lib/format';

export default function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-white">
      <div className="h-1 w-full bg-gradient-to-r from-gold via-royal to-gold" />
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Logo light />
          <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-[#D1D1D1]">
            {settings.about_short}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-[#D1D1D1] ring-1 ring-white/10">
              <ShieldCheck size={13} className="text-gold" /> No upfront payment
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-[#D1D1D1] ring-1 ring-white/10">
              Transparent pricing
            </span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-[13px] text-[#D1D1D1]">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/book-chapters" className="hover:text-white">Book Chapters</Link></li>
            <li><Link to="/research-papers" className="hover:text-white">Research Paper Titles</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
            <li>
              <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-white">
                Admin Login <ArrowUpRight size={12} />
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#D1D1D1]">
            <li className="flex gap-2.5">
              <MapPin size={15} className="mt-0.5 shrink-0 text-gold" />
              <span>{settings.address}</span>
            </li>
            <li>
              <a href={`tel:${settings.mobile}`} className="flex items-center gap-2.5 hover:text-white">
                <Phone size={15} className="shrink-0 text-gold" /> {settings.mobile}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2.5 hover:text-white">
                <Mail size={15} className="shrink-0 text-gold" /> {settings.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Clock size={15} className="mt-0.5 shrink-0 text-gold" />
              <span>{settings.office_hours}</span>
            </li>
          </ul>
          <a
            href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-royal px-3.5 py-2 text-xs font-bold text-white transition hover:bg-royal-600"
          >
            <MessageCircle size={14} /> Chat on WhatsApp
          </a>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">Transparency note</h3>
          <p className="mt-4 text-[12px] leading-relaxed text-[#B8B8B8]">{settings.disclaimer}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-[11px] text-[#B8B8B8] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.company_name}. All rights reserved.</p>
          <p>{settings.footer_note}</p>
        </div>
      </div>
    </footer>
  );
}
