/**
 * Login page
 * App: Loan EMI Tracker
 * Credentials: staff@example.com / password123
 *
 * Validation:
 *   - Empty email or password → inline field errors
 *   - Wrong credentials → banner error
 * On success → save user to localStorage → redirect /dashboard
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { setAuthUser } from '../utils/storage.js';
import Button from '../components/Button.jsx';

const VALID_EMAIL = 'staff@example.com';
const VALID_PASSWORD = 'password123';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // Field-level errors + server-level error
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Validate and return true if clean
  function validate() {
    const errs = { email: '', password: '' };
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address';
    if (!password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return !errs.email && !errs.password;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return; // stop if client-side errors

    setLoading(true);
    // Small delay to simulate a network request
    setTimeout(() => {
      if (email.trim() === VALID_EMAIL && password === VALID_PASSWORD) {
        setAuthUser({ email: email.trim(), name: 'Staff User' });
        navigate('/dashboard');
      } else {
        setAuthError('Incorrect email or password. Please try again.');
        setLoading(false);
      }
    }, 400);
  }

  // Fill the demo credentials in one click
  function fillDemo() {
    setEmail(VALID_EMAIL);
    setPassword(VALID_PASSWORD);
    setFieldErrors({ email: '', password: '' });
    setAuthError('');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* ── Login card ── */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">

          {/* Logo + title */}
          <div className="flex flex-col items-center mb-8">
            <div className="bg-indigo-600 text-white p-3 rounded-2xl mb-4 shadow-md shadow-indigo-200">
              <IndianRupee size={28} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Loan EMI Tracker
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Staff loan management dashboard
            </p>
          </div>

          {/* Auth error banner */}
          {authError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* Email field */}
            <div className="flex flex-col gap-1">
              <label htmlFor="login-email" className="text-sm font-medium text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="staff@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, email: '' }));
                  setAuthError('');
                }}
                className={`w-full px-3 py-2 rounded-lg border text-sm text-slate-800 placeholder-slate-400
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition
                  ${fieldErrors.email ? 'border-red-400 bg-red-50/50' : 'border-slate-200 bg-white'}`}
              />
              {fieldErrors.email && (
                <p className="text-xs text-red-500">{fieldErrors.email}</p>
              )}
            </div>

            {/* Password field with show/hide */}
            <div className="flex flex-col gap-1">
              <label htmlFor="login-password" className="text-sm font-medium text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                    setAuthError('');
                  }}
                  className={`w-full px-3 py-2 pr-10 rounded-lg border text-sm text-slate-800 placeholder-slate-400
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition
                    ${fieldErrors.password ? 'border-red-400 bg-red-50/50' : 'border-slate-200 bg-white'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-500">{fieldErrors.password}</p>
              )}
            </div>

            <Button
              id="login-submit"
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="mt-1 w-full"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">
              Demo credentials
            </p>
            <p className="text-xs text-slate-600 font-mono">staff@example.com</p>
            <p className="text-xs text-slate-600 font-mono mb-2">password123</p>
            <button
              type="button"
              onClick={fillDemo}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium hover:underline transition-colors"
            >
              Click to fill →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
