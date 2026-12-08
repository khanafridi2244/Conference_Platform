import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { PrimaryButton } from '../components/ui/Buttons';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import {
  LogIn,
  AlertCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Star,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isSuperAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isSuperAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token, refreshToken } = res.data.data;
      login(token, user, refreshToken);
      navigate(user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(
        !err.response
          ? 'Cannot reach backend server. Please verify the backend is running on http://localhost:5000'
          : err.response?.data?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { value: '500+', label: 'Conferences Hosted' },
    { value: '1M+', label: 'Attendees' },
    { value: '50+', label: 'Countries' },
    { value: '99.9%', label: 'Uptime' },
  ];

  const features = [
    'Branded conference microsites in seconds',
    'Keynote & multi-track agenda management',
    'Attendee passes with QR delivery',
    'Real-time analytics & reporting',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] font-sans">

      {/* ── Shared Navbar ── */}
      <Navbar />

      {/* ══════════════════════════════════════
          HERO / INTRO SECTION
      ══════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden" style={{ minHeight: '380px' }}>
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/photo-1573164574572-cb89e39749b4.avif')" }}
        />
        {/* Dark + orange overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f141c]/94 via-[#191e24]/88 to-[#FF6B00]/25" />
        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 max-w-[1240px] mx-auto px-6 sm:px-10 py-12 sm:py-14 flex flex-col items-center text-center">

          {/* Headline */}
          <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight max-w-3xl mb-6">
            Welcome back to{' '}
            <span className="text-[#FF6B00]">Confera</span>
          </h1>

          {/* Sub-headline */}
          <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-xl mb-10">
            Sign in to manage your conferences, music events, and educational summits — all from one powerful platform.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-white">{s.value}</div>
                <div className="text-xs text-white/70 font-medium mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade into next section */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#fdfbf7] to-transparent" />
      </section>

      {/* ══════════════════════════════════════
          SIGN IN FORM SECTION
      ══════════════════════════════════════ */}
      <main className="flex-1 relative z-10 -mt-6 pb-20 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto">

          {/* Two-column: form left, features right */}
          <div className="flex flex-col lg:flex-row gap-10 items-start justify-center">

            {/* ── FORM CARD ── */}
            <div className="w-full lg:max-w-[460px] flex-shrink-0">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_48px_rgba(0,0,0,0.10)] overflow-hidden">

                {/* Card top accent bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-[#FF6B00] via-orange-400 to-amber-400" />

                <div className="p-8 sm:p-10">

                  {/* Mode tabs */}
                  <div className="flex bg-slate-50 rounded-2xl p-1 mb-7 border border-slate-100">
                    <button
                      type="button"
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-white text-[#FF6B00] shadow-sm border border-orange-100 transition-all cursor-default"
                    >
                      Sign In
                    </button>
                    <Link
                      to="/register"
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold text-center text-slate-500 hover:text-slate-800 transition-all flex items-center justify-center"
                    >
                      Create Account
                    </Link>
                  </div>

                  {/* Card heading */}
                  <div className="mb-7">
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sign In</h2>
                    <p className="text-sm text-slate-500 mt-1.5">
                      Access your conference workspace and start managing.
                    </p>
                  </div>

                  {/* ── Error ── */}
                  {error && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start space-x-2.5">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{error}</span>
                    </div>
                  )}

                  {/* ── Form ── */}
                  <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email field */}
                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF6B00] transition-colors">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address"
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-3 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Password field */}
                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF6B00] transition-colors">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-3 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#FF6B00] transition-colors"
                          tabIndex={-1}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Forgot Password link directly below password input */}
                      <div className="flex justify-end mt-2">
                        <Link
                          to="/forgot-password"
                          className="text-xs font-medium text-[#f97316] hover:text-[#ea580c] hover:underline transition-colors"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                    </div>

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center space-x-2.5 py-4 rounded-2xl font-bold text-sm text-white transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                      style={{
                        background: loading
                          ? '#f97316'
                          : 'linear-gradient(135deg, #FF6B00 0%, #f97316 100%)',
                        boxShadow: loading ? 'none' : '0 4px 20px rgba(255,107,0,0.35)',
                      }}
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          <span>Authenticating...</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>Sign In to Workspace</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Signup link */}
                  <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500">
                      New to Confera?{' '}
                      <Link
                        to="/register"
                        className="text-[#FF6B00] font-bold hover:text-orange-700 transition-colors"
                      >
                        Create an Account →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── FEATURES / WHY CONFERA SIDE ── */}
            <div className="w-full lg:max-w-[520px] pt-4 lg:pt-16 space-y-8">

              {/* Section label */}
              <div>
                <div className="inline-flex items-center space-x-2 mb-4">
                  <Star className="w-4 h-4 text-[#FF6B00] fill-[#FF6B00]" />
                  <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-widest">Why Confera?</span>
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900 leading-tight">
                  The all-in-one platform for{' '}
                  <span className="text-[#FF6B00]">professional conferences</span>
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed mt-3 max-w-md">
                  From international tech summits to local music concerts and academic seminars — Confera gives you a fully isolated, branded web presence with zero engineering effort.
                </p>
              </div>

              {/* Feature list */}
              <div className="space-y-4">
                {features.map((feat, i) => (
                  <div
                    key={feat}
                    className="flex items-start space-x-3.5 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all group"
                  >
                    <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0 group-hover:bg-[#FF6B00] group-hover:border-[#FF6B00] transition-all">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{feat}</p>
                    </div>
                  </div>
                ))}
              </div>


            </div>

          </div>
        </div>
      </main>

      {/* ── Shared Footer ── */}
      <Footer />
    </div>
  );
};

export default LoginPage;
