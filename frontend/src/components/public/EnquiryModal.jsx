import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  Info,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Modal from '../ui/Modal';
import { Input, Select, Textarea } from '../ui/Field';
import { Spinner } from '../ui/Spinner';
import api, { getErrorMessage, getFieldErrors } from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { displayPositionLabel, formatFee, whatsappLink } from '../../lib/format';
import { DESIGNATIONS, PUBLICATION_TYPES } from '../../lib/constants';

const EMPTY_FORM = {
  full_name: '',
  email: '',
  mobile: '',
  whatsapp: '',
  college: '',
  department: '',
  designation: 'Research Scholar',
  additional_requirements: '',
  consent: false,
};

const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

export default function EnquiryModal({
  open,
  onClose,
  listing,
  type,
  initialPositionId,
  onSubmitted,
}) {
  const { settings } = useSettings();
  const toast = useToast();
  const config = PUBLICATION_TYPES[type] || PUBLICATION_TYPES.book_chapter;

  const availablePositions = useMemo(
    () => (listing?.positions || []).filter((position) => position.status === 'available'),
    [listing]
  );

  const [positionId, setPositionId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const preferred =
      initialPositionId && availablePositions.some((position) => position.id === initialPositionId)
        ? initialPositionId
        : availablePositions[0]?.id;
    setPositionId(preferred ? String(preferred) : '');
    setForm(EMPTY_FORM);
    setErrors({});
    setSuccess(null);
    setSubmitting(false);
    setCopied(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPositionId, listing?.id]);

  const selectedPosition = availablePositions.find(
    (position) => String(position.id) === String(positionId)
  );

  function update(field) {
    return (event) => {
      const value = field === 'consent' ? event.target.checked : event.target.value;
      setForm((current) => ({ ...current, [field]: value }));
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
    if (!selectedPosition) next.position = 'Select an available author position';

    if (form.full_name.trim().length < 3) next.full_name = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!PHONE_PATTERN.test(form.mobile.trim())) next.mobile = 'Enter a valid mobile number';
    if (!PHONE_PATTERN.test(form.whatsapp.trim())) next.whatsapp = 'Enter a valid WhatsApp number';
    if (form.college.trim().length < 2) next.college = 'Enter your college or university';
    if (form.department.trim().length < 2) next.department = 'Enter your department';
    if (!form.designation) next.designation = 'Select your designation';
    if (!form.consent) next.consent = 'Please confirm the enquiry terms';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    if (!validate() || !selectedPosition) {
      toast.error('Please review the highlighted fields');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/public/enquiries', {
        publication_type: type,
        listing_id: listing.id,
        position_id: selectedPosition.id,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        whatsapp: form.whatsapp.trim(),
        college: form.college.trim(),
        department: form.department.trim(),
        designation: form.designation,
        additional_requirements: form.additional_requirements.trim(),
        consent: true,
      });

      setSuccess({
        ...response.data.data,
        position_label: displayPositionLabel(selectedPosition),
        price: selectedPosition.price,
      });
      toast.success('Enquiry submitted. Your position is now held for review.');
      onSubmitted?.();
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors.position_id) fieldErrors.position = fieldErrors.position_id;
      if (Object.keys(fieldErrors).length) {
        setErrors((current) => ({ ...current, ...fieldErrors }));
      }
      toast.error(getErrorMessage(error));
      if (error.response?.status === 409) onSubmitted?.();
    } finally {
      setSubmitting(false);
    }
  }

  async function copyReference() {
    if (!success?.enquiry_code) return;
    try {
      await navigator.clipboard.writeText(success.enquiry_code);
      setCopied(true);
      toast.success('Enquiry reference copied');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Could not copy the reference. Please note it manually.');
    }
  }

  if (!listing) return null;

  const successWhatsApp = success
    ? whatsappLink(
        settings.whatsapp,
        `Hello, I submitted enquiry ${success.enquiry_code} for "${listing.title}" as ${success.position_label}. Please guide me on the next steps.`
      )
    : '#';

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={success ? 'Enquiry submitted' : 'Reserve your author position'}
      subtitle={
        success
          ? 'Your request is now in the editorial review queue.'
          : 'Only unreserved positions can be selected. Your position is held while the editorial desk reviews the enquiry.'
      }
      size="xl"
      footer={
        success ? (
          <>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Done
            </button>
            <a href={successWhatsApp} target="_blank" rel="noreferrer" className="btn btn-primary">
              <MessageCircle size={16} /> Send details on WhatsApp
            </a>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" form="enquiry-form" className="btn btn-primary" disabled={submitting}>
              {submitting ? <Spinner size={16} /> : <ShieldCheck size={16} />}
              {submitting ? 'Submitting enquiry...' : 'Submit enquiry'}
            </button>
          </>
        )
      }
    >
      {success ? (
        <div>
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#F47721]">
              <CheckCircle2 size={28} />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-navy-900">Thank you, {form.full_name.split(' ')[0] || 'researcher'}!</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Your enquiry has been recorded. The selected position is reserved as <strong>Pending</strong> until the
              editorial desk approves it. No payment is required at this stage.
            </p>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-line">
            <div className="flex flex-col gap-3 bg-[#F6F2EC] px-5 py-4 text-navy-900 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Your enquiry reference</p>
                <p className="mt-1 font-mono text-lg font-semibold tracking-wide">{success.enquiry_code}</p>
              </div>
              <button
                type="button"
                onClick={copyReference}
                className="inline-flex items-center gap-2 self-start rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-navy-900 transition hover:bg-[#FFF0E5] sm:self-auto"
              >
                {copied ? <Check size={14} className="text-[#F47721]" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy reference'}
              </button>
            </div>
            <dl className="divide-y divide-line bg-white px-5 py-2 text-sm">
              <div className="flex items-start justify-between gap-4 py-2.5">
                <dt className="text-muted">Publication</dt>
                <dd className="max-w-[62%] text-right font-medium text-ink">{listing.title}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted">Author position</dt>
                <dd className="font-semibold text-navy-900">{success.position_label}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted">Position price</dt>
                <dd className="font-semibold text-navy-900">
                  {formatFee(success.price, settings.currency_symbol)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted">Status</dt>
                <dd>
                  <span className="badge badge-gold">Pending review</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 rounded-xl border border-[#F47721]/15 bg-[#FFF0E5] p-4">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-navy-900">
              <Info size={15} className="text-[#F47721]" /> What happens next
            </p>
            <ol className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-muted">
              <li>1. Our editorial desk verifies the position and contacts you on WhatsApp or email.</li>
              <li>2. If approved, the position is marked Booked and the manuscript guidelines are shared.</li>
              <li>3. Payment is requested only after acceptance, directly with the editorial desk.</li>
            </ol>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-muted">{settings.disclaimer}</p>
        </div>
      ) : (
        <form id="enquiry-form" onSubmit={handleSubmit} noValidate>
          <div className="rounded-xl border border-line bg-light p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="badge badge-royal">
                <BadgeCheck size={11} /> {config.label}
              </span>
              <span className="badge badge-navy">{listing.quartile || 'Quartile not listed'}</span>
              <span className="badge badge-slate">{availablePositions.length} positions open</span>
            </div>
            <h3 className="mt-2 font-display text-[16px] font-semibold leading-snug text-navy-900">
              {listing.title}
            </h3>
            <p className="mt-1 text-xs text-muted">
              Details: {listing.book_name || listing.target_journal || listing.publisher_name || 'Publication'}
            </p>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <label className="label mb-0">
                Select author position <span className="text-rose-500">*</span>
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                <Users size={12} /> {availablePositions.length} available
              </span>
            </div>

            {availablePositions.length === 0 ? (
              <div className="rounded-xl border border-[#F47721]/20 bg-[#FFF0E5] p-4 text-sm text-[#F47721]">
                Every position for this publication is currently reserved. Please choose another title.
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {availablePositions.map((position) => {
                  const active = String(position.id) === String(positionId);
                  return (
                    <button
                      key={position.id}
                      type="button"
                      onClick={() => {
                        setPositionId(String(position.id));
                        setErrors((current) => ({ ...current, position: undefined }));
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-[#F47721] bg-[#F47721] text-white ring-2 ring-[#F47721]/20'
                          : 'border-[#F47721]/30 bg-white text-navy-900 hover:border-[#F47721] hover:bg-[#F5F3EF]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${active ? 'text-white' : 'text-navy-900'}`}>
                          {displayPositionLabel(position)}
                        </span>
                        {active ? <CheckCircle2 size={15} className="text-navy-900" /> : null}
                      </span>
                      <span className={`mt-1 block text-[13px] font-bold ${active ? 'text-white' : 'text-navy-900'}`}>
                        {formatFee(position.price, settings.currency_symbol)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {errors.position ? <p className="field-error">{errors.position}</p> : null}
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <h4 className="text-sm font-semibold text-navy-900">Your details</h4>
            <p className="mt-0.5 text-xs text-muted">We use these details only to process this publication enquiry.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                id="enq-full-name"
                label="Full name"
                required
                value={form.full_name}
                onChange={update('full_name')}
                error={errors.full_name}
                placeholder="e.g. Ananya Raghavan"
                autoComplete="name"
                maxLength={150}
              />
              <Input
                id="enq-email"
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
              <Input
                id="enq-mobile"
                label="Mobile number"
                required
                value={form.mobile}
                onChange={update('mobile')}
                error={errors.mobile}
                placeholder="+91 98765 43210"
                autoComplete="tel"
                maxLength={20}
              />
              <Input
                id="enq-whatsapp"
                label="WhatsApp number"
                required
                value={form.whatsapp}
                onChange={update('whatsapp')}
                error={errors.whatsapp}
                placeholder="Include country code"
                hint="Use the same number as WhatsApp for faster coordination."
                maxLength={20}
              />
              <Input
                id="enq-college"
                label="College / University"
                required
                value={form.college}
                onChange={update('college')}
                error={errors.college}
                placeholder="Institution name"
                className="sm:col-span-2"
                maxLength={220}
              />
              <Input
                id="enq-department"
                label="Department"
                required
                value={form.department}
                onChange={update('department')}
                error={errors.department}
                placeholder="e.g. Computer Science and Engineering"
                maxLength={160}
              />
              <Select
                id="enq-designation"
                label="I am a"
                required
                value={form.designation}
                onChange={update('designation')}
                error={errors.designation}
                options={DESIGNATIONS}
              />
              <Textarea
                id="enq-requirements"
                label="Additional requirements"
                value={form.additional_requirements}
                onChange={update('additional_requirements')}
                placeholder="Manuscript topic, co-author details, deadlines or any questions."
                className="sm:col-span-2"
                maxLength={2000}
                rows={3}
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-line bg-light p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Enquiry summary</p>
              {selectedPosition ? (
                <p className="text-sm font-bold text-navy-900">
                  {displayPositionLabel(selectedPosition)} : {formatFee(selectedPosition.price, settings.currency_symbol)}
                </p>
              ) : null}
            </div>
            <div className="mt-3 flex items-start gap-2.5 border-t border-line pt-3">
              <input
                id="enq-consent"
                type="checkbox"
                className="checkbox mt-0.5"
                checked={form.consent}
                onChange={update('consent')}
              />
              <label htmlFor="enq-consent" className="text-[12px] leading-relaxed text-muted">
                I understand that the position is held as <strong>Pending</strong>, no online payment is collected,
                and the price shown is the position fee payable only after acceptance. Indexing and timelines are
                publisher-provided and not guaranteed by this website.
              </label>
            </div>
            {errors.consent ? <p className="field-error">{errors.consent}</p> : null}
          </div>
        </form>
      )}
    </Modal>
  );
}

