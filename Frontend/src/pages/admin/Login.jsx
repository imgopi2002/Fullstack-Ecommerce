import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { parseApiError } from '../../api/client.js';
import Icon from '../../components/ui/Icon.jsx';
import { Alert, Spinner } from '../../components/ui/Feedback.jsx';
import { STORE_NAME } from '../../utils/store.js';

export default function Login() {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const clientErrors = {};
    if (!email.trim()) clientErrors.email = 'Email is required.';
    if (!password) clientErrors.password = 'Password is required.';
    setErrors(clientErrors);
    setFormError('');
    if (Object.keys(clientErrors).length) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (fieldErrors.email && !fieldErrors.password && Object.keys(fieldErrors).length === 1) {
        setFormError(fieldErrors.email);
        setErrors({});
      } else {
        setErrors(fieldErrors);
        setFormError(Object.keys(fieldErrors).length ? '' : message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-white text-brand-600">
            <Icon name="bag" className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="text-lg font-semibold">{STORE_NAME}</span>
        </div>
        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight">Manage your catalogue, brands and categories in one place.</h2>
          <p className="mt-4 max-w-md text-white/80">Add products with images, keep inventory up to date and control what customers see in your store.</p>
        </div>
        <p className="text-xs text-white/70">© {new Date().getFullYear()} {STORE_NAME}</p>
      </div>

      <div className="flex items-center justify-center bg-white px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-brand-500 text-white">
              <Icon name="bag" className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="text-lg font-semibold text-zinc-900">{STORE_NAME}</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Sign in to admin</h1>
          <p className="mt-1.5 text-sm text-zinc-500">Enter your credentials to access the dashboard.</p>

          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            {formError && <Alert>{formError}</Alert>}

            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input h-11 ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`input h-11 pr-16 ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800">
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary h-11 w-full">
              {submitting && <Spinner className="h-4 w-4" />}
              Sign in
            </button>
          </form>

          {import.meta.env.DEV && (
            <p className="mt-6 rounded-md bg-zinc-50 px-3 py-2.5 text-xs text-zinc-500">
              Development login: <span className="font-mono text-zinc-700">admin@example.com</span> / <span className="font-mono text-zinc-700">password</span> (set in <span className="font-mono">Backend/.env</span>)
            </p>
          )}

          <Link to="/" className="mt-8 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
            <Icon name="arrowLeft" className="h-4 w-4" />
            Back to store
          </Link>
        </div>
      </div>
    </div>
  );
}
