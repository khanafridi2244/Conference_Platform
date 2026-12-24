import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TicketPassCard,
  TicketPassData,
  TicketActionButtons,
  PrintableTicketContainer,
} from '../../components/tickets/TicketPassCard';
import {
  isSiteRegistrationLocked,
  RegistrationLockedNotice,
} from '../../components/tickets/RegistrationLockedNotice';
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
// SCROLL-TRIGGERED REVEAL ANIMATION (Growkin Fade-In Motion)
// =============================================================================
const GrowkinReveal: React.FC<{
  children: React.ReactNode;
  variant?: 'up' | 'left' | 'right';
  delayMs?: number;
  className?: string;
}> = ({ children, variant = 'up', delayMs = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === 'left'
      ? '-translate-x-7'
      : variant === 'right'
        ? 'translate-x-7'
        : 'translate-y-7';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-x-0 translate-y-0' : `opacity-0 ${hiddenTransform}`
      } ${className}`}
    >
      {children}
    </div>
  );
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
  } catch (e) { }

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
  const ticketCardRef = useRef<HTMLDivElement>(null);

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

  const registrationLocked = isSiteRegistrationLocked(isLivePreview, site);

  // Registration handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationLocked) {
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
  const aboutTitle = customConfig.aboutTitle || theme.aboutTitle || 'About The Conference';
  const aboutHeading = customConfig.aboutHeading || theme.aboutHeading || 'The Premier Gathering for Creative Minds & Design Leaders';
  const aboutBody = customConfig.aboutDescription || theme.aboutDescription || 'Join visionary designers, engineers, and creative directors for four days of keynotes, hands-on workshops, and unforgettable community connection.';
  const aboutQuote = customConfig.aboutQuote || theme.aboutQuote || '\u201cDesign creates culture. Culture shapes values. Values determine the future of human technology.\u201d';
  const aboutQuoteAuthor = customConfig.aboutQuoteAuthor || theme.aboutQuoteAuthor || '\u2014 Curators, Design Conference 2026';

  // Sponsors tagline
  const sponsorsTagline = customConfig.sponsorsTagline || theme.sponsorsTagline || 'Trusted by over 150 organizations in more than 50 countries';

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

  // Primary brand accent color (Growkin Lime #A6E781 default)
  const primaryColor =
    theme.primaryColor && theme.primaryColor !== '#6366f1'
      ? theme.primaryColor
      : '#A6E781';

  return (
    <div
      className="min-h-screen overflow-x-clip bg-[#033820] text-white antialiased selection:bg-[#A6E781] selection:text-black"
      style={
        {
          fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
          '--growkin-accent': primaryColor,
        } as React.CSSProperties
      }
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&display=swap');
        .growkin-display {
          font-family: 'Poppins', system-ui, -apple-system, sans-serif;
        }
        .growkin-btn {
          background-color: var(--growkin-accent, #A6E781);
          color: #000000;
          border-radius: 0px 30px 30px 16px;
          transition: background-color 0.3s linear, color 0.3s linear, transform 0.2s ease;
        }
        .growkin-btn:hover {
          background-color: #000000;
          color: #ffffff;
        }
      `}</style>

      {/* =================================================================== */}
      {/* A. HEADER / NAVIGATION (Growkin Forest Green #205234)               */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-40 bg-[#205234]/95 backdrop-blur-md border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo / Brand Name */}
          <a href="#home" className="flex items-center space-x-3 group shrink-0">
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={confTitle} className="h-9 max-w-[140px] object-contain rounded-[5px_14px_14px_14px]" />
            ) : (
              <div
                className="w-10 h-10 rounded-[5px_18px_18px_18px] flex items-center justify-center font-extrabold text-black text-base group-hover:scale-105 transition-transform shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="growkin-display font-bold text-base sm:text-lg tracking-tight text-white leading-tight">
                {site.name || confTitle || 'Grand Design'}
                <span style={{ color: primaryColor }}>.</span>
              </span>
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: primaryColor }}
              >
                Conference 2026
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7 text-[15px] font-medium text-white/90">
            <a href="#home" className="hover:text-[#A6E781] transition-colors" style={{ color: primaryColor }}>Home</a>
            <a href="#about" className="hover:text-[#A6E781] transition-colors">About</a>
            <a href="#schedules" className="hover:text-[#A6E781] transition-colors">Schedules</a>
            <a href="#speakers" className="hover:text-[#A6E781] transition-colors">Speakers</a>
            <a href="#sponsors" className="hover:text-[#A6E781] transition-colors">Sponsors</a>
            <a href="#contact" className="hover:text-[#A6E781] transition-colors">Contact</a>
            <Link
              to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
              className="font-semibold hover:opacity-80 transition-opacity"
              style={{ color: primaryColor }}
            >
              Find My Ticket
            </Link>
          </nav>

          {/* Header Action Button */}
          <div className="hidden lg:flex items-center space-x-4 shrink-0">
            <button
              onClick={() => setRegModalOpen(true)}
              className="growkin-btn inline-flex items-center gap-2 px-6 py-3 text-sm font-medium active:scale-95"
            >
              <span>{theme.heroCtaText || 'Get Tickets'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-[5px_14px_14px_14px] text-white hover:bg-white/10 transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-white/15 bg-[#033820] px-6 py-5 space-y-4">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-white/90">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1" style={{ color: primaryColor }}>Home</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#A6E781] py-1">About</a>
              <a href="#schedules" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#A6E781] py-1">Schedules</a>
              <a href="#speakers" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#A6E781] py-1">Speakers</a>
              <a href="#sponsors" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#A6E781] py-1">Sponsors</a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#A6E781] py-1">Contact</a>
              <Link
                to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
                onClick={() => setMobileMenuOpen(false)}
                className="font-semibold py-1"
                style={{ color: primaryColor }}
              >
                Find My Ticket
              </Link>
            </nav>
            <button
              onClick={() => { setMobileMenuOpen(false); setRegModalOpen(true); }}
              className="growkin-btn w-full py-3.5 text-sm font-medium flex items-center justify-center gap-2"
            >
              <span>{theme.heroCtaText || 'Get Tickets'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* B. HERO SECTION (Growkin Full-Bleed Botanical Dark Green Scrim)     */}
      {/* =================================================================== */}
      <section
        id="home"
        className="relative min-h-[680px] lg:min-h-[780px] flex items-center text-white overflow-hidden bg-[#033820]"
      >
        {/* Background Image with Deep Pine / Forest Scrim */}
        <div className="absolute inset-0 z-0">
          <img
            src={images.heroBg}
            alt="Design Conference Background"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(3, 56, 32, 0.92) 0%, rgba(32, 82, 52, 0.78) 55%, rgba(3, 56, 32, 0.92) 100%)',
            }}
          />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10">
          {/* Top Eyebrow & Venue Callout Row (Growkin Hero Signature) */}
          <GrowkinReveal variant="up">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/25">
              <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium uppercase tracking-[0.09em] text-white">
                <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                <span>{confDates}</span>
              </div>
              <div className="flex items-center gap-4 text-xs sm:text-sm text-white/90">
                <span className="hidden sm:inline-block w-14 h-px bg-white/70" />
                <span className="inline-flex items-center gap-2 font-medium">
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                  <span>{confVenue}</span>
                </span>
              </div>
            </div>
          </GrowkinReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <GrowkinReveal variant="up" delayMs={80}>
                <h1 className="growkin-display text-4xl sm:text-5xl lg:text-[64px] font-bold leading-[1.2] tracking-tight text-white break-words">
                  {heroHeading}
                </h1>
              </GrowkinReveal>

              <GrowkinReveal variant="up" delayMs={160}>
                <p className="text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed font-normal">
                  {confSubtitle}
                </p>
              </GrowkinReveal>

              <GrowkinReveal variant="up" delayMs={240}>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setRegModalOpen(true)}
                    className="growkin-btn inline-flex items-center gap-2.5 px-8 py-4 text-base font-medium active:scale-95"
                  >
                    <span>{theme.heroCtaText || 'Claim Your Pass'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#schedules"
                    className="px-7 py-4 rounded-[0px_30px_30px_16px] font-medium text-sm sm:text-base bg-white/10 hover:bg-white hover:text-black text-white border border-white/30 backdrop-blur-sm transition-all duration-300"
                  >
                    View Full Schedule
                  </a>
                </div>
              </GrowkinReveal>
            </div>

            {/* Live Event Countdown Card */}
            <GrowkinReveal variant="right" delayMs={200} className="lg:col-span-4">
              <div className="p-6 rounded-[5px_36px_36px_36px] bg-[#205234]/90 border border-white/20 backdrop-blur-md">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-4" style={{ color: primaryColor }}>
                  Event Countdown
                </div>
                {timeLeft.status === 'LIVE' ? (
                  <div className="py-4 text-center">
                    <span className="inline-flex items-center space-x-2 text-base font-bold uppercase tracking-widest text-[#A6E781]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#A6E781] animate-pulse" />
                      <span>Event Is Live</span>
                    </span>
                  </div>
                ) : timeLeft.status === 'ENDED' ? (
                  <div className="py-4 text-center">
                    <span className="text-base font-bold uppercase tracking-widest text-white/75">
                      Event Has Ended
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5 text-center">
                    {[
                      { val: timeLeft.days, label: 'Days' },
                      { val: timeLeft.hours, label: 'Hours' },
                      { val: timeLeft.minutes, label: 'Mins' },
                      { val: timeLeft.seconds, label: 'Secs' },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="p-3 rounded-[5px_18px_18px_18px] bg-[#033820] border border-white/10"
                      >
                        <span className="block text-2xl sm:text-3xl font-semibold text-white">
                          {String(unit.val).padStart(2, '0')}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider mt-1 block" style={{ color: primaryColor }}>
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </GrowkinReveal>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* C. CONFERENCE STATISTICS (Growkin #033820 + 4 White Leaf Cards)     */}
      {/* =================================================================== */}
      <section className="bg-[#033820] py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {stats.map((item, idx) => (
            <GrowkinReveal key={idx} variant="up" delayMs={idx * 80}>
              <div className="bg-white text-[#033820] p-6 sm:p-8 rounded-[5px_36px_36px_36px] text-center h-full flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-5xl font-medium tracking-tight text-[#033820]">
                  {item.val}
                </span>
                <span className="mt-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-[#205234]">
                  {item.label}
                </span>
              </div>
            </GrowkinReveal>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* D. INTRODUCTION SECTION (Growkin #205234 + Leaf Image + Emerald)    */}
      {/* =================================================================== */}
      <section id="about" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#205234] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Visual Showcase */}
          <GrowkinReveal variant="left" className="lg:col-span-6 relative">
            <div className="relative rounded-[5px_36px_36px_36px] overflow-hidden border border-white/15 aspect-[4/3]">
              <img
                src={images.introImg}
                alt="Conference Masterclass"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            {/* Floating White Stat / Highlight Card (Growkin Signature) */}
            <div className="hidden sm:block absolute -top-5 -left-4 sm:left-4 bg-white text-[#033820] p-5 rounded-[5px_28px_28px_28px] max-w-[240px]">
              <div className="flex items-center space-x-3">
                <div className="w-11 h-11 rounded-[5px_16px_16px_16px] bg-[#007643] text-[#A6E781] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-[#033820]">Global Recognition</div>
                  <div className="text-xs text-[#205234]">World-class design standards</div>
                </div>
              </div>
            </div>
          </GrowkinReveal>

          {/* Right Column: Copy & Emerald Mission/Quote Callout */}
          <GrowkinReveal variant="right" className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.09em]" style={{ color: primaryColor }}>
              <Sparkles className="w-4 h-4" />
              <span>{aboutTitle}</span>
            </div>

            <h2 className="growkin-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.2]">
              {aboutHeading}
            </h2>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed">
              {aboutBody}
            </p>

            {/* Emerald Quote Callout (Growkin Mission Pill Style) */}
            <div className="p-6 rounded-[5px_24px_24px_24px] bg-[#007643] text-white space-y-2">
              <p className="italic text-sm sm:text-base font-medium text-white leading-relaxed">
                {aboutQuote}
              </p>
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: primaryColor }}>
                {aboutQuoteAuthor}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setRegModalOpen(true)}
                className="growkin-btn inline-flex items-center gap-2 px-7 py-3.5 text-sm sm:text-base font-medium"
              >
                <span>Register For This Experience</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </GrowkinReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* E. WHAT YOU WILL GET SECTION (Growkin #033820 + 4 Feature Cards)    */}
      {/* =================================================================== */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#033820] text-white">
        <div className="max-w-7xl mx-auto space-y-14">
          <GrowkinReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.09em]" style={{ color: primaryColor }}>
              <Sparkles className="w-4 h-4" />
              <span>Experience &amp; Value</span>
            </span>
            <h2 className="growkin-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="font-normal">What You</span> Will Get
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Carefully engineered to elevate your strategic thinking, refine your technical craft, and expand your professional orbit.
            </p>
          </GrowkinReveal>

          <div className="border-t pt-12" style={{ borderColor: `${primaryColor}55` }}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featureCards.map((card, i) => (
                <GrowkinReveal key={i} variant="up" delayMs={i * 90}>
                  <div className="group p-7 rounded-[5px_36px_36px_36px] bg-[#205234] border border-white/10 hover:border-[#A6E781]/60 transition-all duration-300 flex flex-col justify-between h-full">
                    <div>
                      <div className="w-14 h-14 rounded-[5px_20px_20px_20px] bg-[#007643] p-2.5 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                        <img src={card.img} alt={card.title} className="w-full h-full object-contain" />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: primaryColor }}>
                        {card.badge}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1.5 mb-2.5">
                        {card.title}
                      </h3>
                      <p className="text-sm text-white/80 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                    <button
                      onClick={() => setRegModalOpen(true)}
                      className="mt-6 pt-4 border-t border-white/15 flex items-center text-xs font-semibold uppercase tracking-wider group-hover:translate-x-1 transition-transform text-left"
                      style={{ color: primaryColor }}
                    >
                      <span>Learn more</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </button>
                  </div>
                </GrowkinReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* F. TRUSTED ORGANIZATIONS / SPONSORS (Growkin #205234)               */}
      {/* =================================================================== */}
      <section id="sponsors" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#205234] border-y border-white/10">
        <div className="max-w-7xl mx-auto space-y-10 text-center">
          <GrowkinReveal variant="up">
            <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.1em]" style={{ color: primaryColor }}>
              {sponsorsTagline}
            </p>
          </GrowkinReveal>
          <GrowkinReveal variant="up" delayMs={80}>
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
              {displayedSponsors.map((sp: any) => (
                <div
                  key={sp.id}
                  className="h-16 px-6 rounded-[5px_24px_24px_24px] bg-white flex items-center justify-center opacity-95 hover:opacity-100 transition-opacity"
                >
                  <img src={sp.logoUrl} alt={sp.name} className="max-h-9 max-w-[130px] object-contain" />
                </div>
              ))}
            </div>
          </GrowkinReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* G. CONFERENCE SCHEDULE (Growkin #033820 + Interactive 4-Day Tabs)   */}
      {/* =================================================================== */}
      <section id="schedules" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#033820] text-white">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Header */}
          <GrowkinReveal variant="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: `${primaryColor}55` }}>
              <div>
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.09em]" style={{ color: primaryColor }}>
                  <Clock className="w-4 h-4" />
                  <span>{hasCustomSchedule ? `${dayTabs.length}-Day Program` : '4-Day Program'}</span>
                </span>
                <h2 className="growkin-display text-3xl sm:text-5xl font-bold text-white tracking-tight mt-2">
                  <span className="font-normal">Event</span> Schedules
                </h2>
              </div>
              <button
                onClick={handleToggleExpandAll}
                className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-[0px_20px_20px_12px] border border-white/25 text-xs font-semibold text-white hover:bg-white hover:text-black transition self-start sm:self-auto"
              >
                <span>{expandAll ? 'Collapse All' : 'Expand All'}</span>
                {expandAll ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </GrowkinReveal>

          {/* Interactive Day Tabs */}
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-none">
            {dayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveDay(tab.key as any);
                  setExpandedSessionIds({});
                  setExpandAll(false);
                }}
                style={resolvedDay === tab.key ? { backgroundColor: primaryColor, color: '#000000' } : undefined}
                className={`px-6 py-3.5 rounded-[5px_24px_24px_24px] text-xs sm:text-sm font-semibold transition flex flex-col items-center min-w-[130px] ${
                  resolvedDay === tab.key
                    ? 'shadow-md'
                    : 'bg-[#205234] text-white/85 hover:bg-[#007643]'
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
                  className={`rounded-[5px_28px_28px_28px] border transition-all ${
                    session.isBreak
                      ? 'bg-[#007643]/60 border-[#A6E781]/30'
                      : 'bg-[#205234] border-white/10 hover:border-[#A6E781]/50'
                  }`}
                >
                  <div
                    onClick={() => toggleSession(session.id)}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    {/* Time & Title */}
                    <div className="flex items-start sm:items-center space-x-4">
                      <div
                        className="flex items-center space-x-1.5 text-xs font-semibold bg-[#007643] px-3.5 py-2 rounded-[5px_16px_16px_16px] shrink-0"
                        style={{ color: primaryColor }}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{session.time}</span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          {session.isBreak ? (
                            session.type === 'coffee' ? (
                              <Coffee className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                            ) : session.type === 'party' ? (
                              <PartyPopper className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                            ) : (
                              <Utensils className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                            )
                          ) : null}
                          <h4 className="text-base sm:text-lg font-bold text-white">
                            {session.title}
                          </h4>
                        </div>
                        {session.speaker && (
                          <div className="text-xs text-white/75 mt-1">
                            By <strong className="text-white">{session.speaker}</strong>{session.role ? ` • ${session.role}` : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metadata Badges & Toggle Arrow */}
                    <div className="flex items-center space-x-2.5 self-end sm:self-auto shrink-0">
                      <span className="text-[10px] font-semibold uppercase px-3 py-1 rounded-full bg-[#033820] text-white/85 border border-white/15">
                        {session.venue}
                      </span>
                      <span
                        className="text-[10px] font-semibold uppercase px-3 py-1 rounded-full bg-[#007643]"
                        style={{ color: primaryColor }}
                      >
                        {session.category}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Description Details */}
                  {isExpanded && (
                    <div className="px-6 pb-6 pt-3 text-xs sm:text-sm text-white/80 border-t border-white/10 bg-[#033820]/40 rounded-b-[36px]">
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
      {/* H. SPEAKERS SECTION (Growkin #205234 + #033820 Leaf Cards)          */}
      {/* =================================================================== */}
      <section id="speakers" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#205234] text-white">
        <div className="max-w-7xl mx-auto space-y-14">
          <GrowkinReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.09em]" style={{ color: primaryColor }}>
              <Users className="w-4 h-4" />
              <span>Worldclass Lineup</span>
            </span>
            <h2 className="growkin-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="font-normal">Our Visionary</span> Speakers
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Global leaders, renowned design directors, and creative visionaries sharing actionable insights.
            </p>
          </GrowkinReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedSpeakers.map((sp: any, idx: number) => (
              <GrowkinReveal key={sp.id} variant="up" delayMs={idx * 70}>
                <div className="group rounded-[5px_36px_36px_36px] overflow-hidden bg-[#033820] border border-white/10 p-6 flex flex-col items-center text-center hover:border-[#A6E781]/60 transition-all duration-300 h-full">
                  <div className="w-36 h-36 rounded-[5px_28px_28px_28px] overflow-hidden mb-5 ring-2 ring-[#007643] group-hover:ring-[#A6E781] transition">
                    <img
                      src={sp.avatarUrl}
                      alt={sp.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="font-bold text-lg text-white group-hover:text-[#A6E781] transition">
                    {sp.name}
                  </h3>
                  <p className="text-xs font-semibold mt-1" style={{ color: primaryColor }}>
                    {sp.roleTitle}
                  </p>
                  <span className="text-xs text-white/70 mt-1">
                    {sp.company}
                  </span>
                </div>
              </GrowkinReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* GALLERY / EVENT HIGHLIGHTS (Growkin #033820 Bento Leaf Grid)       */}
      {/* =================================================================== */}
      <section id="gallery" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#033820] text-white">
        <div className="max-w-7xl mx-auto space-y-12">
          <GrowkinReveal variant="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.09em]" style={{ color: primaryColor }}>
                <BookOpen className="w-4 h-4" />
                <span>Atmosphere &amp; Highlights</span>
              </span>
              <h2 className="growkin-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                <span className="font-normal">Event Highlights</span> &amp; Gallery
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Explore keynotes, masterclasses, and executive roundtables from previous gatherings.
              </p>
            </div>
            <button
              onClick={() => setRegModalOpen(true)}
              className="growkin-btn inline-flex items-center gap-2 px-6 py-3 text-sm font-medium self-start sm:self-auto"
            >
              <span>Explore More</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </GrowkinReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {images.gallery.map((imgUrl: string, idx: number) => (
              <GrowkinReveal key={idx} variant="up" delayMs={idx * 80}>
                <div className="group relative rounded-[5px_36px_36px_36px] overflow-hidden aspect-[4/3] bg-[#205234] border border-white/10">
                  <img
                    src={imgUrl}
                    alt={`Gallery Highlight ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </GrowkinReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* I. EARLY BIRD TICKETS SECTION (Growkin #205234 + #033820 Cards)     */}
      {/* =================================================================== */}
      <section id="tickets" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#205234] text-white">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Promotional Banner (Emerald #007643) */}
          <GrowkinReveal variant="up">
            <div className="rounded-[5px_36px_36px_36px] p-8 sm:p-12 bg-[#007643] border border-[#A6E781]/30 text-white text-center relative overflow-hidden">
              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <span
                  className="text-xs font-semibold uppercase tracking-[0.12em] px-4 py-1.5 rounded-full bg-[#033820] inline-block"
                  style={{ color: primaryColor }}
                >
                  Limited Availability
                </span>
                <h2 className="growkin-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                  <span className="font-normal">Early Bird</span> Tickets Available!
                </h2>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  Conference for creatives that focuses on community and unforgettable experiences. Reserve your delegate pass before early bird pricing closes.
                </p>
                <div className="pt-3">
                  <button
                    onClick={() => setRegModalOpen(true)}
                    className="growkin-btn inline-flex items-center gap-2 px-8 py-3.5 text-sm font-medium"
                  >
                    <Ticket className="w-4 h-4" />
                    <span>Claim Early Bird Pass</span>
                  </button>
                </div>
              </div>
            </div>
          </GrowkinReveal>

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
            ].map((tier, idx) => (
              <GrowkinReveal key={tier.id} variant="up" delayMs={idx * 90}>
                <div
                  className={`p-7 sm:p-8 rounded-[5px_36px_36px_36px] border flex flex-col justify-between h-full relative ${
                    tier.featured
                      ? 'border-[#A6E781] bg-[#033820]'
                      : 'border-white/15 bg-[#033820]/85 hover:border-white/35'
                  }`}
                >
                  {tier.featured && (
                    <span
                      className="absolute -top-3 right-8 text-[10px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full text-black"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h3 className="font-bold text-white text-xl">{tier.name}</h3>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-4xl sm:text-5xl font-medium text-white">{tier.price}</span>
                      <span className="text-xs text-white/65 ml-2">/ delegate</span>
                    </div>
                    <ul className="mt-6 space-y-3 text-xs sm:text-sm text-white/85 border-t border-white/10 pt-6">
                      {tier.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start space-x-2.5">
                          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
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
                    className={`w-full mt-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider transition ${
                      tier.featured
                        ? 'growkin-btn'
                        : 'rounded-[0px_30px_30px_16px] bg-[#007643] text-white hover:bg-[#A6E781] hover:text-black'
                    }`}
                  >
                    Select {tier.name}
                  </button>
                </div>
              </GrowkinReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* J. CONTACT & NEWSLETTER SECTION (Growkin #033820)                   */}
      {/* =================================================================== */}
      <section id="contact" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#033820] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Col: Contact Form */}
          <GrowkinReveal variant="left" className="lg:col-span-7 bg-[#205234] p-7 sm:p-10 rounded-[5px_36px_36px_36px] border border-white/10">
            <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: primaryColor }}>
              Get In Touch
            </span>
            <h3 className="growkin-display text-2xl sm:text-3xl font-bold text-white mt-1.5 mb-4">
              {displayContactHeading}
            </h3>
            {displayContactSubheading && (
              <p className="text-sm text-white/80 mb-6">{displayContactSubheading}</p>
            )}
            {contactStatus && (
              <div className="mb-6 p-4 rounded-[5px_18px_18px_18px] bg-[#007643] text-white text-xs font-semibold">
                {contactStatus}
              </div>
            )}
            <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">First Name *</label>
                  <input
                    type="text"
                    required
                    value={contactFirstName}
                    onChange={(e) => setContactFirstName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={contactLastName}
                    onChange={(e) => setContactLastName(e.target.value)}
                    placeholder="e.g. Morgan"
                    className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={contactPhoneInput}
                    onChange={(e) => setContactPhoneInput(e.target.value)}
                    placeholder="+92 313 5399064"
                    className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">Subject</label>
                <input
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="e.g. Speaking, Sponsorship or Group Pass Inquiry"
                  className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 uppercase mb-1.5">Message</label>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can our team help you?"
                  className="w-full px-4 py-3 rounded-[5px_18px_18px_18px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#A6E781] resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={contactLoading}
                className="growkin-btn w-full py-3.5 text-sm font-semibold uppercase tracking-wider disabled:opacity-50"
              >
                {contactLoading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </GrowkinReveal>

          {/* Right Col: Newsletter & Direct Details */}
          <GrowkinReveal variant="right" className="lg:col-span-5 space-y-6">
            <div className="bg-[#007643] text-white p-8 rounded-[5px_36px_36px_36px] space-y-4">
              <span className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: primaryColor }}>
                Stay Ahead
              </span>
              <h3 className="growkin-display text-2xl font-bold">Subscribe to Design Digest</h3>
              <p className="text-sm text-white/85 leading-relaxed">
                Receive curated keynote transcripts, speaker announcements, early-bird ticket releases, and exclusive design workshops directly in your inbox.
              </p>
              {newsletterStatus && (
                <div className="p-3 rounded-[5px_14px_14px_14px] bg-[#033820] text-[#A6E781] text-xs font-semibold">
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
                  className="w-full px-5 py-3.5 rounded-[0px_8px_8px_36px] bg-white text-sm text-[#033820] placeholder-[#777777] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="w-full py-3.5 rounded-[36px] bg-[#A6E781] hover:bg-black text-black hover:text-white font-semibold text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  {newsletterLoading ? 'Subscribing...' : 'Sign Up'}
                </button>
              </form>
            </div>

            <div className="bg-[#205234] p-7 rounded-[5px_36px_36px_36px] border border-white/10 text-sm text-white/85 space-y-3.5">
              <div className="font-bold text-white text-base">Direct Contact Desk</div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                <span>{displayContactEmail}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                <span>{contactPhone}</span>
              </div>
              <div className="flex items-start space-x-3 pt-1">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                <span>{displayContactLocation}</span>
              </div>
            </div>
          </GrowkinReveal>
        </div>
      </section>

      {/* =================================================================== */}
      {/* K. FOOTER (Growkin Forest Green #205234)                            */}
      {/* =================================================================== */}
      <footer className="bg-[#205234] text-white py-16 px-4 sm:px-6 lg:px-8 border-t border-white/15">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/40">
            {/* Brand column */}
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center space-x-3">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={confTitle} className="h-9 max-w-[140px] object-contain rounded-[5px_14px_14px_14px]" />
                ) : (
                  <div
                    className="w-9 h-9 rounded-[5px_16px_16px_16px] flex items-center justify-center font-bold text-black text-sm shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
                <span className="growkin-display font-bold text-lg text-white">
                  {site.name || confTitle}
                  <span style={{ color: primaryColor }}>.</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-white/75 max-w-sm leading-relaxed">
                Organized with Confera Conference Platform. Connecting creative visionaries and product leaders worldwide.
              </p>
              <div className="flex items-center space-x-3 text-white/80 pt-2">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#033820] border border-white/15 flex items-center justify-center hover:bg-[#A6E781] hover:text-black transition">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#033820] border border-white/15 flex items-center justify-center hover:bg-[#A6E781] hover:text-black transition">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#033820] border border-white/15 flex items-center justify-center hover:bg-[#A6E781] hover:text-black transition">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#033820] border border-white/15 flex items-center justify-center hover:bg-[#A6E781] hover:text-black transition">
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick links */}
            <div className="md:col-span-3">
              <h4 className="font-bold text-xs uppercase tracking-wider mb-4" style={{ color: primaryColor }}>
                Quick Navigation
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-white/80">
                <li><a href="#home" className="hover:text-[#A6E781] transition">Home</a></li>
                <li><a href="#about" className="hover:text-[#A6E781] transition">About Conference</a></li>
                <li><a href="#schedules" className="hover:text-[#A6E781] transition">4-Day Schedules</a></li>
                <li><a href="#speakers" className="hover:text-[#A6E781] transition">Visionary Speakers</a></li>
                <li><a href="#tickets" className="hover:text-[#A6E781] transition">Early Bird Tickets</a></li>
              </ul>
            </div>

            {/* Venue & Contact */}
            <div className="md:col-span-4">
              <h4 className="font-bold text-xs uppercase tracking-wider mb-4" style={{ color: primaryColor }}>
                Location &amp; Contact
              </h4>
              <div className="space-y-3 text-xs sm:text-sm text-white/80">
                <div className="flex items-start space-x-2.5">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
                  <span>{confVenue}</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Mail className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                  <span>{displayContactEmail}</span>
                </div>
                <div className="flex items-center space-x-2.5">
                  <Phone className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                  <span>{contactPhone}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-white/75 gap-4">
            <div>
              &copy; {new Date().getFullYear()} {confTitle} &bull; Powered by Confera Platform.
            </div>
            <div className="flex items-center space-x-4">
              <a href="#privacy" className="hover:text-[#A6E781] transition">Privacy Policy</a>
              <span>&bull;</span>
              <a href="#terms" className="hover:text-[#A6E781] transition">Terms of Service</a>
              <span>&bull;</span>
              <a href="#code-of-conduct" className="hover:text-[#A6E781] transition">Code of Conduct</a>
            </div>
          </div>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION MODAL                                                  */}
      {/* =================================================================== */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[5px_36px_36px_36px] max-w-md w-full p-6 sm:p-8 text-[#033820] shadow-2xl relative max-h-[90vh] overflow-y-auto">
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
                    <div className="w-12 h-12 rounded-full bg-[#007643]/15 text-[#007643] flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <h3 className="growkin-display text-xl sm:text-2xl font-bold text-[#033820]">Registration Confirmed!</h3>
                    <p className="text-xs text-slate-600">
                      Download, save, or print your official pass below. You can retrieve it anytime via{' '}
                      <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-[#007643] font-bold hover:underline">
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
            ) : registrationLocked ? (
              <RegistrationLockedNotice onClose={() => setRegModalOpen(false)} />
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#007643]">
                    Instant Digital Pass
                  </span>
                  <h3 className="growkin-display text-2xl font-bold text-[#033820]">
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#007643]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#007643]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#007643]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Organization / Title</label>
                  <input
                    type="text"
                    value={regOrg}
                    onChange={(e) => setRegOrg(e.target.value)}
                    placeholder="e.g. Studio Vertex / Creative Director"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#007643]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="growkin-btn w-full mt-2 py-3.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50"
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
