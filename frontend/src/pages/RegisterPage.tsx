import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import {
  UserPlus,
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
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isSuperAdmin, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(isSuperAdmin ? '/admin' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, isSuperAdmin, navigate]);

  useEffect(() => {
    if (searchParams.get('mode') === 'login') {
      navigate('/login', { replace: true });
    }
  }, [searchParams, navigate]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (searchParams.get('template')) {
        sessionStorage.setItem('preferredTemplate', searchParams.get('template') || '');
      }
      const res = await api.post('/auth/register', { name, email, password });
      const { user, token, refreshToken } = res.data.data;
      login(token, user, refreshToken);
      navigate(user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(
        !err.response
          ? 'Cannot reach backend server. Please verify the backend service is running and reachable.'
          : err.response?.data?.message || 'Registration failed. Please check inputs.'
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { target: 500, suffix: '+', decimals: 0, label: 'Conferences Hosted' },
    { target: 1, suffix: 'M+', decimals: 0, label: 'Attendees' },
    { target: 50, suffix: '+', decimals: 0, label: 'Countries' },
    { target: 99.9, suffix: '%', decimals: 1, label: 'Uptime' },
  ];

  const features = [
    'Branded conference microsites in seconds',
    'Keynote & multi-track agenda management',
    'Attendee passes with QR delivery',
    'Real-time analytics & reporting',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F6F7] font-sans selection:bg-[#4CA986] selection:text-white">
      <Navbar />

      {/* ══════════════════════════════════════
          HERO / INTRO SECTION (Fixed Background)
      ══════════════════════════════════════ */}
      <section
        className="relative z-10 w-full bg-[#16423C]"
        style={{ minHeight: '340px', clipPath: 'inset(0 round 0 0 28px 28px)' }}
      >
        <div className="fixed inset-0 z-0 pointer-events-none bg-[#16423C]" aria-hidden="true">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35"
            style={{ backgroundImage: "url('images/conference-main.jpg')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(22, 66, 60, 0.95) 0%, rgba(22, 66, 60, 0.84) 55%, rgba(13, 23, 24, 0.72) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto px-6 sm:px-10 pt-24 pb-12 sm:pt-28 sm:pb-16 flex flex-col items-center text-center">
          <h1 className="text-white text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight max-w-3xl mb-5 tracking-[-1.1px]">
            Launch your first conference with{' '}
            <span className="text-[#9DE2CC]">Confera</span>
          </h1>

          <p className="text-white/85 text-base sm:text-lg leading-relaxed max-w-xl mb-10">
            Create a free workspace and deploy fully isolated, branded conference portals with dedicated databases and real-time management.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-[#9DE2CC]">
                  <AnimatedCounter
                    target={s.target}
                    suffix={s.suffix}
                    decimals={s.decimals}
                  />
                </div>
                <div className="text-xs text-white/80 font-medium mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          AUTH FORM SECTION
      ══════════════════════════════════════ */}
      <div className="relative z-20 flex-1 flex flex-col bg-[#F2F6F7]">
      <main className="flex-1 -mt-8 pb-20 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-col lg:flex-row gap-10 items-stretch justify-center">

            {/* ── FORM CARD ── */}
            <div className="w-full lg:max-w-[460px] flex-shrink-0 flex">
              <div className="w-full bg-white rounded-[24px] border border-slate-200/80 shadow-[0_16px_44px_rgba(13,23,24,0.08)] overflow-hidden flex flex-col">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#16423C] via-[#4CA986] to-[#9DE2CC]" />

                <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between">
                  {/* Mode tabs */}
                  <div className="flex bg-[#F2F6F7] rounded-full p-1 mb-7 border border-slate-200/70">
                    <Link
                      to="/login"
                      className="flex-1 py-2.5 rounded-full text-xs font-semibold text-center text-[#4F5757] hover:text-[#0D1718] transition-all flex items-center justify-center"
                    >
                      Sign In
                    </Link>
                    <button
                      type="button"
                      className="flex-1 py-2.5 rounded-full text-xs font-semibold bg-[#4CA986] text-white shadow-sm transition-all cursor-default"
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Card heading */}
                  <div className="mb-7">
                    <h2 className="text-2xl font-semibold text-[#0D1718] tracking-tight">
                      Create Your Workspace
                    </h2>
                    <p className="text-sm text-[#4F5757] mt-1.5">
                      Start managing professional conferences today, for free.
                    </p>
                  </div>

                  {error && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start space-x-2.5">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#4CA986] transition-colors">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-[#F2F6F7] text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#4CA986] transition-colors">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address"
                          className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-[#F2F6F7] text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#4CA986] transition-colors">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-[#F2F6F7] text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 focus:bg-white transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#4CA986] transition-colors"
                          tabIndex={-1}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center space-x-2.5 py-4 rounded-full font-semibold text-sm text-white transition-colors disabled:opacity-70 disabled:cursor-not-allowed bg-[#4CA986] hover:bg-[#16423C] shadow-sm"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          <span>Creating Workspace...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Create Free Workspace</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-[#4F5757]">
                      Already have an account?{' '}
                      <Link
                        to="/login"
                        className="text-[#16423C] font-semibold hover:text-[#4CA986] transition-colors"
                      >
                        Sign in →
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── FEATURES / WHY CONFERA SIDE ── */}
            <div className="w-full lg:max-w-[520px] pt-4 lg:pt-12 flex flex-col justify-between space-y-6">
              <div>
                <div className="inline-flex items-center space-x-2 mb-4">
                  <Star className="w-4 h-4 text-[#4CA986] fill-[#4CA986]" />
                  <span className="text-xs font-semibold text-[#16423C] uppercase tracking-[1.2px]">Why Confera?</span>
                </div>
                <h3 className="text-3xl font-semibold text-[#0D1718] leading-tight tracking-[-0.8px]">
                  The all-in-one platform for{' '}
                  <span className="text-[#4CA986]">professional conferences</span>
                </h3>
                <p className="text-[#4F5757] text-sm leading-relaxed mt-3 max-w-md">
                  From international tech summits to local music concerts and academic seminars — Confera gives you a fully isolated, branded web presence with zero engineering effort.
                </p>
              </div>

              <div className="space-y-3.5">
                {features.map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center space-x-3.5 p-4 rounded-[20px] bg-white border border-slate-200/70 shadow-sm hover:border-[#4CA986] hover:shadow-md transition-all group"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#F2F6F7] flex items-center justify-center shrink-0 group-hover:bg-[#4CA986] transition-all">
                      <CheckCircle2 className="w-4 h-4 text-[#4CA986] group-hover:text-white transition-colors" />
                    </div>
                    <p className="text-sm font-semibold text-[#0D1718]">{feat}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
      </div>
    </div>
  );
};

export default RegisterPage;
