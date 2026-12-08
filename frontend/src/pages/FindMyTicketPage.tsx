import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Ticket,
  Mail,
  Search,
  ShieldCheck,
  Loader2,
  Calendar,
  MapPin,
  ArrowLeft,
  X,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import {
  TicketPassCard,
  TicketPassData,
  TicketActionButtons,
  PrintableTicketContainer,
} from '../components/tickets/TicketPassCard';

interface ApiRecoveredTicket {
  id: string;
  ticketCode: string;
  ticketType: string;
  status: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeOrg?: string | null;
  checkedIn: boolean;
  amountPaid?: number | string | null;
  createdAt: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
    themeConfig?: {
      logoUrl?: string | null;
    } | null;
  };
  event?: {
    title?: string | null;
    startAt?: string | null;
    endAt?: string | null;
    venueName?: string | null;
    venueAddress?: string | null;
    venueCity?: string | null;
    isOnline?: boolean;
  } | null;
}

function mapToTicketPass(t: ApiRecoveredTicket): TicketPassData {
  const start = t.event?.startAt ? new Date(t.event.startAt) : null;
  const end = t.event?.endAt ? new Date(t.event.endAt) : null;

  const dateStr = start
    ? start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Scheduled Event';

  const timeStr =
    start && end
      ? `${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} – ${end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
      : 'Full Event Access';

  const venueStr = t.event?.isOnline
    ? 'Online Virtual Event'
    : t.event?.venueName || 'Main Convention Venue';

  const addressParts = [t.event?.venueAddress, t.event?.venueCity].filter(Boolean);

  return {
    ticketCode: t.ticketCode,
    ticketType: t.ticketType || 'STANDARD',
    attendeeName: t.attendeeName,
    attendeeEmail: t.attendeeEmail,
    attendeeOrg: t.attendeeOrg || undefined,
    status: t.status,
    checkedIn: t.checkedIn,
    conferenceName: t.tenant?.name || 'Conference Event',
    eventTitle: t.event?.title || t.tenant?.name || 'Conference Event',
    logoUrl: t.tenant?.themeConfig?.logoUrl || undefined,
    dateStr,
    timeStr,
    venueStr,
    addressStr: addressParts.join(', ') || undefined,
    amountPaid: t.amountPaid,
  };
}

export const FindMyTicketPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [siteInfo, setSiteInfo] = useState<any>(null);

  const [step, setStep] = useState<'email' | 'verify' | 'results'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [tickets, setTickets] = useState<ApiRecoveredTicket[]>([]);

  const [activeTicket, setActiveTicket] = useState<TicketPassData | null>(null);
  const [printTicket, setPrintTicket] = useState<TicketPassData | null>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    api
      .get(`/sites/${slug}`)
      .then((res) => {
        if (!cancelled) setSiteInfo(res.data?.data || null);
      })
      .catch(() => {
        // Fallback cleanly if site metadata cannot be loaded
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const primaryColor = siteInfo?.themeConfig?.primaryColor || '#f97316';
  const siteName = siteInfo?.event?.title || siteInfo?.name || 'Conference Event';
  const siteLogo = siteInfo?.themeConfig?.logoUrl;

  const requestEndpoint = slug
    ? `/sites/${slug}/tickets/request-recovery`
    : '/tickets/request-recovery';
  const verifyEndpoint = slug
    ? `/sites/${slug}/tickets/verify-recovery`
    : '/tickets/verify-recovery';

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const res = await api.post(requestEndpoint, { email: email.trim() });
      setInfoMsg(
        res.data?.message ||
          'If tickets are associated with this email address, a 6-digit verification code has been sent.'
      );
      setResendCooldown(60);
      setStep('verify');
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to process your request. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || loading) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post(verifyEndpoint, {
        email: email.trim(),
        code: code.trim(),
      });
      const found: ApiRecoveredTicket[] = res.data?.data?.tickets || [];
      setTickets(found);
      setStep('results');
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 'Invalid or expired verification code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const triggerPrint = (ticket: TicketPassData) => {
    setPrintTicket(ticket);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const resetSearch = () => {
    setStep('email');
    setCode('');
    setErrorMsg('');
    setInfoMsg('');
    setTickets([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900 font-sans">
      <PrintableTicketContainer ticket={printTicket} />

      {/* Organizer-Branded Top Header (No Super Admin Platform Navbar) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            {siteLogo ? (
              <img
                src={siteLogo}
                alt={siteName}
                className="w-9 h-9 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1 shrink-0"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                {siteName[0]}
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-sm sm:text-base truncate">
                {slug ? siteName : 'Find My Ticket'}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Attendee Ticket Recovery
              </div>
            </div>
          </div>

          {slug && (
            <Link
              to={`/sites/${slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Event</span>
            </Link>
          )}
        </div>
      </header>

      {/* Hero Header */}
      <section className="relative w-full overflow-hidden bg-[#0f172a] text-white py-10 sm:py-14 px-4 sm:px-6">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, ${primaryColor} 1px, transparent 1px)`,
            backgroundSize: '26px 26px',
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div
            className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border"
            style={{
              backgroundColor: `${primaryColor}20`,
              borderColor: `${primaryColor}50`,
              color: primaryColor,
            }}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>{slug ? siteName : 'Event Pass Portal'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Find &amp; Download <span style={{ color: primaryColor }}>My Ticket</span>
          </h1>
          <p className="text-slate-300 text-xs sm:text-base mt-2.5 max-w-xl mx-auto">
            {slug
              ? `Retrieve your registered passes for ${siteName} using your registration email — no account required.`
              : 'Retrieve your registered event passes using your registration email — no account required.'}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {step !== 'results' && (
          <div className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="h-1.5" style={{ backgroundColor: primaryColor }} />
            <div className="p-6 sm:p-8 space-y-6">
              {step === 'email' ? (
                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#0f172a]">Retrieve Your Ticket</h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Enter the email address used during ticket registration. We will send a 6-digit verification code.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{ backgroundColor: primaryColor }}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Searching...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Search Ticket</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-[#0f172a]">Verify Your Email</h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Enter the 6-digit verification code sent to <strong>{email}</strong>. Expires in 5 minutes.
                      </p>
                    </div>
                    <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                  </div>

                  {infoMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                      {infoMsg}
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      6-Digit Verification Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono text-2xl tracking-[0.4em] font-bold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-slate-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || code.length !== 6}
                    className="w-full py-3.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify &amp; Retrieve Tickets</span>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-2 text-xs">
                    <button
                      type="button"
                      onClick={resetSearch}
                      className="text-slate-500 hover:text-slate-800 font-semibold inline-flex items-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Use different email</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestCode}
                      disabled={loading || resendCooldown > 0}
                      style={{ color: primaryColor }}
                      className="font-bold inline-flex items-center gap-1 hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Recovered Tickets Results */}
        {step === 'results' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0f172a]">
                  Your Registered Tickets ({tickets.length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Verified for <span className="font-semibold text-slate-800">{email}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={resetSearch}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition self-start sm:self-auto"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Another Email</span>
              </button>
            </div>

            {tickets.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
                <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-lg font-bold text-slate-800">No Tickets Found</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  No registrations were found for <strong>{email}</strong>
                  {slug ? ` on ${siteName}` : ''}. Double-check the email address you used when registering.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {tickets.map((t) => {
                  const mapped = mapToTicketPass(t);
                  return (
                    <RecoveredTicketCard
                      key={t.id}
                      raw={t}
                      ticket={mapped}
                      primaryColor={primaryColor}
                      onView={() => setActiveTicket(mapped)}
                      onPrint={() => triggerPrint(mapped)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Full View Ticket Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0f172a]">Complete Event Ticket</h3>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <TicketPassCard ref={modalCardRef} ticket={activeTicket} />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <TicketActionButtons
                ticket={activeTicket}
                cardRef={modalCardRef}
                onPrint={() => triggerPrint(activeTicket)}
              />
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simple Organizer-Scoped Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 text-center text-xs text-slate-500">
        {slug ? (
          <span>
            &copy; {new Date().getFullYear()} {siteName} &bull;{' '}
            <Link to={`/sites/${slug}`} className="font-semibold hover:underline" style={{ color: primaryColor }}>
              Return to Event Website
            </Link>
          </span>
        ) : (
          <span>&copy; {new Date().getFullYear()} Confera Platform</span>
        )}
      </footer>
    </div>
  );
};

const RecoveredTicketCard: React.FC<{
  raw: ApiRecoveredTicket;
  ticket: TicketPassData;
  primaryColor: string;
  onView: () => void;
  onPrint: () => void;
}> = ({ raw, ticket, primaryColor, onView, onPrint }) => {
  const hiddenCardRef = useRef<HTMLDivElement>(null);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
            <img
              src={ticket.logoUrl || '/images/confera-mark.png'}
              alt={ticket.conferenceName}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <Link
              to={`/sites/${raw.tenant.slug}`}
              className="text-base sm:text-lg font-extrabold text-[#0f172a] hover:opacity-80 transition truncate block"
            >
              {ticket.eventTitle || ticket.conferenceName}
            </Link>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                {ticket.dateStr}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                {ticket.venueStr}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: `${primaryColor}15`,
              color: primaryColor,
              borderColor: `${primaryColor}40`,
            }}
          >
            {ticket.ticketType} PASS
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
              ticket.checkedIn
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {ticket.checkedIn ? 'CHECKED IN' : ticket.status || 'CONFIRMED'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Attendee</span>
          <span className="font-bold text-slate-900">{ticket.attendeeName}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Ticket ID</span>
          <span className="font-mono font-bold break-all" style={{ color: primaryColor }}>
            {ticket.ticketCode}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Time</span>
          <span className="font-semibold text-slate-800">{ticket.timeStr}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold">Registered</span>
          <span className="font-semibold text-slate-800">
            {new Date(raw.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Off-screen high-res pass card for instant PDF/Image export from the list */}
      <div className="fixed -left-[9999px] top-0 w-[680px] pointer-events-none" aria-hidden="true">
        <TicketPassCard ref={hiddenCardRef} ticket={ticket} />
      </div>

      <TicketActionButtons
        ticket={ticket}
        cardRef={hiddenCardRef}
        onView={onView}
        onPrint={onPrint}
        compact
      />
    </div>
  );
};
