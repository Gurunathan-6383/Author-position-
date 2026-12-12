import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import api, { getErrorMessage } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatFee, formatDate } from '../../lib/format';
import { useSettings } from '../../context/SettingsContext';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';

function emptyPosition(n = 1) {
  return { position_number: n, position_label: `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} Author`, price: 0, status: 'available' };
}
function defaultPositions() { return [1,2,3].map(emptyPosition); }
function emptyAuthor() { return { name: '', designation: '', affiliation: '' }; }

function buildInitial(category) {
  const isChapter = category.publicationType === 'book_chapter';
  return {
    title: '',
    publisher_name: '',
    book_name: '',
    indexing: isChapter ? 'Scopus' : '',
    publication_level: '',
    target_journal: '',
    journal_link: '',
    chapter_link: '',
    issue_type: '',
    quartile: '',
    acceptance_duration: '',
    publication_duration: '',
    indexing_duration: '',
    payment_terms: 'After Acceptance',
    description: '',
    is_published: true,
    authors: [],
    positions: defaultPositions(),
  };
}

function normalizeItemToForm(item, category) {
  const base = buildInitial(category);
  return {
    ...base,
    ...item,
    publisher_name: item.publisher_name || item.book_name || '',
    book_name: item.book_name || '',
    indexing: item.indexing || base.indexing,
    publication_level: item.publication_level || '',
    target_journal: item.target_journal || '',
    journal_link: item.journal_link || '',
    chapter_link: item.chapter_link || '',
    issue_type: item.issue_type || '',
    quartile: item.quartile || '',
    acceptance_duration: item.acceptance_duration || '',
    publication_duration: item.publication_duration || '',
    indexing_duration: item.indexing_duration || '',
    payment_terms: item.payment_terms || 'After Acceptance',
    description: item.description || '',
    is_published: Boolean(item.is_published),
    authors: Array.isArray(item.authors) ? item.authors.map((a) => ({ name: a.name || '', designation: a.designation || '', affiliation: a.affiliation || '' })) : [],
    positions: Array.isArray(item.positions) && item.positions.length
      ? item.positions.map((p, i) => ({ position_number: p.position_number || i + 1, position_label: p.position_label || `Author ${i + 1}`, price: Number(p.price || 0), status: p.status === 'booked' || p.status === 'pending' ? 'booked' : 'available' }))
      : defaultPositions(),
  };
}

export default function CategoryContentListPage({ category }) {
  const { settings } = useSettings();
  const toast = useToast();
  const isChapter = category.publicationType === 'book_chapter';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(buildInitial(category));

  const adminListApi = isChapter ? '/admin/book-chapters' : '/admin/publications';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page: 1, limit: 100, search: query || undefined };
      if (!isChapter) params.category = category.key;
      const res = await api.get(adminListApi, { params });
      setItems(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [category.key, query]);

  const openCreate = () => { setEditing(null); setForm(buildInitial(category)); setModalOpen(true); };
  const openEdit = (item) => { setEditing(item); setForm(normalizeItemToForm(item, category)); setModalOpen(true); };
  const closeModal = () => { if (!saving) setModalOpen(false); };

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const updatePosition = (index, patch) => {
    setForm((f) => {
      const positions = f.positions.map((p, i) => (i === index ? { ...p, ...patch } : p));
      return { ...f, positions };
    });
  };
  const addPosition = () => {
    setForm((f) => {
      const nextNum = (f.positions.reduce((m, p) => Math.max(m, Number(p.position_number) || 0), 0) || f.positions.length) + 1;
      return { ...f, positions: [...f.positions, { position_number: nextNum, position_label: `Author ${nextNum}`, price: 0, status: 'available' }] };
    });
  };
  const removePosition = (index) => {
    setForm((f) => {
      if (f.positions.length <= 1) return f;
      return { ...f, positions: f.positions.filter((_, i) => i !== index).map((p, i) => ({ ...p, position_number: i + 1 })) };
    });
  };

  const updateAuthor = (index, patch) => setForm((f) => ({ ...f, authors: f.authors.map((a, i) => (i === index ? { ...a, ...patch } : a)) }));
  const addAuthor = () => setForm((f) => ({ ...f, authors: [...f.authors, emptyAuthor()] }));
  const removeAuthor = (index) => setForm((f) => ({ ...f, authors: f.authors.filter((_, i) => i !== index) }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        category: category.key,
        title: String(form.title || '').trim(),
        book_name: isChapter ? String(form.book_name || '').trim() : (form.book_name || form.target_journal || form.title),
        target_journal: !isChapter ? (form.target_journal || form.publisher_name || '-') : form.target_journal,
        publication_level: !isChapter ? (form.publication_level || 'Scopus') : undefined,
        issue_type: !isChapter ? (form.issue_type || 'Regular Issue') : undefined,
        authors: (form.authors || []).filter((a) => String(a.name || '').trim()),
        positions: (form.positions || []).map((p, i) => ({
          position_number: i + 1,
          position_label: String(p.position_label || '').trim() || `Author ${i + 1}`,
          price: Number(p.price || 0),
          status: p.status === 'booked' ? 'booked' : 'available',
        })),
      };
      if (isChapter) {
        payload.indexing = form.indexing || 'Scopus';
      }
      if (editing) {
        await api.put(`${adminListApi}/${editing.id}`, payload);
        toast.success('Publication updated');
      } else {
        await api.post(adminListApi, payload);
        toast.success('Publication created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title}"? If it has history, it will be archived safely.`)) return;
    try {
      await api.delete(`${adminListApi}/${item.id}`, { params: !isChapter ? { category: category.key } : undefined });
      toast.success('Publication removed');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const onSearch = (e) => { e.preventDefault(); setQuery(search.trim()); };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#666666]">Admin management</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.02em] text-[#111111]">{category.label}</h1>
          <p className="mt-2 text-[14px] text-[#444444]">Manage publications, position availability, and pricing for this category.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add publication</button>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#E5E0D8] bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={onSearch} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" />
            <input className="input pl-9" placeholder={isChapter ? 'Search by chapter name, book, or publisher...' : 'Search by title or publisher...'} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-outline">Search</button>
        </form>
        <p className="text-sm text-[#444444]">{items.length} record{items.length === 1 ? '' : 's'}</p>
      </div>

      <div className="mt-5 rounded-2xl border border-[#E5E0D8] bg-white shadow-card">
        {loading ? <div className="p-8"><Spinner label="Loading publications..." /></div> : null}
        {!loading && error ? <div className="p-6 text-sm text-red-700">{error}</div> : null}
        {!loading && !error && items.length === 0 ? (
          <EmptyState title="No publications available yet." message="Click “Add publication” to create the first record for this category." />
        ) : null}
        {!loading && !error && items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#FAF8F4] text-left">
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">{isChapter ? 'Chapter Name' : 'Title'}</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">{isChapter ? 'Publisher / Book' : 'Publisher / Journal'}</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Positions</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Updated</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-[#EFEAE3] align-top">
                    <td className="px-4 py-3 font-medium text-[#171717]">
                      <div className="max-w-[320px] whitespace-normal">{item.title}</div>
                    </td>
                    <td className="px-4 py-3 text-[#444444]">
                      <div className="max-w-[220px] whitespace-normal">{item.publisher_name || item.book_name || item.target_journal || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-[#444444]">{item.available_count || 0} / {item.total_positions || 0} open</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.is_published ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'}`}>
                        {item.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#444444]">{formatDate(item.updated_at || item.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(item)}><Pencil size={14} /> Edit</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(item)}><Trash2 size={14} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#171717]/35 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#E5E0D8] bg-white shadow-modal">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] px-6 py-5">
              <div>
                <h2 className="font-display text-[26px] font-semibold text-[#111111]">{editing ? 'Edit publication' : 'Add publication'}</h2>
                <p className="mt-1 text-sm text-[#444444]">{category.label}</p>
              </div>
              <button type="button" className="rounded-lg p-2 text-[#444444] hover:bg-[#F7F5F1]" onClick={closeModal} aria-label="Close"><X size={18} /></button>
            </div>

            <form onSubmit={submit} className="px-6 py-5 space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                {isChapter ? (
                  <>
                    <label className="block">
                      <span className="label">Book Publisher <span className="text-red-600">*</span></span>
                      <input className="input" value={form.publisher_name} onChange={(e) => setField('publisher_name', e.target.value)} required />
                    </label>
                    <label className="block">
                      <span className="label">Book Name <span className="text-red-600">*</span></span>
                      <input className="input" value={form.book_name} onChange={(e) => setField('book_name', e.target.value)} required />
                    </label>
                    <label className="block md:col-span-2">
                      <span className="label">Chapter Name <span className="text-red-600">*</span></span>
                      <input className="input" value={form.title} onChange={(e) => setField('title', e.target.value)} required />
                    </label>
                    <label className="block">
                      <span className="label">Acceptance Duration <span className="text-red-600">*</span></span>
                      <input className="input" value={form.acceptance_duration} onChange={(e) => setField('acceptance_duration', e.target.value)} required placeholder="e.g. 2-4 weeks" />
                    </label>
                    <label className="block">
                      <span className="label">Publication Duration <span className="text-red-600">*</span></span>
                      <input className="input" value={form.publication_duration} onChange={(e) => setField('publication_duration', e.target.value)} required placeholder="e.g. 4-6 months" />
                    </label>
                    <label className="block">
                      <span className="label">Indexing Duration</span>
                      <input className="input" value={form.indexing_duration} onChange={(e) => setField('indexing_duration', e.target.value)} placeholder="e.g. 2-3 months" />
                    </label>
                    <label className="block">
                      <span className="label">Indexing – Scopus</span>
                      <input className="input" value={form.indexing} onChange={(e) => setField('indexing', e.target.value)} placeholder="Scopus" />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="block md:col-span-2">
                      <span className="label">Title <span className="text-red-600">*</span></span>
                      <input className="input" value={form.title} onChange={(e) => setField('title', e.target.value)} required />
                    </label>
                    <label className="block">
                      <span className="label">Publisher / Journal / Organizer</span>
                      <input className="input" value={form.publisher_name} onChange={(e) => setField('publisher_name', e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="label">Target Journal / Venue</span>
                      <input className="input" value={form.target_journal} onChange={(e) => setField('target_journal', e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="label">Publication Level / Type</span>
                      <input className="input" value={form.publication_level} onChange={(e) => setField('publication_level', e.target.value)} placeholder="e.g. Scopus / SCI / National / International" />
                    </label>
                    <label className="block">
                      <span className="label">Issue / Category Type</span>
                      <input className="input" value={form.issue_type} onChange={(e) => setField('issue_type', e.target.value)} placeholder="Optional" />
                    </label>
                    <label className="block">
                      <span className="label">Acceptance Duration</span>
                      <input className="input" value={form.acceptance_duration} onChange={(e) => setField('acceptance_duration', e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="label">Publication Duration</span>
                      <input className="input" value={form.publication_duration} onChange={(e) => setField('publication_duration', e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="label">Indexing Duration</span>
                      <input className="input" value={form.indexing_duration} onChange={(e) => setField('indexing_duration', e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="label">Official Link</span>
                      <input className="input" value={form.journal_link} onChange={(e) => setField('journal_link', e.target.value)} placeholder="https://..." />
                    </label>
                  </>
                )}

                <label className="block md:col-span-2">
                  <span className="label">Description / Notes</span>
                  <textarea className="input min-h-[96px] py-2.5" value={form.description} onChange={(e) => setField('description', e.target.value)} />
                </label>

                <label className="flex items-center gap-3 md:col-span-2">
                  <input type="checkbox" className="checkbox" checked={!!form.is_published} onChange={(e) => setField('is_published', e.target.checked)} />
                  <span className="text-sm font-medium text-[#171717]">Published (visible on public website)</span>
                </label>
              </div>

              {/* Authors */}
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FBF8F3] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#111111]">Authors</h3>
                    <p className="mt-1 text-[12px] text-[#444444]">Add any number of authors for this publication.</p>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addAuthor}><Plus size={14} /> Add Author</button>
                </div>
                {form.authors.length === 0 ? (
                  <p className="mt-4 text-sm text-[#666666]">No authors added yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {form.authors.map((author, index) => (
                      <div key={index} className="grid gap-3 rounded-xl border border-[#E5E0D8] bg-white p-3 md:grid-cols-[1fr_1fr_1fr_auto]">
                        <input className="input" placeholder="Author name" value={author.name} onChange={(e) => updateAuthor(index, { name: e.target.value })} />
                        <input className="input" placeholder="Designation (optional)" value={author.designation} onChange={(e) => updateAuthor(index, { designation: e.target.value })} />
                        <input className="input" placeholder="Affiliation (optional)" value={author.affiliation} onChange={(e) => updateAuthor(index, { affiliation: e.target.value })} />
                        <button type="button" className="btn btn-ghost btn-sm text-red-600" onClick={() => removeAuthor(index)}>Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Positions */}
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FBF8F3] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#111111]">Author positions &amp; pricing</h3>
                    <p className="mt-1 text-[12px] text-[#444444]">Add any number of positions. Customers can select only positions marked Available.</p>
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addPosition}><Plus size={14} /> Add Position</button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E0D8] text-left">
                        <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">#</th>
                        <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Position name</th>
                        <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Status</th>
                        <th className="py-2 pr-3 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Price ({settings.currency_symbol || '₹'})</th>
                        <th className="py-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {form.positions.map((pos, index) => {
                        const locked = pos.status === 'pending' || pos.reserved_enquiry_id;
                        return (
                          <tr key={index} className="border-b border-[#EFEAE3]">
                            <td className="py-2 pr-3 text-[#444444]">{index + 1}</td>
                            <td className="py-2 pr-3">
                              <input className="input" value={pos.position_label} onChange={(e) => updatePosition(index, { position_label: e.target.value })} placeholder={`Author ${index + 1}`} />
                            </td>
                            <td className="py-2 pr-3">
                              <select className="input" value={pos.status === 'pending' ? 'booked' : pos.status} onChange={(e) => updatePosition(index, { status: e.target.value })} disabled={!!locked}>
                                <option value="available">Available</option>
                                <option value="booked">Booked</option>
                              </select>
                              {locked ? <p className="mt-1 text-[11px] text-amber-700">Locked by active enquiry</p> : null}
                            </td>
                            <td className="py-2 pr-3">
                              <input className="input" type="number" min="0" step="1" value={pos.price} onChange={(e) => updatePosition(index, { price: e.target.value })} />
                            </td>
                            <td className="py-2">
                              <button type="button" className="btn btn-ghost btn-sm text-red-600" onClick={() => removePosition(index)} disabled={form.positions.length <= 1}>Remove</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E5E0D8] pt-5">
                <button type="button" className="btn btn-outline" onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : (editing ? 'Save changes' : 'Create publication')}</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
