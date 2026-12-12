import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Globe2,
  KeyRound,
  Lock,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import api, { getErrorMessage, getFieldErrors } from '../../lib/api';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { Input, Textarea } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0E5] text-[#F47721]">
          <Icon size={16} />
        </span>
        <div>
          <h2 className="text-[14px] font-semibold text-navy-900">{title}</h2>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function AdminSettings() {
  useDocumentTitle('Admin · Website Settings');
  const toast = useToast();
  const { refresh: refreshSettings } = useSettings();

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      const response = await api.get('/admin/settings');
      setForm(response.data.data);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFormError('');
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!form) return;
    setFormError('');

    const nextErrors = {};
    if (!String(form.company_name || '').trim()) nextErrors.company_name = 'Company name is required';
    if (!String(form.email || '').trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(form.email).trim())) {
      nextErrors.email = 'Enter a valid contact email';
    }
    if (!String(form.mobile || '').trim()) nextErrors.mobile = 'Mobile number is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const response = await api.put('/admin/settings', { settings: form });
      toast.success(response.data.message || 'Website settings saved');
      await refreshSettings();
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function updatePassword(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }));
    setPasswordErrors((current) => ({ ...current, [field]: undefined }));
    setPasswordError('');
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setPasswordError('');
    const nextErrors = {};

    if (!passwordForm.current_password) nextErrors.current_password = 'Enter your current password';
    if (passwordForm.new_password.length < 8) {
      nextErrors.new_password = 'New password must be at least 8 characters';
    } else if (!/[A-Za-z]/.test(passwordForm.new_password) || !/[0-9]/.test(passwordForm.new_password)) {
      nextErrors.new_password = 'Use at least one letter and one number';
    }
    if (passwordForm.confirm_password !== passwordForm.new_password) {
      nextErrors.confirm_password = 'Passwords do not match';
    }
    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setPasswordSaving(true);
    try {
      const response = await api.put('/admin/auth/password', {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      toast.success(response.data.message || 'Password updated successfully');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      const mapped = {
        ...fieldErrors,
        current_password: fieldErrors.current_password || (err.response?.status === 400 ? getErrorMessage(err) : undefined),
        new_password: fieldErrors.new_password,
      };
      setPasswordErrors(mapped);
      if (!Object.keys(fieldErrors).length) setPasswordError(getErrorMessage(err));
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-8 w-64" />
        <div className="skeleton h-[260px] w-full" />
        <div className="skeleton h-[260px] w-full" />
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="card flex flex-col items-start gap-3 border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        <p className="flex items-center gap-2"><AlertCircle size={16} /> {loadError || 'Settings could not be loaded.'}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={load}>
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy-900">Website settings</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            Company details, public copy and legal notices are read live by the public website.
          </p>
        </div>
        <button type="submit" form="settings-form" className="btn btn-primary shrink-0" disabled={saving}>
          {saving ? <Spinner size={16} /> : <Save size={16} />}
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>

      {formError ? (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] text-rose-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {formError}
        </div>
      ) : null}

      <form id="settings-form" onSubmit={handleSave} className="space-y-5" noValidate>
        <Section
          icon={Building2}
          title="Company & contact"
          description="Displayed in the header, footer, contact page and WhatsApp enquiry links."
        >
          <Input
            id="setting-company-name"
            label="Company name"
            required
            value={form.company_name || ''}
            onChange={(event) => update('company_name', event.target.value)}
            error={errors.company_name}
          />
          <Input
            id="setting-tagline"
            label="Company tagline"
            value={form.company_tagline || ''}
            onChange={(event) => update('company_tagline', event.target.value)}
            error={errors.company_tagline}
          />
          <Input
            id="setting-email"
            label="Contact email"
            type="email"
            required
            value={form.email || ''}
            onChange={(event) => update('email', event.target.value)}
            error={errors.email}
          />
          <Input
            id="setting-mobile"
            label="Mobile number"
            required
            value={form.mobile || ''}
            onChange={(event) => update('mobile', event.target.value)}
            error={errors.mobile}
            hint="Shown as a click-to-call number."
          />
          <Input
            id="setting-whatsapp"
            label="WhatsApp number"
            value={form.whatsapp || ''}
            onChange={(event) => update('whatsapp', event.target.value)}
            error={errors.whatsapp}
            hint="Include country code, digits only (e.g. 919840012345)."
          />
          <Input
            id="setting-office-hours"
            label="Office hours"
            value={form.office_hours || ''}
            onChange={(event) => update('office_hours', event.target.value)}
            error={errors.office_hours}
          />
          <Textarea
            id="setting-address"
            label="Office address"
            value={form.address || ''}
            onChange={(event) => update('address', event.target.value)}
            error={errors.address}
            className="sm:col-span-2"
          />
          <Input
            id="setting-map"
            label="Google Maps embed URL"
            value={form.google_maps_embed_url || ''}
            onChange={(event) => update('google_maps_embed_url', event.target.value)}
            error={errors.google_maps_embed_url}
            hint="Optional iframe src used on the contact page."
            className="sm:col-span-2"
          />
          <Input
            id="setting-currency"
            label="Currency symbol"
            value={form.currency_symbol || ''}
            onChange={(event) => update('currency_symbol', event.target.value)}
            error={errors.currency_symbol}
            hint="Used for all position prices."
          />
          <Input
            id="setting-whatsapp-message"
            label="Default WhatsApp message"
            value={form.whatsapp_message || ''}
            onChange={(event) => update('whatsapp_message', event.target.value)}
            error={errors.whatsapp_message}
          />
        </Section>

        <Section
          icon={Sparkles}
          title="Homepage content"
          description="Hero copy and the short introduction shown on the public home page."
        >
          <Input
            id="setting-hero-title"
            label="Hero title"
            value={form.hero_title || ''}
            onChange={(event) => update('hero_title', event.target.value)}
            error={errors.hero_title}
            className="sm:col-span-2"
          />
          <Textarea
            id="setting-hero-subtitle"
            label="Hero subtitle"
            value={form.hero_subtitle || ''}
            onChange={(event) => update('hero_subtitle', event.target.value)}
            error={errors.hero_subtitle}
            className="sm:col-span-2"
          />
          <Textarea
            id="setting-about"
            label="About / introduction"
            value={form.about_short || ''}
            onChange={(event) => update('about_short', event.target.value)}
            error={errors.about_short}
            className="sm:col-span-2"
          />
        </Section>

        <Section
          icon={Globe2}
          title="Legal & transparency"
          description="Disclaimers visible on listing pages, footer and enquiry confirmation screens."
        >
          <Textarea
            id="setting-disclaimer"
            label="Indexing & publication disclaimer"
            value={form.disclaimer || ''}
            onChange={(event) => update('disclaimer', event.target.value)}
            error={errors.disclaimer}
            className="sm:col-span-2"
          />
          <Textarea
            id="setting-payment-note"
            label="Payment note"
            value={form.payment_note || ''}
            onChange={(event) => update('payment_note', event.target.value)}
            error={errors.payment_note}
            className="sm:col-span-2"
          />
          <Input
            id="setting-footer-note"
            label="Footer note"
            value={form.footer_note || ''}
            onChange={(event) => update('footer_note', event.target.value)}
            error={errors.footer_note}
            className="sm:col-span-2"
          />
        </Section>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner size={16} /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save all settings'}
          </button>
        </div>
      </form>

      <div className="card p-5">
        <div className="mb-4 flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
            <Lock size={16} />
          </span>
          <div>
            <h2 className="text-[14px] font-semibold text-navy-900">Administrator password</h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
              Change the password for the signed-in administrator account. Use at least 8 characters with a letter and a
              number.
            </p>
          </div>
        </div>

        {passwordError ? (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] text-rose-700">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            {passwordError}
          </div>
        ) : null}

        <form onSubmit={handlePasswordChange} className="grid gap-4 sm:grid-cols-3" noValidate>
          <Input
            id="current-password"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={passwordForm.current_password}
            onChange={(event) => updatePassword('current_password', event.target.value)}
            error={passwordErrors.current_password}
          />
          <Input
            id="new-password"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={passwordForm.new_password}
            onChange={(event) => updatePassword('new_password', event.target.value)}
            error={passwordErrors.new_password}
          />
          <Input
            id="confirm-password"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={passwordForm.confirm_password}
            onChange={(event) => updatePassword('confirm_password', event.target.value)}
            error={passwordErrors.confirm_password}
          />
          <div className="flex items-center justify-between gap-3 sm:col-span-3">
            <p className="flex items-center gap-1.5 text-[11px] text-muted">
              <KeyRound size={12} /> Existing sessions stay signed in after a password change.
            </p>
            <button type="submit" className="btn btn-navy btn-sm" disabled={passwordSaving}>
              {passwordSaving ? <Spinner size={14} /> : <ShieldCheck size={14} />}
              {passwordSaving ? 'Updating…' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
