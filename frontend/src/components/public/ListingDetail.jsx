import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, BookOpen, CalendarClock, Clock3, ExternalLink, FileText, Lock, MessageCircle, ShieldCheck, Users, Wallet } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import PageHero from './PageHero';
import EnquiryModal from './EnquiryModal';
import { PositionStatusBadge } from '../ui/StatusBadge';
import { FullPageLoader } from '../ui/Spinner';
import { displayPositionLabel, formatFee, formatMoney, whatsappLink } from '../../lib/format';

export default function ListingDetail({ type, categoryConfig }) {
  const { id } = useParams();
  const { settings } = useSettings();
  const isChapter = type === 'book_chapter';

  const config = categoryConfig || {
    label: isChapter ? 'Book Chapter Publication (Scopus Index)' : 'Publication',
    plural: isChapter ? 'Book Chapter Publications' : 'Publications',
    publicListPath: isChapter ? '/book-chapter' : '/',
    publicApi: isChapter ? '/public/book-chapters' : '/public/research-papers',
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [initialPositionId, setInitialPositionId] = useState(null);

  const { data: listing, loading, error, refetch } = useFetch(async () => {
    const response = await api.get(`${config.publicApi}/${id}`);
    return response.data.data;
  }, [type, id, config.publicApi]);

  useDocumentTitle(listing?.title || config.label);

  const positions = listing?.positions || [];
  const availablePositions = useMemo(() => positions.filter((p) => p.status === 'available'), [positions]);
  const fromPrice = availablePositions.length ? Math.min(...availablePositions.map((p) => Number(p.price))) : null;

  function openEnquiry(positionId = null) {
    setInitialPositionId(positionId);
    setModalOpen(true);
  }

  if (loading && !listing) return <div className="container-x py-16"><FullPageLoader label="Loading publication details..." /></div>;

  if (!listing) {
    return (
      <div className="container-x py-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-[#E5E0D8] bg-white p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500"><AlertTriangle size={24} /></span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#111111]">Listing unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#444444]">{error || 'This publication could not be found.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={config.publicListPath} className="btn btn-primary btn-sm"><ArrowLeft size={14} /> Back to {config.plural.toLowerCase()}</Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>Try again</button>
          </div>
        </div>
      </div>
    );
  }

  const chapterIndexing = (listing.indexing && listing.indexing !== 'Scopus') ? listing.indexing : 'Elsevier Database – Scopus Index';
  const details = isChapter
    ? [
        ['Book Name', listing.book_name || '-'],
        ['Chapter Name', listing.title || '-'],
        ['Acceptance Duration', listing.acceptance_duration || '-'],
        ['Publication Duration', listing.publication_duration || '-'],
        ['Indexing Duration', listing.indexing_duration || '-'],
        ['Indexing', chapterIndexing],
      ]
    : [
        ['Category', config.label],
        ['Publisher / Journal', listing.publisher_name || listing.target_journal || '—'],
        ['Publication Level / Type', listing.publication_level || listing.issue_type || '—'],
        ['Acceptance Duration', listing.acceptance_duration || '—'],
        ['Publication Duration', listing.publication_duration || '—'],
        ['Indexing Duration', listing.indexing_duration || '—'],
      ];

  return (
    <div className="bg-[#F7F5F1]">
      <PageHero
        eyebrow={config.label}
        title={listing.title}
        breadcrumb={[{ label: config.plural, to: config.publicListPath }, { label: 'Details' }]}
        description={isChapter ? (listing.book_name || '') : (listing.publisher_name || listing.book_name || listing.target_journal || '')}
      >
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="badge border border-[#E5E0D8] bg-white text-[#171717] shadow-sm"><BadgeCheck size={12} className="text-[#F47721]" /> {isChapter ? chapterIndexing : (listing.publication_level || config.label)}</span>
          <span className="badge border border-[#E5E0D8] bg-white text-[#171717] shadow-sm"><ShieldCheck size={12} className="text-[#F47721]" /> {listing.payment_terms || 'After Acceptance'}</span>
          {listing.chapter_link || listing.journal_link ? (
            <a href={listing.chapter_link || listing.journal_link} target="_blank" rel="noreferrer" className="badge border border-[#E5E0D8] bg-white text-[#171717] shadow-sm hover:bg-[#FFF0E5]">
              <ExternalLink size={12} /> Official link
            </a>
          ) : null}
        </div>
      </PageHero>

      <div className="container-x py-9 sm:py-12">
        <Link to={config.publicListPath} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#444444] hover:text-[#F47721]">
          <ArrowLeft size={14} /> Back to {config.plural.toLowerCase()}
        </Link>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-6">
            <section className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Publication details</p>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#111111]">{isChapter ? 'Book chapter information' : 'Publication information'}</h2>
                </div>
                <span className="hidden rounded-lg bg-[#FFF0E5] p-2 text-[#F47721] sm:block">{isChapter ? <BookOpen size={18} /> : <FileText size={18} />}</span>
              </div>

              {null}

              {listing.description ? <p className="mt-4 text-[14px] leading-relaxed text-[#444444]">{listing.description}</p> : null}

              <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-[#E5E0D8] pt-5 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">{label}</dt>
                    <dd className={`mt-1 break-words text-[14px] font-medium text-[#171717] ${isChapter && label === 'Book Publisher' ? 'font-semibold' : ''}`}>{value || '-'}</dd>
                  </div>
                ))}
              </dl>

              {Array.isArray(listing.authors) && listing.authors.length > 0 ? (
                <div className="mt-6 border-t border-[#E5E0D8] pt-5">
                  <h3 className="text-[14px] font-semibold text-[#111111]">Authors</h3>
                  <ul className="mt-3 space-y-2">
                    {listing.authors.map((a, i) => (
                      <li key={i} className="text-[14px] text-[#444444]">
                        <span className="font-medium text-[#171717]">{a.name}</span>
                        {a.designation ? <span> — {a.designation}</span> : null}
                        {a.affiliation ? <span className="text-[#666666]"> ({a.affiliation})</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section id="positions" className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Author positions</p>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#111111]">Availability &amp; position-wise details</h2>
                  <p className="mt-1 text-[13px] text-[#444444]">{availablePositions.length} of {positions.length} positions open.</p>
                </div>
                <span className="badge badge-gold"><Users size={12} /> {availablePositions.length} available</span>
              </div>

              {positions.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-[#E5E0D8] bg-[#F7F5F1] p-6 text-sm text-[#444444]">
                  Position details will be published soon.
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="min-w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E0D8] text-left">
                        <th className="py-3 pr-4 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Position</th>
                        <th className="py-3 pr-4 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Status</th>
                        <th className="py-3 pr-4 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Price</th>
                        <th className="py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {positions.map((position) => {
                        const available = position.status === 'available';
                        return (
                          <tr key={position.id} className="border-b border-[#EFEAE3] align-middle">
                            <td className="py-3 pr-4 font-medium text-[#171717]">{displayPositionLabel(position)}</td>
                            <td className="py-3 pr-4"><PositionStatusBadge status={position.status} /></td>
                            <td className="py-3 pr-4 font-semibold text-[#171717]">{formatFee(position.price, settings.currency_symbol)}</td>
                            <td className="py-3">
                              {available ? (
                                <button type="button" onClick={() => openEnquiry(position.id)} className="btn btn-primary btn-sm">
                                  Enquire <ArrowRight size={13} />
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#666666]">
                                  <Lock size={12} /> {position.status === 'pending' ? 'On hold' : 'Booked'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-[#E5E0D8] bg-white shadow-card">
              <div className="bg-[#FBF8F3] px-5 py-4 border-b border-[#E5E0D8]">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Reserve a position</p>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-[30px] font-semibold leading-none text-[#111111]">{availablePositions.length}</p>
                    <p className="mt-1 text-[12px] text-[#444444]">positions currently open</p>
                  </div>
                  {isChapter ? (
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">Payment</p>
                      <p className="text-lg font-semibold text-[#111111]">After Acceptance</p>
                    </div>
                  ) : fromPrice !== null ? (
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">From</p>
                      <p className="text-lg font-semibold text-[#111111]">{formatMoney(fromPrice, settings.currency_symbol)}</p>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="p-5">
                <ul className="space-y-2.5 border-b border-[#E5E0D8] pb-4 text-[13px]">
                  <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-[#444444]"><Wallet size={13} /> Payment</span><span className="font-semibold text-[#171717]">After acceptance</span></li>
                  <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-[#444444]"><Clock3 size={13} /> Acceptance</span><span className="font-semibold text-[#171717]">{listing.acceptance_duration || '—'}</span></li>
                  <li className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-[#444444]"><CalendarClock size={13} /> Publication</span><span className="font-semibold text-[#171717]">{listing.publication_duration || '—'}</span></li>
                </ul>
                <button type="button" onClick={() => openEnquiry(null)} className="btn btn-primary mt-4 w-full" disabled={!availablePositions.length}>
                  {availablePositions.length ? 'Submit enquiry' : 'All positions filled'}
                </button>
                <a href={whatsappLink(settings.whatsapp, `Hello, I am interested in "${listing.title}". Could you share available author positions and details?`)} target="_blank" rel="noreferrer" className="btn btn-outline mt-2 w-full">
                  <MessageCircle size={16} className="text-[#F47721]" /> Ask on WhatsApp
                </a>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-[#666666]">Enquiry is free and does not commit you to payment.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <EnquiryModal open={modalOpen} onClose={() => setModalOpen(false)} listing={listing} type={type} initialPositionId={initialPositionId} onSubmitted={refetch} />
    </div>
  );
}
