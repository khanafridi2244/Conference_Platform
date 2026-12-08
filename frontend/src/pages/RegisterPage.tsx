import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { PrimaryButton } from '../components/ui/Buttons';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import {
  UserPlus,
  LogIn,
  AlertCircle,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Star,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isSuperAdmin, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isSuperAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isSuperAdmin, navigate]);

  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'register';
  const [authMode, setAuthMode] = useState<'register' | 'login'>(initialMode);

  useEffect(() => {
    const mode = searchParams.get('mode') === 'login' ? 'login' : 'register';
    setAuthMode(mode);
  }, [searchParams]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (mode: 'register' | 'login') => {
    if (mode === 'login') {
      navigate('/login');
    } else {
      setAuthMode('register');
      setError('');
      setSearchParams({});
      navigate('/register');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (searchParams.get('template')) {
        sessionStorage.setItem('preferredTemplate', searchParams.get('template') || '');
      }
      if (authMode === 'register') {
        const res = await api.post('/auth/register', { name, email, password });
        const { user, token, refreshToken } = res.data.data;
        login(token, user, refreshToken);
        navigate(user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard');
      } else {
        const res = await api.post('/auth/login', { email, password });
        const { user, token, refreshToken } = res.data.data;
        login(token, user, refreshToken);
        navigate(user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard');
      }
    } catch (err: any) {
      setError(
        !err.response
          ? 'Cannot reach backend server. Please verify the backend is running on http://localhost:5000'
          : err.response?.data?.message ||
          (authMode === 'register'
            ? 'Registration failed. Please check inputs.'
            : 'Sign in failed. Invalid credentials.')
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
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/photo-1573164574572-cb89e39749b4.avif')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f141c]/94 via-[#191e24]/88 to-[#FF6B00]/25" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative z-10 max-w-[1240px] mx-auto px-6 sm:px-10 py-12 sm:py-14 flex flex-col items-center text-center">

          <h1 className=" text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight max-w-3xl mb-6">
            {authMode === 'register' ? (
              <>Launch your first conference with <span className="text-[#FF6B00]">Confera</span></>
            ) : (
              <>Welcome back to <span className="text-[#FF6B00]">Confera</span></>
            )}
          </h1>

          <p className=" text-base sm:text-lg leading-relaxed max-w-xl mb-10">
            {authMode === 'register'
              ? 'Create a free workspace and deploy fully isolated, branded conference portals with dedicated databases and real-time management.'
              : 'Sign in to manage your conferences, music events, and educational summits — all from one powerful platform.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#FF6B00]">{s.value}</div>
                <div className="text-xs text font-medium mt-0.5 text-[#FF6B00]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#fdfbf7] to-transparent" />
      </section>

      {/* ══════════════════════════════════════
          AUTH FORM SECTION
      ══════════════════════════════════════ */}
      <main className="flex-1 relative z-10 -mt-6 pb-20 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto">

          <div className="flex flex-col lg:flex-row gap-10 items-start justify-center">

            {/* ── FORM CARD ── */}
            <div className="w-full lg:max-w-[460px] flex-shrink-0">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_48px_rgba(0,0,0,0.10)] overflow-hidden">

                {/* Top accent bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-[#FF6B00] via-orange-400 to-amber-400" />

                <div className="p-8 sm:p-10">

                  {/* Mode tabs */}
                  <div className="flex bg-slate-50 rounded-2xl p-1 mb-7 border border-slate-100">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${authMode === 'login'
                        ? 'bg-white text-[#FF6B00] shadow-sm border border-orange-100'
                        : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${authMode === 'register'
                        ? 'bg-white text-[#FF6B00] shadow-sm border border-orange-100'
                        : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Card heading */}
                  <div className="mb-7">
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      {authMode === 'register' ? 'Create Your Workspace' : 'Sign In'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1.5">
                      {authMode === 'register'
                        ? 'Start managing professional conferences today, for free.'
                        : 'Access your conference workspace and start managing.'}
                    </p>
                  </div>



                  {/* Error */}
                  {error && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start space-x-2.5">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{error}</span>
                    </div>
                  )}

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Full Name — register only */}
                    {authMode === 'register' && (
                      <div>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF6B00] transition-colors">
                            <User className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {/* Email */}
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
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    {/* Password */}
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
                          className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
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

                      {/* Forgot Password link when in login mode */}
                      {authMode === 'login' && (
                        <div className="flex justify-end mt-2">
                          <Link
                            to="/forgot-password"
                            className="text-xs font-medium text-[#f97316] hover:text-[#ea580c] hover:underline transition-colors"
                          >
                            Forgot Password?
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center space-x-2.5 py-4 rounded-2xl font-bold text-sm text-white transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                      style={{
                        background: loading ? '#f97316' : 'linear-gradient(135deg, #FF6B00 0%, #f97316 100%)',
                        boxShadow: loading ? 'none' : '0 4px 20px rgba(255,107,0,0.35)',
                      }}
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          <span>Processing...</span>
                        </>
                      ) : authMode === 'register' ? (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Create Free Workspace</span>
                          <ArrowRight className="w-4 h-4" />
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

                  {/* Switch mode link */}
                  <div className="mt-6 text-center">
                    <p className="text-sm text-slate-500">
                      {authMode === 'register' ? (
                        <>
                          Already have an account?{' '}
                          <Link
                            to="/login"
                            className="text-[#FF6B00] font-bold hover:text-orange-700 transition-colors"
                          >
                            Sign in →
                          </Link>
                        </>
                      ) : (
                        <>
                          New to Confera?{' '}
                          <Link
                            to="/register"
                            onClick={() => switchMode('register')}
                            className="text-[#FF6B00] font-bold hover:text-orange-700 transition-colors"
                          >
                            Create an Account →
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── FEATURES / WHY CONFERA SIDE ── */}
            <div className="w-full lg:max-w-[520px] pt-4 lg:pt-16 space-y-8">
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

              <div className="space-y-4">
                {features.map((feat) => (
                  <div
                    key={feat}
                    className="flex items-start space-x-3.5 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-orange-200 hover:shadow-md transition-all group"
                  >
                    <div className="w-8 h-8 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0 group-hover:bg-[#FF6B00] group-hover:border-[#FF6B00] transition-all">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B00] group-hover:text-white transition-colors" />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{feat}</p>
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

export default RegisterPage;
