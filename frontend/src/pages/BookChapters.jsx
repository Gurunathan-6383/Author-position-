import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Info, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api from '../lib/api';
import PageHero from '../components/public/PageHero';
import BookChapterCard from '../components/public/BookChapterCard';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';

const INDEXING_OPTIONS = ['Scopus', 'SCI', 'SCIE', 'EI'];
const QUARTILES = ['Q1', 'Q2', 'Q3', 'Q4'];

function CardSkeleton() {
  return (
    <div className="card space-y-4 p-5">
      <div className="flex gap-4">
        <div className="skeleton h-[108px] w-[81px]" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-3 w-3/4" />
        </div>
      </div>
      <div className="skeleton h-16 w-full" />
      <div className="space-y-2">
        {[0, 1, 2].map((key) => (
          <div key={key} className="skeleton h-3 w-full" />
        ))}
      </div>
      <div className="skeleton h-10 w-full" />
    </div>
  );
}

export default function BookChapters() {
  useDocumentTitle('Book Chapters');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [indexing, setIndexing] = useState('');
  const [quartile, setQuartile] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, indexing, quartile]);

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/public/book-chapters', {
      params: {
        page,
        limit: 9,
        search: debouncedSearch || undefined,
        level: indexing || undefined,
        quartile: quartile || undefined,
      },
    });
    return { items: response.data.data, meta: response.data.meta };
  }, [page, debouncedSearch, indexing, quartile]);

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, pages: 1, page: 1 };
  const filtersActive = Boolean(debouncedSearch || indexing || quartile);

  function clearFilters() {
    setSearch('');
    setIndexing('');
    setQuartile('');
    setPage(1);
  }

  return (
    <div className="bg-[#F1EEE8]">
      <PageHero
        eyebrow="Book chapter opportunities"
        title="Contributed chapters in edited research volumes."
        description="Compare indexing, quartile, acceptance and publication timelines, and position-wise pricing. Availability is live and reserved positions cannot be selected."
        breadcrumb={[{ label: 'Book Chapters' }]}
      >
        <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-muted shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Available
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-muted shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> On hold
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-muted shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#CFC7BC]" /> Filled
          </span>
          <span className="ml-1 text-muted">Payment after acceptance Â· per-position pricing</span>
        </div>
      </PageHero>

      <div className="container-x py-9 sm:py-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by chapter title or book nameâ€¦"
                className="input pl-10"
                aria-label="Search book chapters"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="flex items-center gap-2 text-xs font-medium text-muted">
                <SlidersHorizontal size={14} className="text-muted" />
                <select
                  value={indexing}
                  onChange={(event) => setIndexing(event.target.value)}
                  className="input py-2 pr-8 text-xs"
                  aria-label="Filter by indexing"
                >
                  <option value="">All indexing</option>
                  {INDEXING_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-muted">
                <select
                  value={quartile}
                  onChange={(event) => setQuartile(event.target.value)}
                  className="input py-2 pr-8 text-xs"
                  aria-label="Filter by quartile"
                >
                  <option value="">All quartiles</option>
                  {QUARTILES.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
              {filtersActive ? (
                <button type="button" onClick={clearFilters} className="btn btn-ghost btn-sm text-rose-600">
                  <X size={14} /> Clear
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
            <span>
              {loading ? (
                <span className="inline-flex items-center gap-2"><Spinner size={13} /> Loading catalogueâ€¦</span>
              ) : (
                <>
                  <strong className="font-semibold text-ink">{meta.total}</strong> book chapter
                  {meta.total === 1 ? '' : 's'} found
                  {filtersActive ? ' for your filters' : ''}
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
              <Info size={12} /> Indexing as listed by the publisher
            </span>
          </div>
        </div>

        {error ? (
          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center">
            <span>{error}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {[0, 1, 2, 3].map((key) => <CardSkeleton key={key} />)}
          </div>
        ) : items.length ? (
          <>
            <div className="mt-6 grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {items.map((chapter) => <BookChapterCard key={chapter.id} chapter={chapter} />)}
            </div>
            <Pagination page={meta.page} pages={meta.pages} onChange={setPage} disabled={loading} />
          </>
        ) : (
          <div className="mt-6">
            <EmptyState
              icon={BookOpen}
              title={filtersActive ? 'No chapters match those filters' : 'No book chapters published yet'}
              description={
                filtersActive
                  ? 'Try a broader search term or clear the indexing and quartile filters.'
                  : 'New chapter opportunities will appear here as soon as the editorial desk publishes them.'
              }
              action={
                filtersActive ? (
                  <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : (
                  <Link to="/contact" className="btn btn-primary btn-sm">
                    Talk to us <ArrowRight size={14} />
                  </Link>
                )
              }
            />
          </div>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">Looking for a specific research area?</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
              Tell us your discipline and preferred indexing. We can share relevant upcoming chapters and the latest
              position availability, with the publisherâ€™s current timelines.
            </p>
          </div>
          <Link to="/contact" className="btn btn-primary btn-sm shrink-0">
            Contact the editorial desk <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

