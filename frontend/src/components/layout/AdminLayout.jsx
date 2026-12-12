import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Award, BookMarked, BookOpen, CalendarCheck2, ClipboardList, FileText, LayoutDashboard, LogOut, Menu, Presentation, Settings, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import Logo from '../ui/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../ui/Spinner';
import { classNames } from '../../lib/format';

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/journal-publication', label: 'Journal Publication', icon: FileText },
  { to: '/admin/book-isbn-publication', label: 'Book ISBN Publication', icon: BookMarked },
  { to: '/admin/conference-publication', label: 'Conference Publication', icon: Presentation },
  { to: '/admin/patent', label: 'Patent', icon: Award },
  { to: '/admin/book-chapters', label: 'Book Chapter (Scopus Index)', icon: BookOpen },
  { to: '/admin/enquiries', label: 'Client Enquiries', icon: ClipboardList },
  { to: '/admin/bookings', label: 'Reservations/Bookings', icon: CalendarCheck2 },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const title = useMemo(() => NAV.find((item) => location.pathname.startsWith(item.to))?.label || 'Admin', [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out');
    navigate('/admin/login', { replace: true });
  };

  const Sidebar = ({ mobile = false }) => (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-[#E5E0D8] px-5 py-5">
        <Logo compact />
        <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Admin Panel</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => mobile && setMobileOpen(false)}
              className={({ isActive }) =>
                classNames(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition',
                  isActive ? 'bg-[#FFF0E5] text-[#171717] ring-1 ring-[#F47721]/20' : 'text-[#171717] hover:bg-[#F7F5F1]'
                )
              }
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F5F1] text-[#F47721]">
                <Icon size={16} />
              </span>
              <span className="min-w-0">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#E5E0D8] p-4">
        <div className="mb-3 rounded-xl bg-[#F7F5F1] px-3 py-3">
          <p className="truncate text-sm font-semibold text-[#171717]">{admin?.name || 'Administrator'}</p>
          <p className="truncate text-xs text-[#666666]">{admin?.email || ''}</p>
        </div>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-[#171717] hover:bg-[#FFF0E5]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]"><LogOut size={16} /></span>
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F1] text-[#171717]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[290px] lg:flex-col lg:border-r lg:border-[#E5E0D8] lg:bg-white">
        <Sidebar />
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-[#171717]/30" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[300px] border-r border-[#E5E0D8] bg-white shadow-modal">
            <button type="button" className="absolute right-3 top-3 rounded-lg p-2 text-[#444444] hover:bg-[#F7F5F1]" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button>
            <Sidebar mobile />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[290px]">
        <header className="sticky top-0 z-30 border-b border-[#E5E0D8] bg-white/95 backdrop-blur">
          <div className="flex min-h-[72px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E0D8] bg-white text-[#171717] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                <Menu size={18} />
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Author Position Admin</p>
                <h1 className="text-[20px] font-semibold text-[#111111]">{title}</h1>
              </div>
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-[#171717]">{admin?.name || 'Administrator'}</p>
              <p className="text-xs text-[#666666]">{admin?.email || ''}</p>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


export function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();
  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F1]">
        <div className="flex flex-col items-center gap-3 text-[#F47721]">
          <Spinner size={28} />
          <p className="text-sm font-medium text-[#444444]">Checking your session...</p>
        </div>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}
