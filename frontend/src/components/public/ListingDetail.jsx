import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ExternalLink,
  FileText,
  Info,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import PageHero from '../../components/public/PageHero';
import EnquiryModal from '../../components/public/EnquiryModal';
import { PositionStatusBadge } from '../../components/ui/StatusBadge';
import { FullPageLoader } from '../../components/ui/Spinner';
import { PUBLICATION_TYPES } from '../../lib/constants';
import { formatFee, formatMoney, whatsappLink } from '../../lib/format';

export default function ListingDetail({ type }) {
  const config = PUBLICATION_TYPES[type];
  const { id } = useParams();
  const { settings } = useSettings();
  const isChapter = type === 'book_chapter';

  const [modalOpen, setModalOpen] = useState(false);
  const [initialPositionId, setInitialPositionId] = useState(null);

  const { data: listing, loading, error, refetch } = useFetch(async () => {
    const response = await api.get(`${config.publicApi}/${id}`);
    return response.data.data;
  }, [type, id]);

  useDocumentTitle(listing?.title || config.label);

  const positions = listing?.positions || [];
  const availablePositions = useMemo(
    () => positions.filter((position) => position.status === 'available'),
    [positions]
  );
  const fromPrice = availablePositions.length
    ? Math.min(...availablePositions.map((position) => Number(position.price)))
    : null;

  function openEnquiry(positionId = null) {
    setInitialPositionId(positionId);
    setModalOpen(true);
  }

  if (loading && !listing) {
    return (
      <div className="container-x py-16">
        <FullPageLoader label="Loading publication details…" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container-x py-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-[#242229] p-8 text-center shadow-card">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <AlertTriangle size={24} />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-white">Listing unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{error || 'This publication could not be found.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={config.publicListPath} className="btn btn-primary btn-sm">
              <ArrowLeft size={14} /> Back to {config.plural.toLowerCase()}
            </Link>
            <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const subtitle = listing[config.subtitleField];
  const publisherLink = listing[config.linkField];
  const levelValue = listing[config.levelField];

  const details = isChapter
    ? [
        ['Book name', listing.book_name],
        ['Indexing', listing.indexing],
        ['Indexing quartile', listing.quartile || 'Not listed'],
        ['Acceptance duration', listing.acceptance_duration],
        ['Publication duration', listing.publication_duration],
        ['Payment terms', listing.payment_terms],
      ]
    : [
        ['Target journal', listing.target_journal],
        ['Publication level', listing.publication_level],
        ['Indexing quartile', listing.quartile || 'Not listed'],
        ['Issue type', listing.issue_type],
        ['Acceptance duration', listing.acceptance_duration],
        ['Publication duration', listing.publication_duration],
        ['Payment terms', listing.payment_terms],
      ];

  return (
    <div>
      <PageHero
        eyebrow={`${config.label} opportunity`}
        title={listing.title}
        breadcrumb={[
          { label: config.plural, to: config.publicListPath },
          { label: isChapter ? 'Chapter details' : 'Paper details' },
        ]}
        description={subtitle}
      >
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="badge border border-white/15 bg-white/10 text-white/85">
            <BadgeCheck size={12} className="text-gold" /> {levelValue}
          </span>
          {listing.quartile ? (
            <span className="badge border border-white/15 bg-white/10 text-white/85">{listing.quartile}</span>
          ) : null}
          {!isChapter ? (
            <span className="badge border border-white/15 bg-white/10 text-white/85">{listing.issue_type}</span>
          ) : null}
          <span className="badge border border-white/15 bg-white/10 text-white/85">
            <ShieldCheck size={12} className="text-gold" /> {listing.payment_terms}
          </span>
          {publisherLink ? (
            <a
              href={publisherLink}
              target="_blank"
              rel="noreferrer"
              className="badge border border-white/15 bg-white/10 text-white/85 transition hover:bg-white/20"
            >
              <ExternalLink size={12} /> {isChapter ? 'Book chapter link' : 'Journal link'}
            </a>
          ) : null}
        </div>
      </PageHero>

      <div className="container-x py-9 sm:py-12">
        <Link
          to={config.publicListPath}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-royal"
        >
          <ArrowLeft size={14} /> Back to {config.plural.toLowerCase()}
        </Link>

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-6">
            {/* Overview */}
            <section className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Publication overview</p>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-white">
                    {isChapter ? 'About this book chapter' : 'About this research paper'}
                  </h2>
                </div>
                <span className="hidden rounded-lg bg-[#A66BFF]/15 p-2 text-royal sm:block">
                  {isChapter ? <BookOpen size={18} /> : <FileText size={18} />}
                </span>
              </div>

              {listing.description ? (
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted">{listing.description}</p>
              ) : (
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
                  Publication details are listed below. Contact the editorial desk for the full scope note before
                  preparing your manuscript.
                </p>
              )}

              <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</dt>
                    <dd className="mt-1 text-[13px] font-medium text-ink">{value || '—'}</dd>
                  </div>
                ))}
              </dl>

              {publisherLink ? (
                <a
                  href={publisherLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm mt-5"
                >
                  <ExternalLink size={14} />
                  {isChapter ? 'Open the book chapter page' : 'Open the journal page'}
                </a>
              ) : null}
            </section>

            {/* Positions */}
            <section id="positions" className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Author positions</p>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-white">
                    Availability &amp; position-wise cost
                  </h2>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {availablePositions.length} of {positions.length} positions open. Reservations are held while an
                    enquiry is under review.
                  </p>
                </div>
                <span className="badge badge-gold">
                  <Users size={12} /> {availablePositions.length} available
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {positions.map((position) => {
                  const available = position.status === 'available';
                  return (
                    <div
                      key={position.id}
                      className={`rounded-xl border p-4 transition ${
                        available
                          ? 'border-line bg-[#242229] hover:border-royal/40 hover:shadow-sm'
                          : 'border-dashed border-line bg-light'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                          Position {String(position.position_number).padStart(2, '0')}
                        </span>
                        <PositionStatusBadge status={position.status} />
                      </div>
                      <p className={`mt-2 text-[13px] font-semibold ${available ? 'text-white' : 'text-muted'}`}>
                        {position.position_label}
                      </p>
                      <p
                        className={`mt-0.5 font-display text-[21px] font-semibold ${
                          available ? 'text-white' : 'text-muted/60'
                        }`}
                      >
                        {formatFee(position.price, settings.currency_symbol)}
                      </p>

                      {available ? (
                        <button
                          type="button"
                          onClick={() => openEnquiry(position.id)}
                          className="btn btn-primary btn-sm mt-3 w-full"
                        >
                          Select &amp; enquire <ArrowRight size={13} />
                        </button>
                      ) : (
                        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-muted">
                          <Lock size={12} />
                          {position.status === 'pending' ? 'On hold — under review' : 'Already booked'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-royal-100 bg-[#A66BFF]/15 p-3.5 text-[11.5px] leading-relaxed text-royal-900">
                <Info size={14} className="mt-0.5 shrink-0" />
                Position fees are charged per author position and are payable only after the manuscript is accepted.
                Only available positions can be selected; booked positions remain visible for transparency.
              </div>
            </section>

            {/* Preparation */}
            <section className="card p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-white">Before you submit an enquiry</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ['Manuscript readiness', 'A title, abstract and author affiliations help the editorial desk confirm the fit quickly.'],
                  ['Co-author details', 'If you are enquiring on behalf of a team, mention the co-authors and their preferred positions.'],
                  ['Verification', 'Open the publisher link and verify the indexing and timeline details independently.'],
                  ['No online payment', 'This website never collects payment. Fees are discussed after acceptance.'],
                ].map(([title, copy], index) => (
                  <div key={title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#A66BFF]/15 text-[11px] font-bold text-royal">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-ink">{title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Disclaimer */}
            <section className="rounded-2xl border border-line bg-[#242229] p-5 text-[11.5px] leading-relaxed text-muted">
              <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-white">
                <AlertTriangle size={14} className="text-royal-600" /> Transparency &amp; verification
              </p>
              {settings.disclaimer}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-line bg-[#242229] shadow-card">
              <div className="bg-navy px-5 py-4 text-white">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B8B8B8]">Reserve a position</p>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-[30px] font-semibold leading-none">{availablePositions.length}</p>
                    <p className="mt-1 text-[11px] text-[#B8B8B8]">positions currently open</p>
                  </div>
                  {fromPrice ? (
                    <div className="text-right">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#B8B8B8]">From</p>
                      <p className="text-lg font-semibold text-white">
                        {formatMoney(fromPrice, settings.currency_symbol)}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="p-5">
                <ul className="space-y-2.5 border-b border-line pb-4 text-[12px]">
                  <li className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted"><Wallet size={13} /> Payment</span>
                    <span className="font-semibold text-ink">After acceptance</span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted"><Clock3 size={13} /> Acceptance</span>
                    <span className="font-semibold text-ink">{listing.acceptance_duration}</span>
                  </li>
                  <li className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted"><CalendarClock size={13} /> Publication</span>
                    <span className="font-semibold text-ink">{listing.publication_duration}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => openEnquiry(null)}
                  className="btn btn-primary mt-4 w-full"
                  disabled={!availablePositions.length}
                >
                  <ClipboardList size={16} />
                  {availablePositions.length ? 'Start your enquiry' : 'All positions filled'}
                </button>
                <a
                  href={whatsappLink(
                    settings.whatsapp,
                    `Hello, I am interested in "${listing.title}" (${config.label}). Could you share the available author positions and timelines?`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline mt-2 w-full"
                >
                  <MessageCircle size={16} className="text-royal" /> Ask on WhatsApp
                </a>
                <p className="mt-3 text-center text-[10.5px] leading-relaxed text-muted">
                  Enquiry is free and does not commit you to payment.
                </p>
              </div>
            </div>

            <div className="card p-5">
              <p className="flex items-center gap-2 text-[12.5px] font-semibold text-white">
                <ShieldCheck size={15} className="text-royal" /> Need help deciding?
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                Our editorial desk can confirm the current publisher timeline and the best position for your
                manuscript.
              </p>
              <ul className="mt-3 space-y-2 text-[12px]">
                <li>
                  <a href={`tel:${settings.mobile}`} className="flex items-center gap-2 text-muted hover:text-royal">
                    <Phone size={13} /> {settings.mobile}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-muted hover:text-royal">
                    <Mail size={13} /> {settings.email}
                  </a>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-royal-100 bg-[#A66BFF]/15 p-5">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <CheckCircle2 size={15} className="text-[#C49BFF]" /> What you receive
              </p>
              <ul className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-muted">
                <li>• A unique enquiry reference and status tracking</li>
                <li>• Position held while the editorial desk reviews</li>
                <li>• Publisher link and manuscript guidance on approval</li>
                <li>• Payment requested only after acceptance</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <EnquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        listing={listing}
        type={type}
        initialPositionId={initialPositionId}
        onSubmitted={refetch}
      />
    </div>
  );
}
