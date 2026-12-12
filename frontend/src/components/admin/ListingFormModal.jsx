import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookOpen, FileText, Lock, Save } from 'lucide-react';
import Modal from '../ui/Modal';
import { Input, Select, Textarea } from '../ui/Field';
import { Spinner } from '../ui/Spinner';
import { PUBLICATION_TYPES, POSITION_LABELS } from '../../lib/constants';
import api, { getErrorMessage, getFieldErrors } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const QUARTILES = ['Q1', 'Q2', 'Q3', 'Q4'];
const ISSUE_TYPES = ['Regular Issue', 'Special Issue'];

const BASE_FORM = {
  title: '',
  book_name: '',
  chapter_link: '',
  indexing: 'Scopus',
  publication_level: 'Scopus',
  target_journal: '',
  journal_link: '',
  issue_type: 'Regular Issue',
  quartile: '',
  acceptance_duration: '2–4 weeks',
  publication_duration: '4–6 months',
  payment_terms: 'After Acceptance',
  description: '',
  is_published: true,
};

function buildPositions(listing, maxPositions) {
  const existing = new Map((listing?.positions || []).map((position) => [position.position_number, position]));
  return Array.from({ length: maxPositions }, (_, index) => {
    const number = index + 1;
    const position = existing.get(number);
    return {
      position_number: number,
      position_label: POSITION_LABELS[index],
      price: position ? String(position.price) : '',
      status: position?.status === 'booked' ? 'booked' : 'available',
      rawStatus: position?.status || 'available',
      locked: Boolean(position?.is_locked || position?.status === 'pending'),
    };
  });
}

export default function ListingFormModal({ open, onClose, type, listing, onSaved }) {
  const config = PUBLICATION_TYPES[type];
  const isChapter = type === 'book_chapter';
  const toast = useToast();

  const [form, setForm] = useState(BASE_FORM);
  const [positions, setPositions] = useState(() => buildPositions(null, config.maxPositions));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const Icon = isChapter ? BookOpen : FileText;
  const heading = listing
    ? isChapter
      ? 'Edit book chapter'
      : 'Edit research paper'
    : isChapter
      ? 'Add a book chapter'
      : 'Add a research paper';

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError('');
    setForm(
      listing
        ? {
            ...BASE_FORM,
            title: listing.title || '',
            book_name: listing.book_name || '',
            chapter_link: listing.chapter_link || '',
            indexing: listing.indexing || 'Scopus',
            publication_level: listing.publication_level || 'Scopus',
            target_journal: listing.target_journal || '',
            journal_link: listing.journal_link || '',
            issue_type: listing.issue_type || 'Regular Issue',
            quartile: listing.quartile || '',
            acceptance_duration: listing.acceptance_duration || '',
            publication_duration: listing.publication_duration || '',
            payment_terms: listing.payment_terms || '',
            description: listing.description || '',
            is_published: listing.is_published !== undefined ? Boolean(Number(listing.is_published)) : true,
          }
        : BASE_FORM
    );
    setPositions(buildPositions(listing, config.maxPositions));
  }, [open, listing, config.maxPositions]);

  const lockedCount = useMemo(() => positions.filter((position) => position.locked).length, [positions]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
  }

  function updatePosition(number, field, value) {
    setPositions((current) =>
      current.map((position) =>
        position.position_number === number ? { ...position, [field]: value } : position
      )
    );
    setErrors((current) => {
      const next = { ...current };
      Object.keys(next).forEach((key) => {
        if (key.startsWith('positions.')) delete next[key];
      });
      return next;
    });
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const nextErrors = {};

    if (!form.title.trim() || form.title.trim().length < 5) {
      nextErrors.title = 'Enter a title of at least 5 characters';
    }
    if (isChapter && (!form.book_name.trim() || form.book_name.trim().length < 3)) {
      nextErrors.book_name = 'Enter the book name';
    }
    if (!isChapter && (!form.target_journal.trim() || form.target_journal.trim().length < 3)) {
      nextErrors.target_journal = 'Enter the target journal';
    }
    if (!form.acceptance_duration.trim()) nextErrors.acceptance_duration = 'Acceptance duration is required';
    if (!form.publication_duration.trim()) nextErrors.publication_duration = 'Publication duration is required';
    if (!form.payment_terms.trim()) nextErrors.payment_terms = 'Payment terms are required';
    positions.forEach((position) => {
      if (position.price === '' || Number.isNaN(Number(position.price)) || Number(position.price) < 0) {
        nextErrors[`positions.${position.position_number - 1}.price`] = 'Enter a valid amount';
      }
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      title: form.title.trim(),
      quartile: form.quartile || null,
      acceptance_duration: form.acceptance_duration.trim(),
      publication_duration: form.publication_duration.trim(),
      payment_terms: form.payment_terms.trim(),
      description: form.description.trim(),
      is_published: Boolean(form.is_published),
      positions: positions.map((position) => ({
        position_number: position.position_number,
        price: Number(position.price || 0),
        status: position.locked ? 'available' : position.status,
      })),
    };

    if (isChapter) {
      payload.book_name = form.book_name.trim();
      payload.chapter_link = form.chapter_link.trim();
      payload.indexing = form.indexing.trim();
    } else {
      payload.publication_level = form.publication_level;
      payload.target_journal = form.target_journal.trim();
      payload.journal_link = form.journal_link.trim();
      payload.issue_type = form.issue_type;
    }

    setSubmitting(true);
    try {
      const response = listing
        ? await api.put(`${config.adminApi}/${listing.id}`, payload)
        : await api.post(config.adminApi, payload);
      toast.success(response.data.message || 'Saved successfully');
      onSaved?.(response.data.data);
      onClose?.();
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      title={heading}
      subtitle={
        listing
          ? 'Update publisher details, pricing and availability. Positions held by an active enquiry are locked.'
          : `Create a new ${config.label.toLowerCase()} listing with all ${config.maxPositions} author positions.`
      }
      size="xl"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            form="listing-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? <Spinner size={16} /> : <Save size={16} />}
            {submitting ? 'Saving…' : listing ? 'Save changes' : 'Create listing'}
          </button>
        </>
      }
    >
      <form id="listing-form" onSubmit={handleSubmit} className="space-y-6" noValidate>
        {formError ? (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12.5px] text-rose-700">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        <section>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0E5] text-[#F47721]">
              <Icon size={15} />
            </span>
            <div>
              <h3 className="text-[13px] font-semibold text-navy-900">Publication details</h3>
              <p className="text-[11px] text-muted">These details appear on the public catalogue and detail page.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="listing-title"
              label={isChapter ? 'Chapter title' : 'Paper title'}
              required
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              error={errors.title}
              placeholder={
                isChapter
                  ? 'e.g. Sustainable Smart Cities: Data-Driven Urban Infrastructure'
                  : 'e.g. Federated Learning for Privacy-Preserving Healthcare Analytics'
              }
              className="sm:col-span-2"
            />

            {isChapter ? (
              <>
                <Input
                  id="listing-book"
                  label="Book name"
                  required
                  value={form.book_name}
                  onChange={(event) => update('book_name', event.target.value)}
                  error={errors.book_name}
                  placeholder="Edited research volume title"
                />
                <Input
                  id="listing-indexing"
                  label="Indexing"
                  required
                  value={form.indexing}
                  onChange={(event) => update('indexing', event.target.value)}
                  error={errors.indexing}
                  hint="Free text, e.g. Scopus or “Scopus, EI”."
                  placeholder="Scopus"
                />
                <Input
                  id="listing-chapter-link"
                  label="Book chapter / publisher link"
                  type="url"
                  value={form.chapter_link}
                  onChange={(event) => update('chapter_link', event.target.value)}
                  error={errors.chapter_link}
                  placeholder="https://publisher.example/book-chapter"
                  className="sm:col-span-2"
                />
              </>
            ) : (
              <>
                <Select
                  id="listing-level"
                  label="Publication level"
                  required
                  value={form.publication_level}
                  onChange={(event) => update('publication_level', event.target.value)}
                  options={config.levelOptions}
                  error={errors.publication_level}
                />
                <Input
                  id="listing-journal"
                  label="Target journal"
                  required
                  value={form.target_journal}
                  onChange={(event) => update('target_journal', event.target.value)}
                  error={errors.target_journal}
                  placeholder="Journal name"
                />
                <Select
                  id="listing-issue"
                  label="Issue type"
                  required
                  value={form.issue_type}
                  onChange={(event) => update('issue_type', event.target.value)}
                  options={ISSUE_TYPES}
                  error={errors.issue_type}
                />
                <Input
                  id="listing-journal-link"
                  label="Journal link"
                  type="url"
                  value={form.journal_link}
                  onChange={(event) => update('journal_link', event.target.value)}
                  error={errors.journal_link}
                  placeholder="https://publisher.example/journal"
                />
              </>
            )}

            <Select
              id="listing-quartile"
              label="Quartile"
              value={form.quartile}
              onChange={(event) => update('quartile', event.target.value)}
              options={QUARTILES}
              placeholder="Not specified"
              error={errors.quartile}
            />
            <Input
              id="listing-acceptance"
              label="Acceptance duration"
              required
              value={form.acceptance_duration}
              onChange={(event) => update('acceptance_duration', event.target.value)}
              error={errors.acceptance_duration}
              placeholder="2–4 weeks"
            />
            <Input
              id="listing-publication"
              label="Publication duration"
              required
              value={form.publication_duration}
              onChange={(event) => update('publication_duration', event.target.value)}
              error={errors.publication_duration}
              placeholder="4–6 months"
            />
            <Input
              id="listing-payment"
              label="Payment terms"
              required
              value={form.payment_terms}
              onChange={(event) => update('payment_terms', event.target.value)}
              error={errors.payment_terms}
              placeholder="After Acceptance"
            />

            <Textarea
              id="listing-description"
              label="Description"
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              error={errors.description}
              placeholder="Scope, suitable disciplines and any publisher notes."
              className="sm:col-span-2"
            />

            <label className="flex items-start gap-2.5 rounded-xl border border-line bg-light px-3.5 py-3 sm:col-span-2">
              <input
                type="checkbox"
                className="checkbox mt-0.5"
                checked={form.is_published}
                onChange={(event) => update('is_published', event.target.checked)}
              />
              <span>
                <span className="block text-[12.5px] font-semibold text-navy-900">Publish on the public website</span>
                <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">
                  Unpublished listings remain editable in the console but are hidden from the public catalogue.
                </span>
              </span>
            </label>
          </div>
        </section>

        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[13px] font-semibold text-navy-900">
                Author positions ({config.maxPositions})
              </h3>
              <p className="text-[11px] text-muted">
                Set an individual price for each position. Availability changes are also reflected on the public site.
              </p>
            </div>
            {lockedCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E5] px-2.5 py-1 text-[10.5px] font-semibold text-[#F47721]">
                <Lock size={11} /> {lockedCount} held by enquiries
              </span>
            ) : null}
          </div>

          <div className="overflow-hidden rounded-xl border border-line">
            <table className="table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Price ({'\u20B9'})</th>
                  <th>Availability</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position, index) => {
                  const priceError = errors[`positions.${index}.price`];
                  return (
                    <tr key={position.position_number}>
                      <td>
                        <span className="font-semibold text-navy-900">{position.position_label}</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="500"
                          className={`input max-w-[170px] py-2 ${priceError ? 'input-error' : ''}`}
                          value={position.price}
                          onChange={(event) =>
                            updatePosition(position.position_number, 'price', event.target.value)
                          }
                          aria-label={`Price for ${position.position_label}`}
                        />
                        {priceError ? <p className="field-error">{priceError}</p> : null}
                      </td>
                      <td>
                        {position.locked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E5] px-2.5 py-1 text-[10.5px] font-semibold text-[#F47721]">
                            <Lock size={11} />
                            {position.rawStatus === 'pending' ? 'On hold — enquiry' : 'Reserved — enquiry'}
                          </span>
                        ) : (
                          <select
                            className="input max-w-[150px] py-2 text-xs"
                            value={position.status}
                            onChange={(event) =>
                              updatePosition(position.position_number, 'status', event.target.value)
                            }
                            aria-label={`Availability for ${position.position_label}`}
                          >
                            <option value="available">Available</option>
                            <option value="booked">Booked (offline)</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </form>
    </Modal>
  );
}
