import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Mail, Menu, Phone, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { CONTACT_PHONES, NAV_ITEMS } from '../../lib/constants';
import { classNames, telLink } from '../../lib/format';

export default function Header() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const phones = CONTACT_PHONES && CONTACT_PHONES.length ? CONTACT_PHONES : [settings.mobile].filter(Boolean);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5E0D8] bg-white/97 shadow-[0_1px_2px_rgba(17,17,17,0.04)] backdrop-blur">
      {/* Top contact bar */}
      <div className="hidden border-b border-[#E5E0D8] bg-[#F7F5F1] text-[#171717] md:block">
        <div className="mx-auto flex w-full max-w-[1800px] items-center px-4 py-1.5 sm:px-6 xl:px-8">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 pl-8 text-[12px] font-medium sm:pl-10">
            <a href={`mailto:${settings.email}`} className="inline-flex min-w-0 items-center gap-2 text-[#171717] transition hover:text-[#DF6417]">
              <Mail size={14} className="shrink-0 text-[#F47721]" />
              <span className="truncate">{settings.email}</span>
            </a>
            <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
              {phones.map((phone) => (
                <a key={phone} href={telLink(phone)} className="inline-flex items-center gap-2 whitespace-nowrap text-[#171717] transition hover:text-[#DF6417]">
                  <Phone size={14} className="shrink-0 text-[#F47721]" />
                  <span>{phone}</span>
                </a>
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Single-row header: logo + navigation */}
      <div className="mx-auto flex w-full max-w-[1800px] items-center gap-4 px-4 py-2.5 sm:px-6 xl:px-6 2xl:px-8">
        <div className="shrink-0 pl-5 sm:pl-6">
          <Logo className="block" />
        </div>

        <nav className="hidden min-w-0 flex-1 items-center xl:flex" aria-label="Primary navigation">
          <div className="flex min-w-0 items-center gap-x-0 2xl:gap-x-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  classNames(
                    'relative whitespace-nowrap rounded-md px-1 py-2 text-[10.5px] font-semibold tracking-[-0.03em] transition-colors duration-200 xl:px-1.5 xl:text-[11px] 2xl:px-2.5 2xl:text-[13px] 2xl:tracking-[-0.01em]',
                    isActive ? 'text-[#F47721]' : 'text-[#171717] hover:text-[#F47721]'
                  )
                }
              >
                {({ isActive }) => (
                  <span className="relative inline-flex items-center">
                    {item.navLabel || item.label}
                    <span
                      className={classNames(
                        'absolute -bottom-2 left-0 h-[2px] rounded-full bg-[#F47721] transition-all duration-200',
                        isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                      )}
                    />
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E5E0D8] bg-white text-[#171717] transition hover:bg-[#F7F5F1] xl:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open ? (
        <div className="border-t border-[#E5E0D8] bg-white xl:hidden">
          <div className="mx-auto w-full max-w-[1800px] px-4 py-4 sm:px-6">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    classNames(
                      'rounded-xl px-3.5 py-3 text-sm font-semibold transition',
                      isActive ? 'bg-[#FFF0E5] text-[#F47721]' : 'text-[#171717] hover:bg-[#F7F5F1] hover:text-[#F47721]'
                    )
                  }
                >
                  {item.navLabel || item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 space-y-2 border-t border-[#E5E0D8] pt-4 text-sm">
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-[#171717]">
                <Mail size={15} className="text-[#F47721]" /> <span className="break-all">{settings.email}</span>
              </a>
              {phones.map((phone) => (
                <a key={phone} href={telLink(phone)} className="flex items-center gap-2 text-[#171717]">
                  <Phone size={15} className="text-[#F47721]" /> {phone}
                </a>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
