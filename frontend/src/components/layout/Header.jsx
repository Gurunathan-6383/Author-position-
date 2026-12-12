import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Mail, Menu, Phone, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSettings } from '../../context/SettingsContext';
import { NAV_ITEMS } from '../../lib/constants';
import { classNames } from '../../lib/format';

export default function Header() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden border-b border-[#E5E0D8] bg-[#F7F5F1] text-[#171717] sm:block">
        <div className="container-x flex min-h-10 items-center justify-between gap-4 py-2 text-[12px] font-medium">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 text-[#171717] hover:text-[#DF6417]">
              <Mail size={14} className="text-[#F47721]" />
              <span>{settings.email}</span>
            </a>
            <a href={`tel:${settings.mobile}`} className="inline-flex items-center gap-2 text-[#171717] hover:text-[#DF6417]">
              <Phone size={14} className="text-[#F47721]" />
              <span>{settings.mobile}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-[#E5E0D8] bg-white/96 shadow-[0_1px_2px_rgba(17,17,17,0.04)] backdrop-blur">
        <div className="container-x flex min-h-[76px] items-center justify-between gap-4 py-3">
          <Logo className="shrink-0" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  classNames(
                    'relative rounded-lg px-3 py-2 text-sm font-semibold transition',
                    isActive
                      ? 'bg-[#FFF0E5] text-[#171717]'
                      : 'text-[#171717] hover:bg-[#FFF7F1] hover:text-[#171717]'
                  )
                }
              >
                {({ isActive }) => (
                  <span className="relative">
                    {item.navLabel || item.label}
                    {isActive ? <span className="absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-[#F47721]" /> : null}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E0D8] bg-white text-[#171717] hover:bg-[#F7F5F1] lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open ? (
          <div className="border-t border-[#E5E0D8] bg-white lg:hidden">
            <div className="container-x py-4">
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
                        isActive ? 'bg-[#FFF0E5] text-[#171717]' : 'text-[#171717] hover:bg-[#F7F5F1]'
                      )
                    }
                  >
                    {item.navLabel || item.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-4 space-y-2 border-t border-[#E5E0D8] pt-4 text-sm">
                <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-[#171717]">
                  <Mail size={15} className="text-[#F47721]" /> {settings.email}
                </a>
                <a href={`tel:${settings.mobile}`} className="flex items-center gap-2 text-[#171717]">
                  <Phone size={15} className="text-[#F47721]" /> {settings.mobile}
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
