import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { CONTACT_PHONES } from '../../lib/constants';
import { telLink, whatsappLink } from '../../lib/format';

export default function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();
  const phones = CONTACT_PHONES && CONTACT_PHONES.length ? CONTACT_PHONES : [settings.mobile].filter(Boolean);

  return (
    <footer className="border-t border-[#E5E0D8] bg-[#F7F5F1] text-[#171717]">
      <div className="h-1 w-full bg-[#F47721]" />
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:gap-16">
        <div>
          <Logo />
          <p className="mt-5 max-w-md text-[14px] leading-relaxed text-[#444444]">
            {settings.about_short}
          </p>
        </div>

        <div>
          <h3 className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#171717]">Contact information</h3>
          <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-[#171717]">
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[#F47721]" />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone size={16} className="mt-0.5 shrink-0 text-[#F47721]" />
              <div className="flex flex-col gap-1">
                {phones.map((phone) => (
                  <a key={phone} href={telLink(phone)} className="text-[#171717] hover:text-[#DF6417]">
                    {phone}
                  </a>
                ))}
              </div>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 text-[#171717] hover:text-[#DF6417]">
                <Mail size={16} className="shrink-0 text-[#F47721]" />
                <span className="break-all">{settings.email}</span>
              </a>
            </li>
            <li className="flex gap-3">
              <Clock size={16} className="mt-0.5 shrink-0 text-[#F47721]" />
              <span>{settings.office_hours}</span>
            </li>
          </ul>
          <a
            href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F47721] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#DF6417]"
          >
            <MessageCircle size={16} /> WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-[#E5E0D8]">
        <div className="container-x flex flex-col gap-2 py-5 text-[12px] text-[#444444] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.company_name}. All rights reserved.</p>
          <p>{settings.footer_note}</p>
        </div>
      </div>
    </footer>
  );
}
