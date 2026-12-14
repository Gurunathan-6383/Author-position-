import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import api, { getErrorMessage, getFieldErrors } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import PageHero from '../components/public/PageHero';
import { Input, Textarea } from '../components/ui/Field';
import { Spinner } from '../components/ui/Spinner';
import { telLink, whatsappLink } from '../lib/format';
import { CONTACT_PHONES, PRIMARY_PHONE } from '../lib/constants';

const EMPTY_FORM = { name: '', email: '', phone: '', subject: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

export default function Contact() {
  useDocumentTitle('Contact Us');
  const { settings } = useSettings();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const phones = CONTACT_PHONES && CONTACT_PHONES.length ? CONTACT_PHONES : [settings.mobile].filter(Boolean);

  const mapSrc =
    settings.google_maps_embed_url?.trim() ||
    `https://maps.google.com/maps?q=${encodeURIComponent(
      settings.address ||
        'S3 PRZ Research Services, No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, North Marret Street, Madurai - 625001.'
    )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  function update(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
      setErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    };
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name';
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.phone.trim() && !PHONE_PATTERN.test(form.phone.trim())) next.phone = 'Enter a valid phone number';
    if (form.subject.trim().length < 3) next.subject = 'Please enter a subject';
    if (form.message.trim().length < 10) next.message = 'Message must be at least 10 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) {
      toast.error('Please review the highlighted fields');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/public/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmitted(true);
      setForm(EMPTY_FORM);
      toast.success('Message sent. Our team will respond within one business day.');
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (Object.keys(fieldErrors).length) setErrors((current) => ({ ...current, ...fieldErrors }));
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F1EEE8]">
      <PageHero
        eyebrow="Contact us"
        title="Talk to the editorial desk before you reserve."
        description="Ask about publication scope, publisher timelines, position availability or manuscript readiness. We reply within one business day."
        breadcrumb={[{ label: 'Contact Us' }]}
      >
        <div className="mt-6 flex flex-wrap gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-muted">
            <ShieldCheck size={12} className="text-[#F47721]" /> No upfront payment
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-muted">
            <Clock size={12} className="text-[#F47721]" /> {settings.office_hours}
          </span>
        </div>
      </PageHero>

      <div className="container-x py-10 sm:py-14">
        <div className="grid items-start gap-7 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            <div className="card p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-navy-900">{settings.company_name}</h2>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{settings.company_tagline}</p>

              <ul className="mt-5 space-y-4">
                <li className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                    <MapPin size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Office address</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-ink">{settings.address}</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                    <Phone size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Mobile</p>
                    <div className="mt-0.5 flex flex-col gap-1">
                      {phones.map((phone) => (
                        <a key={phone} href={telLink(phone)} className="block text-[13px] font-medium text-ink hover:text-[#F47721]">
                          {phone}
                        </a>
                      ))}
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                    <MessageCircle size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">WhatsApp</p>
                    <a
                      href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 block text-[13px] font-medium text-ink hover:text-[#F47721]"
                    >
                      {PRIMARY_PHONE} - chat now
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                    <Mail size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Email</p>
                    <a href={`mailto:${settings.email}`} className="mt-0.5 block break-all text-[13px] font-medium text-ink hover:text-[#F47721]">
                      {settings.email}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                    <Clock size={16} />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Office hours</p>
                    <p className="mt-0.5 text-[13px] text-ink">{settings.office_hours}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <iframe
                title="Office location on Google Maps"
                src={mapSrc}
                className="h-[320px] w-full rounded-t-2xl border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
                <p className="text-[11px] text-muted">Map location can be updated from the admin dashboard.</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="link-arrow text-[11.5px]"
                >
                  Open in Maps <ArrowRight size={13} />
                </a>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link to="/book-chapter" className="card group flex items-center gap-3 p-4 transition hover:border-[#F47721]/30">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                  <BookOpen size={16} />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold text-navy-900">Book chapters</span>
                  <span className="text-[10.5px] text-muted">Live position availability</span>
                </span>
              </Link>
              <Link to="/journal-publication" className="card group flex items-center gap-3 p-4 transition hover:border-[#F47721]/30">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
                  <FileText size={16} />
                </span>
                <span>
                  <span className="block text-[12px] font-semibold text-navy-900">Journal publications</span>
                  <span className="text-[10.5px] text-muted">Position-wise availability</span>
                </span>
              </Link>
            </div>
          </div>

          <div className="card p-5 sm:p-6">
            {submitted ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/20 text-navy">
                  <CheckCircle2 size={28} />
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-navy-900">Message received</h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  Thank you for contacting the editorial desk. We have saved your message and will respond within one
                  business day.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSubmitted(false)}>
                    Send another message
                  </button>
                  <a
                    href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <MessageCircle size={14} /> WhatsApp us
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-navy-900">Send an enquiry</h2>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
                      Share your question and we will route it to the right editorial desk.
                    </p>
                  </div>
                  <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#F47721] sm:flex">
                    <Send size={17} />
                  </span>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="contact-name"
                      label="Full name"
                      required
                      value={form.name}
                      onChange={update('name')}
                      error={errors.name}
                      placeholder="Your name"
                      autoComplete="name"
                      maxLength={150}
                    />
                    <Input
                      id="contact-email"
                      label="Email address"
                      type="email"
                      required
                      value={form.email}
                      onChange={update('email')}
                      error={errors.email}
                      placeholder="you@university.edu"
                      autoComplete="email"
                      maxLength={190}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      id="contact-phone"
                      label="Phone / WhatsApp"
                      value={form.phone}
                      onChange={update('phone')}
                      error={errors.phone}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      maxLength={20}
                    />
                    <Input
                      id="contact-subject"
                      label="Subject"
                      required
                      value={form.subject}
                      onChange={update('subject')}
                      error={errors.subject}
                      placeholder="How can we help?"
                      maxLength={200}
                    />
                  </div>
                  <Textarea
                    id="contact-message"
                    label="Message"
                    required
                    value={form.message}
                    onChange={update('message')}
                    error={errors.message}
                    placeholder="Tell us about your research area, preferred indexing or the positions you are considering."
                    rows={6}
                    maxLength={5000}
                  />

                  <div className="flex flex-col-reverse items-start gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[10.5px] leading-relaxed text-muted">
                      By sending this message you agree to be contacted about your enquiry.
                    </p>
                    <button type="submit" className="btn btn-primary shrink-0" disabled={submitting}>
                      {submitting ? <Spinner size={16} /> : <Send size={15} />}
                      {submitting ? 'Sending...' : 'Send message'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy-900">Prefer a direct conversation?</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted">
              Message us on WhatsApp with the publication title you are considering. We will confirm the live position
              availability and share the publisher's current details.
            </p>
          </div>
          <a
            href={whatsappLink(settings.whatsapp, settings.whatsapp_message)}
            target="_blank"
            rel="noreferrer"
            className="btn bg-[#F47721] text-white hover:bg-[#DF6417]"
          >
            <MessageCircle size={16} /> WhatsApp enquiry
          </a>
        </div>
      </div>
    </div>
  );
}
