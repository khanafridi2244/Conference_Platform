import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { TicketActionButtons, TicketPassData } from '../components/tickets/TicketPassCard';
import {
  isSiteRegistrationLocked,
  RegistrationLockedNotice,
} from '../components/tickets/RegistrationLockedNotice';
import { Conference } from '../templates/conference/Conference';
import { TechAndInnovation } from '../templates/tech-and-innovation/TechAndInnovation';
import { EducationSummit } from '../templates/education-summit/EducationSummit';
import { ExhibitionTradeShow } from '../templates/exhibition-trade-show/ExhibitionTradeShow';
import {
  Calendar,
  MapPin,
  Users,
  Ticket,
  CheckCircle2,
  Clock,
  Award,
  Bell,
  Printer,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Layers,
  Check,
  QrCode
} from 'lucide-react';

// Dedicated Vector SVG QR Code Component
const QRCodeSvg: React.FC<{ value: string; size?: number }> = ({ value, size = 76 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="bg-white p-1 rounded-lg shrink-0 shadow-sm border border-white/20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="100" height="100" fill="#ffffff" rx="4" />
      
      {/* Top-Left Finder */}
      <rect x="8" y="8" width="26" height="26" fill="#000000" rx="4" />
      <rect x="13" y="13" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="17" y="17" width="8" height="8" fill="#000000" rx="1" />
      
      {/* Top-Right Finder */}
      <rect x="66" y="8" width="26" height="26" fill="#000000" rx="4" />
      <rect x="71" y="13" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="75" y="17" width="8" height="8" fill="#000000" rx="1" />
      
      {/* Bottom-Left Finder */}
      <rect x="8" y="66" width="26" height="26" fill="#000000" rx="4" />
      <rect x="13" y="71" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="17" y="75" width="8" height="8" fill="#000000" rx="1" />
      
      {/* Timing Patterns */}
      <line x1="38" y1="20" x2="62" y2="20" stroke="#000000" strokeWidth="2.5" strokeDasharray="3,3" />
      <line x1="20" y1="38" x2="20" y2="62" stroke="#000000" strokeWidth="2.5" strokeDasharray="3,3" />
      
      {/* Data Cells */}
      <rect x="40" y="10" width="5" height="5" fill="#000000" />
      <rect x="52" y="10" width="6" height="5" fill="#000000" />
      <rect x="42" y="26" width="5" height="5" fill="#000000" />
      <rect x="50" y="26" width="7" height="5" fill="#000000" />
      <rect x="60" y="26" width="5" height="5" fill="#000000" />
      
      <rect x="36" y="38" width="5" height="5" fill="#000000" />
      <rect x="46" y="36" width="7" height="6" fill="#000000" />
      <rect x="57" y="38" width="6" height="5" fill="#000000" />
      <rect x="68" y="37" width="7" height="6" fill="#000000" />
      <rect x="80" y="38" width="5" height="5" fill="#000000" />
      <rect x="89" y="37" width="4" height="6" fill="#000000" />

      <rect x="38" y="47" width="7" height="5" fill="#000000" />
      <rect x="49" y="48" width="5" height="5" fill="#000000" />
      <rect x="58" y="46" width="7" height="7" fill="#000000" />
      <rect x="70" y="48" width="5" height="5" fill="#000000" />
      <rect x="81" y="47" width="6" height="5" fill="#000000" />

      <rect x="36" y="57" width="6" height="6" fill="#000000" />
      <rect x="46" y="59" width="7" height="5" fill="#000000" />
      <rect x="57" y="57" width="5" height="5" fill="#000000" />
      <rect x="67" y="57" width="7" height="6" fill="#000000" />
      <rect x="80" y="58" width="5" height="5" fill="#000000" />

      <rect x="38" y="69" width="5" height="5" fill="#000000" />
      <rect x="47" y="68" width="7" height="5" fill="#000000" />
      <rect x="59" y="70" width="5" height="5" fill="#000000" />
      <rect x="69" y="68" width="7" height="5" fill="#000000" />
      <rect x="81" y="70" width="6" height="5" fill="#000000" />

      <rect x="41" y="80" width="6" height="5" fill="#000000" />
      <rect x="53" y="79" width="5" height="6" fill="#000000" />
      <rect x="63" y="82" width="7" height="5" fill="#000000" />
      <rect x="74" y="80" width="5" height="5" fill="#000000" />
      <rect x="84" y="79" width="6" height="6" fill="#000000" />
    </svg>
  );
};

// Complete Digital Ticket Pass Component
interface DigitalTicketProps {
  siteName: string;
  eventTitle?: string;
  attendeeName: string;
  attendeeOrg?: string;
  ticketCode: string;
  ticketType: string;
  dateStr: string;
  timeStr: string;
  venueStr: string;
  addressStr?: string;
}

const DigitalTicketPass: React.FC<DigitalTicketProps> = ({
  siteName,
  eventTitle,
  attendeeName,
  attendeeOrg,
  ticketCode,
  ticketType,
  dateStr,
  timeStr,
  venueStr,
  addressStr,
}) => {
  return (
    <div className="ticket-print-card rounded-2xl bg-gradient-to-br from-black via-slate-950 to-slate-900 text-white p-6 sm:p-7 text-left relative overflow-hidden shadow-2xl border border-lime-500/40">
      {/* Top Header */}
      <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-lime-400" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-lime-400">Official Pass</span>
          </div>
          <h4 className="text-xl font-extrabold text-white mt-1 leading-snug">
            {eventTitle || siteName}
          </h4>
          {eventTitle && eventTitle !== siteName && (
            <span className="text-xs text-slate-400 block mt-0.5">{siteName}</span>
          )}
        </div>
        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-lime-400/20 text-lime-300 border border-lime-400/40 shrink-0">
          CONFIRMED
        </span>
      </div>

      {/* Ticket Details Grid: Complete Details */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs pb-5 border-b border-white/10">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">Attendee</span>
          <span className="font-bold text-sm text-white block mt-0.5">{attendeeName}</span>
          <span className="text-[11px] text-slate-400 block">{attendeeOrg || 'Independent'}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">Ticket ID</span>
          <span className="font-mono font-bold text-lime-400 text-sm block mt-0.5">{ticketCode}</span>
          <span className="text-[11px] font-bold text-amber-300 uppercase block">{ticketType} PASS</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">Date &amp; Time</span>
          <span className="font-semibold text-white block mt-0.5">{dateStr}</span>
          <span className="text-[11px] text-slate-300 block">{timeStr}</span>
        </div>

        <div className="col-span-2 sm:col-span-3">
          <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">Venue Location</span>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-lime-400 shrink-0" />
            <span className="font-semibold text-white">{venueStr}</span>
            {addressStr && <span className="text-slate-400 text-[11px]">&bull; {addressStr}</span>}
          </div>
        </div>
      </div>

      {/* Bottom Row: Barcode + QR Code */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex-1">
          {/* Simulated Barcode */}
          <div className="flex space-x-1 mb-1.5">
            {[3, 1, 4, 1, 5, 2, 4, 1, 3, 2, 4, 2, 1, 4, 2, 3, 1, 4].map((w, idx) => (
              <div key={idx} className="bg-white/80 h-9" style={{ width: `${w * 2}px` }} />
            ))}
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-[10px] text-slate-400">{ticketCode}</span>
            <span className="text-slate-600 text-[10px]">&bull;</span>
            <span className="text-[10px] text-slate-400">Present at entrance for scan</span>
          </div>
        </div>

        {/* QR Code */}
        <div className="shrink-0 text-center">
          <QRCodeSvg value={ticketCode} size={72} />
          <span className="block text-[9px] font-mono text-slate-400 mt-1 uppercase">Scan QR</span>
        </div>
      </div>
    </div>
  );
};

export const PublicSitePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();  // ← MUST be at top, before any early return
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const [site, setSite] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected track tab for agenda
  const [selectedTrack, setSelectedTrack] = useState<string>('ALL');

  // Registration form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [ticketType, setTicketType] = useState('STANDARD');
  const [ticketSuccess, setTicketSuccess] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [slug]);

  useEffect(() => {
    const fetchSite = async () => {
      try {
        const res = await api.get(`/sites/${slug}`, {
          params: { _t: Date.now() },
        });
        setSite(res.data.data);
      } catch (err: any) {
        // Fallback to responsive demo object so an empty page NEVER appears
        const fallbackKey = slug || 'default';
        setSite({
          name: 'Confera Summit 2026',
          slug: slug || 'demo-summit',
          eventType: 'CONFERENCE',
          isPublished: true,
          event: {
            title: 'Global Tech & Innovation Summit 2026',
            tagline: 'Shaping the Future of Cloud, AI & Distributed Systems',
            startAt: new Date(Date.now() + 14 * 86400000).toISOString(),
            venueName: 'Silicon Convention Center',
            type: 'CONFERENCE'
          },
          themeConfig: {
            templateKey: fallbackKey,
            heroTitle: 'Professional Planning for Successful Events',
            heroSubtitle: 'Elevate Your Corporate Event Experience with Our Premier Multi-Track Conference & Keynote Showcase.',
            heroCtaText: 'Claim Your Pass'
          },
          speakers: [
            { id: '1', name: 'Dr. Sarah Jenkins', roleTitle: 'AI Lab Director', company: 'Neural Systems', avatarUrl: '/images/sarah-jenkins.jpg' },
            { id: '2', name: 'Marcus Chen', roleTitle: 'Chief Architect', company: 'HyperScale', avatarUrl: '/images/marcus-chen.jpg' },
            { id: '3', name: 'Elena Rostova', roleTitle: 'VP Product', company: 'Vanguard', avatarUrl: '/images/elena-rostova.jpg' }
          ],
          sessions: [
            { id: '1', title: 'Opening Keynote: Next-Gen AI & Generative Architectures', track: 'Main Auditorium', room: 'Grand Hall A', startAt: new Date().toISOString(), endAt: new Date().toISOString(), description: 'Exploring neural scaling, edge acceleration, and frontier multi-modal intelligence.' },
            { id: '2', title: 'Deep Tech Systems: Scalable Distributed Clouds', track: 'Cloud & Infrastructure', room: 'Hall B', startAt: new Date().toISOString(), endAt: new Date().toISOString(), description: 'Architecting fault-tolerant infrastructure and microservices at global enterprise scale.' },
            { id: '3', title: 'Venture & Growth: Scaling from Seed to Unicorn', track: 'Executive & Strategy', room: 'Executive Lounge', startAt: new Date().toISOString(), endAt: new Date().toISOString(), description: 'Executive panel with leading venture partners and tech founders on fundraising and growth.' }
          ],
          sponsors: []
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSite();
  }, [slug]);

  const registrationLocked = isSiteRegistrationLocked(false, site);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationLocked) return;
    setSubmitting(true);
    try {
      const matchedTier = (site?.ticketTiers || []).find(
        (t: any) =>
          t.name?.toUpperCase() === ticketType.toUpperCase() ||
          t.id === ticketType
      );
      if (matchedTier) {
        const payRes = await api.post(`/sites/${slug}/pay/initiate`, {
          attendeeName: regName,
          attendeeEmail: regEmail,
          attendeeOrg: regOrg,
          ticketTierId: matchedTier.id,
          ticketType: matchedTier.name,
          quantity: 1,
        });
        const payload = payRes.data.data;
        if (payload?.type === 'paid' && payload?.authorizationUrl) {
          window.location.href = payload.authorizationUrl;
          return;
        }
        setTicketSuccess(payload?.registration || payload);
        return;
      }

      const res = await api.post(`/sites/${slug}/register`, {
        attendeeName: regName,
        attendeeEmail: regEmail,
        attendeeOrg: regOrg,
        ticketType,
      });
      setTicketSuccess(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-[#9497a9]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Loading event portal...</p>
        </div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-white text-[#686b82]">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mb-4">
          <Ticket className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-[#101114] mb-2">Website Unavailable</h2>
        <p className="text-[#9497a9] text-sm max-w-md">{error || 'This website could not be found or is currently in draft mode.'}</p>
        <Link to="/" className="mt-6 px-5 py-2.5 bg-[#7132f5] text-white font-medium rounded-xl text-sm shadow hover:bg-[#6020e0] transition">
          Return to Platform Home
        </Link>
      </div>
    );
  }

  // Resolve template strictly from saved themeConfig.templateKey first;
  // only fall back to slug when templateKey is unset or 'default'.
  const savedTemplateKey = site.themeConfig?.templateKey;

  if (savedTemplateKey === 'music-festival' || savedTemplateKey === 'tech-and-innovation') {
    return <TechAndInnovation site={site} />;
  }

  if (savedTemplateKey === 'education-summit') {
    return <EducationSummit site={site} />;
  }

  if (savedTemplateKey === 'exhibition-trade-show') {
    return <ExhibitionTradeShow site={site} />;
  }

  if (savedTemplateKey === 'design-conference' || savedTemplateKey === 'tech-summit') {
    return <Conference site={site} />;
  }

  if (!savedTemplateKey || savedTemplateKey === 'default') {
    if (slug === 'music-festival' || slug === 'tech-and-innovation') {
      return <TechAndInnovation site={site} />;
    }
    if (slug === 'education-summit') {
      return <EducationSummit site={site} />;
    }
    if (slug === 'exhibition-trade-show') {
      return <ExhibitionTradeShow site={site} />;
    }
    return <Conference site={site} />;
  }

  const theme = site.themeConfig || {};
  const event = site.event || {};

  const primaryColor = theme.primaryColor || '#f97316';
  const secondaryColor = theme.secondaryColor || '#0f172a';
  const backgroundColor = theme.backgroundColor || '#090d16';
  const isDark = theme.textColor === '#ffffff' || backgroundColor !== '#ffffff';

  const accentTextClass = 'text-[#f97316]';
  const accentBorderClass = 'border-orange-500/30';
  const accentBgClass = 'bg-[#f97316] text-white';

  let customConfig: any = {};
  try {
    if (theme.sectionsConfig) {
      customConfig = typeof theme.sectionsConfig === 'string' ? JSON.parse(theme.sectionsConfig) : theme.sectionsConfig;
    }
  } catch (e) {}

  const btnRadiusClass = customConfig.buttonRadius === 'rounded-full'
    ? 'rounded-full'
    : customConfig.buttonRadius === 'rounded-md'
    ? 'rounded-md'
    : customConfig.buttonRadius === 'rounded-none'
    ? 'rounded-none'
    : 'rounded-xl';

  const headingStyle = theme.fontHeading ? { fontFamily: `'${theme.fontHeading}', sans-serif` } : {};

  // Extract unique tracks
  const sessionTracks: string[] = (site.sessions || []).map((s: any) => (s.track as string) || 'Main Track');
  const tracks: string[] = ['ALL', ...Array.from(new Set(sessionTracks))];
  const filteredSessions = selectedTrack === 'ALL'
    ? (site.sessions || [])
    : (site.sessions || []).filter((s: any) => (s.track || 'Main Track') === selectedTrack);

  const displayHeroTitle = theme.heroTitle || event.title || site.name;
  const displayHeroSubtitle = theme.heroSubtitle || event.tagline || 'At the intersection of technology, leadership, and bold industry innovation.';
  const displayHeroBadge = customConfig.heroBadge || event.type || 'CONFERA CONFERENCE';

  const formattedEventDate = event.startAt
    ? new Date(event.startAt).toLocaleDateString(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Thursday, Dec 10, 2026';

  const formattedEventTime = event.startAt
    ? `${new Date(event.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}${
        event.endAt ? ' - ' + new Date(event.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
      }`
    : '10:00 AM - 05:00 PM';

  const formattedVenue = event.venueName || (event.isOnline ? 'Online Virtual Event' : 'Silicon Convention Center');

  return (
    <>
      {/* CSS @media print and @page styles for Ticket Printing */}
      <style>{`
        @page {
          size: portrait;
          margin: 10mm;
        }

        @media screen {
          #dedicated-printable-ticket {
            display: none !important;
          }
        }

        @media print {
          /* Force accurate background colors and graphics */
          *, *:before, *:after {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
          }

          /* Hide entire normal website, navbar, sidebar, footer, background, and buttons */
          .site-screen-content,
          .no-print,
          header,
          footer,
          nav,
          section,
          button,
          .template-switcher-bar {
            display: none !important;
            visibility: hidden !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
          }

          /* Dedicated Printable Ticket Container */
          #dedicated-printable-ticket {
            display: block !important;
            visibility: visible !important;
            position: relative !important;
            width: 100% !important;
            max-width: 640px !important;
            margin: 25px auto 0 auto !important;
            padding: 0 !important;
            box-sizing: border-box !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            page-break-before: avoid !important;
          }

          .ticket-print-card {
            background: #090d16 !important;
            background-image: linear-gradient(135deg, #020617 0%, #090d16 50%, #111827 100%) !important;
            color: #ffffff !important;
            border: 2px solid #84cc16 !important;
            border-radius: 16px !important;
            padding: 24px 28px !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      {/* DEDICATED PRINTABLE TICKET CONTAINER */}
      <div id="dedicated-printable-ticket">
        <DigitalTicketPass
          siteName={site.name}
          eventTitle={event.title}
          attendeeName={ticketSuccess ? ticketSuccess.attendeeName : 'Registered Delegate'}
          attendeeOrg={ticketSuccess ? ticketSuccess.attendeeOrg : 'Independent'}
          ticketCode={ticketSuccess ? ticketSuccess.ticketCode : 'TKT-SAMPLE-2026'}
          ticketType={ticketSuccess ? ticketSuccess.ticketType : 'STANDARD'}
          dateStr={formattedEventDate}
          timeStr={formattedEventTime}
          venueStr={formattedVenue}
          addressStr={event.venueAddress}
        />
      </div>

      {/* NORMAL WEBSITE SCREEN VIEW */}
      <div
        className={`site-screen-content min-h-screen flex flex-col font-sans ${isDark ? 'text-white' : 'text-slate-900'}`}
        style={{
          backgroundColor: theme.backgroundColor || (isDark ? '#090d16' : '#ffffff')
        }}
      >
      {/* Sticky Event Navbar */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b shadow-sm ${
          isDark ? 'bg-black/85 border-white/10' : 'bg-white/95 border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a
            href={`/sites/${slug}`}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              window.location.reload();
            }}
            title="Click to refresh or return to event top"
            className="flex items-center space-x-3 cursor-pointer group"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={site.name} className="h-8 max-h-8 max-w-[150px] object-contain rounded group-hover:opacity-90 transition-opacity" />
            ) : (
              <span
                className={`w-8 h-8 ${btnRadiusClass} flex items-center justify-center font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform`}
                style={{
                  backgroundColor: primaryColor,
                  color: '#ffffff'
                }}
              >
                {site.name[0]}
              </span>
            )}
            <span className="font-bold text-base tracking-tight group-hover:opacity-90 transition-opacity" style={headingStyle}>{site.name}</span>
          </a>

          <nav className={`hidden md:flex items-center space-x-6 text-xs font-semibold ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}>
            {customConfig.showAbout !== false && <a href="#about" className="hover:opacity-80 transition">About</a>}
            {customConfig.showSpeakers !== false && site.speakers?.length > 0 && <a href="#speakers" className="hover:opacity-80 transition">Speakers</a>}
            {customConfig.showAgenda !== false && site.sessions?.length > 0 && <a href="#agenda" className="hover:opacity-80 transition">Agenda</a>}
            {customConfig.showSponsors !== false && site.sponsors?.length > 0 && <a href="#sponsors" className="hover:opacity-80 transition">Sponsors</a>}
            {customConfig.showPricing !== false && <a href="#tickets" className="hover:opacity-80 transition">Tickets</a>}
            <Link to={`/sites/${slug}/find-my-ticket`} className="hover:opacity-80 transition text-[#f97316]">Find My Ticket</Link>
          </nav>

          <a
            href="#register"
            style={{
              backgroundColor: primaryColor,
              color: '#ffffff'
            }}
            className={`text-xs font-extrabold px-4 py-2 ${btnRadiusClass} shadow-sm hover:opacity-95 transition`}
          >
            {theme.heroCtaText || 'Get Tickets'}
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className={`py-20 md:py-28 px-6 text-center relative overflow-hidden ${isDark ? 'text-white' : 'text-slate-900'}`}
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 0%, rgba(249,115,22,0.15) 0%, #090d16 70%)'
            : 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 50%, #ddd6fe 100%)'
        }}
      >
        <div className="max-w-4xl mx-auto relative z-10">
          <span className={`inline-flex items-center space-x-1.5 text-xs uppercase font-extrabold tracking-widest px-4 py-1.5 rounded-full backdrop-blur-md border ${
            isDark ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' : 'bg-orange-100 border-orange-300 text-orange-700'
          }`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{displayHeroBadge}</span>
          </span>

          <h1 className={`text-3xl sm:text-5xl md:text-6xl font-extrabold mt-6 tracking-tight leading-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`} style={headingStyle}>
            {displayHeroTitle}
          </h1>

          <p className={`mt-5 text-base sm:text-xl max-w-2xl mx-auto font-normal leading-relaxed ${isDark ? 'text-white/85' : 'text-slate-700'}`}>
            {displayHeroSubtitle}
          </p>

          <div className={`mt-8 flex flex-wrap justify-center items-center gap-6 text-xs sm:text-sm ${isDark ? 'text-white/90' : 'text-slate-700'}`}>
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border ${isDark ? 'bg-black/30 backdrop-blur-sm border-white/10' : 'bg-orange-50 border-orange-200'}`}>
              <Calendar className={`w-4 h-4 ${isDark ? 'text-white' : 'text-orange-600'}`} />
              <span>{new Date(event.startAt || Date.now()).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border ${isDark ? 'bg-black/30 backdrop-blur-sm border-white/10' : 'bg-orange-50 border-orange-200'}`}>
              <MapPin className={`w-4 h-4 ${isDark ? 'text-white' : 'text-orange-600'}`} />
              <span>{event.venueName || (event.isOnline ? 'Online Virtual Event' : 'Silicon Valley Innovation Center')}</span>
            </div>
          </div>

          <div className="mt-10 flex justify-center items-center gap-3">
            <a
              href="#register"
              style={{
                backgroundColor: primaryColor,
                color: '#ffffff'
              }}
              className={`inline-flex items-center space-x-2 px-7 py-3.5 ${btnRadiusClass} font-extrabold text-xs uppercase tracking-wider shadow-xl shadow-orange-500/20 hover:opacity-95 transition`}
            >
              <span>{theme.heroCtaText || 'Claim Pass'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            {customConfig.secondaryCtaText && (
              <a
                href="#agenda"
                className={`px-5 py-3 ${btnRadiusClass} font-bold text-sm bg-white/10 hover:bg-white/15 text-white border border-white/20 transition`}
              >
                {customConfig.secondaryCtaText}
              </a>
            )}
          </div>

          {/* Hero Image Showcase from Picture 1 / 2 */}
          <div className="mt-12 max-w-3xl mx-auto rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
            <img
              src={theme.heroBannerUrl || '/images/conference-hero-bg.jpg'}
              alt="Conference Stage"
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Powered by Our Sponsors Banner (Picture 1 & 2) */}
      {customConfig.showSponsors !== false && (
        <section id="sponsors" className={`py-10 px-6 border-y ${
          isDark ? 'border-white/10 bg-black/40' : 'border-slate-200 bg-white'
        } text-center`}>
          <div className="max-w-5xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">
              Powered by Our Sponsors & Global Partners
            </p>
            <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10">
              {site.sponsors && site.sponsors.length > 0 ? (
                site.sponsors.map((sp: any) => (
                  <div key={sp.id} className="flex items-center space-x-2 font-bold text-sm tracking-wider opacity-80 hover:opacity-100 transition">
                    <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-xs">
                      {sp.name[0]}
                    </span>
                    <span>{sp.name}</span>
                  </div>
                ))
              ) : (
                <div className="flex flex-wrap justify-center gap-8 opacity-60 text-xs font-mono">
                  <span>MICROSOFT</span>
                  <span>OPENAI</span>
                  <span>STRIPE</span>
                  <span>DATADOG</span>
                  <span>AMAZON</span>
                  <span>GOOGLE CLOUD</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* About & Metric Counters Section (Picture 2) */}
      {customConfig.showAbout !== false && (
        <section id="about" className="py-16 px-6 max-w-5xl mx-auto w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${accentTextClass}`}>
                About The Gathering
              </span>
              <h2 className={`text-2xl sm:text-3xl font-extrabold mt-1 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`} style={headingStyle}>
                {customConfig.aboutTitle || 'Empowering Next-Gen Leaders & Pioneers'}
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {customConfig.aboutDescription || 'Join industry innovators, engineering leaders, and breakthrough researchers for 3 full days of transformative insights, fireside roundtables, and high-impact connections.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className={`text-2xl font-extrabold ${accentTextClass}`}>{customConfig.stat1Val || '35+'}</div>
                <div className="text-xs text-slate-400 mt-0.5">{customConfig.stat1Label || 'Keynote Speakers'}</div>
              </div>
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className={`text-2xl font-extrabold ${accentTextClass}`}>{customConfig.stat2Val || '1,200'}</div>
                <div className="text-xs text-slate-400 mt-0.5">{customConfig.stat2Label || 'Global Delegates'}</div>
              </div>
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className={`text-2xl font-extrabold ${accentTextClass}`}>{customConfig.stat3Val || '18'}</div>
                <div className="text-xs text-slate-400 mt-0.5">{customConfig.stat3Label || 'Masterclasses'}</div>
              </div>
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className={`text-2xl font-extrabold ${accentTextClass}`}>{customConfig.stat4Val || '4'}</div>
                <div className="text-xs text-slate-400 mt-0.5">{customConfig.stat4Label || 'Parallel Tracks'}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The Experience You'll Gain (Picture 1 3-Pillar Cards) */}
      {customConfig.showValuePillars !== false && (
        <section className={`py-16 px-6 border-t ${isDark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-white'}`}>
          <div className="max-w-5xl mx-auto text-center">
            <span className={`text-xs font-bold uppercase tracking-wider ${accentTextClass}`}>Value Pillars</span>
            <h2 className={`text-2xl sm:text-3xl font-extrabold mt-1 ${
              isDark ? 'text-white' : 'text-slate-900'
            }`} style={headingStyle}>The Experience You'll Gain</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-10 text-left">
              {[
                { title: customConfig.feat1Title || 'Deep-dive Keynotes', desc: customConfig.feat1Desc || 'Direct insights from foundational research pioneers and unicorn founders.' },
                { title: customConfig.feat2Title || 'Hands-on Workshops', desc: customConfig.feat2Desc || 'Practical live labs covering scalable systems, AI pipelines, and enterprise security.' },
                { title: customConfig.feat3Title || 'Executive Matchmaking', desc: customConfig.feat3Desc || 'Curated 1-on-1 networking roundtables with venture partners and technology directors.' },
              ].map((f, i) => (
                <div key={i} className={`p-6 rounded-2xl border ${isDark ? `bg-slate-900/70 ${accentBorderClass}` : 'bg-slate-50 border-slate-200'}`}>
                  <div
                    className={`w-8 h-8 rounded-xl font-extrabold text-xs flex items-center justify-center mb-3 ${accentBgClass}`}
                  >
                    0{i + 1}
                  </div>
                  <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`} style={headingStyle}>{f.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Meet the Speakers (Picture 1 & 2) */}
      {customConfig.showSpeakers !== false && site.speakers && site.speakers.length > 0 && (
        <section id="speakers" className="py-20 px-6 max-w-6xl mx-auto w-full">
          <div className="text-center mb-14">
            <span className={`text-xs font-bold uppercase tracking-wider ${accentTextClass}`}>Distinguished Leaders</span>
            <h2 className={`text-2xl sm:text-4xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Meet the Speakers</h2>
            <p className="text-slate-400 text-sm mt-2 max-w-lg mx-auto">
              Presentations and fireside sessions led by trailblazing domain pioneers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {site.speakers.map((sp: any) => {
              const speakerImg =
                sp.avatarUrl ||
                (sp.name.includes('Elena')
                  ? '/images/elena-rostova.jpg'
                  : sp.name.includes('Marcus')
                  ? '/images/marcus-chen.jpg'
                  : sp.name.includes('Aris')
                  ? '/images/aris-thorne.jpg'
                  : '/images/sarah-jenkins.jpg');

              return (
                <div
                  key={sp.id}
                  className={`p-6 rounded-2xl border text-center transition hover:-translate-y-1 ${
                    isDark
                      ? 'bg-slate-900 border-slate-800 hover:border-orange-500/50'
                      : 'bg-white border-slate-200 hover:shadow-md'
                  }`}
                >
                  <img
                    src={speakerImg}
                    alt={sp.name}
                    className="w-24 h-24 rounded-full object-cover mx-auto mb-4 ring-4 ring-slate-800 shadow-sm"
                  />
                  <h3 className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>{sp.name}</h3>
                  <p className={`text-xs font-semibold mt-0.5 ${accentTextClass}`}>{sp.roleTitle}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{sp.company}</p>
                  {sp.bio && <p className="text-xs text-slate-300 mt-3 leading-relaxed">{sp.bio}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Explore the Agenda Numbered List (Picture 1) */}
      {customConfig.showAgenda !== false && site.sessions && site.sessions.length > 0 && (
        <section id="agenda" className={`py-20 px-6 border-t ${
          isDark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-white'
        }`}>
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <span className={`text-xs font-bold uppercase tracking-wider ${accentTextClass}`}>Timetable</span>
              <h2 className={`text-2xl sm:text-4xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`} style={headingStyle}>
                Explore the Agenda
              </h2>
              <p className="text-slate-400 text-sm mt-2">Filter sessions by day and track</p>
            </div>

            {tracks.length > 2 && (
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                {tracks.map((trk) => (
                  <button
                    key={trk}
                    onClick={() => setSelectedTrack(trk)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                      selectedTrack === trk
                        ? accentBgClass
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {trk === 'ALL' ? 'All Days' : trk}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {filteredSessions.map((se: any, idx: number) => (
                <div
                  key={se.id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                    isDark
                      ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <span className={`w-8 h-8 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 ${accentBgClass}`}>
                      {idx < 9 ? `0${idx + 1}` : idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isDark ? 'bg-orange-950/80 text-orange-300 border border-orange-800/40' : 'bg-orange-100 text-orange-700'
                        }`}>
                          {se.track || 'Day 01'}
                        </span>
                        {se.room && (
                          <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{se.room}</span>
                          </span>
                        )}
                      </div>
                      <h4 className={`text-sm sm:text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`} style={headingStyle}>
                        {se.title}
                      </h4>
                      {se.description && <p className="text-xs text-slate-400 mt-1">{se.description}</p>}
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <span className={`font-mono text-xs font-bold px-3 py-1.5 rounded-xl border ${
                      isDark ? 'text-orange-400 bg-black/40 border-white/10' : 'text-orange-600 bg-white border-slate-200'
                    }`}>
                      {new Date(se.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(se.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Choose Your Ticket (Picture 1 Pricing Cards) */}
      {customConfig.showPricing !== false && (
        <section id="tickets" className="py-20 px-6 max-w-5xl mx-auto w-full">
          <div className="text-center mb-12">
            <span className={`text-xs font-bold uppercase tracking-wider ${accentTextClass}`}>Pass Options</span>
            <h2 className={`text-2xl sm:text-4xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`} style={headingStyle}>
              Choose Your Ticket
            </h2>
            <p className="text-slate-400 text-sm mt-2">Select the pass that fits your conference objectives</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
              isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'
            }`}>
              <div>
                <div className="text-xs uppercase font-bold text-slate-400">{customConfig.tier1Name || 'Standard Pass'}</div>
                <div className="text-3xl font-extrabold mt-2">{customConfig.tier1Price || '$99'}</div>
                <p className="text-xs text-slate-400 mt-3">{customConfig.tier1Perks || 'General keynote access, exhibition hall pass, coffee breaks, mobile app access'}</p>
              </div>
              <a
                href="#register"
                onClick={() => setTicketType('STANDARD')}
                className={`mt-6 w-full py-2.5 ${btnRadiusClass} border border-white/20 text-center font-bold text-xs hover:bg-white/10 transition`}
              >
                Select Standard
              </a>
            </div>

            <div className={`p-6 rounded-2xl border-2 flex flex-col justify-between relative shadow-xl ${
              isDark ? 'border-[#f97316] bg-orange-950/20 shadow-orange-500/10' : 'border-[#f97316] bg-orange-50/50 shadow-orange-500/10'
            }`}>
              <span className="absolute -top-3 right-4 text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full bg-[#f97316] text-white">
                POPULAR
              </span>
              <div>
                <div className={`text-xs uppercase font-bold ${accentTextClass}`}>{customConfig.tier2Name || 'VIP Executive'}</div>
                <div className={`text-3xl font-extrabold mt-2 ${accentTextClass}`}>{customConfig.tier2Price || '$199'}</div>
                <p className="text-xs text-slate-300 mt-3">{customConfig.tier2Perks || 'All keynotes, reserved front-row seating, VIP networking dinner, recorded sessions archive'}</p>
              </div>
              <a
                href="#register"
                onClick={() => setTicketType('VIP')}
                className={`mt-6 w-full py-2.5 ${btnRadiusClass} bg-[#f97316] text-white font-extrabold text-xs text-center hover:bg-orange-600 transition shadow-md shadow-orange-500/20`}
              >
                Claim VIP Pass
              </a>
            </div>

            <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
              isDark ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'
            }`}>
              <div>
                <div className="text-xs uppercase font-bold text-slate-400">{customConfig.tier3Name || 'All-Access Pass'}</div>
                <div className="text-3xl font-extrabold mt-2">{customConfig.tier3Price || '$299'}</div>
                <p className="text-xs text-slate-400 mt-3">{customConfig.tier3Perks || 'Full VIP privileges, private speakers lounge, 1-on-1 advisor sessions, 5-star gala dinner'}</p>
              </div>
              <a
                href="#register"
                onClick={() => setTicketType('EXECUTIVE')}
                className={`mt-6 w-full py-2.5 ${btnRadiusClass} border border-white/20 text-center font-bold text-xs hover:bg-white/10 transition`}
              >
                Select Executive
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Registration Section & Pass Generator */}
      {customConfig.showRegister !== false && (
        <section id="register" className={`py-20 px-6 border-t ${
          isDark ? 'border-white/10 bg-slate-950' : 'border-slate-200 bg-slate-100'
        }`}>
          <div className={`max-w-xl mx-auto rounded-3xl border p-8 shadow-sm ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            {ticketSuccess ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-2xl bg-lime-400/20 text-lime-400 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold" style={headingStyle}>Registration Confirmed!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Your pass for {site.name} has been confirmed. Save or print this ticket for check-in.
                </p>

                {/* Digital Pass Card (On-Screen View) */}
                <div ref={ticketCardRef} className="mt-8">
                  <DigitalTicketPass
                    siteName={site.name}
                    eventTitle={event.title}
                    attendeeName={ticketSuccess.attendeeName}
                    attendeeOrg={ticketSuccess.attendeeOrg}
                    ticketCode={ticketSuccess.ticketCode}
                    ticketType={ticketSuccess.ticketType}
                    dateStr={formattedEventDate}
                    timeStr={formattedEventTime}
                    venueStr={formattedVenue}
                    addressStr={event.venueAddress}
                  />
                </div>

                <div className="mt-6 flex flex-col items-center space-y-3">
                  <TicketActionButtons
                    ticket={{
                      ticketCode: ticketSuccess.ticketCode,
                      ticketType: ticketSuccess.ticketType || 'STANDARD',
                      attendeeName: ticketSuccess.attendeeName,
                      attendeeOrg: ticketSuccess.attendeeOrg,
                      conferenceName: site.name,
                      eventTitle: event.title,
                      dateStr: formattedEventDate,
                      timeStr: formattedEventTime,
                      venueStr: formattedVenue,
                      addressStr: event.venueAddress,
                    } as TicketPassData}
                    cardRef={ticketCardRef}
                  />
                  <Link
                    to={`/sites/${slug}/find-my-ticket`}
                    className="text-xs text-[#f97316] hover:underline font-semibold"
                  >
                    Retrieve your ticket anytime at Find My Ticket
                  </Link>
                </div>
              </div>
            ) : registrationLocked ? (
              <RegistrationLockedNotice dark={isDark} />
            ) : (
              <>
                <div className="text-center mb-8">
                  <div
                    className={`w-12 h-12 ${btnRadiusClass} flex items-center justify-center mx-auto mb-3 shadow-sm`}
                    style={{
                      backgroundColor: primaryColor,
                      color: '#ffffff'
                    }}
                  >
                    <Ticket className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-bold" style={headingStyle}>Register & Claim Pass</h3>
                  <p className="text-xs text-slate-400 mt-1">Instant digital confirmation with ticket barcode</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Jane Doe"
                      className={`w-full px-3.5 py-2.5 text-xs ${btnRadiusClass} bg-slate-950/70 border border-slate-800 focus:outline-none focus:border-lime-400 text-white placeholder-slate-500`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="jane@company.com"
                      className={`w-full px-3.5 py-2.5 text-xs ${btnRadiusClass} bg-slate-950/70 border border-slate-800 focus:outline-none focus:border-lime-400 text-white placeholder-slate-500`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Organization / Title</label>
                    <input
                      type="text"
                      value={regOrg}
                      onChange={(e) => setRegOrg(e.target.value)}
                      placeholder="Acme Inc. / VP of Engineering"
                      className={`w-full px-3.5 py-2.5 text-xs ${btnRadiusClass} bg-slate-950/70 border border-slate-800 focus:outline-none focus:border-lime-400 text-white placeholder-slate-500`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Pass Package</label>
                    <select
                      value={ticketType}
                      onChange={(e) => setTicketType(e.target.value)}
                      className={`w-full px-3.5 py-2.5 text-xs ${btnRadiusClass} bg-slate-950/70 border border-slate-800 focus:outline-none focus:border-lime-400 text-white`}
                    >
                      <option value="STANDARD">{customConfig.tier1Name || 'Standard Pass'} ({customConfig.tier1Price || '$149'})</option>
                      <option value="VIP">{customConfig.tier2Name || 'VIP Delegate'} ({customConfig.tier2Price || '$249'})</option>
                      <option value="EXECUTIVE">{customConfig.tier3Name || 'All-Access Executive'} ({customConfig.tier3Price || '$399'})</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      backgroundColor: primaryColor,
                      color: '#ffffff'
                    }}
                    className={`w-full mt-4 py-3 ${btnRadiusClass} font-extrabold text-xs shadow-lg hover:opacity-95 transition disabled:opacity-50`}
                  >
                    {submitting ? 'Generating Digital Pass...' : `Confirm Registration & Issue Ticket`}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      )}

      {/* Public Footer */}
      <footer className="mt-auto py-8 text-center text-xs text-slate-400 border-t border-white/10 bg-black/60">
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={site.name} className="h-6 max-h-6 max-w-[120px] object-contain rounded" />
            ) : (
              <span className="font-bold text-white">{site.name}</span>
            )}
            <span className="text-slate-500">&bull;</span>
            <span>{event.venueName || (event.isOnline ? 'Online Virtual Event' : 'Silicon Valley Innovation Center')}</span>
          </div>
          <div>
            Powered by <strong className="text-white">Confera Platform</strong> &bull; All Rights Reserved
          </div>
        </div>
      </footer>
    </div>
    </>
  );
};
