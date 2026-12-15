import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookMarked, BookOpen, Clock, FileText, Mail, MapPin, MessageCircle, Phone, Presentation } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useSettings } from '../context/SettingsContext';
import { telLink, whatsappLink } from '../lib/format';
import { CONTACT_PHONES } from '../lib/constants';

const CATEGORIES = [
  { title: 'Journal Author Position Publication', to: '/journal-publication', icon: FileText, description: 'Journal publication opportunities with clear position-wise details.' },
  { title: 'Book Author Position (ISBN Publication)', to: '/book-isbn-publication', icon: BookMarked, description: 'Book ISBN publication opportunities with transparent availability.' },
  { title: 'Conference Author Position Publication', to: '/conference-publication', icon: Presentation, description: 'Conference publication support with structured author positions.' },
  { title: 'Patent Author Position Publication', to: '/patent', icon: Award, description: 'Patent publication opportunities with guided support.' },
  { title: 'Book Chapter Publication (Scopus Index)', to: '/book-chapter', icon: BookOpen, description: 'Book chapter positions with clear pricing and status.' },
];

export default function Home() {
  useDocumentTitle('Author Position | Research Publication Services');
  const { settings } = useSettings();
  const phones = CONTACT_PHONES && CONTACT_PHONES.length ? CONTACT_PHONES : [settings.mobile].filter(Boolean);

  const contactItems = [
    { icon: Phone, label: 'Mobile number', values: phones, type: 'phones' },
    { icon: Mail, label: 'Email address', value: settings.email, href: `mailto:${settings.email}` },
    { icon: MapPin, label: 'Office address', value: settings.address, href: null },
    { icon: Clock, label: 'Working hours', value: settings.office_hours, href: null },
  ];

  return (
    <div className="bg-[#F7F5F1]">
      <section className="border-b border-[#E5E0D8] bg-white">
        <div className="container-x py-8 sm:py-10 lg:py-6 xl:py-8">
          <div className="grid items-center gap-8 lg:min-h-[calc(100vh-150px)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 xl:gap-12">
            <div className="mx-auto max-w-3xl pt-2 text-center sm:pt-4 lg:mx-0 lg:pt-0">
              <div className="mb-5 flex justify-center lg:mb-6">
                <img
                  src="/authorposition-logo.svg"
                  alt="S3 PRZ Research and Publications"
                  className="block h-auto w-[min(400px,86vw)] object-contain sm:w-[420px] lg:w-[min(430px,34vw)] xl:w-[430px]"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <h1 className="font-display text-[38px] font-semibold leading-[1.12] tracking-[-0.02em] text-[#111111] sm:text-[48px] lg:text-[52px] xl:text-[58px]">
                Book your <span className="text-[#F47721]">author position</span> in credible research publications.
              </h1>
            </div>

            <div className="flex w-full items-center justify-center lg:h-full">
              <div className="w-full max-w-[540px] rounded-2xl border border-[#E5E0D8] bg-[#FFFFFF] p-5 shadow-card sm:p-6 lg:p-5 xl:p-6">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#444444]">Contact information</p>
              <h2 className="mt-1.5 font-display text-[26px] font-semibold tracking-[-0.01em] text-[#111111] xl:text-[28px]">Get in touch</h2>
              <div className="mt-4 space-y-3 xl:mt-5 xl:space-y-4">
                {contactItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex gap-3.5 border-b border-[#EFEAE3] pb-3 last:border-b-0 last:pb-0 xl:gap-4 xl:pb-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#F47721] ring-1 ring-[#F47721]/10 xl:h-11 xl:w-11">
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#666666]">{item.label}</p>
                        {item.type === 'phones' ? (
                          <div className="mt-1 flex flex-col gap-1">
                            {item.values.map((phone) => (
                              <a key={phone} href={telLink(phone)} className="block text-[15px] font-medium leading-relaxed text-[#171717] hover:text-[#DF6417]">
                                {phone}
                              </a>
                            ))}
                          </div>
                        ) : item.href ? (
                          <a href={item.href} className="mt-1 block break-all text-[15px] font-medium leading-relaxed text-[#171717] hover:text-[#DF6417]">
                            {item.value}
                          </a>
                        ) : (
                          <p className="mt-1 text-[15px] leading-relaxed text-[#171717]">{item.value}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <a
                href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F47721] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DF6417] xl:mt-5"
              >
                <MessageCircle size={18} />
                WhatsApp contact
              </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F5F1] py-14 sm:py-16">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#444444]">Publication categories</p>
            <h2 className="mt-3 font-display text-[34px] font-semibold tracking-[-0.02em] text-[#111111] sm:text-[42px]">
              Choose a category
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.to}
                  to={category.to}
                  className="group flex min-h-[220px] flex-col rounded-2xl border border-[#E5E0D8] bg-white p-7 shadow-card transition duration-200 hover:-translate-y-1 hover:border-[#F47721]/40 hover:shadow-lift"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#F47721] ring-1 ring-[#F47721]/10 transition group-hover:bg-[#F47721] group-hover:text-white">
                    <Icon size={24} />
                  </span>
                  <h3 className="mt-6 font-display text-[22px] font-semibold leading-snug text-[#171717] sm:text-[24px]">
                    {category.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#444444]">{category.description}</p>
                  <div className="mt-auto flex items-center gap-2 pt-6 text-[14px] font-semibold text-[#F47721]">
                    View category <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
