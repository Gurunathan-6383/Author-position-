import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({ label, value, hint, icon: Icon, tone, to }) {
  const tones = {
    gold: 'bg-gold/20 text-navy',
    emerald: 'bg-[#A66BFF]/15 text-[#C49BFF]',
    royal: 'bg-[#A66BFF]/15 text-royal',
    navy: 'bg-navy-50 text-white',
    rose: 'bg-rose-50 text-rose-600',
  };
  const content = (
    <div className="card flex items-start justify-between gap-3 p-4 transition hover:border-royal/25 hover:shadow-lift">
      <div className="min-w-0">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-muted">{label}</p>
        <p className="mt-2 text-[26px] font-bold leading-none text-white">{value}</p>
        {hint ? <p className="mt-1.5 text-[11px] leading-snug text-muted">{hint}</p> : null}
      </div>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.royal}`}>
        <Icon size={18} />
      </span>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function AdminDashboard() {
  useDocumentTitle('Admin · Dashboard');
  const { admin } = useAuth();
  const { settings } = useSettings();

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/admin/dashboard');
    return response.data.data;
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="skeleton h-7 w-72" />
          <div className="skeleton h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => <div key={key} className="skeleton h-[122px] w-full" />)}
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="skeleton h-72 w-full xl:col-span-2" />
          <div className="skeleton h-72 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card flex flex-col items-start gap-3 border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        <p>{error}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  const { stats, monthly = [], recent_enquiries = [], recent_messages = [] } = data || {};
  const maxMonthly = Math.max(1, ...monthly.map((item) => item.total));
  const occupancy = stats?.occupancy_rate || 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-royal">
            <CalendarDays size={13} />
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white">
            {greeting()}, {admin?.name?.split(' ')[0] || 'Administrator'}.
          </h1>
          <p className="mt-1 text-[12.5px] text-muted">
            Here is the live position and enquiry activity across the catalogue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/book-chapters" className="btn btn-outline btn-sm">
            <Plus size={14} /> Manage chapters
          </Link>
          <Link to="/admin/research-papers" className="btn btn-outline btn-sm">
            <Plus size={14} /> Manage papers
          </Link>
          <Link to="/admin/enquiries?status=pending" className="btn btn-primary btn-sm">
            <ClipboardList size={14} /> Review enquiries
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending enquiries"
          value={stats?.pending_enquiries ?? 0}
          hint="Awaiting editorial approval"
          icon={Clock3}
          tone="gold"
          to="/admin/enquiries?status=pending"
        />
        <StatCard
          label="Available positions"
          value={stats?.available_positions ?? 0}
          hint={`${stats?.pending_positions ?? 0} on hold · ${stats?.booked_positions ?? 0} filled`}
          icon={CheckCircle2}
          tone="emerald"
          to="/admin/book-chapters"
        />
        <StatCard
          label="Booked positions"
          value={stats?.booked_positions ?? 0}
          hint={`${occupancy}% of all positions committed`}
          icon={Users}
          tone="royal"
          to="/admin/enquiries?status=booked"
        />
        <StatCard
          label="Total enquiries"
          value={stats?.total_enquiries ?? 0}
          hint={`${stats?.approved_enquiries ?? 0} approved · ${stats?.rejected_enquiries ?? 0} rejected`}
          icon={ClipboardList}
          tone="navy"
          to="/admin/enquiries"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-white">
                <TrendingUp size={15} className="text-royal" /> Enquiry volume
              </h2>
              <p className="mt-0.5 text-[11.5px] text-muted">Enquiries received over the last six months.</p>
            </div>
            <span className="badge badge-royal">{stats?.total_enquiries ?? 0} total</span>
          </div>

          <div className="mt-6 flex h-52 items-end gap-2 border-b border-line pb-0 sm:gap-4">
            {monthly.map((item) => (
              <div key={item.month} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10.5px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  {item.total}
                </span>
                <div
                  className="w-full max-w-[54px] rounded-t-lg bg-gradient-to-t from-royal to-royal-400 transition-all group-hover:from-navy group-hover:to-royal-500"
                  style={{ height: `${Math.max(item.total ? 6 : 2, (item.total / maxMonthly) * 100)}%` }}
                  title={`${item.total} enquiries in ${item.month}`}
                />
                <span className="text-[10.5px] font-medium text-muted">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4">
            {[
              ['Book chapters', stats?.total_chapters ?? 0, BookOpen],
              ['Research papers', stats?.total_papers ?? 0, FileText],
              ['Total positions', stats?.total_positions ?? 0, Users],
              ['Unread messages', stats?.unread_messages ?? 0, Mail],
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-xl bg-light px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  <Icon size={11} /> {label}
                </p>
                <p className="mt-1 text-[17px] font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-white">Position occupancy</h2>
              <p className="mt-0.5 text-[11.5px] text-muted">Held or booked across all listings.</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A66BFF]/15 text-royal">
              <Wallet size={18} />
            </span>
          </div>

          <div className="mt-6">
            <div className="flex items-end justify-between">
              <p className="text-[34px] font-bold leading-none text-white">{occupancy}%</p>
              <p className="text-[11px] text-muted">{stats?.total_positions ?? 0} positions</p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold via-royal-400 to-royal transition-all"
                style={{ width: `${Math.min(100, occupancy)}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-gold/20 px-2 py-2.5">
                <p className="text-[17px] font-bold text-white">{stats?.available_positions ?? 0}</p>
                <p className="text-[10px] font-semibold text-navy/60">Available</p>
              </div>
              <div className="rounded-xl bg-[#A66BFF]/15 px-2 py-2.5">
                <p className="text-[17px] font-bold text-[#C49BFF]">{stats?.pending_positions ?? 0}</p>
                <p className="text-[10px] font-semibold text-royal-700/70">On hold</p>
              </div>
              <div className="rounded-xl bg-navy/5 px-2 py-2.5">
                <p className="text-[17px] font-bold text-white">{stats?.booked_positions ?? 0}</p>
                <p className="text-[10px] font-semibold text-muted">Filled</p>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-light p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <MessageSquare size={12} className="text-royal" /> Contact inbox
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              {stats?.total_messages ?? 0} messages received, {stats?.unread_messages ?? 0} still unread.
            </p>
            <Link to="/admin/messages" className="link-arrow mt-2 text-[11.5px]">
              Open inbox <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className="table-wrap">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="text-[14px] font-semibold text-white">Recent enquiries</h2>
              <p className="mt-0.5 text-[11.5px] text-muted">The latest submissions from the public website.</p>
            </div>
            <Link to="/admin/enquiries" className="link-arrow text-[11.5px]">
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {recent_enquiries.length ? (
            <table className="table min-w-[760px]">
              <thead>
                <tr>
                  <th>Enquiry</th>
                  <th>Client</th>
                  <th>Publication</th>
                  <th>Position</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent_enquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>
                      <Link
                        to={`/admin/enquiries?enquiry=${enquiry.id}`}
                        className="text-[11.5px] font-semibold text-royal hover:text-[#C49BFF]"
                      >
                        {enquiry.enquiry_code}
                      </Link>
                      <p className="mt-0.5 text-[10.5px] text-muted">{formatDate(enquiry.created_at)}</p>
                    </td>
                    <td>
                      <p className="text-[12px] font-semibold text-ink">{enquiry.full_name}</p>
                      <p className="text-[10.5px] text-muted">{enquiry.email}</p>
                    </td>
                    <td className="max-w-[220px] whitespace-normal">
                      <p className="line-clamp-2 text-[11.5px] leading-snug text-ink">{enquiry.title_snapshot}</p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">
                        {enquiry.publication_type === 'book_chapter' ? 'Book chapter' : 'Research paper'}
                      </p>
                    </td>
                    <td className="text-[11.5px] text-muted">{enquiry.position_label}</td>
                    <td className="text-[11.5px] font-semibold text-white">
                      {formatMoney(enquiry.price_at_enquiry, settings.currency_symbol)}
                    </td>
                    <td><StatusBadge status={enquiry.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-5">
              <EmptyState
                icon={ClipboardList}
                title="No enquiries yet"
                description="New enquiries from the public website will appear here."
                className="border-0 py-8"
              />
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-white">Latest messages</h2>
              <p className="mt-0.5 text-[11.5px] text-muted">Contact form submissions.</p>
            </div>
            <Link to="/admin/messages" className="icon-btn" aria-label="Open contact messages">
              <ArrowUpRight size={14} />
            </Link>
          </div>

          {recent_messages.length ? (
            <ul className="mt-3 divide-y divide-line">
              {recent_messages.map((message) => (
                <li key={message.id}>
                  <Link
                    to={`/admin/messages?message=${message.id}`}
                    className="flex items-start gap-2.5 py-3 transition hover:opacity-80"
                  >
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        message.status === 'new' ? 'bg-gold' : 'bg-navy/20'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center justify-between gap-2 text-[12px] font-semibold text-white">
                        <span className="truncate">{message.name}</span>
                        <span className="shrink-0 text-[9.5px] font-medium text-muted">
                          {formatDate(message.created_at)}
                        </span>
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted">{message.subject}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-line bg-light px-4 py-8 text-center">
              <Mail size={20} className="mx-auto text-muted/40" />
              <p className="mt-2 text-[12px] font-medium text-muted">No contact messages yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
