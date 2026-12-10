import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Logo from '../../components/ui/Logo';
import { Input } from '../../components/ui/Field';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AdminLogin() {
  useDocumentTitle('Admin Sign In');
  const { login, isAuthenticated, checking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const expired = searchParams.get('expired') === '1';

  if (!checking && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address';
    if (!password) next.password = 'Enter your password';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back. Your editorial console is ready.');
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (error) {
      const message = getErrorMessage(error);
      setErrors({ form: message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-light lg:grid-cols-[1.02fr_0.98fr]">
      <div className="relative hidden overflow-hidden bg-navy-fade p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 hero-grid opacity-60" />
        <div className="absolute -right-24 top-10 h-80 w-80 rounded-full bg-royal-500/25 blur-3xl" />
        <div className="absolute -bottom-20 left-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D1D1D1]">
            <ShieldCheck size={12} className="text-gold" /> Secure editorial console
          </span>
          <h1 className="mt-5 font-display text-[38px] font-semibold leading-[1.1] tracking-[-0.015em]">
            Manage every author position from one place.
          </h1>
          <p className="mt-4 text-[13.5px] leading-relaxed text-[#D1D1D1]">
            Publish book chapters and research titles, review client enquiries, approve or release reservations, and
            keep the public catalogue accurate in real time.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              ['Live availability control', 'Positions move between available, pending and booked automatically.'],
              ['Complete enquiry trail', 'Every status change is recorded with reviewer and timestamp.'],
              ['Instant public updates', 'Public pages read directly from MySQL — no manual sync.'],
            ].map(([title, copy]) => (
              <li key={title} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <ShieldCheck size={15} className="text-gold" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#B8B8B8]">{copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[10.5px] text-white/35">
          © {new Date().getFullYear()} AuthorPosition Research Services. All rights reserved.
        </p>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-line bg-[#242229] px-5 py-4 lg:hidden">
          <Logo />
          <Link to="/" className="text-[11px] font-semibold text-muted hover:text-royal">
            Back to site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-[400px]">
            <div className="mb-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A66BFF]/15 text-royal">
                <Lock size={20} />
              </span>
              <h1 className="mt-4 font-display text-[27px] font-semibold text-white">Sign in to the console</h1>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Use the administrator account configured in <code className="rounded bg-light px-1 py-0.5 text-[11px]">backend/.env</code>.
              </p>
            </div>

            {expired ? (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-royal-200 bg-[#A66BFF]/15 px-3.5 py-2.5 text-[12px] text-[#C49BFF]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                Your session expired. Please sign in again to continue.
              </div>
            ) : null}

            {errors.form ? (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12px] text-rose-700">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                {errors.form}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="relative">
                <Mail size={15} className="pointer-events-none absolute left-3.5 top-[41px] text-muted" />
                <Input
                  id="admin-email"
                  label="Email address"
                  type="email"
                  autoComplete="username"
                  className="[&_input]:pl-9"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({ ...current, email: undefined, form: undefined }));
                  }}
                  error={errors.email}
                  placeholder="admin@s3przresearch.com"
                />
              </div>

              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3.5 top-[41px] text-muted" />
                <Input
                  id="admin-password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="[&_input]:pl-9 [&_input]:pr-10"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({ ...current, password: undefined, form: undefined }));
                  }}
                  error={errors.password}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-[36px] rounded p-1 text-muted transition hover:text-[#C49BFF]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                {submitting ? <Spinner size={16} /> : <ShieldCheck size={16} />}
                {submitting ? 'Signing in…' : 'Sign in securely'}
                {!submitting ? <ArrowRight size={15} /> : null}
              </button>
            </form>

            <div className="mt-6 rounded-xl border border-line bg-[#242229] p-4">
              <p className="flex items-center gap-2 text-[11.5px] font-semibold text-white">
                <BookOpenCheck size={14} className="text-royal" /> First time here?
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                On first start the backend creates the database, tables and a secure administrator account using the
                credentials in <code className="rounded bg-light px-1 py-0.5">backend/.env</code>. See the README
                for the default development login.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between text-[11.5px]">
              <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-royal">
                <ArrowLeft size={13} /> Back to public website
              </Link>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <Users size={13} /> Authorised staff only
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
