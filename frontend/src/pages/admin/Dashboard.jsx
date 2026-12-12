import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck2, Clock3, FileText, Mail, Plus, RefreshCw, Users } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api from '../../lib/api';
import { formatDate, formatMoney } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';

function StatCard({ label, value, hint, icon: Icon, to }) {
  const content = (
    <div className="rounded-2xl border border-[#E5E0D8] bg-white p-5 shadow-card transition hover:border-[#F47721]/30 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#666666]">{label}</p>
          <p className="mt-2 text-[30px] font-semibold leading-none text-[#111111]">{value}</p>
          {hint ? <p className="mt-2 text-[12px] leading-relaxed text-[#444444]">{hint}</p> : null}
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#F47721]">
          <Icon size={20} />
        </span>
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard');
  const { admin } = useAuth();
  const { settings } = useSettings();

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/admin/dashboard');
    return response.data.data;
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-8 w-72" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((k) => <div key={k} className="skeleton h-[128px] w-full" />)}
        </div>
        <div className="skeleton h-72 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p>{error}</p>
        <button type="button" className="btn btn-outline btn-sm mt-4" onClick={refetch}><RefreshCw size={14} /> Retry</button>
      </div>
    );
  }

  const { stats = {}, recent_enquiries = [] } = data || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Dashboard</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.02em] text-[#111111]">
            Welcome, {admin?.name?.split(' ')[0] || 'Administrator'}
          </h1>
          <p className="mt-2 text-[14px] text-[#444444]">Manage publications, enquiries, and reservations from one place.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/book-chapters" className="btn btn-primary btn-sm"><Plus size={14} /> Add Book Chapter</Link>
          <Link to="/admin/enquiries" className="btn btn-outline btn-sm">View Enquiries</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending enquiries" value={stats.pending_enquiries ?? 0} hint="Awaiting review" icon={Clock3} to="/admin/enquiries?status=pending" />
        <StatCard label="Available positions" value={stats.available_positions ?? 0} hint={`${stats.pending_positions ?? 0} on hold · ${stats.booked_positions ?? 0} booked`} icon={Users} to="/admin/book-chapters" />
        <StatCard label="Booked / approved" value={(stats.booked_enquiries ?? 0) + (stats.approved_enquiries ?? 0)} hint="Confirmed reservations" icon={CalendarCheck2} to="/admin/bookings" />
        <StatCard label="Total enquiries" value={stats.total_enquiries ?? 0} hint={`${stats.unread_messages ?? 0} unread messages`} icon={Mail} to="/admin/enquiries" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E0D8] bg-white p-5 shadow-card">
          <h2 className="text-[16px] font-semibold text-[#111111]">Publication categories</h2>
          <p className="mt-1 text-[13px] text-[#444444]">Active records in each admin section.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { label: 'Journal Publication', value: stats.total_journals ?? 0, to: '/admin/journal-publication', icon: FileText },
              { label: 'Book ISBN Publication', value: stats.total_book_isbn ?? 0, to: '/admin/book-isbn-publication', icon: BookOpen },
              { label: 'Conference Publication', value: stats.total_conference ?? 0, to: '/admin/conference-publication', icon: FileText },
              { label: 'Patent', value: stats.total_patents ?? 0, to: '/admin/patent', icon: FileText },
              { label: 'Book Chapter (Scopus Index)', value: stats.total_chapters ?? 0, to: '/admin/book-chapters', icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} to={item.to} className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E0D8] bg-[#FBF8F3] px-4 py-3 hover:border-[#F47721]/30">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]"><Icon size={16} /></span>
                    <span className="text-[13px] font-medium text-[#171717]">{item.label}</span>
                  </div>
                  <span className="text-[18px] font-semibold text-[#111111]">{item.value}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E0D8] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#111111]">Recent enquiries</h2>
              <p className="mt-1 text-[13px] text-[#444444]">Latest submissions from the website.</p>
            </div>
            <Link to="/admin/enquiries" className="text-sm font-semibold text-[#F47721] hover:text-[#DF6417]">View all</Link>
          </div>

          {recent_enquiries.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No enquiries yet" message="New enquiries will appear here." />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-left">
                    <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Ref</th>
                    <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Client</th>
                    <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Position</th>
                    <th className="py-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent_enquiries.map((enquiry) => (
                    <tr key={enquiry.id} className="border-b border-[#EFEAE3]">
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-[#171717]">{enquiry.enquiry_code}</p>
                        <p className="text-[11px] text-[#666666]">{formatDate(enquiry.created_at)}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-[#171717]">{enquiry.full_name}</p>
                        <p className="max-w-[220px] truncate text-[11px] text-[#666666]">{enquiry.title_snapshot}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-[#444444]">{enquiry.position_label}</td>
                      <td className="py-2.5"><StatusBadge status={enquiry.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
