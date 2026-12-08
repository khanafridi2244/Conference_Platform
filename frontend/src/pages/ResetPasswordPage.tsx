import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Missing reset token. Please request a new password reset link.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token,
        password,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Invalid or expired reset token. Please request a new password reset link.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] font-sans">
      <Navbar />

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
            Create New <span className="text-[#FF6B00]">Password</span>
          </h1>
          <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-lg">
            Choose a strong password to protect your Confera workspace.
          </p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-[#fdfbf7] to-transparent" />
      </section>

      <main className="flex-1 relative z-10 -mt-8 pb-20 px-4 sm:px-6">
        <div className="max-w-[480px] mx-auto">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_48px_rgba(0,0,0,0.10)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#FF6B00] via-orange-400 to-amber-400" />

            <div className="p-8 sm:p-10">
              {success ? (
                <div className="text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Password Reset Complete
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Your password has been securely updated. You can now sign in with your new credentials.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="w-full py-4 rounded-2xl font-bold text-sm text-white bg-[#FF6B00] hover:bg-[#e05e00] shadow-[0_4px_20px_rgba(255,107,0,0.35)] transition flex items-center justify-center space-x-2"
                    >
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-7">
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Set New Password
                    </h2>
                    <p className="text-sm text-slate-500 mt-1.5">
                      Your new password must be at least 6 characters long.
                    </p>
                  </div>

                  {!token && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start space-x-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        No reset token detected in the URL. If you reached this page directly, please{' '}
                        <Link to="/forgot-password" className="underline font-bold text-[#FF6B00]">
                          request a reset link
                        </Link>
                        .
                      </span>
                    </div>
                  )}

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
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter new password"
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
                    </div>

                    <div>
                      <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#FF6B00] transition-colors">
                          <Lock className="w-4 h-4" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm new password"
                          className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF6B00] focus:ring-3 focus:ring-[#FF6B00]/12 focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !token}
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
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <>
                          <span>Save &amp; Update Password</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-7 pt-6 border-t border-slate-100 text-center">
                    <Link
                      to="/login"
                      className="text-xs font-bold text-slate-600 hover:text-[#FF6B00] transition-colors"
                    >
                      Cancel and Return to Sign In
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

export default ResetPasswordPage;
