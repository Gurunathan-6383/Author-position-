import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Eye,
  Mail,
  MailOpen,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api, { getErrorMessage } from '../../lib/api';
import { formatDateTime, whatsappLink, telLink } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { Spinner } from '../../components/ui/Spinner';

const STATUS_TABS = [
  { key: 'all', label: 'All messages' },
  { key: 'new', label: 'New' },
  { key: 'read', label: 'Read' },
  { key: 'replied', label: 'Replied' },
];

export default function AdminMessages() {
  useDocumentTitle('Admin · Contact Messages');
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const detailId = searchParams.get('message');

  const [detail, setDetail] = useState({ loading: false, data: null, error: '' });
  const [updating, setUpdating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/admin/messages', {
      params: {
        page,
        limit: 15,
        search: debouncedSearch || undefined,
        status: status === 'all' ? undefined : status,
      },
    });
    return { items: response.data.data, meta: response.data.meta };
  }, [page, debouncedSearch, status]);

  useEffect(() => {
    if (!detailId) {
      setDetail({ loading: false, data: null, error: '' });
      return undefined;
    }
    let active = true;
    setDetail((current) => ({ ...current, loading: true, error: '' }));
    api
      .get(`/admin/messages/${detailId}`)
      .then((response) => {
        if (active) setDetail({ loading: false, data: response.data.data, error: '' });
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
    next.set('message', String(id));
    setSearchParams(next);
  }

  function closeDetail() {
    const next = new URLSearchParams(searchParams);
    next.delete('message');
    setSearchParams(next, { replace: true });
  }

  async function changeStatus(message, nextStatus) {
    setUpdating(true);
    try {
      const response = await api.patch(`/admin/messages/${message.id}`, { status: nextStatus });
      toast.success(response.data.message || 'Message updated');
      setDetail((current) => ({
        ...current,
        data: current.data ? { ...current.data, status: nextStatus } : current.data,
      }));
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const response = await api.delete(`/admin/messages/${deleteTarget.id}`);
      toast.success(response.data.message || 'Message deleted');
      setDeleteTarget(null);
      if (detailId && Number(detailId) === deleteTarget.id) closeDetail();
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  }

  const current = detail.data;
  const replyHref = current
    ? `mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}&body=${encodeURIComponent(
        `Dear ${current.name},\n\nThank you for contacting AuthorPosition Research Services.\n\n`
      )}`
    : '#';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-navy-900">Contact messages</h1>
        <p className="mt-1 text-[12.5px] text-muted">
          Messages submitted through the public contact form. Reply by email or WhatsApp and track follow-up status.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, subject or message…"
              className="input pl-10"
              aria-label="Search contact messages"
            />
          </div>
          {search || status !== 'all' ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm text-rose-600"
              onClick={() => {
                setSearch('');
                setStatus('all');
              }}
            >
              <X size={14} /> Clear
            </button>
          ) : null}
        </div>
        <div className="mt-3 border-t border-line pt-3 text-xs text-muted">
          {loading ? (
            <span className="inline-flex items-center gap-2"><Spinner size={13} /> Loading messages…</span>
          ) : (
            <>
              <strong className="font-semibold text-ink">{meta.total}</strong> {meta.total === 1 ? 'message' : 'messages'} in
              this view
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
            {[0, 1, 2, 3, 4].map((key) => <div key={key} className="skeleton h-12 w-full" />)}
          </div>
        </div>
      ) : items.length ? (
        <>
          <div className="table-wrap">
            <table className="table min-w-[900px]">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject & message</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((message) => {
                  const wa = whatsappLink(message.phone, `Hello ${message.name}, thank you for contacting AuthorPosition.`);
                  return (
                    <tr key={message.id}>
                      <td>
                        <p className="text-[12px] font-semibold text-ink">{message.name}</p>
                        <a href={`mailto:${message.email}`} className="text-[10.5px] text-[#F47721] hover:text-[#DF6417]">
                          {message.email}
                        </a>
                        {message.phone ? <p className="text-[10.5px] text-muted">{message.phone}</p> : null}
                      </td>
                      <td className="max-w-[380px] whitespace-normal">
                        <button
                          type="button"
                          onClick={() => openDetail(message.id)}
                          className="line-clamp-1 text-left text-[12px] font-semibold text-navy-900 hover:text-[#F47721]"
                        >
                          {message.subject}
                        </button>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted">{message.message}</p>
                      </td>
                      <td><StatusBadge status={message.status} /></td>
                      <td className="text-[11px] text-muted">{formatDateTime(message.created_at)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => openDetail(message.id)}
                            title="Read message"
                            aria-label="Read message"
                          >
                            <Eye size={14} />
                          </button>
                          <a
                            href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                            className="icon-btn text-[#F47721] hover:border-[#F47721]/30"
                            title="Reply by email"
                            aria-label="Reply by email"
                          >
                            <Mail size={14} />
                          </a>
                          {message.phone ? (
                            <a
                              href={wa}
                              target="_blank"
                              rel="noreferrer"
                              className="icon-btn text-[#F47721] hover:border-[#F47721]/30 hover:text-[#DF6417]"
                              title="WhatsApp"
                              aria-label="WhatsApp"
                            >
                              <MessageCircle size={14} />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            className="icon-btn text-rose-600 hover:border-rose-200 hover:text-rose-700"
                            onClick={() => setDeleteTarget(message)}
                            title="Delete message"
                            aria-label="Delete message"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} pages={meta.pages} onChange={setPage} disabled={loading} />
        </>
      ) : (
        <EmptyState
          icon={MailOpen}
          title="No contact messages match this view"
          description="Messages submitted from the public contact form will appear here."
          action={
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearch('');
                setStatus('all');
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
        title={current ? current.subject : 'Contact message'}
        subtitle={current ? `From ${current.name} · ${formatDateTime(current.created_at)}` : 'Loading message…'}
        size="lg"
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
              {current.phone ? (
                <a
                  href={whatsappLink(current.phone, `Hello ${current.name}, thank you for contacting AuthorPosition.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline text-[#F47721]"
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
              ) : null}
              {current.status === 'new' ? (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => changeStatus(current, 'read')}
                  disabled={updating}
                >
                  {updating ? <Spinner size={15} /> : <Check size={15} />} Mark read
                </button>
              ) : null}
              {current.status !== 'replied' ? (
                <button
                  type="button"
                  className="btn btn-outline text-[#F47721]"
                  onClick={() => changeStatus(current, 'replied')}
                  disabled={updating}
                >
                  {updating ? <Spinner size={15} /> : <CheckCheck size={15} />} Mark replied
                </button>
              ) : null}
              <a href={replyHref} className="btn btn-primary">
                <Mail size={15} /> Reply by email
              </a>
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
            <p className="text-sm text-muted">Loading message…</p>
          </div>
        ) : detail.error ? (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12.5px] text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {detail.error}
          </div>
        ) : current ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={current.status} />
              <span className="text-[11px] text-muted">Received {formatDateTime(current.created_at)}</span>
            </div>

            <div className="grid gap-3 rounded-xl border border-line bg-light p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 text-[#F47721]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Email</p>
                  <a href={`mailto:${current.email}`} className="text-[12.5px] font-medium text-[#F47721] hover:text-[#DF6417]">
                    {current.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 text-[#F47721]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Phone</p>
                  {current.phone ? (
                    <a href={telLink(current.phone)} className="text-[12.5px] font-medium text-[#F47721] hover:text-[#DF6417]">
                      {current.phone}
                    </a>
                  ) : (
                    <p className="text-[12.5px] text-muted">Not provided</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Message</p>
              <p className="whitespace-pre-line rounded-xl border border-line bg-white p-4 text-[13px] leading-relaxed text-ink">
                {current.message}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => (deleteLoading ? null : setDeleteTarget(null))}
        onConfirm={handleDelete}
        title="Delete this contact message?"
        description={
          deleteTarget
            ? `The message from ${deleteTarget.name} (“${deleteTarget.subject}”) will be permanently deleted.`
            : ''
        }
        confirmLabel="Delete message"
        loading={deleteLoading}
      />
    </div>
  );
}
