import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import PageHero from '../components/public/PageHero';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { formatFee } from '../lib/format';
import { useSettings } from '../context/SettingsContext';

export default function PublicationCategoryPage({ category }) {
  const { settings } = useSettings();
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [searchValue, setSearchValue] = useState(params.get('search') || '');

  const page = Number(params.get('page') || 1);
  const search = params.get('search') || '';

  useDocumentTitle(`${category.label} | Author Position`);

  useEffect(() => { setSearchValue(search); }, [search]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(category.publicApi, { params: { page, limit: 12, search: search || undefined } });
        if (!mounted) return;
        setItems(res.data.data || []);
        setMeta(res.data.meta || { total: 0, page: 1, pages: 1 });
      } catch (err) {
        if (mounted) setError(getErrorMessage(err));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [category.publicApi, page, search]);

  const submitSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    if (searchValue.trim()) next.set('search', searchValue.trim()); else next.delete('search');
    next.delete('page');
    setParams(next);
  };

  const goPage = (nextPage) => {
    const next = new URLSearchParams(params);
    next.set('page', String(nextPage));
    setParams(next);
  };

  return (
    <div>
      <PageHero
        eyebrow="Publication category"
        title={category.label}
        description="View available opportunities, check position-wise availability, and submit your enquiry."
      >
        <form onSubmit={submitSearch} className="flex w-full max-w-xl gap-2">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#666666]" />
            <input
              className="input pl-10"
              placeholder="Search publications..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              aria-label="Search publications"
            />
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </PageHero>

      <section className="section-shell">
        <div className="container-x">
          {loading ? <Spinner label="Loading publications..." /> : null}
          {!loading && error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : null}

          {!loading && !error && items.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E0D8] bg-white">
              <EmptyState
                title="No publications available yet."
                message="New opportunities in this category will appear here once they are published by the admin team."
              />
            </div>
          ) : null}

          {!loading && !error && items.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <article key={item.id} className="flex h-full flex-col rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex rounded-full bg-[#FFF0E5] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F47721]">
                      {category.label}
                    </span>
                    <span className="text-[12px] font-semibold text-[#444444]">
                      {item.available_count || 0} / {item.total_positions || 0} open
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-[22px] font-semibold leading-snug text-[#111111]">
                    {item.title}
                  </h2>
                  {category.isBookChapter ? (
                    <div className="mt-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#666666]">BOOK PUBLISHER</p>
                      <p className="mt-1 break-words text-[15px] font-medium leading-snug text-[#171717]">{item.publisher_name || '-'}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-[14px] text-[#444444]">
                      {item.publisher_name || item.book_name || item.target_journal || 'Details available on request'}
                    </p>
                  )}

                  <div className="mt-5 space-y-2 text-[13px] text-[#444444]">
                    {category.isBookChapter ? (
                      <>
                        <p><span className="font-semibold text-[#171717]">Indexing:</span> {item.indexing || '-'}</p>
                        <p><span className="font-semibold text-[#171717]">Acceptance:</span> {item.acceptance_duration || '-'}</p>
                        <p><span className="font-semibold text-[#171717]">Publication:</span> {item.publication_duration || '-'}</p>
                        <p><span className="font-semibold text-[#171717]">Indexing Duration:</span> {item.indexing_duration || '-'}</p>
                        <p><span className="font-semibold text-[#171717]">Book Name:</span> <span className="break-words">{item.book_name || '-'}</span></p>
                        <p><span className="font-semibold text-[#171717]">Chapter Name:</span> <span className="break-words">{item.title || '-'}</span></p>
                        {item.description ? <p><span className="font-semibold text-[#171717]">Description / Notes:</span> <span className="break-words">{item.description}</span></p> : null}
                      </>
                    ) : (
                      <>
                        {item.indexing ? <p><span className="font-semibold text-[#171717]">Indexing:</span> {item.indexing}{item.quartile ? ` (${item.quartile})` : ''}</p> : null}
                        {item.publication_level ? <p><span className="font-semibold text-[#171717]">Level:</span> {item.publication_level}</p> : null}
                        {item.acceptance_duration ? <p><span className="font-semibold text-[#171717]">Acceptance:</span> {item.acceptance_duration}</p> : null}
                        {item.publication_duration ? <p><span className="font-semibold text-[#171717]">Publication:</span> {item.publication_duration}</p> : null}
                        {item.indexing_duration ? <p><span className="font-semibold text-[#171717]">Indexing duration:</span> {item.indexing_duration}</p> : null}
                      </>
                    )}
                    <p><span className="font-semibold text-[#171717]">From:</span> {formatFee(item.from_price, settings.currency_symbol || '?')}</p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {(item.positions || []).slice(0, 4).map((pos) => (
                      <span
                        key={pos.id}
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                          pos.status === 'available'
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                            : pos.status === 'pending'
                              ? 'bg-amber-50 text-amber-700 ring-amber-200'
                              : 'bg-slate-100 text-slate-600 ring-slate-200'
                        }`}
                      >
                        {pos.position_label}: {pos.status === 'available' ? 'Available' : pos.status === 'pending' ? 'On Hold' : 'Booked'}
                      </span>
                    ))}
                    {(item.positions || []).length > 4 ? <span className="text-[11px] font-semibold text-[#666666]">+{item.positions.length - 4} more</span> : null}
                  </div>

                  <div className="mt-auto pt-6">
                    <Link to={`${category.publicDetailBase}/${item.id}`} className="btn btn-outline w-full">
                      View Details <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!loading && !error && meta.pages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button type="button" className="btn btn-outline btn-sm" disabled={meta.page <= 1} onClick={() => goPage(meta.page - 1)}>Previous</button>
              <span className="text-sm text-[#444444]">Page {meta.page} of {meta.pages}</span>
              <button type="button" className="btn btn-outline btn-sm" disabled={meta.page >= meta.pages} onClick={() => goPage(meta.page + 1)}>Next</button>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
