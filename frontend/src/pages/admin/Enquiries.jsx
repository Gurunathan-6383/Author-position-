import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  BookOpen,
  Building2,
  Check,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  History,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api, { getErrorMessage } from '../../lib/api';
import { formatDate, formatDateTime, formatMoney, whatsappLink, telLink } from '../../lib/format';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { Spinner } from '../../components/ui/Spinner';

const STATUS_TABS = [
  { key: 'all', label: 'All enquiries' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'booked', label: 'Booked' },
  { key: 'rejected', label: 'Rejected' },
];

const TYPE_LABELS = {
  book_chapter: 'Book chapter',
  research_paper: 'Research paper',
};

function DetailRow({ icon: Icon, label, value, href }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-muted">
        <Icon size={13} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{label}</p>
        {href ? (
          <a href={href} className="break-words text-[12.5px] font-medium text-[#F47721] hover:text-[#DF6417]">
            {value || '—'}
          </a>
        ) : (
          <p className="break-words text-[12.5px] font-medium text-ink">{value || '—'}</p>
        )}
      </div>
    </div>
  );
}

export default function AdminEnquiries({ bookingsOnly = false }) {
  useDocumentTitle('Admin · Enquiries');
  const toast = useToast();
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get('search') || '');
  const [status, setStatus] = useState(() => searchParams.get('status') || (bookingsOnly ? 'booked' : 'all'));
  const [type, setType] = useState(() => searchParams.get('type') || 'all');
  const [page, setPage] = useState(1);

  const detailId = searchParams.get('enquiry');

  const [detail, setDetail] = useState({ loading: false, data: null, error: '' });
  const [actionState, setActionState] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('xlsx');
  const [exportAll, setExportAll] = useState(true);
  const [exportFrom, setExportFrom] = useState('');
  const [exportTo, setExportTo] = useState('');
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, type]);

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/admin/enquiries', {
      params: {
        page,
        limit: 15,
        search: debouncedSearch || undefined,
        status: status === 'all' ? undefined : status,
        type: type === 'all' ? undefined : type,
      },
    });
    return { items: response.data.data, meta: response.data.meta };
  }, [page, debouncedSearch, status, type]);

  useEffect(() => {
    if (!detailId) {
      setDetail({ loading: false, data: null, error: '' });
      return undefined;
    }
    let active = true;
    setDetail((current) => ({ ...current, loading: true, error: '' }));
    api
      .get(`/admin/enquiries/${detailId}`)
      .then((response) => {
        if (active) {
          setDetail({ loading: false, data: response.data.data, error: '' });
          // Enquiry is marked read on the server when viewed; refresh list/badges.
          refetch();
          window.dispatchEvent(new Event('focus'));
        }
      })
      .catch((err) => {
        if (active) setDetail({ loading: false, data: null, error: getErrorMessage(err) });
      });
    return () => {
      active = false;
    };
  }, [detailId]);

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, page: 1, pages: 1, counts: {} };
  const counts = meta.counts || {};

  function openDetail(id) {
    const next = new URLSearchParams(searchParams);
    next.set('enquiry', String(id));
    setSearchParams(next);
  }

  function closeDetail() {
    const next = new URLSearchParams(searchParams);
    next.delete('enquiry');
    setSearchParams(next, { replace: true });
  }

  function reload(resetDetail = false) {
    refetch();
    if (detailId && !resetDetail) {
      api
        .get(`/admin/enquiries/${detailId}`)
        .then((response) => setDetail({ loading: false, data: response.data.data, error: '' }))
        .catch((err) => setDetail((current) => ({ ...current, error: getErrorMessage(err) })));
    }
  }

  async function runAction(note) {
    if (!actionState) return;
    const { action, enquiry } = actionState;
    setActionLoading(true);
    try {
      const response = await api.patch(`/admin/enquiries/${enquiry.id}/status`, {
        action,
        note: note || '',
      });
      toast.success(response.data.message || 'Enquiry updated');
      setActionState(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const response = await api.delete(`/admin/enquiries/${deleteTarget.id}`);
      toast.success(response.data.message || 'Enquiry deleted');
      setDeleteTarget(null);
      if (detailId && Number(detailId) === deleteTarget.id) closeDetail();
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  }

  function whatsappHref(enquiry) {
    return whatsappLink(
      enquiry.whatsapp || enquiry.mobile,
      `Hello ${enquiry.full_name}, this is the editorial desk regarding your enquiry ${enquiry.enquiry_code} for "${enquiry.title_snapshot}" (${enquiry.position_label}).`
    );
  }

  async function handleExport() {
    setExportError('');
    if (!exportAll) {
      if (!exportFrom || !exportTo) {
        setExportError('Please select both From Date and To Date, or choose "Export all enquiries".');
        return;
      }
      if (exportFrom > exportTo) {
        setExportError('From Date cannot be later than To Date.');
        return;
      }
    }
    setExportLoading(true);
    try {
      const params = {
        format: exportFormat,
        all: exportAll ? '1' : '0',
        from: exportAll ? undefined : exportFrom,
        to: exportAll ? undefined : exportTo,
        status: status === 'all' ? undefined : status,
        type: type === 'all' ? undefined : type,
        search: debouncedSearch || undefined,
      };
      const response = await api.get('/admin/enquiries/export', {
        params,
        responseType: 'blob',
      });
      const disposition = response.headers?.['content-disposition'] || '';
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const fallbackExt = exportFormat === 'pdf' ? 'pdf' : 'xlsx';
      const filename = match?.[1] || `client-enquiries.${fallbackExt}`;
      const blob = new Blob([response.data], { type: response.headers?.['content-type'] || 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Export downloaded');
      setExportOpen(false);
    } catch (err) {
      // When responseType is blob, server JSON errors come as Blob
      let message = getErrorMessage(err);
      const data = err?.response?.data;
      if (data instanceof Blob) {
        try {
          const text = await data.text();
          const json = JSON.parse(text);
          message = json?.error?.message || json?.message || message;
        } catch {
          // ignore parse error
        }
      }
      setExportError(message);
      toast.error(message);
    } finally {
      setExportLoading(false);
    }
  }

  const current = detail.data;
  const canApprove = current?.status === 'pending';
  const canBook = current?.status === 'approved';
  const canReject = current && ['pending', 'approved'].includes(current.status);

  const actionCopy = actionState
    ? {
        approve: {
          title: 'Approve this enquiry?',
          description: `The position “${actionState.enquiry.position_label}” for “${actionState.enquiry.title_snapshot}” will be marked as booked and held for ${actionState.enquiry.full_name}. The enquiry moves to Approved; use Mark as Booked once the offline confirmation is complete.`,
          label: 'Approve enquiry',
          variant: 'primary',
        },
        reject: {
          title: 'Reject this enquiry?',
          description: `The position “${actionState.enquiry.position_label}” will be released back to the public catalogue and this enquiry will be marked as rejected.`,
          label: 'Reject enquiry',
          variant: 'danger',
        },
        booked: {
          title: 'Mark this booking as confirmed?',
          description: `Confirm that the offline payment and manuscript milestones are settled. Enquiry ${actionState.enquiry.enquiry_code} will be marked as Booked.`,
          label: 'Mark as booked',
          variant: 'primary',
        },
      }[actionState.action]
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#111111]">{bookingsOnly ? 'Reservations / Bookings' : 'Client Enquiries'}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            View and manage customer enquiries, approvals, rejections, and booking confirmations.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm shrink-0"
          onClick={() => { setExportError(''); setExportOpen(true); }}
        >
          <Download size={15} /> Export
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STATUS_TABS.map((tab) => {
          const value = tab.key === 'all' ? counts.total ?? 0 : counts[tab.key] ?? 0;
          const active = status === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? 'border-[#F47721] bg-[#F47721] text-white shadow-sm'
                  : 'border-line bg-white text-navy-900 hover:border-[#F47721]/30 hover:bg-[#FFF0E5]'
              }`}
            >
              <p className={`text-[10px] font-bold uppercase tracking-[0.1em] ${active ? 'text-muted' : 'text-muted'}`}>
                {tab.label}
              </p>
              <p className="mt-1 text-[19px] font-bold leading-none">{value}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by code, name, email, mobile or title…"
              className="input pl-10"
              aria-label="Search enquiries"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="input max-w-[190px] py-2 text-xs"
              aria-label="Filter by publication type"
            >
              <option value="all">All publication types</option>
              <option value="book_chapter">Book chapters</option>
              <option value="research_paper">Research papers</option>
            </select>
            {search || status !== 'all' || type !== 'all' ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-rose-600"
                onClick={() => {
                  setSearch('');
                  setStatus('all');
                  setType('all');
                  setPage(1);
                }}
              >
                <X size={14} /> Clear
              </button>
            ) : null}
          </div>
        </div>
        <div className="mt-3 border-t border-line pt-3 text-xs text-muted">
          {loading ? (
            <span className="inline-flex items-center gap-2"><Spinner size={13} /> Loading enquiries…</span>
          ) : (
            <>
              <strong className="font-semibold text-ink">{meta.total}</strong> {meta.total === 1 ? 'enquiry' : 'enquiries'} match
              your filters
            </>
          )}
        </div>
      </div>

      {error ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center">
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="table-wrap p-5">
          <div className="space-y-3">
            {[0, 1, 2, 3, 4, 5].map((key) => <div key={key} className="skeleton h-12 w-full" />)}
          </div>
        </div>
      ) : items.length ? (
        <>
          <div className="table-wrap">
            <table className="table min-w-[1120px]">
              <thead>
                <tr>
                  <th>Enquiry</th>
                  <th>Client</th>
                  <th>Publication</th>
                  <th>Position</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        {Number(enquiry.is_read) === 0 ? <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#DC2626]" title="New enquiry" /> : null}
                        <div>
                          <button
                            type="button"
                            onClick={() => openDetail(enquiry.id)}
                            className="text-[11.5px] font-semibold text-[#F47721] hover:text-[#DF6417]"
                          >
                            {enquiry.enquiry_code}
                          </button>
                          <p className="mt-0.5 text-[10.5px] text-muted">{formatDate(enquiry.created_at)}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-[12px] font-semibold text-ink">{enquiry.full_name}</p>
                      <p className="text-[10.5px] text-muted">{enquiry.email}</p>
                      <p className="text-[10.5px] text-muted">{enquiry.mobile}</p>
                    </td>
                    <td className="max-w-[230px] whitespace-normal">
                      <p className="line-clamp-2 text-[11.5px] leading-snug text-ink">{enquiry.title_snapshot}</p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">
                        {TYPE_LABELS[enquiry.publication_type] || enquiry.publication_type}
                      </p>
                    </td>
                    <td className="text-[11.5px] text-muted">{enquiry.position_label}</td>
                    <td className="text-[11.5px] font-semibold text-navy-900">
                      {formatMoney(enquiry.price_at_enquiry, settings.currency_symbol)}
                    </td>
                    <td><StatusBadge status={enquiry.status} /></td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => openDetail(enquiry.id)}
                          title="View enquiry"
                          aria-label="View enquiry"
                        >
                          <Eye size={14} />
                        </button>
                        {enquiry.status === 'pending' ? (
                          <button
                            type="button"
                            className="icon-btn text-[#F47721] hover:border-[#F47721]/20 hover:text-[#DF6417]"
                            onClick={() => setActionState({ action: 'approve', enquiry })}
                            title="Approve enquiry"
                            aria-label="Approve enquiry"
                          >
                            <Check size={14} />
                          </button>
                        ) : null}
                        {enquiry.status === 'approved' ? (
                          <button
                            type="button"
                            className="icon-btn text-navy-900 hover:border-navy-200"
                            onClick={() => setActionState({ action: 'booked', enquiry })}
                            title="Mark as booked"
                            aria-label="Mark as booked"
                          >
                            <BadgeCheck size={14} />
                          </button>
                        ) : null}
                        {['pending', 'approved'].includes(enquiry.status) ? (
                          <button
                            type="button"
                            className="icon-btn text-rose-600 hover:border-rose-200"
                            onClick={() => setActionState({ action: 'reject', enquiry })}
                            title="Reject enquiry"
                            aria-label="Reject enquiry"
                          >
                            <X size={14} />
                          </button>
                        ) : null}
                        <a
                          href={whatsappHref(enquiry)}
                          target="_blank"
                          rel="noreferrer"
                          className="icon-btn text-[#F47721] hover:border-[#F47721]/30 hover:text-[#DF6417]"
                          title="Message on WhatsApp"
                          aria-label="Message on WhatsApp"
                        >
                          <MessageCircle size={14} />
                        </a>
                        <button
                          type="button"
                          className="icon-btn text-rose-600 hover:border-rose-200 hover:text-rose-700"
                          onClick={() => setDeleteTarget(enquiry)}
                          title="Delete enquiry"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} pages={meta.pages} onChange={setPage} disabled={loading} />
        </>
      ) : (
        <EmptyState
          icon={ClipboardList}
          title="No enquiries match those filters"
          description="New client enquiries appear here as soon as they are submitted on the public website."
          action={
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearch('');
                setStatus('all');
                setType('all');
              }}
            >
              Clear filters
            </button>
          }
        />
      )}

      <Modal
        open={Boolean(detailId)}
        onClose={closeDetail}
        title={current ? current.enquiry_code : 'Enquiry details'}
        subtitle={
          current
            ? `${TYPE_LABELS[current.publication_type] || 'Publication'} · received ${formatDateTime(current.created_at)}`
            : 'Loading the enquiry record…'
        }
        size="xl"
        footer={
          current ? (
            <>
              <button
                type="button"
                className="btn btn-danger mr-auto"
                onClick={() => setDeleteTarget(current)}
              >
                <Trash2 size={15} /> Delete
              </button>
              <a
                href={whatsappHref(current)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline text-[#F47721]"
              >
                <MessageCircle size={15} /> WhatsApp
              </a>
              {canReject ? (
                <button
                  type="button"
                  className="btn btn-outline text-rose-600"
                  onClick={() => setActionState({ action: 'reject', enquiry: current })}
                >
                  <X size={15} /> Reject
                </button>
              ) : null}
              {canApprove ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActionState({ action: 'approve', enquiry: current })}
                >
                  <Check size={15} /> Approve
                </button>
              ) : null}
              {canBook ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActionState({ action: 'booked', enquiry: current })}
                >
                  <BadgeCheck size={15} /> Mark as booked
                </button>
              ) : null}
            </>
          ) : (
            <button type="button" className="btn btn-outline" onClick={closeDetail}>
              Close
            </button>
          )
        }
      >
        {detail.loading ? (
          <div className="flex flex-col items-center gap-3 py-16 text-[#F47721]">
            <Spinner size={26} />
            <p className="text-sm text-muted">Loading enquiry…</p>
          </div>
        ) : detail.error ? (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12.5px] text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {detail.error}
          </div>
        ) : current ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={current.status} />
              <span className="badge badge-navy">{TYPE_LABELS[current.publication_type]}</span>
              <span className="badge badge-royal">{current.position_label}</span>
              <span className="ml-auto text-[12px] font-semibold text-navy-900">
                {formatMoney(current.price_at_enquiry, settings.currency_symbol)}
              </span>
            </div>

            <div className="rounded-xl border border-line bg-light p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                {current.publication_type === 'book_chapter' ? <BookOpen size={12} /> : <FileText size={12} />}
                Publication
              </p>
              <h3 className="mt-1.5 font-display text-[16px] font-semibold leading-snug text-navy-900">
                {current.title_snapshot}
              </h3>
              <p className="mt-1 text-[12px] text-muted">{current.subtitle_snapshot}</p>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">
                <UserRound size={13} /> Client details
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <DetailRow icon={UserRound} label="Full name" value={current.full_name} />
                <DetailRow icon={Mail} label="Email" value={current.email} href={`mailto:${current.email}`} />
                <DetailRow icon={Phone} label="Mobile" value={current.mobile} href={telLink(current.mobile)} />
                <DetailRow
                  icon={MessageCircle}
                  label="WhatsApp"
                  value={current.whatsapp}
                  href={whatsappHref(current)}
                />
                <DetailRow icon={Building2} label="College / university" value={current.college} />
                <DetailRow icon={BookOpen} label="Department" value={current.department} />
                <DetailRow icon={UserRound} label="Designation" value={current.designation} />
                <DetailRow icon={Clock3} label="Submitted" value={formatDateTime(current.created_at)} />
              </div>
            </div>

            {current.additional_requirements ? (
              <div>
                <h3 className="mb-2 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">
                  Additional requirements
                </h3>
                <p className="whitespace-pre-line rounded-xl border border-line bg-white p-3.5 text-[12.5px] leading-relaxed text-ink">
                  {current.additional_requirements}
                </p>
              </div>
            ) : null}

            {current.admin_note ? (
              <div className="rounded-xl border border-gold/50 bg-gold/15 px-3.5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-navy/70">Internal note</p>
                <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-navy-900">
                  {current.admin_note}
                </p>
              </div>
            ) : null}

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">
                <History size={13} /> Status history
              </h3>
              {current.history?.length ? (
                <ol className="space-y-3 border-l border-line pl-4">
                  {current.history.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#F47721]" />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={entry.to_status} />
                        <span className="text-[10.5px] text-muted">{formatDateTime(entry.created_at)}</span>
                      </div>
                      {entry.note ? (
                        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{entry.note}</p>
                      ) : null}
                      <p className="mt-0.5 text-[10px] text-muted">
                        {entry.changed_by_name ? `By ${entry.changed_by_name}` : 'Submitted by client'}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-[12px] text-muted">No history recorded yet.</p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {exportOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#171717]/35 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl rounded-2xl border border-[#E5E0D8] bg-white shadow-modal">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] px-6 py-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Client enquiries</p>
                <h2 className="mt-1 font-display text-[24px] font-semibold text-[#111111]">Export enquiries</h2>
                <p className="mt-1 text-sm text-[#444444]">Download real enquiry records as Excel or PDF.</p>
              </div>
              <button type="button" className="rounded-lg p-2 text-[#444444] hover:bg-[#F7F5F1]" onClick={() => !exportLoading && setExportOpen(false)} aria-label="Close"><X size={18} /></button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FBF8F3] p-4">
                <label className="flex items-center gap-3 text-sm font-medium text-[#171717]">
                  <input type="checkbox" className="checkbox" checked={exportAll} onChange={(e) => { setExportAll(e.target.checked); setExportError(''); }} />
                  Export all enquiries (no date filter)
                </label>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="label">From Date</span>
                    <input type="date" className="input" value={exportFrom} onChange={(e) => { setExportFrom(e.target.value); setExportError(''); }} disabled={exportAll} />
                  </label>
                  <label className="block">
                    <span className="label">To Date</span>
                    <input type="date" className="input" value={exportTo} onChange={(e) => { setExportTo(e.target.value); setExportError(''); }} disabled={exportAll} />
                  </label>
                </div>
                <p className="mt-2 text-[12px] text-[#666666]">When using a date range, both From and To dates are included.</p>
              </div>

              <div>
                <p className="label mb-2">Export format</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setExportFormat('xlsx')}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${exportFormat === 'xlsx' ? 'border-[#F47721] bg-[#FFF0E5] ring-1 ring-[#F47721]/20' : 'border-[#E5E0D8] bg-white hover:border-[#F47721]/30'}`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><FileSpreadsheet size={20} /></span>
                    <span>
                      <span className="block text-sm font-semibold text-[#171717]">Excel (.xlsx)</span>
                      <span className="block text-[12px] text-[#666666]">Formatted workbook</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportFormat('pdf')}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${exportFormat === 'pdf' ? 'border-[#F47721] bg-[#FFF0E5] ring-1 ring-[#F47721]/20' : 'border-[#E5E0D8] bg-white hover:border-[#F47721]/30'}`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700"><FileText size={20} /></span>
                    <span>
                      <span className="block text-sm font-semibold text-[#171717]">PDF (.pdf)</span>
                      <span className="block text-[12px] text-[#666666]">Printable report</span>
                    </span>
                  </button>
                </div>
              </div>

              {(status !== 'all' || type !== 'all' || debouncedSearch) ? (
                <p className="text-[12px] text-[#666666]">Current admin filters (status/type/search) will be applied to the export.</p>
              ) : null}
              {exportError ? <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{exportError}</div> : null}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#E5E0D8] px-6 py-4">
              <button type="button" className="btn btn-outline" onClick={() => setExportOpen(false)} disabled={exportLoading}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={handleExport} disabled={exportLoading}>
                <Download size={15} /> {exportLoading ? 'Preparing export...' : 'Download Export'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(actionState)}
        onClose={() => (actionLoading ? null : setActionState(null))}
        onConfirm={runAction}
        title={actionCopy?.title || 'Confirm action'}
        description={actionCopy?.description}
        confirmLabel={actionCopy?.label}
        variant={actionCopy?.variant || 'primary'}
        loading={actionLoading}
        noteLabel="Internal note (optional)"
        notePlaceholder="Visible to the editorial team only"
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => (deleteLoading ? null : setDeleteTarget(null))}
        onConfirm={handleDelete}
        title="Delete this enquiry?"
        description={
          deleteTarget
            ? `Enquiry ${deleteTarget.enquiry_code} from ${deleteTarget.full_name} will be permanently removed. If it is still holding a position, that position will be released back to the catalogue.`
            : ''
        }
        confirmLabel="Delete enquiry"
        loading={deleteLoading}
      />
    </div>
  );
}
