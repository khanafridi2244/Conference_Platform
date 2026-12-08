import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      if (res.data?.data?.resetToken) {
        setDevResetToken(res.data.data.resetToken);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to dispatch reset email. Please ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] font-sans">
      <Navbar />

      {/* ── Hero / Header Strip ── */}
      <section className="relative w-full overflow-hidden" style={{ minHeight: '300px' }}>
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

        <div className="relative z-10 max-w-[1240px] mx-auto px-6 sm:px-10 py-12 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white mb-4 shadow-sm">
            <KeyRound className="w-6 h-6 text-[#FF6B00]" />
          </div>
          <h1 className="text-white text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight max-w-2xl mb-3">
            Reset Your <span className="text-[#FF6B00]">Password</span>
          </h1>
          <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-lg">
            Enter your account email to receive a secure link and regain access to your workspace.
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-[#fdfbf7] to-transparent" />
      </section>

      {/* ── Main Form Section ── */}
      <main className="flex-1 relative z-10 -mt-8 pb-20 px-4 sm:px-6">
        <div className="max-w-[480px] mx-auto">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_48px_rgba(0,0,0,0.10)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FF6B00] via-orange-400 to-amber-400" />

            <div className="p-8 sm:p-10">
              {submitted ? (
                <div className="text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Instructions Dispatched
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      If an account exists for <strong className="text-slate-900">{email}</strong>, we have sent a secure password reset link. Please check your inbox and spam folder.
                    </p>
                  </div>

                  {devResetToken && (
                    <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-left space-y-2">
                      <div className="flex items-center space-x-1.5 text-xs font-bold text-[#FF6B00] uppercase tracking-wider">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Development Mode Shortcut</span>
                      </div>
                      <p className="text-xs text-slate-600">
                        A test reset token was generated. You can proceed directly to create a new password:
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(`/reset-password?token=${devResetToken}`)}
                        className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-[#FF6B00] text-white hover:bg-[#e05e00] transition"
                      >
                        Reset Password Now →
                      </button>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setEmail('');
                        setDevResetToken(null);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                    >
                      Try another email
                    </button>
                    <Link
                      to="/login"
                      className="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-[#FF6B00] text-white hover:bg-[#e05e00] transition text-center inline-flex items-center justify-center space-x-1.5"
                    >
                      <span>Return to Sign In</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-7">
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Forgot Password?
                    </h2>
                    <p className="text-sm text-slate-500 mt-1.5">
                      No worries! Enter your email address and we'll send you recovery instructions.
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
                          <span>Dispatching Link...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Reset Link</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-7 pt-6 border-t border-slate-100 text-center">
                    <Link
                      to="/login"
                      className="inline-flex items-center space-x-2 text-xs font-bold text-slate-600 hover:text-[#FF6B00] transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Sign In</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ForgotPasswordPage;
