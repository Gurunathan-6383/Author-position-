import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  FileText,
  Globe2,
  GraduationCap,
  Headphones,
  Landmark,
  MessageCircle,
  Quote,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
  Users,
  Wallet,
} from 'lucide-react';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { formatFee, formatMoney, whatsappLink } from '../lib/format';
import SectionHeading from '../components/ui/SectionHeading';
import ResearchPaperCard from '../components/public/ResearchPaperCard';
import { Spinner } from '../components/ui/Spinner';

const TRUST_POINTS = [
  'No payment before acceptance',
  'Live position availability',
  'Per-position transparent pricing',
  'Publisher-sourced indexing details',
];

const WHY_US = [
  {
    icon: Users,
    title: 'Live position availability',
    copy: 'Every author position is tracked in MySQL. Reserved positions are marked on hold or filled and cannot be selected twice.',
  },
  {
    icon: ReceiptText,
    title: 'Individual position pricing',
    copy: '1st to 5th or 6th author positions carry their own price, displayed before you enquire — no bundled or hidden costs.',
  },
  {
    icon: ShieldCheck,
    title: 'Payment after acceptance',
    copy: 'Enquiries hold a position for review. No online payment is collected; fees are settled with the editorial desk after acceptance.',
  },
  {
    icon: FileSearch,
    title: 'Publisher-linked details',
    copy: 'Each listing links to the book or journal page so you can independently verify indexing and publication information.',
  },
  {
    icon: ClipboardCheck,
    title: 'Structured review workflow',
    copy: 'Every enquiry moves through pending, approved and booked states with a complete status history maintained by the admin desk.',
  },
  {
    icon: Headphones,
    title: 'Direct human support',
    copy: 'Talk to the editorial team on WhatsApp or email for manuscript scope, timelines and co-author coordination.',
  },
];

const STEPS = [
  {
    icon: FileSearch,
    title: 'Choose a publication',
    copy: 'Compare book chapters and journal papers by indexing, quartile, target journal and timelines.',
  },
  {
    icon: UserRoundCheck,
    title: 'Select an open position',
    copy: 'Only unreserved author positions can be selected. Filled positions stay visible but locked.',
  },
  {
    icon: ClipboardCheck,
    title: 'Submit your enquiry',
    copy: 'Share your institutional details. The position is held as Pending and you receive a unique enquiry ID.',
  },
  {
    icon: BadgeCheck,
    title: 'Get editorial approval',
    copy: 'Once approved, the position is marked Booked and payment is coordinated after acceptance.',
  },
];

function AvailabilityRow({ item, type }) {
  const { settings } = useSettings();
  const available = (item.available_positions || []).slice(0, 4);

  return (
    <li>
      <Link
        to={`${type === 'book_chapter' ? '/book-chapters' : '/research-papers'}/${item.id}`}
        className="group flex flex-col gap-2 py-3.5 transition"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="line-clamp-1 text-[13px] font-semibold text-white transition group-hover:text-royal">
              {item.title}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">
              {type === 'book_chapter' ? item.book_name : item.target_journal}
            </p>
          </div>
          <span className="shrink-0 text-right">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-muted">From</span>
            <span className="text-[13px] font-bold text-white">
              {item.from_price ? formatMoney(item.from_price, settings.currency_symbol) : '—'}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {available.length ? (
            available.map((position) => (
              <span
                key={position.id}
                className="inline-flex items-center gap-1 rounded-md border border-[#A66BFF] bg-[#19191D] px-2 py-0.5 text-[10px] font-semibold text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFF21A]" />
                {position.position_label.replace(' Author', '')}
                <span className="font-semibold text-white">
                  {formatFee(position.price, settings.currency_symbol)}
                </span>
              </span>
            ))
          ) : (
            <span className="rounded-md bg-navy/5 px-2 py-0.5 text-[10px] font-semibold text-muted">
              Fully booked
            </span>
          )}
          {item.available_count > available.length ? (
            <span className="text-[10px] font-semibold text-royal">
              +{item.available_count - available.length} more
            </span>
          ) : null}
        </div>
      </Link>
    </li>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
      {[0, 1, 2, 3].map((key) => (
        <div key={key} className="space-y-2">
          <div className="skeleton h-8 w-20" />
          <div className="skeleton h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  useDocumentTitle('Author Position Booking for Research Publications');
  const { settings } = useSettings();

  const { data, loading, error, refetch } = useFetch(async () => {
    const response = await api.get('/public/summary');
    return response.data.data;
  }, []);

  const stats = data?.stats || {
    total_chapters: 0,
    total_papers: 0,
    available_positions: 0,
    booked_positions: 0,
  };
  const chapters = data?.chapters || [];
  const papers = data?.papers || [];
  const boardItems = [
    ...chapters.slice(0, 2).map((item) => ({ ...item, type: 'book_chapter' })),
    ...papers.slice(0, 2).map((item) => ({ ...item, type: 'research_paper' })),
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-fade text-white">
        <div className="absolute inset-0 hero-grid opacity-70" />
        <div className="absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full bg-royal-500/25 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

        <div className="container-x relative grid gap-12 pb-20 pt-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#45404D] bg-[#242229] px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#D1D1D1]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FFF21A] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FFF21A]" />
              </span>
              Research publication opportunities
            </span>

            <h1 className="mt-6 max-w-2xl font-display text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] text-white text-balance sm:text-[50px] lg:text-[56px]">
              {settings.hero_title?.includes('author position') ? (
                <>
                  {settings.hero_title.split('author position')[0]}
                  <span className="hero-highlight">author position</span>
                  {settings.hero_title.split('author position')[1]}
                </>
              ) : (
                settings.hero_title
              )}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#D1D1D1] sm:text-[16.5px]">
              {settings.hero_subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/book-chapters" className="btn btn-primary btn-lg">
                Browse book chapters
                <ArrowRight size={17} />
              </Link>
              <Link to="/research-papers" className="btn btn-outline btn-lg">
                Research paper titles
              </Link>
            </div>

            <ul className="mt-9 grid max-w-xl gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2 text-[13px] font-medium text-[#D1D1D1]">
                  <CheckCircle2 size={14} className="shrink-0 text-[#FFF21A]" />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Live availability board */}
          <div className="relative animate-fade-up lg:pt-4" style={{ animationDelay: '120ms' }}>
            <div className="relative rounded-3xl border border-white/15 bg-white/[0.06] p-1.5 shadow-2xl backdrop-blur-xl">
              <div className="rounded-[20px] bg-navy-900/50 p-5">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">
                      Author position board
                    </p>
                    <div className="mt-2 flex items-end gap-2">
                      {loading ? (
                        <span className="skeleton h-10 w-16 bg-white/10" />
                      ) : (
                        <span className="font-display text-[42px] font-semibold leading-none text-white">
                          {stats.available_positions}
                        </span>
                      )}
                      <span className="pb-1 text-[12px] font-medium text-[#B8B8B8]">positions open</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                    Live
                  </span>
                </div>

                <div className="divide-y divide-white/10">
                  {loading ? (
                    [0, 1, 2, 3].map((key) => (
                      <div key={key} className="space-y-2 py-3.5">
                        <div className="skeleton h-3 w-4/5 bg-white/10" />
                        <div className="skeleton h-2.5 w-1/2 bg-white/10" />
                      </div>
                    ))
                  ) : boardItems.length ? (
                    boardItems.map((item) => (
                      <Link
                        key={`${item.type}-${item.id}`}
                        to={`${item.type === 'book_chapter' ? '/book-chapters' : '/research-papers'}/${item.id}`}
                        className="group flex items-center justify-between gap-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-[12.5px] font-semibold text-white/85 transition group-hover:text-white">
                            {item.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#B8B8B8]">
                            {item.type === 'book_chapter' ? <BookOpen size={10} /> : <FileText size={10} />}
                            {item.type === 'book_chapter' ? 'Book chapter' : 'Research paper'}
                            <span className="h-0.5 w-0.5 rounded-full bg-white/30" />
                            {item.quartile || '—'}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg border border-gold/25 bg-gold/10 px-2 py-1 text-[10px] font-bold text-gold">
                          {item.available_count} open
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="py-6 text-center text-xs text-[#B8B8B8]">No listings published yet.</p>
                  )}
                </div>

                <Link
                  to="/book-chapters"
                  className="mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[11.5px] font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  See all available positions
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden items-center gap-2.5 rounded-xl border border-white/15 bg-[#242229] px-3.5 py-2.5 text-white shadow-xl sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#A66BFF]/15 text-[#C49BFF]">
                <Wallet size={15} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Zero upfront</p>
                <p className="text-[12px] font-semibold">Pay only after acceptance</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="container-x relative pb-12">
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-5 backdrop-blur sm:px-7">
            {loading ? (
              <StatsSkeleton />
            ) : (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <p className="font-display text-[28px] font-semibold leading-none text-white">{stats.available_positions}</p>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B8B8B8]">Open author positions</p>
                </div>
                <div>
                  <p className="font-display text-[28px] font-semibold leading-none text-white">{stats.total_chapters}</p>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B8B8B8]">Book chapters</p>
                </div>
                <div>
                  <p className="font-display text-[28px] font-semibold leading-none text-white">{stats.total_papers}</p>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B8B8B8]">Research paper titles</p>
                </div>
                <div>
                  <p className="font-display text-[28px] font-semibold leading-none text-white">{stats.booked_positions}</p>
                  <p className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B8B8B8]">Positions booked</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {error ? (
        <div className="container-x mt-6">
          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-royal-200 bg-[#A66BFF]/15 px-4 py-3 text-sm text-[#C49BFF] sm:flex-row sm:items-center">
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} /> Live catalogue is unavailable: {error}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={refetch}>
              Retry
            </button>
          </div>
        </div>
      ) : null}

      {/* Services */}
      <section className="container-x py-16 sm:py-20">
        <SectionHeading
          eyebrow="What we support"
          title="Two focused publication routes, completely transparent."
          description="Choose a route to see live author positions, individual pricing and the publisher’s own timelines. No bundled offers, no hidden fees."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="card group relative overflow-hidden p-6 sm:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#A66BFF]/15 transition group-hover:bg-royal-100/70" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
                  <BookOpenCheck size={22} />
                </span>
                <span className="badge badge-royal">1st – 5th author</span>
              </div>
              <h3 className="mt-5 font-display text-[23px] font-semibold text-white">Book Chapter Publication</h3>
              <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-muted">
                Contributed chapters in edited research volumes. Each listing shows the book, indexing and quartile
                information, acceptance and publication durations, and position-wise cost.
              </p>
              <ul className="mt-5 grid gap-2 text-[12.5px] font-medium text-ink sm:grid-cols-2">
                {['Scopus / EI indexed volumes', 'Chapter-level indexing detail', '2–6 week acceptance windows', 'Publisher chapter link'].map(
                  (item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-royal" />
                      {item}
                    </li>
                  )
                )}
              </ul>
              <Link to="/book-chapters" className="link-arrow mt-6">
                Explore book chapters <ArrowRight size={15} />
              </Link>
            </div>
          </article>

          <article className="card group relative overflow-hidden p-6 sm:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/15 transition group-hover:bg-gold/25" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal text-white shadow-sm">
                  <Globe2 size={22} />
                </span>
                <span className="badge badge-gold">1st – 6th author</span>
              </div>
              <h3 className="mt-5 font-display text-[23px] font-semibold text-white">
                SCI / SCIE / Scopus / EI Journal Publication
              </h3>
              <p className="mt-2.5 max-w-lg text-[13.5px] leading-relaxed text-muted">
                Journal paper titles with a named target journal, issue type and quartile. Compare publication levels
                and open co-authorship positions before submitting an enquiry.
              </p>
              <ul className="mt-5 grid gap-2 text-[12.5px] font-medium text-ink sm:grid-cols-2">
                {['SCI, SCIE, Scopus and EI', 'Special or regular issue', 'Named target journal + link', 'Individual position pricing'].map(
                  (item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-royal" />
                      {item}
                    </li>
                  )
                )}
              </ul>
              <Link to="/research-papers" className="link-arrow mt-6">
                Explore research titles <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Available author positions */}
      <section className="bg-[#242229] py-16 sm:py-20">
        <div className="container-x">
          <SectionHeading
            eyebrow="Live availability"
            title="Available author positions"
            description="Positions update directly from our booking database. Reserved positions are removed from the open list and cannot be selected."
            action={
              <Link to="/book-chapters" className="btn btn-outline btn-sm">
                View all opportunities <ArrowRight size={15} />
              </Link>
            }
          />

          <div className="mt-9 grid gap-6 lg:grid-cols-2">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-light px-5 py-3.5">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-white">
                  <BookOpen size={15} className="text-royal" /> Book chapters
                </span>
                <span className="badge badge-gold">
                  {chapters.reduce((total, item) => total + (item.available_count || 0), 0)} open
                </span>
              </div>
              {loading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((key) => (
                    <div key={key} className="space-y-2">
                      <div className="skeleton h-3.5 w-5/6" />
                      <div className="skeleton h-5 w-2/3" />
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="divide-y divide-line px-5 py-1">
                  {chapters.slice(0, 3).map((chapter) => (
                    <AvailabilityRow key={chapter.id} item={chapter} type="book_chapter" />
                  ))}
                  {!chapters.length ? (
                    <li className="py-8 text-center text-xs text-muted">No book chapters published yet.</li>
                  ) : null}
                </ul>
              )}
              <div className="border-t border-line px-5 py-3">
                <Link to="/book-chapters" className="link-arrow text-[12.5px]">
                  Browse all book chapters <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-light px-5 py-3.5">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-white">
                  <FileText size={15} className="text-royal" /> Research papers
                </span>
                <span className="badge badge-gold">
                  {papers.reduce((total, item) => total + (item.available_count || 0), 0)} open
                </span>
              </div>
              {loading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((key) => (
                    <div key={key} className="space-y-2">
                      <div className="skeleton h-3.5 w-5/6" />
                      <div className="skeleton h-5 w-2/3" />
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="divide-y divide-line px-5 py-1">
                  {papers.slice(0, 3).map((paper) => (
                    <AvailabilityRow key={paper.id} item={paper} type="research_paper" />
                  ))}
                  {!papers.length ? (
                    <li className="py-8 text-center text-xs text-muted">No research papers published yet.</li>
                  ) : null}
                </ul>
              )}
              <div className="border-t border-line px-5 py-3">
                <Link to="/research-papers" className="link-arrow text-[12.5px]">
                  Browse all research titles <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest research titles */}
      <section className="container-x py-16 sm:py-20">
        <SectionHeading
          eyebrow="Latest research titles"
          title="Recent journal paper opportunities"
          description="Publication level, target journal and position-wise pricing — everything you need to make an informed decision."
          action={
            <Link to="/research-papers" className="btn btn-outline btn-sm">
              All research titles <ArrowRight size={15} />
            </Link>
          }
        />
        <div className="mt-9 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading
            ? [0, 1, 2].map((key) => (
                <div key={key} className="card space-y-4 p-5">
                  <div className="flex gap-4">
                    <div className="skeleton h-[104px] w-20" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-24" />
                      <div className="skeleton h-4 w-full" />
                      <div className="skeleton h-3 w-3/4" />
                    </div>
                  </div>
                  <div className="skeleton h-20 w-full" />
                  <div className="skeleton h-10 w-full" />
                </div>
              ))
            : papers.slice(0, 3).map((paper) => <ResearchPaperCard key={paper.id} paper={paper} />)}
        </div>
        {!loading && !papers.length ? (
          <p className="mt-8 rounded-xl border border-dashed border-line bg-[#242229] py-10 text-center text-sm text-muted">
            Research paper listings will appear here as soon as they are published.
          </p>
        ) : null}
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-20">
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-royal-500/20 blur-3xl" />
        <div className="container-x relative">
          <SectionHeading
            light
            eyebrow="How it works"
            title="From shortlisting to a confirmed author position."
            description="A clear four-step workflow with a written status trail for every enquiry."
          />
          <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="relative rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                      <Icon size={18} />
                    </span>
                    <span className="font-display text-2xl font-semibold text-white/20">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-white">{step.title}</h3>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-[#B8B8B8]">{step.copy}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[11.5px] text-[#B8B8B8]">
            <ShieldCheck size={15} className="text-gold" />
            Positions are held only while the editorial desk reviews the enquiry. Payment is never collected online.
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="container-x py-16 sm:py-20">
        <SectionHeading
          eyebrow="Why researchers choose us"
          title="Built for clarity, not pressure."
          description="We publish the information researchers actually need before committing to an author position."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_US.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card group p-5 transition hover:border-royal/25 hover:shadow-lift">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A66BFF]/15 text-royal transition group-hover:bg-royal group-hover:text-white">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-[14px] font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.copy}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="container-x pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-navy-fade px-6 py-10 text-white shadow-lift sm:px-10 sm:py-12">
          <div className="absolute inset-0 hero-grid opacity-50" />
          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-royal-400/20 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D1D1D1]">
                <Sparkles size={12} className="text-gold" /> Talk to the editorial desk
              </span>
              <h2 className="mt-4 max-w-xl font-display text-[28px] font-semibold leading-tight sm:text-[34px]">
                Not sure which position fits your manuscript?
              </h2>
              <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-[#D1D1D1]">
                Share your research area and timeline. We will point you to the listings where your work fits and
                explain the publisher’s current timelines before you enquire.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn bg-royal text-white hover:bg-royal-600"
                >
                  <MessageCircle size={16} /> WhatsApp enquiry
                </a>
                <Link to="/contact" className="btn btn-outline-light">
                  Contact us <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8B8B8]">Direct contact</p>
              <ul className="mt-3 space-y-2.5 text-[12.5px] text-[#D1D1D1]">
                <li className="flex items-center gap-2.5">
                  <MessageCircle size={14} className="text-royal-300" /> {settings.mobile}
                </li>
                <li className="flex items-center gap-2.5">
                  <Globe2 size={14} className="text-gold" /> {settings.email}
                </li>
                <li className="flex items-start gap-2.5">
                  <Landmark size={14} className="mt-0.5 shrink-0 text-gold" />
                  <span className="leading-relaxed">{settings.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CalendarClock size={14} className="text-gold" /> {settings.office_hours}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-center text-[11px] leading-relaxed text-muted">
          {settings.disclaimer}
        </p>
      </section>
    </div>
  );
}
