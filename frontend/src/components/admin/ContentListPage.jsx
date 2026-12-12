import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FileText,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api, { getErrorMessage } from '../../lib/api';
import { PUBLICATION_TYPES } from '../../lib/constants';
import { formatFee } from '../../lib/format';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import EmptyState from '../ui/EmptyState';
import Pagination from '../ui/Pagination';
import ConfirmDialog from '../ui/ConfirmDialog';
import { Spinner } from '../ui/Spinner';
import BookCover from '../ui/BookCover';
import ListingFormModal from './ListingFormModal';

const QUARTILES = ['Q1', 'Q2', 'Q3', 'Q4'];
const ISSUE_TYPES = ['Special Issue', 'Regular Issue'];

function PositionPill({ position, onClick, disabled }) {
  const tone =
    position.status === 'available'
      ? 'border-gold/50 bg-gold/20 text-navy'
      : position.status === 'pending'
        ? 'border-[#F47721]/20 bg-[#FFF0E5] text-[#F47721]'
        : 'border-navy-100 bg-navy/5 text-muted';
  const label = position.status === 'available' ? 'Available' : position.status === 'pending' ? 'On hold' : 'Filled';
  return (
    <button
      type="button"
      onClick={() => onClick?.(position)}
      disabled={disabled || position.status !== 'available' && position.status !== 'booked'}
      title={`${position.position_label} · ${label} · ${formatFee(position.price)}`}
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold transition ${tone} ${
        disabled ? 'cursor-not-allowed' : 'hover:brightness-95'
      }`}
    >
      {position.status === 'pending' ? <Lock size={9} /> : null}
      {position.position_number}
    </button>
  );
}

export default function ContentListPage({ type }) {
  const config = PUBLICATION_TYPES[type];
  const isChapter = type === 'book_chapter';
  useDocumentTitle(`Admin · ${config.plural}`);
  const toast = useToast();
  const { settings } = useSettings();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [published, setPublished] = useState('all');
  const [level, setLevel] = useState('');
  const [issue, setIssue] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusSaving, setStatusSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, published, level, issue, type]);

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get(config.adminApi, {
      params: {
        page,
        limit: 12,
        search: debouncedSearch || undefined,
        published: published === 'all' ? undefined : published,
        level: level || undefined,
        issue_type: issue || undefined,
      },
    });
    return { items: response.data.data, meta: response.data.meta };
  }, [page, debouncedSearch, published, level, issue, type]);

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, page: 1, pages: 1 };
  const filtersActive = Boolean(debouncedSearch || published !== 'all' || level || issue);

  function clearFilters() {
    setSearch('');
    setPublished('all');
    setLevel('');
    setIssue('');
    setPage(1);
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(listing) {
    setEditing(listing);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await api.delete(`${config.adminApi}/${deleteTarget.id}`);
      toast.success(response.data.message || 'Record deleted');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  async function handlePositionStatus() {
    if (!statusTarget) return;
    const { listing, position } = statusTarget;
    const nextStatus = position.status === 'available' ? 'booked' : 'available';
    setStatusSaving(true);
    try {
      const response = await api.patch(
        `${config.adminApi}/${listing.id}/positions/${position.id}/status`,
        { status: nextStatus }
      );
      toast.success(response.data.message || 'Position updated');
      setStatusTarget(null);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setStatusSaving(false);
    }
  }

  const nextStatus = statusTarget?.position.status === 'available' ? 'booked' : 'available';

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy-900">{config.plural}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {isChapter
              ? 'Manage chapter listings, publisher links, per-position prices and live availability.'
              : 'Manage journal paper titles, issue types, target journals and author positions.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary shrink-0" onClick={openCreate}>
          <Plus size={16} />
          Add {isChapter ? 'book chapter' : 'research paper'}
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search by title or ${isChapter ? 'book' : 'journal'}…`}
              className="input pl-10"
              aria-label={`Search ${config.plural}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={published}
              onChange={(event) => setPublished(event.target.value)}
              className="input max-w-[150px] py-2 text-xs"
              aria-label="Filter by publication status"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              className="input max-w-[160px] py-2 text-xs"
              aria-label={`Filter by ${config.levelLabel}`}
            >
              <option value="">All {config.levelLabel.toLowerCase()}</option>
              {config.levelOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            {!isChapter ? (
              <select
                value={issue}
                onChange={(event) => setIssue(event.target.value)}
                className="input max-w-[160px] py-2 text-xs"
                aria-label="Filter by issue type"
              >
                <option value="">All issue types</option>
                {ISSUE_TYPES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            ) : null}
            {filtersActive ? (
              <button type="button" className="btn btn-ghost btn-sm text-rose-600" onClick={clearFilters}>
                <X size={14} /> Clear
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
          <span>
            {loading ? (
              <span className="inline-flex items-center gap-2"><Spinner size={13} /> Loading…</span>
            ) : (
              <>
                <strong className="font-semibold text-ink">{meta.total}</strong> {config.plural.toLowerCase()}
                {meta.total === 1 ? '' : ''} in the catalogue
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck size={12} /> Live availability is edited inline
          </span>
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
        <div className="table-wrap">
          <div className="space-y-3 p-5">
            {[0, 1, 2, 3, 4].map((key) => (
              <div key={key} className="skeleton h-12 w-full" />
            ))}
          </div>
        </div>
      ) : items.length ? (
        <>
          <div className="table-wrap">
            <table className="table min-w-[980px]">
              <thead>
                <tr>
                  <th>Publication</th>
                  <th>{config.levelLabel} / quartile</th>
                  <th>Timelines</th>
                  <th>Positions</th>
                  <th>Enquiries</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((listing) => {
                  const available = listing.positions?.filter((position) => position.status === 'available') || [];
                  return (
                    <tr key={listing.id}>
                      <td className="max-w-[320px] whitespace-normal">
                        <div className="flex items-start gap-3">
                          {isChapter ? (
                            <BookCover
                              title={listing.title}
                              bookName={listing.book_name}
                              compact
                              className="h-[62px] w-[46px]"
                            />
                          ) : (
                            <span className="flex h-[62px] w-[46px] shrink-0 items-center justify-center rounded-md bg-[#FFF0E5] text-[#F47721]">
                              <FileText size={20} />
                            </span>
                          )}
                          <div className="min-w-0">
                            <Link
                              to={`${config.publicListPath}/${listing.id}`}
                              target="_blank"
                              className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-navy-900 hover:text-[#F47721]"
                            >
                              {listing.title}
                            </Link>
                            <p className="mt-1 line-clamp-1 text-[11px] text-muted">
                              {isChapter ? listing.book_name : listing.target_journal}
                            </p>
                            {!isChapter ? (
                              <span className="mt-1 inline-block rounded bg-navy/5 px-1.5 py-0.5 text-[9.5px] font-semibold text-muted">
                                {listing.issue_type}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1">
                          <span className="badge badge-royal">{isChapter ? listing.indexing : listing.publication_level}</span>
                          {listing.quartile ? <span className="badge badge-navy">{listing.quartile}</span> : null}
                        </div>
                      </td>
                      <td>
                        <div className="space-y-1 text-[11px] text-muted">
                          <p className="flex items-center gap-1.5">
                            <CheckCircle2 size={11} className="text-[#F47721]" /> {listing.acceptance_duration}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <CalendarClock size={11} className="text-[#F47721]" /> {listing.publication_duration}
                          </p>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-wrap items-center gap-1">
                          {(listing.positions || []).map((position) => (
                            <PositionPill
                              key={position.id}
                              position={position}
                              onClick={(selected) => setStatusTarget({ listing, position: selected })}
                              disabled={position.status === 'pending' || !position.id}
                            />
                          ))}
                        </div>
                        <p className="mt-1.5 flex items-center gap-1 text-[10.5px] text-muted">
                          <Users size={10} />
                          {available.length} of {listing.total_positions} open · from{' '}
                          {available.length
                            ? Math.min(...available.map((position) => Number(position.price))) > 0
                              ? `from ${formatFee(Math.min(...available.map((position) => position.price)), settings.currency_symbol)}`
                              : 'price on request'
                            : '—'}
                        </p>
                      </td>
                      <td>
                        <Link
                          to={`/admin/enquiries?type=${listing.publication_type || type}&search=${encodeURIComponent(listing.title)}`}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-semibold ${
                            Number(listing.active_enquiries) > 0
                              ? 'bg-[#FFF0E5] text-[#F47721]'
                              : 'bg-navy/5 text-muted'
                          }`}
                        >
                          {Number(listing.active_enquiries) || 0} active
                          <ArrowUpRight size={10} />
                        </Link>
                      </td>
                      <td>
                        {Number(listing.is_published) ? (
                          <span className="badge badge-royal">Published</span>
                        ) : (
                          <span className="badge badge-slate">Draft</span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`${config.publicListPath}/${listing.id}`}
                            target="_blank"
                            className="icon-btn"
                            title="View public page"
                            aria-label="View public page"
                          >
                            <ArrowUpRight size={14} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => openEdit(listing)}
                            title="Edit listing"
                            aria-label="Edit listing"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn text-rose-600 hover:border-rose-200 hover:text-rose-700"
                            onClick={() => setDeleteTarget(listing)}
                            title="Delete listing"
                            aria-label="Delete listing"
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
          icon={isChapter ? BookOpen : FileText}
          title={filtersActive ? 'No listings match those filters' : `No ${config.plural.toLowerCase()} yet`}
          description={
            filtersActive
              ? 'Try a broader search or clear the status, level and issue filters.'
              : `Create the first ${config.label.toLowerCase()} listing to make it available on the public website.`
          }
          action={
            filtersActive ? (
              <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                Clear filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                <Plus size={14} /> Add {config.label.toLowerCase()}
              </button>
            )
          }
        />
      )}

      <ListingFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        type={type}
        listing={editing}
        onSaved={() => refetch()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => (deleting ? null : setDeleteTarget(null))}
        onConfirm={handleDelete}
        title={`Delete this ${config.label.toLowerCase()}?`}
        description={
          deleteTarget
            ? `“${deleteTarget.title}” and all of its position records will be removed. Listings with active enquiries cannot be deleted until those enquiries are resolved. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete listing"
        loading={deleting}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => (statusSaving ? null : setStatusTarget(null))}
        onConfirm={handlePositionStatus}
        title={nextStatus === 'booked' ? 'Mark position as booked?' : 'Release this position?'}
        description={
          statusTarget
            ? nextStatus === 'booked'
              ? `${statusTarget.position.position_label} will be marked as booked offline and will no longer be selectable by applicants.`
              : `${statusTarget.position.position_label} will be made available for new enquiries on the public website.`
            : ''
        }
        confirmLabel={nextStatus === 'booked' ? 'Mark as booked' : 'Make available'}
        variant={nextStatus === 'booked' ? 'danger' : 'primary'}
        loading={statusSaving}
      />
    </div>
  );
}
