import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAutoHideNavbar } from '../../hooks/useAutoHideNavbar';
import {
  TicketPassCard,
  TicketPassData,
  TicketActionButtons,
  PrintableTicketContainer,
} from '../../components/tickets/TicketPassCard';
import {
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Ticket,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Menu,
  X,
  Printer,
  CheckCircle,
  ExternalLink,
  Users,
  Award,
  BookOpen,
  Coffee,
  Utensils,
  PartyPopper,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Mail,
  Phone
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';

// =============================================================================
// CENTRALIZED DEFAULT IMAGES FOR DESIGN CONFERENCE TEMPLATE
// Kept strictly in public/templates/conference/images/ directory
// =============================================================================
export const DEFAULT_CONFERENCE_IMAGES = {
  heroBg: '/templates/conference/images/hero/hero-bg.jpg',
  heroSecondary: '/templates/conference/images/hero/hero-secondary.jpg',
  introImg: '/templates/conference/images/introduction/intro-stage.jpg',
  features: [
    '/templates/conference/images/features/feature-1.png',
    '/templates/conference/images/features/feature-2.png',
    '/templates/conference/images/features/feature-3.png',
    '/templates/conference/images/features/feature-4.png',
  ],
  sponsors: [
    '/templates/conference/images/sponsors/sponsor-1.png',
    '/templates/conference/images/sponsors/sponsor-2.png',
    '/templates/conference/images/sponsors/sponsor-3.png',
    '/templates/conference/images/sponsors/sponsor-4.png',
    '/templates/conference/images/sponsors/sponsor-5.png',
  ],
  speakers: [
    '/templates/conference/images/speakers/speaker-1.jpg',
    '/templates/conference/images/speakers/speaker-2.jpg',
    '/templates/conference/images/speakers/speaker-3.jpg',
    '/templates/conference/images/speakers/speaker-4.jpg',
    '/templates/conference/images/speakers/speaker-5.jpg',
    '/templates/conference/images/speakers/speaker-6.jpg',
    '/templates/conference/images/speakers/speaker-7.jpg',
    '/templates/conference/images/speakers/speaker-8.jpg',
  ],
  gallery: [
    '/templates/conference/images/gallery/gallery-1.jpg',
    '/templates/conference/images/gallery/gallery-2.jpg',
    '/templates/conference/images/gallery/gallery-3.jpg',
    '/templates/conference/images/gallery/gallery-4.jpg',
  ]
};

// =============================================================================
// DEFAULT 4-DAY SCHEDULE DATA (Inspired by Grand Conference - Design Conference)
// =============================================================================
const DEFAULT_4DAY_SCHEDULE = {
  day1: [
    { id: 'd1-1', time: '08:30 - 09:30', title: 'Grand Opening & Welcome Keynote', speaker: 'John Doe', role: 'Founder Envato', category: 'Keynote', venue: 'Main Auditorium', description: 'Opening ceremony highlighting creative technologies and human-centered design for future generations.' },
    { id: 'd1-2', time: '09:30 - 10:45', title: 'The Modern Engineering Methods in Design', speaker: 'Luis Gallop', role: 'Head Engineering Dell', category: 'Engineering', venue: 'Hall 1, Building A', description: 'Architecting scalable design systems and bridging the communication gap between designers and engineers.' },
    { id: 'd1-3', time: '10:45 - 11:15', title: 'Morning Coffee & Networking Mixer', isBreak: true, type: 'coffee', category: 'Break', venue: 'Garden Terrace', description: 'Fresh artisan coffee, matcha, and open networking with international delegates.' },
    { id: 'd1-4', time: '11:15 - 12:45', title: 'Evolution of User Experience & AI Interfaces', speaker: 'Joanna Smith', role: 'VP Design Apple', category: 'UX Design', venue: 'Grand Ballroom', description: 'Exploring multi-modal AI interactions, fluid spatial canvas interfaces, and contextual UX paradigms.' },
    { id: 'd1-5', time: '12:45 - 14:00', title: 'Curated Lunch Break & Creator Matchmaking', isBreak: true, type: 'lunch', category: 'Lunch', venue: 'Dining Hall & Patio', description: 'Gourmet organic lunch buffets with dedicated roundtable discussions by design track.' },
    { id: 'd1-6', time: '14:00 - 15:30', title: 'Building Gov as a Service: Designing Public Tech', speaker: 'Katie Stricker', role: 'Co-founder Blackbox', category: 'GovTech', venue: 'Auditorium B', description: 'Transforming legacy civic infrastructure into seamless citizen-first digital experiences.' },
    { id: 'd1-7', time: '15:30 - 17:00', title: 'VR is the New Internet of Experiences', speaker: 'Espen Brunberg', role: 'Web Technologist', category: 'VR / 3D', venue: 'Immersive Lab', description: 'Hands-on look at spatial typography, webGL rendering, and zero-gravity interaction models.' },
  ],
  day2: [
    { id: 'd2-1', time: '09:00 - 10:15', title: 'Autonomous Systems & Human Ergonomics', speaker: 'Kevin Chase', role: 'Chairman Tesla', category: 'Automotive', venue: 'Main Auditorium', description: 'Balancing automated autonomy with human cognitive load in safety-critical vehicle dashboards.' },
    { id: 'd2-2', time: '10:15 - 10:45', title: 'Morning Coffee & Pastry Break', isBreak: true, type: 'coffee', category: 'Break', venue: 'Atrium Lounge', description: 'Artisanal espresso and pastries served by local roasters.' },
    { id: 'd2-3', time: '10:45 - 12:15', title: 'Global Innovations in Interactive Media', speaker: 'Piera Mcclure', role: 'Creative Director Slack', category: 'Media', venue: 'Hall 2', description: 'How asynchronous communication tools leverage micro-interactions to foster team belonging.' },
    { id: 'd2-4', time: '12:15 - 13:30', title: 'Networking Lunch & Portfolio Reviews', isBreak: true, type: 'lunch', category: 'Lunch', venue: 'Dining Courtyard', description: 'One-on-one portfolio critiques with design leads from Figma, Apple, and Stripe.' },
    { id: 'd2-5', time: '13:30 - 15:00', title: 'Value & Building Blocks: Modular Design at Scale', speaker: 'Robin Johnson', role: 'VP Design Microsoft', category: 'Architecture', venue: 'Grand Hall', description: 'Constructing enterprise design tokens that serve millions of daily workflows effortlessly.' },
    { id: 'd2-6', time: '15:00 - 16:30', title: 'Be the Black Sheep: Unconventional Creative Strategies', speaker: 'Jeff Robins', role: 'Partner Startup', category: 'Creativity', venue: 'Studio C', description: 'Defying homogenized web aesthetics to create memorable, iconic brand identities.' },
    { id: 'd2-7', time: '17:00 - 20:00', title: 'Sunset Rooftop Mixer & Creative Afterparty', isBreak: true, type: 'party', category: 'Party', venue: 'Sky Lounge Rooftop', description: 'Live DJ set, signature mocktails and cocktails, and panoramic sunset views.' },
  ],
  day3: [
    { id: 'd3-1', time: '09:30 - 10:45', title: 'Design Thinking for Deep Tech Innovation', speaker: 'Danielle Ahn', role: 'Co-founder Zipcar', category: 'Strategy', venue: 'Main Auditorium', description: 'Translating cutting-edge algorithmic capabilities into intuitive daily consumer products.' },
    { id: 'd3-2', time: '10:45 - 11:15', title: 'Coffee & Refreshment Break', isBreak: true, type: 'coffee', category: 'Break', venue: 'Terrace Bar', description: 'Specialty cold brews, seasonal fruit, and morning discussions.' },
    { id: 'd3-3', time: '11:15 - 12:30', title: 'Disruption at the Network Edge & Offline-First Web', speaker: 'Luis Gallop', role: 'Head Engineering Dell', category: 'Edge Tech', venue: 'Hall B', description: 'Designing zero-latency experiences that feel instantaneously fast anywhere on earth.' },
    { id: 'd3-4', time: '12:30 - 14:00', title: 'Speaker Luncheon & Roundtable Discussions', isBreak: true, type: 'lunch', category: 'Lunch', venue: 'Grand Dining Hall', description: 'Small group masterclass lunch tables with keynote speakers.' },
    { id: 'd3-5', time: '14:00 - 15:30', title: 'AR/VR Software: Beyond Headsets to Ambient Computing', speaker: 'John Doe', role: 'Founder Envato', category: 'Spatial Computing', venue: 'Studio A', description: 'How projections, smart glasses, and tactile surfaces are redefining spatial computing.' },
    { id: 'd3-6', time: '15:30 - 17:00', title: 'The Startup Pitch Showcase & VC Jury', speaker: 'Katie Stricker', role: 'Co-founder Blackbox', category: 'Showcase', venue: 'Main Auditorium', description: 'Ten groundbreaking design-led startups pitch before an esteemed venture capital jury.' },
  ],
  day4: [
    { id: 'd4-1', time: '09:30 - 10:45', title: 'Achieving Sustainable Digital Product Development', speaker: 'Espen Brunberg', role: 'Web Technologist', category: 'Sustainability', venue: 'Green Hall', description: 'Minimizing the carbon footprint of high-scale cloud assets through smart front-end architectures.' },
    { id: 'd4-2', time: '10:45 - 11:15', title: 'Morning Coffee Break', isBreak: true, type: 'coffee', category: 'Break', venue: 'Garden Terrace', description: 'Artisan tea and coffee bar.' },
    { id: 'd4-3', time: '11:15 - 12:45', title: 'Data Privacy, Ethics & Autonomous Opportunities', speaker: 'Joanna Smith', role: 'VP Design Apple', category: 'Ethics & Privacy', venue: 'Auditorium A', description: 'Building high-trust interfaces that put consent, privacy, and user dignity at the center.' },
    { id: 'd4-4', time: '12:45 - 14:00', title: 'Farewell Community Lunch', isBreak: true, type: 'lunch', category: 'Lunch', venue: 'Courtyard Lawn', description: 'Communal celebration with live acoustic performance and local food trucks.' },
    { id: 'd4-5', time: '14:00 - 15:30', title: 'The Future of the Global Creative Economy', speaker: 'Piera Mcclure', role: 'Creative Director Slack', category: 'Future Vision', venue: 'Main Auditorium', description: 'Predicting the economic shifts that will redefine creative employment and studios by 2030.' },
    { id: 'd4-6', time: '16:00 - 18:00', title: 'Grand Closing Keynote & Design Awards Ceremony', speaker: 'Kevin Chase', role: 'Chairman Tesla', category: 'Ceremony', venue: 'Main Auditorium', description: 'Annual Confera Design Awards recognizing best-in-class product design and creative innovation.' },
    { id: 'd4-7', time: '18:30 - 22:00', title: 'Official Design Conference Gala & After Party', isBreak: true, type: 'party', category: 'Gala', venue: 'San Diego Bay Pavilion', description: 'Closing gala dinner, awards celebration, DJ sets, and celebratory toasts.' },
  ]
};

// =============================================================================
// PROPS INTERFACE
// =============================================================================
export interface DesignConferenceProps {
  site?: any;
  isLivePreview?: boolean;
}

export const Conference: React.FC<DesignConferenceProps> = ({ site = {}, isLivePreview = false }) => {
  const theme = site.themeConfig || {};
  const event = site.event || {};
  const timeLeft = useEventCountdown(event.startAt, event.endAt);

  // Custom sections config (JSON overrides from organizer)
  let customConfig: any = {};
  try {
    if (theme.sectionsConfig) {
      customConfig = typeof theme.sectionsConfig === 'string'
        ? JSON.parse(theme.sectionsConfig)
        : theme.sectionsConfig;
    }
  } catch (e) {}

  // Organizer custom images (with safe fallbacks to default template assets)
  const images = {
    heroBg: customConfig.images?.heroBg || theme.heroBannerUrl || DEFAULT_CONFERENCE_IMAGES.heroBg,
    heroSecondary: customConfig.images?.heroSecondary || DEFAULT_CONFERENCE_IMAGES.heroSecondary,
    introImg: customConfig.images?.introImg || DEFAULT_CONFERENCE_IMAGES.introImg,
    features: [
      customConfig.images?.feature1 || DEFAULT_CONFERENCE_IMAGES.features[0],
      customConfig.images?.feature2 || DEFAULT_CONFERENCE_IMAGES.features[1],
      customConfig.images?.feature3 || DEFAULT_CONFERENCE_IMAGES.features[2],
      customConfig.images?.feature4 || DEFAULT_CONFERENCE_IMAGES.features[3],
    ],
    speakers: customConfig.images?.speakers || DEFAULT_CONFERENCE_IMAGES.speakers,
    sponsors: customConfig.images?.sponsors || DEFAULT_CONFERENCE_IMAGES.sponsors,
    gallery: [
      customConfig.images?.gallery1 || (Array.isArray(customConfig.images?.gallery) ? customConfig.images.gallery[0] : null) || DEFAULT_CONFERENCE_IMAGES.gallery[0],
      customConfig.images?.gallery2 || (Array.isArray(customConfig.images?.gallery) ? customConfig.images.gallery[1] : null) || DEFAULT_CONFERENCE_IMAGES.gallery[1],
      customConfig.images?.gallery3 || (Array.isArray(customConfig.images?.gallery) ? customConfig.images.gallery[2] : null) || DEFAULT_CONFERENCE_IMAGES.gallery[2],
      customConfig.images?.gallery4 || (Array.isArray(customConfig.images?.gallery) ? customConfig.images.gallery[3] : null) || DEFAULT_CONFERENCE_IMAGES.gallery[3],
    ],
  };

  // State
  const [activeDay, setActiveDay] = useState<string>('day1');
  const [expandAll, setExpandAll] = useState(false);
  const [expandedSessionIds, setExpandedSessionIds] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const navbarVisible = useAutoHideNavbar(headerRef, { isMenuOpen: mobileMenuOpen });

  // Registration modal state
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState('STANDARD');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState<any>(null);

  // Contact Form & Newsletter state
  const [contactFirstName, setContactFirstName] = useState('');
  const [contactLastName, setContactLastName] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<string | null>(null);
  const [contactLoading, setContactLoading] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactLoading) return;
    const errMsg = validateContactFields({
      firstName: contactFirstName,
      lastName: contactLastName,
      phone: contactPhoneInput,
      email: contactEmail,
      subject: contactSubject,
      message: contactMessage,
    });
    if (errMsg) {
      setContactStatus(errMsg);
      return;
    }
    setContactLoading(true);
    setContactStatus(null);
    try {
      const targetSlug = site?.slug || 'design-conference-2026';
      const res = await api.post(`/sites/${targetSlug}/contact`, {
        firstName: contactFirstName.trim(),
        lastName: contactLastName.trim(),
        phone: contactPhoneInput.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim()
      });
      setContactStatus(res.data?.message || 'Thank you! Your inquiry has been received.');
      setContactFirstName('');
      setContactLastName('');
      setContactPhoneInput('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
    } catch (err: any) {
      setContactStatus(err.response?.data?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setContactLoading(false);
      setTimeout(() => setContactStatus(null), 6000);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus('Please enter a valid email address.');
      return;
    }
    setNewsletterLoading(true);
    setNewsletterStatus(null);
    try {
      const targetSlug = site?.slug || 'design-conference-2026';
      const res = await api.post(`/sites/${targetSlug}/newsletter`, {
        email: newsletterEmail
      });
      setNewsletterStatus(res.data?.message || 'Thank you! You are subscribed to conference updates.');
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterStatus(err.response?.data?.message || 'Subscription failed. Please check your email.');
    } finally {
      setNewsletterLoading(false);
      setTimeout(() => setNewsletterStatus(null), 6000);
    }
  };

  // Toggle single session expansion
  const toggleSession = (id: string) => {
    setExpandedSessionIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleToggleExpandAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    if (next) {
      const all: Record<string, boolean> = {};
      const list = currentSchedule || [];
      list.forEach((s: any) => { all[s.id] = true; });
      setExpandedSessionIds(all);
    } else {
      setExpandedSessionIds({});
    }
  };

  // Registration handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLivePreview) {
      setTicketSuccess({
        ticketCode: 'TKT-SAMPLE-2026',
        ticketType: selectedTier,
        attendeeName: regName || 'Registered Delegate',
        attendeeOrg: regOrg || 'Creative Studio',
      });
      return;
    }
    setSubmitting(true);
    try {
      const matchedTier = (site.ticketTiers || []).find(
        (t: any) => t.name?.toUpperCase() === selectedTier.toUpperCase() || t.id === selectedTier
      );
      if (matchedTier) {
        const payRes = await api.post(`/sites/${site.slug}/pay/initiate`, {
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

      const res = await api.post(`/sites/${site.slug}/register`, {
        attendeeName: regName,
        attendeeEmail: regEmail,
        attendeeOrg: regOrg,
        ticketType: selectedTier,
      });
      setTicketSuccess(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Speakers list: merge organizer speakers with sample defaults
  const organizerSpeakers = (site.speakers || []).map((s: any, idx: number) => ({
    id: s.id,
    name: s.name,
    roleTitle: s.roleTitle,
    company: s.company || 'Innovator',
    avatarUrl: s.avatarUrl || images.speakers[idx % images.speakers.length]
  }));

  const sampleSpeakers = [
    { id: 's1', name: 'John Doe', roleTitle: 'Founder', company: 'Envato', avatarUrl: images.speakers[0] },
    { id: 's2', name: 'Joanna Smith', roleTitle: 'VP Design', company: 'Apple', avatarUrl: images.speakers[1] },
    { id: 's3', name: 'Luis Gallop', roleTitle: 'Head Engineering', company: 'Dell', avatarUrl: images.speakers[2] },
    { id: 's4', name: 'Katie Stricker', roleTitle: 'Co-founder', company: 'Blackbox', avatarUrl: images.speakers[3] },
    { id: 's5', name: 'Espen Brunberg', roleTitle: 'Web Technologist', company: 'Independent', avatarUrl: images.speakers[4] },
    { id: 's6', name: 'Kevin Chase', roleTitle: 'Chairman', company: 'Tesla', avatarUrl: images.speakers[5] },
    { id: 's7', name: 'Piera Mcclure', roleTitle: 'Creative Director', company: 'Slack', avatarUrl: images.speakers[6] },
    { id: 's8', name: 'Danielle Ahn', roleTitle: 'Co-founder', company: 'Zipcar', avatarUrl: images.speakers[7] },
  ];

  const displayedSpeakers = organizerSpeakers.length > 0 ? organizerSpeakers : sampleSpeakers;

  // Sponsors list
  const organizerSponsors = (site.sponsors || []).map((sp: any, idx: number) => ({
    id: sp.id,
    name: sp.name,
    logoUrl: sp.logoUrl || images.sponsors[idx % images.sponsors.length]
  }));

  const sampleSponsors = [
    { id: 'sp1', name: 'Sponsor Alpha', logoUrl: images.sponsors[0] },
    { id: 'sp2', name: 'Sponsor Beta', logoUrl: images.sponsors[1] },
    { id: 'sp3', name: 'Sponsor Gamma', logoUrl: images.sponsors[2] },
    { id: 'sp4', name: 'Sponsor Delta', logoUrl: images.sponsors[3] },
    { id: 'sp5', name: 'Sponsor Epsilon', logoUrl: images.sponsors[4] },
  ];

  const displayedSponsors = organizerSponsors.length > 0 ? organizerSponsors : sampleSponsors;

  // Dynamic Schedule (uses saved database sessions when present, falls back to 4-day starter)
  const defaultDayTabs = [
    { key: 'day1', id: 'day1', label: 'Day 1', date: customConfig.day1Date || theme.day1Date || 'Jul 19, 2026', desc: 'Opening' },
    { key: 'day2', id: 'day2', label: 'Day 2', date: customConfig.day2Date || theme.day2Date || 'Jul 20, 2026', desc: 'Keynotes' },
    { key: 'day3', id: 'day3', label: 'Day 3', date: customConfig.day3Date || theme.day3Date || 'Jul 21, 2026', desc: 'Workshops' },
    { key: 'day4', id: 'day4', label: 'Day 4', date: customConfig.day4Date || theme.day4Date || 'Jul 22, 2026', desc: 'Closing' },
  ];
  const { isCustom: hasCustomSchedule, dayTabs, scheduleMap } = buildDynamicSchedule(
    site,
    DEFAULT_4DAY_SCHEDULE,
    defaultDayTabs
  );
  const resolvedDay = scheduleMap[activeDay] ? activeDay : (dayTabs[0]?.key || 'day1');
  const currentSchedule = scheduleMap[resolvedDay] || [];

  // Website Name (branding/navbar) vs Hero Heading (hero H1) kept independent
  const confTitle = site.name || customConfig.eventName || event.title || 'San Diego Design Conference';
  const heroHeading = theme.heroTitle || customConfig.heroTitle || confTitle;
  const confSubtitle = theme.heroSubtitle || event.tagline || 'Connect. Learn. Innovate. At the intersection of creative technology and human experience.';
  const confDates = customConfig.displayDates || theme.displayDates || '19 – 22th July 2026';
  const confVenue = event.venueName || 'San Diego Convention Center, CA';

  // About section dynamic content
  const aboutHeading = customConfig.aboutHeading || theme.aboutHeading || 'The Premier Gathering for Creative Minds & Design Leaders';
  const aboutBody = customConfig.aboutDescription || theme.aboutDescription || '{aboutBody}';
  const aboutQuote = customConfig.aboutQuote || theme.aboutQuote || '\u201cDesign creates culture. Culture shapes values. Values determine the future of human technology.\u201d';
  const aboutQuoteAuthor = customConfig.aboutQuoteAuthor || theme.aboutQuoteAuthor || '\u2014 Curators, Design Conference 2026';

  // Sponsors tagline
  const sponsorsTagline = customConfig.sponsorsTagline || theme.sponsorsTagline || '{sponsorsTagline}';

  // Footer contact
  const displayContactEmail = customConfig.contactEmail || theme.contactEmail || 'support@confera.io';
  const contactPhone = customConfig.contactPhone || theme.contactPhone || '+1 (800) 555-CONF';
  const displayContactHeading = customConfig.contactHeading || theme.contactHeading || 'Have Questions About the Conference?';
  const displayContactSubheading = customConfig.contactSubheading || theme.contactSubheading || '';
  const displayContactLocation = customConfig.contactLocation || theme.contactLocation || confVenue;

  // Feature cards dynamic content (4 cards)
  const featureCards = [
    {
      title: customConfig.feat1Title || theme.feat1Title || 'Visionary Speakers',
      desc: customConfig.feat1Desc || theme.feat1Desc || 'Learn directly from design vice presidents, creative directors, and industry titans shaping global brands.',
      img: images.features[0],
      badge: 'Inspire'
    },
    {
      title: customConfig.feat2Title || theme.feat2Title || 'Worldwide Events',
      desc: customConfig.feat2Desc || theme.feat2Desc || 'Connect with an elite international network of creative professionals representing over 50 countries.',
      img: images.features[1],
      badge: 'Network'
    },
    {
      title: customConfig.feat3Title || theme.feat3Title || 'Level-up Your Skills',
      desc: customConfig.feat3Desc || theme.feat3Desc || 'Deep-dive masterclasses covering modern design systems, spatial computing, AI tools, and UX leadership.',
      img: images.features[2],
      badge: 'Mastery'
    },
    {
      title: customConfig.feat4Title || theme.feat4Title || 'Find Your Tribe',
      desc: customConfig.feat4Desc || theme.feat4Desc || 'Curated breakfasts, evening mixers, and community roundtables built for lifelong professional alliances.',
      img: images.features[3],
      badge: 'Belong'
    },
  ];

  // Parse comma-separated tier perks string into array
  const parseTierPerks = (perks: string | undefined, defaults: string[]) =>
    perks ? perks.split(',').map((s: string) => s.trim()).filter(Boolean) : defaults;

  // Statistics
  const stats = [
    { val: customConfig.stat1Val || '2,500+', label: customConfig.stat1Label || 'Attendees' },
    { val: customConfig.stat2Val || '40+', label: customConfig.stat2Label || 'Visionary Speakers' },
    { val: customConfig.stat3Val || '48', label: customConfig.stat3Label || 'Keynote Sessions' },
    { val: customConfig.stat4Val || '16', label: customConfig.stat4Label || 'Master Workshops' },
  ];

  // Primary brand accent color
  const primaryColor = theme.primaryColor || '#6366f1';

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#101114] font-sans antialiased selection:bg-indigo-500 selection:text-white">

      {/* =================================================================== */}
      {/* A. HEADER / NAVIGATION                                              */}
      {/* =================================================================== */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 transition-transform duration-300 ease-in-out ${
          navbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo / Brand Name */}
          <a href="#home" className="flex items-center space-x-3 group">
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={confTitle} className="h-9 max-w-[140px] object-contain rounded-lg" />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white text-base shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-extrabold text-base tracking-tight text-slate-900 leading-tight">
                {site.name || confTitle || 'Grand Design'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                Conference 2026
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600">
            <a href="#home" className="hover:text-indigo-600 transition">Home</a>
            <a href="#about" className="hover:text-indigo-600 transition">About</a>
            <a href="#schedules" className="hover:text-indigo-600 transition">Schedules</a>
            <a href="#speakers" className="hover:text-indigo-600 transition">Speakers</a>
            <a href="#sponsors" className="hover:text-indigo-600 transition">Sponsors</a>
            <a href="#contact" className="hover:text-indigo-600 transition">Contact</a>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-indigo-600 hover:text-indigo-700 transition">Find My Ticket</Link>
          </nav>

          {/* Header Action Button */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => setRegModalOpen(true)}
              style={{ backgroundColor: primaryColor }}
              className="px-6 py-2.5 rounded-full text-white text-xs font-extrabold tracking-wide uppercase shadow-lg shadow-indigo-500/25 hover:opacity-95 hover:shadow-xl transition transform active:scale-95"
            >
              {theme.heroCtaText || 'Get Tickets'}
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-6 py-5 space-y-4 shadow-xl animate-fadeIn">
            <nav className="flex flex-col space-y-3 text-sm font-semibold text-slate-700">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">Home</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">About</a>
              <a href="#schedules" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">Schedules</a>
              <a href="#speakers" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">Speakers</a>
              <a href="#sponsors" onClick={() => setMobileMenuOpen(false)} className="hover:text-indigo-600 py-1">Sponsors</a>
              <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} onClick={() => setMobileMenuOpen(false)} className="text-indigo-600 hover:text-indigo-700 py-1">Find My Ticket</Link>
            </nav>
            <button
              onClick={() => { setMobileMenuOpen(false); setRegModalOpen(true); }}
              style={{ backgroundColor: primaryColor }}
              className="w-full py-3 rounded-full text-white text-xs font-extrabold tracking-wider uppercase shadow-md"
            >
              {theme.heroCtaText || 'Get Tickets'}
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* B. HERO SECTION (Creative Design Conference Style)                  */}
      {/* =================================================================== */}
      <section
        id="home"
        className="relative min-h-[640px] md:min-h-[720px] flex items-center justify-center text-white overflow-hidden"
      >
        {/* Background Image with Dark Elegant Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={images.heroBg}
            alt="Design Conference Background"
            className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/75 to-black/60 backdrop-blur-[1px]" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/30 to-black/80" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center flex flex-col items-center">
          {/* Decorative Tag / Badge */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-xs font-extrabold uppercase tracking-widest text-indigo-200 mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>{confDates} • Annual Design Gathering</span>
          </div>

          {/* Large Hero Heading */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white max-w-4xl drop-shadow-sm break-words">
            {heroHeading}
          </h1>

          {/* Hero Subtitle */}
          <p className="mt-6 text-base sm:text-xl text-white/85 max-w-2xl mx-auto font-normal leading-relaxed drop-shadow-sm">
            {confSubtitle}
          </p>

          {/* Date & Location Information Pills */}
          <div className="mt-8 flex flex-wrap justify-center items-center gap-4 text-xs sm:text-sm font-semibold">
            <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-black/40 border border-white/20 backdrop-blur-md">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>{confDates}</span>
            </div>
            <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-black/40 border border-white/20 backdrop-blur-md">
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span>{confVenue}</span>
            </div>
          </div>

          {/* Live Event Countdown */}
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/20 backdrop-blur-md max-w-md w-full shadow-xl">
            {timeLeft.status === 'LIVE' ? (
              <div className="py-2 text-center">
                <span className="inline-flex items-center space-x-2 text-sm sm:text-base font-black uppercase tracking-widest text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Event Is Live</span>
                </span>
              </div>
            ) : timeLeft.status === 'ENDED' ? (
              <div className="py-2 text-center">
                <span className="text-sm sm:text-base font-black uppercase tracking-widest text-slate-300">
                  Event Has Ended
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                <div className="p-2 sm:p-3 rounded-xl bg-white/10 border border-white/10">
                  <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                    {String(timeLeft.days).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-300">Days</span>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-white/10 border border-white/10">
                  <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-300">Hours</span>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-white/10 border border-white/10">
                  <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-300">Mins</span>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-white/10 border border-white/10">
                  <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-300">Secs</span>
                </div>
              </div>
            )}
          </div>

          {/* Prominent CTA Button */}
          <div className="mt-10 flex flex-wrap justify-center items-center gap-4">
            <button
              onClick={() => setRegModalOpen(true)}
              style={{ backgroundColor: primaryColor }}
              className="inline-flex items-center space-x-2 px-8 py-4 rounded-full font-extrabold text-xs sm:text-sm uppercase tracking-wider text-white shadow-2xl shadow-indigo-500/40 hover:opacity-95 hover:scale-105 active:scale-95 transition-all"
            >
              <span>{theme.heroCtaText || 'Claim Your Pass'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#schedules"
              className="px-7 py-4 rounded-full font-bold text-xs sm:text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md transition"
            >
              View Full Schedule
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* C. CONFERENCE STATISTICS                                            */}
      {/* =================================================================== */}
      <section className="bg-slate-900 text-white py-14 px-6 border-y border-slate-800">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          {stats.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center p-4 rounded-2xl bg-slate-800/40 border border-slate-700/50">
              <span className="text-3xl sm:text-5xl font-black text-indigo-400 tracking-tight">
                {item.val}
              </span>
              <span className="mt-2 text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-300">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* D. INTRODUCTION SECTION                                             */}
      {/* =================================================================== */}
      <section id="about" className="py-24 px-6 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3]">
              <img
                src={images.introImg}
                alt="Conference Masterclass"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Floating Highlight Card */}
            <div className="absolute -bottom-6 -right-4 sm:right-6 bg-white p-5 rounded-2xl shadow-xl border border-slate-100 max-w-xs hidden sm:block">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-900">Global Recognition</div>
                  <div className="text-xs text-slate-500">World-class design standards</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Copy & Highlight Quote */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              <span>About The Conference</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              The Premier Gathering for Creative Minds & Design Leaders
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {aboutBody}
            </p>

            {/* Quote Callout */}
            <div className="p-5 rounded-2xl bg-white border-l-4 border-indigo-600 shadow-sm space-y-2">
              <p className="italic text-sm font-medium text-slate-800 leading-relaxed">
                {aboutQuote}
              </p>
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                {aboutQuoteAuthor}
              </div>
            </div>

            <div>
              <button
                onClick={() => setRegModalOpen(true)}
                style={{ backgroundColor: primaryColor }}
                className="px-6 py-3 rounded-full text-white text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition"
              >
                Register For This Experience &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* E. WHAT YOU WILL GET SECTION (4 Feature Cards)                      */}
      {/* =================================================================== */}
      <section className="py-24 px-6 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3.5 py-1 rounded-full">
              Experience & Value
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              What You Will Get
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Carefully engineered to elevate your strategic thinking, refine your technical craft, and expand your professional orbit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featureCards.map((card, i) => (
              <div
                key={i}
                className="group p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:border-indigo-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-white p-2.5 border border-slate-200 shadow-sm flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <img src={card.img} alt={card.title} className="w-full h-full object-contain" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600">
                    {card.badge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <span>Learn more</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* F. TRUSTED ORGANIZATIONS / SPONSORS                                 */}
      {/* =================================================================== */}
      <section id="sponsors" className="py-16 px-6 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto space-y-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            {sponsorsTagline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-80 grayscale hover:grayscale-0 transition-all duration-300">
            {displayedSponsors.map((sp: any) => (
              <div key={sp.id} className="h-10 sm:h-12 flex items-center justify-center p-1">
                <img src={sp.logoUrl} alt={sp.name} className="max-h-full max-w-[130px] object-contain" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* G. CONFERENCE SCHEDULE (Interactive 4-Day Timeline)                 */}
      {/* =================================================================== */}
      <section id="schedules" className="py-24 px-6 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                {hasCustomSchedule ? `${dayTabs.length}-Day Program` : '4-Day Program'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
                Event Schedules
              </h2>
            </div>
            <button
              onClick={handleToggleExpandAll}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition self-start sm:self-auto"
            >
              <span>{expandAll ? 'Collapse All' : 'Expand All'}</span>
              {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Interactive Day Tabs */}
          <div className="flex space-x-2 border-b border-slate-200 overflow-x-auto pb-1 scrollbar-none">
            {dayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveDay(tab.key as any);
                  setExpandedSessionIds({});
                  setExpandAll(false);
                }}
                className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition flex flex-col items-center min-w-[120px] ${
                  resolvedDay === tab.key
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] font-normal opacity-80">{tab.date}</span>
              </button>
            ))}
          </div>

          {/* Session Timeline Items */}
          <div className="space-y-4">
            {currentSchedule.map((session: any) => {
              const isExpanded = expandAll || Boolean(expandedSessionIds[session.id]);
              return (
                <div
                  key={session.id}
                  className={`rounded-2xl border transition-all ${
                    session.isBreak
                      ? 'bg-amber-50/40 border-amber-200/60'
                      : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div
                    onClick={() => toggleSession(session.id)}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    {/* Time & Title */}
                    <div className="flex items-start sm:items-center space-x-4">
                      <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{session.time}</span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          {session.isBreak ? (
                            session.type === 'coffee' ? (
                              <Coffee className="w-4 h-4 text-amber-600 shrink-0" />
                            ) : session.type === 'party' ? (
                              <PartyPopper className="w-4 h-4 text-purple-600 shrink-0" />
                            ) : (
                              <Utensils className="w-4 h-4 text-emerald-600 shrink-0" />
                            )
                          ) : null}
                          <h4 className="text-base font-bold text-slate-900">
                            {session.title}
                          </h4>
                        </div>
                        {session.speaker && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            By <strong className="text-slate-800">{session.speaker}</strong>{session.role ? ` • ${session.role}` : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metadata Badges & Toggle Arrow */}
                    <div className="flex items-center space-x-3 self-end sm:self-auto shrink-0">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                        {session.venue}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                        {session.category}
                      </span>
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Description Details */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
                      <p className="leading-relaxed">{session.description}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* H. SPEAKERS SECTION (Grid Showcase)                                 */}
      {/* =================================================================== */}
      <section id="speakers" className="py-24 px-6 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-950/70 border border-indigo-500/30 px-3.5 py-1 rounded-full">
              Worldclass Lineup
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Our Visionary Speakers
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Global leaders, renowned design directors, and creative visionaries sharing actionable insights.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedSpeakers.map((sp: any) => (
              <div
                key={sp.id}
                className="group relative rounded-3xl overflow-hidden bg-slate-800 border border-slate-700/60 p-4 flex flex-col items-center text-center hover:border-indigo-500 hover:shadow-2xl transition-all duration-300"
              >
                <div className="w-36 h-36 rounded-2xl overflow-hidden mb-4 ring-2 ring-slate-700 group-hover:ring-indigo-400 transition">
                  <img
                    src={sp.avatarUrl}
                    alt={sp.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <h3 className="font-bold text-base text-white group-hover:text-indigo-300 transition">
                  {sp.name}
                </h3>
                <p className="text-xs font-semibold text-indigo-400 mt-0.5">
                  {sp.roleTitle}
                </p>
                <span className="text-[11px] text-slate-400 mt-1">
                  {sp.company}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* GALLERY / EVENT HIGHLIGHTS SECTION                                  */}
      {/* =================================================================== */}
      <section id="gallery" className="py-20 px-6 bg-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3.5 py-1 rounded-full">
              Atmosphere &amp; Highlights
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Event Highlights &amp; Gallery
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Explore keynotes, masterclasses, and executive roundtables from previous gatherings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {images.gallery.map((imgUrl: string, idx: number) => (
              <div key={idx} className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900 shadow-md border border-slate-200">
                <img
                  src={imgUrl}
                  alt={`Gallery Highlight ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* I. EARLY BIRD TICKETS SECTION                                       */}
      {/* =================================================================== */}
      <section id="tickets" className="py-24 px-6 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Promotional Banner */}
          <div
            className="rounded-3xl p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, #312e81 100%)`
            }}
          >
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-white/20 text-white">
                Limited Availability
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Early Bird Tickets Available!
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                Conference for creatives that focuses on community and unforgettable experiences. Reserve your delegate pass before early bird pricing closes.
              </p>
              <div className="pt-4">
                <button
                  onClick={() => setRegModalOpen(true)}
                  className="px-8 py-3.5 rounded-full bg-white text-slate-900 font-extrabold text-xs uppercase tracking-wider shadow-xl hover:bg-slate-100 hover:scale-105 active:scale-95 transition"
                >
                  Claim Early Bird Pass
                </button>
              </div>
            </div>
          </div>

          {/* Ticket Tier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                id: 'STANDARD',
                name: customConfig.tier1Name || 'Standard Pass',
                price: customConfig.tier1Price || '$149',
                features: parseTierPerks(customConfig.tier1Perks || theme.tier1Perks, ['Access to all 4 days', 'Keynote & Panel talks', 'Expo hall entry', 'Digital event swag'])
              },
              {
                id: 'VIP',
                name: customConfig.tier2Name || 'VIP Delegate',
                price: customConfig.tier2Price || '$299',
                featured: true,
                features: parseTierPerks(customConfig.tier2Perks || theme.tier2Perks, ['All Standard features', 'Priority front-row seating', 'VIP networking lounge', 'Speaker dinner invitation', 'Full masterclass workshop pass'])
              },
              {
                id: 'EXECUTIVE',
                name: customConfig.tier3Name || 'All-Access Executive',
                price: customConfig.tier3Price || '$499',
                features: parseTierPerks(customConfig.tier3Perks || theme.tier3Perks, ['All VIP features', '1-on-1 executive matchmaking', 'Private boardroom sessions', '5-star hotel concierge pass', 'Exclusive after-party pass'])
              },
            ].map((tier) => (
              <div
                key={tier.id}
                className={`p-6 rounded-3xl border flex flex-col justify-between ${
                  tier.featured
                    ? 'border-indigo-600 bg-indigo-50/30 shadow-xl relative'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {tier.featured && (
                  <span className="absolute -top-3 right-6 text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-600 text-white">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg">{tier.name}</h3>
                  <div className="mt-3 flex items-baseline">
                    <span className="text-4xl font-black text-slate-900">{tier.price}</span>
                    <span className="text-xs text-slate-500 ml-1.5">/ delegate</span>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-xs text-slate-600">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedTier(tier.id);
                    setRegModalOpen(true);
                  }}
                  style={{
                    backgroundColor: tier.featured ? primaryColor : undefined
                  }}
                  className={`w-full mt-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                    tier.featured
                      ? 'text-white shadow-md hover:opacity-95'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  Select {tier.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* I. CONTACT & NEWSLETTER SECTION                                    */}
      {/* =================================================================== */}
      <section id="contact" className="py-20 px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Col: Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-600">Get In Touch</span>
            <h3 className="text-2xl font-black text-slate-900 mt-1 mb-6">{displayContactHeading}</h3>
            {displayContactSubheading && <p className="text-sm text-slate-600 mb-4">{displayContactSubheading}</p>}
            {contactStatus && (
              <div className="mb-6 p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold">
                {contactStatus}
              </div>
            )}
            <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={contactFirstName}
                    onChange={(e) => setContactFirstName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Last Name</label>
                  <input
                    type="text"
                    value={contactLastName}
                    onChange={(e) => setContactLastName(e.target.value)}
                    placeholder="e.g. Morgan"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={contactPhoneInput}
                    onChange={(e) => setContactPhoneInput(e.target.value)}
                    placeholder="+92 313 5399064"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Subject</label>
                <input
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="e.g. Speaking, Sponsorship or Group Pass Inquiry"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Message</label>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can our team help you?"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={contactLoading}
                style={{ backgroundColor: primaryColor }}
                className="w-full py-3 rounded-full text-white font-extrabold text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition disabled:opacity-50"
              >
                {contactLoading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Right Col: Newsletter & Direct Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-400">Stay Ahead</span>
              <h3 className="text-xl font-bold">Subscribe to Design Digest</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Receive curated keynote transcripts, speaker announcements, early-bird ticket releases, and exclusive design workshops directly in your inbox.
              </p>
              {newsletterStatus && (
                <div className="p-3 rounded-xl bg-white/10 text-emerald-300 text-xs font-bold">
                  {newsletterStatus}
                </div>
              )}
              <form onSubmit={handleNewsletterSubmit} className="space-y-3 pt-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your design portfolio email"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  style={{ backgroundColor: primaryColor }}
                  className="w-full py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition disabled:opacity-50"
                >
                  {newsletterLoading ? 'Subscribing...' : 'Subscribe to Updates'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-3">
              <div className="font-bold text-slate-900 text-sm">Direct Contact Desk</div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{displayContactEmail}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{contactPhone}</span>
              </div>
              <div className="flex items-start space-x-2 pt-1 text-slate-500">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>{displayContactLocation}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* J. FOLLOW US & FOOTER                                               */}
      {/* =================================================================== */}
      <footer className="bg-slate-950 text-white py-16 px-6 border-t border-slate-800">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
            {/* Brand column */}
            <div className="space-y-4 md:col-span-2">
              <div className="flex items-center space-x-2.5">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={confTitle} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
                <span className="font-extrabold text-lg text-white">
                  {site.name || confTitle}
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Organized with Confera Conference Platform. Connecting creative visionaries and product leaders worldwide.
              </p>
              <div className="flex items-center space-x-3 text-slate-400 pt-2">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-600 transition">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-600 transition">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-600 transition">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center hover:text-white hover:border-slate-600 transition">
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick links */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 mb-4">Quick Navigation</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#home" className="hover:text-white transition">Home</a></li>
                <li><a href="#about" className="hover:text-white transition">About Conference</a></li>
                <li><a href="#schedules" className="hover:text-white transition">4-Day Schedules</a></li>
                <li><a href="#speakers" className="hover:text-white transition">Visionary Speakers</a></li>
                <li><a href="#tickets" className="hover:text-white transition">Early Bird Tickets</a></li>
              </ul>
            </div>

            {/* Venue & Contact */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 mb-4">Location & Contact</h4>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span>{confVenue}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>{displayContactEmail}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>{contactPhone}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <div>
              &copy; {new Date().getFullYear()} {confTitle} &bull; Powered by Confera Platform.
            </div>
            <div className="flex items-center space-x-4">
              <a href="#privacy" className="hover:text-slate-400">Privacy Policy</a>
              <span>&bull;</span>
              <a href="#terms" className="hover:text-slate-400">Terms of Service</a>
              <span>&bull;</span>
              <a href="#code-of-conduct" className="hover:text-slate-400">Code of Conduct</a>
            </div>
          </div>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION MODAL                                                  */}
      {/* =================================================================== */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-slate-900 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setRegModalOpen(false);
                setTicketSuccess(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            {ticketSuccess ? (
              (() => {
                const passData: TicketPassData = {
                  ticketCode: ticketSuccess.ticketCode,
                  ticketType: ticketSuccess.ticketType || 'STANDARD',
                  attendeeName: ticketSuccess.attendeeName,
                  attendeeEmail: ticketSuccess.attendeeEmail,
                  attendeeOrg: ticketSuccess.attendeeOrg,
                  status: ticketSuccess.status || 'CONFIRMED',
                  conferenceName: site.name || confTitle || 'Grand Design Conference',
                  eventTitle: event.title || confTitle || 'Grand Design Conference',
                  logoUrl: theme.logoUrl,
                  dateStr: confDates,
                  timeStr: '09:00 AM – 06:00 PM',
                  venueStr: confVenue,
                  addressStr: event.venueAddress,
                };
                return (
                  <div className="text-center space-y-4 py-2">
                    <PrintableTicketContainer ticket={passData} />
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">Registration Confirmed!</h3>
                    <p className="text-xs text-slate-600">
                      Download, save, or print your official pass below. You can retrieve it anytime via{' '}
                      <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-indigo-600 font-bold hover:underline">
                        Find My Ticket
                      </Link>.
                    </p>
                    <TicketPassCard ref={ticketCardRef} ticket={passData} />
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                      <TicketActionButtons ticket={passData} cardRef={ticketCardRef} compact />
                      <button
                        onClick={() => {
                          setRegModalOpen(false);
                          setTicketSuccess(null);
                        }}
                        className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Instant Digital Pass
                  </span>
                  <h3 className="text-2xl font-black text-slate-900">
                    Claim Your Pass
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Select your package tier and complete delegate credentials.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pass Tier</label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="STANDARD">{customConfig.tier1Name || 'Standard Pass'} ({customConfig.tier1Price || '$149'})</option>
                    <option value="VIP">{customConfig.tier2Name || 'VIP Delegate'} ({customConfig.tier2Price || '$299'})</option>
                    <option value="EXECUTIVE">{customConfig.tier3Name || 'All-Access Executive'} ({customConfig.tier3Price || '$499'})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. jane@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Organization / Title</label>
                  <input
                    type="text"
                    value={regOrg}
                    onChange={(e) => setRegOrg(e.target.value)}
                    placeholder="e.g. Studio Vertex / Creative Director"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: primaryColor }}
                  className="w-full mt-2 py-3.5 rounded-full text-white font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition disabled:opacity-50"
                >
                  {submitting ? 'Generating Digital Pass...' : 'Confirm Registration & Issue Pass'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Conference;
