import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Info, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api from '../lib/api';
import PageHero from '../components/public/PageHero';
import ResearchPaperCard from '../components/public/ResearchPaperCard';
import Pagination from '../components/ui/Pagination';
import EmptyState from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';

const LEVELS = ['SCI', 'SCIE', 'Scopus', 'EI'];
const QUARTILES = ['Q1', 'Q2', 'Q3', 'Q4'];
const ISSUES = ['Special Issue', 'Regular Issue'];

function CardSkeleton() {
  return (
    <div className="card space-y-4 p-5">
      <div className="flex gap-4">
        <div className="skeleton h-[104px] w-20" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-3 w-3/4" />
        </div>
      </div>
      <div className="skeleton h-16 w-full" />
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3, 4, 5].map((key) => <div key={key} className="skeleton h-3 w-full" />)}
      </div>
      <div className="skeleton h-10 w-full" />
    </div>
  );
}

export default function ResearchPapers() {
  useDocumentTitle('Research Paper Titles');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [level, setLevel] = useState('');
  const [quartile, setQuartile] = useState('');
  const [issue, setIssue] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, level, quartile, issue]);

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/public/research-papers', {
      params: {
        page,
        limit: 9,
        search: debouncedSearch || undefined,
        level: level || undefined,
        quartile: quartile || undefined,
        issue_type: issue || undefined,
      },
    });
    return { items: response.data.data, meta: response.data.meta };
  }, [page, debouncedSearch, level, quartile, issue]);

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, pages: 1, page: 1 };
  const filtersActive = Boolean(debouncedSearch || level || quartile || issue);

  function clearFilters() {
    setSearch('');
    setLevel('');
    setQuartile('');
    setIssue('');
    setPage(1);
  }

  return (
    <div className="bg-[#F1EEE8]">
      <PageHero
        eyebrow="Research paper opportunities"
        title="Journal titles with named target journals and open co-authorship."
        description="Filter by publication level, quartile and issue type. Every position has its own price, and reserved positions are locked automatically."
        breadcrumb={[{ label: 'Research Paper Titles' }]}
      >
        <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px]">
          {LEVELS.map((item) => (
            <span key={item} className="rounded-full border border-[#F47721]/15 bg-white/80 px-2.5 py-1 font-semibold text-muted">
              {item}
            </span>
          ))}
          <span className="ml-1 text-muted">1st â€“ 6th author positions Â· payment after acceptance</span>
        </div>
      </PageHero>

      <div className="container-x py-9 sm:py-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-md">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by paper title or target journalâ€¦"
                className="input pl-10"
                aria-label="Search research paper titles"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal size={14} className="hidden text-muted sm:block" />
              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="input w-auto py-2 pr-8 text-xs"
                aria-label="Filter by publication level"
              >
                <option value="">All levels</option>
                {LEVELS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <select
                value={quartile}
                onChange={(event) => setQuartile(event.target.value)}
                className="input w-auto py-2 pr-8 text-xs"
                aria-label="Filter by quartile"
              >
                <option value="">All quartiles</option>
                {QUARTILES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <select
                value={issue}
                onChange={(event) => setIssue(event.target.value)}
                className="input w-auto py-2 pr-8 text-xs"
                aria-label="Filter by issue type"
              >
                <option value="">All issues</option>
                {ISSUES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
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
                  <strong className="font-semibold text-ink">{meta.total}</strong> research title
                  {meta.total === 1 ? '' : 's'} found
                  {filtersActive ? ' for your filters' : ''}
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
              <Info size={12} /> Indexing and timelines are publisher-provided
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
              {items.map((paper) => <ResearchPaperCard key={paper.id} paper={paper} />)}
            </div>
            <Pagination page={meta.page} pages={meta.pages} onChange={setPage} disabled={loading} />
          </>
        ) : (
          <div className="mt-6">
            <EmptyState
              icon={FileText}
              title={filtersActive ? 'No research titles match those filters' : 'No research papers published yet'}
              description={
                filtersActive
                  ? 'Try a broader keyword, a different publication level or clear the filters.'
                  : 'Journal paper opportunities will appear here once they are published by the editorial desk.'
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
            <h2 className="font-display text-lg font-semibold text-navy-900">Need help interpreting publication levels?</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
              SCI, SCIE, Scopus and EI each follow different indexing routes. Ask us for the journalâ€™s current
              publisher page and verification links before you commit to a position.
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

