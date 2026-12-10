import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import Logo from '../../components/ui/Logo';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { formatDate } from '../../lib/format';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light text-royal">
        <div className="flex flex-col items-center gap-3">
          <Spinner size={28} />
          <p className="text-sm font-medium text-muted">Checking your session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Catalogue',
    items: [
      { to: '/admin/book-chapters', label: 'Book Chapters', icon: BookOpen, match: '/admin/book-chapters' },
      { to: '/admin/research-papers', label: 'Research Papers', icon: FileText, match: '/admin/research-papers' },
    ],
  },
  {
    label: 'Client desk',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: ClipboardList, badge: 'pending' },
      { to: '/admin/messages', label: 'Contact Messages', icon: Mail, badge: 'messages' },
    ],
  },
  {
    label: 'Configuration',
    items: [{ to: '/admin/settings', label: 'Website Settings', icon: Settings }],
  },
];

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'AD';
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [badges, setBadges] = useState({ pending: 0, unread: 0 });

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/dashboard')
      .then((response) => {
        if (!active) return;
        const stats = response.data.data.stats;
        setBadges({ pending: stats.pending_enquiries, unread: stats.unread_messages });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const currentLabel = (() => {
    if (location.pathname === '/admin') return 'Dashboard';
    if (location.pathname.startsWith('/admin/book-chapters')) return 'Book Chapters';
    if (location.pathname.startsWith('/admin/research-papers')) return 'Research Papers';
    if (location.pathname.startsWith('/admin/enquiries')) return 'Enquiries';
    if (location.pathname.startsWith('/admin/messages')) return 'Contact Messages';
    if (location.pathname.startsWith('/admin/settings')) return 'Website Settings';
    return 'Admin';
  })();

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebar = (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[270px] transform flex-col bg-navy text-white transition-transform duration-300 lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex h-[70px] items-center justify-between border-b border-white/10 px-5">
        <Logo light />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-[#D1D1D1] transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-3">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
          <ShieldCheck size={12} className="text-gold" /> Editorial console
        </p>
      </div>

      <nav className="modal-scroll flex-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const badgeValue =
                  item.badge === 'pending'
                    ? badges.pending
                    : item.badge === 'messages'
                      ? badges.unread
                      : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                          isActive
                            ? 'bg-[#302B38] text-[#FFF21A] shadow-sm ring-1 ring-[#FFF21A]/40'
                            : 'text-[#D1D1D1] hover:bg-[#302B38]/60 hover:text-white'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={16} className="shrink-0 text-[#A66BFF]" />
                        {item.label}
                      </span>
                      {badgeValue > 0 ? (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[10px] font-bold text-navy">
                          {badgeValue > 99 ? '99+' : badgeValue}
                        </span>
                      ) : null}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-[12px] font-medium text-[#B8B8B8] transition hover:bg-white/5 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <ExternalLink size={14} /> View public website
          </span>
          <ChevronRight size={13} className="opacity-40" />
        </Link>
        <div className="mt-2 flex items-center gap-2.5 rounded-xl bg-white/[0.05] p-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-royal text-[12px] font-bold text-white">
            {initials(admin?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold text-white">{admin?.name}</p>
            <p className="truncate text-[10px] text-[#B8B8B8]">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-[#B8B8B8] transition hover:bg-white/10 hover:text-white"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-light">
      {sidebar}
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-navy-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation overlay"
        />
      ) : null}

      <div className="lg:pl-[270px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-white transition hover:bg-[#A66BFF]/15 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </button>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="hidden text-muted sm:inline">Admin</span>
                <ChevronRight size={12} className="hidden text-muted/50 sm:block" />
                <span className="font-semibold text-white">{currentLabel}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden text-[11px] font-medium text-muted md:inline">{formatDate(new Date())}</span>
              <span className="hidden h-4 w-px bg-line md:block" />
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A66BFF]/15 text-[11px] font-bold text-royal">
                {initials(admin?.name)}
              </span>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="px-4 pb-6 text-[10.5px] text-muted sm:px-6 lg:px-8">
          AuthorPosition editorial console · Data is served live from MySQL.
        </footer>
      </div>
    </div>
  );
}
