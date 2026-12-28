import React, { useState, useEffect, useRef } from 'react';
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
  Cpu,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Ticket,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  CheckCircle,
  Users,
  ShieldCheck,
  Cloud,
  Bot,
  Rocket,
  Code2,
  Instagram,
  Twitter,
  Linkedin,
  Mail,
  Phone,
  Compass,
  Check,
  Layers,
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';
import { mergeTemplateConfig } from '../../utils/templateConfig';

// =============================================================================
// CENTRALIZED DEFAULT IMAGES FOR TECH & INNOVATION TEMPLATE
// Stored in public/templates/tech-and-innovation/
// =============================================================================
export const DEFAULT_MUSIC_FESTIVAL_IMAGES = {
  heroBg: '/templates/tech-and-innovation/hero/photo-1581091226825-a6a2a5aee158.avif',
  heroSecondary: '/templates/tech-and-innovation/hero/photo-1581092795360-fd1ca04f0952.avif',
  introImg: '/templates/tech-and-innovation/about/photo-1498050108023-c5249f4df085.avif',
  ctaBanner: '/templates/tech-and-innovation/backgrounds/photo-1504384764586-bb4cdc1707b0.avif',
  feature1: '/templates/tech-and-innovation/backgrounds/photo-1580894908361-967195033215.avif',
  feature2: '/templates/tech-and-innovation/backgrounds/photo-1581091226033-d5c48150dbaa.avif',
  feature3: '/templates/tech-and-innovation/backgrounds/photo-1581092334651-ddf26d9a09d0.avif',
  feature4: '/templates/tech-and-innovation/backgrounds/photo-1531482615713-2afd69097998.avif',
  gallery1: '/templates/tech-and-innovation/gallery/photo-1565876427310-0695a4ff03b7.avif',
  gallery2: '/templates/tech-and-innovation/gallery/photo-1581091215367-9b6c00b3035a.avif',
  gallery3: '/templates/tech-and-innovation/gallery/photo-1605810230434-7631ac76ec81.avif',
  gallery4: '/templates/tech-and-innovation/gallery/photo-1760655487414-458e27965e89.avif',
  gallery5: '/templates/tech-and-innovation/gallery/photo-1769839272014-089cd3bbc274.avif',
  gallery6: '/templates/tech-and-innovation/gallery/photo-1771765856781-3adbac14d75b.avif',
};

// =============================================================================
// CENTRALIZED DEFAULT CONFIGURATION FOR TECH & INNOVATION TEMPLATE
// =============================================================================
export const DEFAULT_MUSIC_FESTIVAL_CONFIG = {
  festivalName: 'NEXTGEN TECH & INNOVATION 2026',
  festivalSubtitle:
    'Three Days of Applied AI, Cloud Architecture, Cybersecurity, Robotics, and Venture Innovation.',
  eventDate: '2026-09-18T09:00:00',
  displayDates: 'Sep 18 – 20, 2026',
  venue: 'Moscone West Convention Center, San Francisco CA',
  venueAddress: '800 Howard St, San Francisco, CA 94103',
  phone: '+1 (415) 555-TECH',
  email: 'hello@nextgentechsummit.io',
  primaryColor: '#3D52FF',
  secondaryColor: '#181B2C',
  heroBadge: 'GLOBAL TECH SUMMIT',
  aboutTitle: 'Shaping Tomorrow’s Digital Frontier',
  aboutSubtitle: 'ABOUT THE SUMMIT',
  aboutDescription:
    'NextGen Tech & Innovation brings together AI researchers, principal software engineers, cybersecurity leaders, robotics pioneers, and startup founders for three days of deep technical keynotes, live engineering labs, and high-impact networking.',
  check1: 'Keynotes & technical deep-dives across AI, Cloud Computing, and Cybersecurity',
  check2: '5 dedicated engineering tracks featuring live robotics and DevOps demonstrations',
  check3: 'Startup pitch arena, enterprise transformation roundtables, and founder mixers',
  sponsorsTagline: 'Backed by leading cloud, AI, cybersecurity, and venture organizations',
  contactEmail: 'hello@nextgentechsummit.io',
  contactPhone: '+1 (415) 555-TECH',

  // Ticket Tiers
  tier1Name: 'Builder Pass',
  tier1Price: '$149',
  tier1Perks:
    'Full 3-day conference access, All main-stage AI & Cloud keynotes, Expo hall & robotics demos, Digital credential & session recordings',
  tier2Name: 'Pro Engineer Pass',
  tier2Price: '$299',
  tier2Perks:
    'All Builder Pass benefits, Hands-on AI & Kubernetes labs, Priority front-row seating, Cybersecurity & CTO roundtables, Catered networking lunches',
  tier3Name: 'Executive & Founder',
  tier3Price: '$549',
  tier3Perks:
    'All Pro Engineer benefits, Private investor & founder lounge, 1-on-1 speaker office hours, VIP gala dinner invitation, Dedicated concierge check-in',

  // Stats
  stat1Val: '40+',
  stat1Label: 'Tech Speakers',
  stat2Val: '5',
  stat2Label: 'Summit Tracks',
  stat3Val: '3',
  stat3Label: 'Summit Days',
  stat4Val: '5K+',
  stat4Label: 'Builders',

  // Feature Cards (Highlights)
  features: [
    {
      num: '01',
      title: 'AI & Machine Learning',
      desc: 'Production LLM architectures, agentic workflows, multimodal inference, and responsible AI deployment.',
      icon: 'Cpu',
    },
    {
      num: '02',
      title: 'Cloud & Distributed Systems',
      desc: 'Resilient multi-region infrastructure, serverless compute, Kubernetes scaling, and edge telemetry.',
      icon: 'Cloud',
    },
    {
      num: '03',
      title: 'Cybersecurity & Zero Trust',
      desc: 'AI-driven threat detection, cloud-native defense, post-quantum cryptography, and SecOps automation.',
      icon: 'ShieldCheck',
    },
    {
      num: '04',
      title: 'Robotics & Autonomous Tech',
      desc: 'Live hardware showcases covering humanoid robotics, embodied AI, and industrial automation.',
      icon: 'Bot',
    },
    {
      num: '05',
      title: 'Software Craft & DevTools',
      desc: 'Next-generation developer platforms, high-velocity CI/CD, TypeScript/Rust ecosystems, and platform engineering.',
      icon: 'Code2',
    },
    {
      num: '06',
      title: 'Startups & Digital Transformation',
      desc: 'Founder playbooks, enterprise modernization case studies, and live venture pitch showcases.',
      icon: 'Rocket',
    },
  ],

  // Speakers / Lineup
  artists: [
    {
      id: 'elena-rostova',
      name: 'Dr. Elena Rostova',
      genre: 'AI & Machine Learning',
      stage: 'Keynote Hall A',
      bio: 'VP of AI Research pioneering reliable reasoning models, distributed training, and enterprise alignment.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1580894908361-967195033215.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
    {
      id: 'marcus-chen',
      name: 'Marcus Chen',
      genre: 'Cloud Architecture',
      stage: 'Infrastructure Stage',
      bio: 'Principal Cloud Architect leading global high-availability platforms and low-latency edge networks.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1581091226033-d5c48150dbaa.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
    {
      id: 'priya-nair',
      name: 'Priya Nair',
      genre: 'Cybersecurity',
      stage: 'Security Summit',
      bio: 'Chief Security Officer specializing in zero-trust architectures, AI threat defense, and resilient cloud ops.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1581092334651-ddf26d9a09d0.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
    {
      id: 'liam-oconnor',
      name: 'Liam O’Connor',
      genre: 'Robotics & Embodied AI',
      stage: 'Robotics Arena',
      bio: 'Head of Robotics building autonomous spatial perception and real-time sensor fusion systems.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1531482615713-2afd69097998.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
    {
      id: 'sofia-alvarez',
      name: 'Sofia Alvarez',
      genre: 'Software Engineering',
      stage: 'DevTools Track',
      bio: 'Staff Systems Engineer focused on developer productivity, Rust tooling, and distributed observability.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1534972195531-d756b9bfa9f2.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
    {
      id: 'devon-brooks',
      name: 'Devon Brooks',
      genre: 'Startups & Venture',
      stage: 'Founder Stage',
      bio: 'Managing Partner backing technical founders in applied AI, developer infrastructure, and deep tech.',
      image: '/templates/tech-and-innovation/backgrounds/photo-1607705703571-c5a8695f18f6.avif',
      socials: { twitter: '#', instagram: '#', spotify: '#' },
    },
  ],

  // Schedules (3 Days)
  schedule: {
    day1: [
      { id: 'd1-1', time: '09:00 AM', artist: 'Registration & Badge Check-In', genre: 'Welcome & Networking', stage: 'Main Atrium', isBreak: true },
      { id: 'd1-2', time: '10:00 AM', artist: 'Opening Keynote: The Next Decade of Applied AI', genre: 'Dr. Elena Rostova • AI & ML', stage: 'Keynote Hall A', isBreak: false },
      { id: 'd1-3', time: '11:30 AM', artist: 'Scaling Multi-Region Cloud Platforms', genre: 'Marcus Chen • Cloud Computing', stage: 'Infrastructure Stage', isBreak: false },
      { id: 'd1-4', time: '01:00 PM', artist: 'Executive Networking Lunch & Expo Walk', genre: 'Expo & Robotics Demo', stage: 'Innovation Hall', isBreak: true },
      { id: 'd1-5', time: '02:30 PM', artist: 'Zero-Trust Defense in the Era of Autonomous Agents', genre: 'Priya Nair • Cybersecurity', stage: 'Security Summit', isBreak: false },
      { id: 'd1-6', time: '04:15 PM', artist: 'Embodied AI & Next-Gen Robotics Showcase', genre: 'Liam O’Connor • Robotics', stage: 'Robotics Arena', isBreak: false },
    ],
    day2: [
      { id: 'd2-1', time: '09:30 AM', artist: 'High-Velocity Developer Platforms & AI Copilots', genre: 'Sofia Alvarez • Software Dev', stage: 'DevTools Track', isBreak: false },
      { id: 'd2-2', time: '11:00 AM', artist: 'Hands-On Workshop: Production RAG & Agent Workflows', genre: 'Applied AI Lab', stage: 'Workshop Room B', isBreak: false },
      { id: 'd2-3', time: '12:45 PM', artist: 'Founders & Investors Luncheon', genre: 'Venture Networking', stage: 'Founder Lounge', isBreak: true },
      { id: 'd2-4', time: '02:00 PM', artist: 'Enterprise Digital Transformation Playbook', genre: 'CIO Panel • Strategy', stage: 'Keynote Hall A', isBreak: false },
      { id: 'd2-5', time: '03:45 PM', artist: 'Startup Pitch Arena: Seed & Series A Finalists', genre: 'Devon Brooks • Entrepreneurship', stage: 'Founder Stage', isBreak: false },
      { id: 'd2-6', time: '05:30 PM', artist: 'Evening Tech Mixer & Live Hardware Demos', genre: 'Community Reception', stage: 'Innovation Hall', isBreak: true },
    ],
    day3: [
      { id: 'd3-1', time: '09:30 AM', artist: 'Post-Quantum Cryptography & Cloud Compliance', genre: 'Priya Nair • Security', stage: 'Security Summit', isBreak: false },
      { id: 'd3-2', time: '11:15 AM', artist: 'Edge AI, IoT & Real-Time Telemetry at Scale', genre: 'Marcus Chen • Emerging Tech', stage: 'Infrastructure Stage', isBreak: false },
      { id: 'd3-3', time: '01:00 PM', artist: 'Innovation Awards & Community Lunch', genre: 'Awards Ceremony', stage: 'Main Atrium', isBreak: true },
      { id: 'd3-4', time: '02:30 PM', artist: 'Building Resilient Engineering Teams in 2026', genre: 'Sofia Alvarez • Leadership', stage: 'DevTools Track', isBreak: false },
      { id: 'd3-5', time: '04:00 PM', artist: 'Closing Fireside: What Comes After Foundation Models?', genre: 'Dr. Elena Rostova & Devon Brooks', stage: 'Keynote Hall A', isBreak: false },
    ],
  },

  // Gallery
  gallery: [
    { id: 'g1', url: '/templates/tech-and-innovation/gallery/photo-1565876427310-0695a4ff03b7.avif', caption: 'Main-Stage AI & Machine Learning Keynote' },
    { id: 'g2', url: '/templates/tech-and-innovation/gallery/photo-1581091215367-9b6c00b3035a.avif', caption: 'Autonomous Robotics Live Demonstration' },
    { id: 'g3', url: '/templates/tech-and-innovation/gallery/photo-1605810230434-7631ac76ec81.avif', caption: 'Hands-On Cloud Architecture Lab' },
    { id: 'g4', url: '/templates/tech-and-innovation/gallery/photo-1760655487414-458e27965e89.avif', caption: 'Cybersecurity & Zero-Trust Roundtable' },
    { id: 'g5', url: '/templates/tech-and-innovation/gallery/photo-1769839272014-089cd3bbc274.avif', caption: 'Venture Startup Pitch Finals' },
    { id: 'g6', url: '/templates/tech-and-innovation/gallery/photo-1771765856781-3adbac14d75b.avif', caption: 'Engineering Leaders Networking Lounge' },
  ],

  // Testimonials
  testimonials: [
    {
      id: 't1',
      name: 'Maya Lin',
      role: 'VP of Engineering, CloudScale',
      avatar: '/templates/tech-and-innovation/backgrounds/photo-1580894908361-967195033215.avif',
      text: 'The technical depth across the AI and distributed systems tracks was unmatched. Our architecture team walked away with patterns we deployed the following week.',
    },
    {
      id: 't2',
      name: 'Marcus Vance',
      role: 'Principal Security Architect',
      avatar: '/templates/tech-and-innovation/backgrounds/photo-1581091226033-d5c48150dbaa.avif',
      text: 'From seamless QR badge check-in to deeply practical cybersecurity workshops, every session was signal without fluff.',
    },
    {
      id: 't3',
      name: 'Chloe Zhang',
      role: 'Founder & CTO, RoboGrid',
      avatar: '/templates/tech-and-innovation/backgrounds/photo-1581092334651-ddf26d9a09d0.avif',
      text: 'We met two strategic enterprise partners and our lead seed investor right in the Innovation Hall. Worth every minute.',
    },
  ],

  // Sponsors
  sponsors: [
    { name: 'CloudCore', tier: 'Platinum', logoText: 'CLOUDCORE' },
    { name: 'NeuralStack', tier: 'Platinum', logoText: 'NEURALSTACK' },
    { name: 'CyberGrid', tier: 'Gold', logoText: 'CYBERGRID' },
    { name: 'QuantumLake', tier: 'Gold', logoText: 'QUANTUMLAKE' },
    { name: 'DevPulse', tier: 'Silver', logoText: 'DEVPULSE' },
    { name: 'RoboForge', tier: 'Silver', logoText: 'ROBOFORGE' },
  ],
};

// =============================================================================
// SCROLL-TRIGGERED REVEAL ANIMATION
// =============================================================================
const TechReveal: React.FC<{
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
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === 'left'
      ? '-translate-x-6'
      : variant === 'right'
        ? 'translate-x-6'
        : 'translate-y-6';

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
export interface MusicFestivalProps {
  site?: any;
  isLivePreview?: boolean;
  initialView?: string;
}

export const MusicFestival: React.FC<MusicFestivalProps> = ({
  site = {},
  isLivePreview = false,
  initialView = 'home',
}) => {
  const theme = site.themeConfig || {};
  const event = site.event || {};

  // Parse sectionsConfig custom overrides
  let customConfig: any = {};
  try {
    if (theme.sectionsConfig) {
      customConfig =
        typeof theme.sectionsConfig === 'string'
          ? JSON.parse(theme.sectionsConfig)
          : theme.sectionsConfig;
    }
  } catch (e) {}

  // Merge values with defaults (skipping empty strings so defaults stay intact)
  const merged = mergeTemplateConfig(DEFAULT_MUSIC_FESTIVAL_CONFIG, theme, customConfig);
  const rawPrimary = theme.primaryColor || customConfig.primaryColor;
  const primaryColor =
    rawPrimary && rawPrimary !== '#c026d3' ? rawPrimary : DEFAULT_MUSIC_FESTIVAL_CONFIG.primaryColor;

  const conf = {
    ...merged,
    festivalName:
      site.name ||
      customConfig.eventName ||
      customConfig.festivalName ||
      event.title ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalName,
    heroHeading:
      theme.heroTitle ||
      customConfig.heroTitle ||
      site.name ||
      customConfig.eventName ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalName,
    festivalSubtitle:
      theme.heroSubtitle ||
      customConfig.festivalSubtitle ||
      event.tagline ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalSubtitle,
    heroCtaText: theme.heroCtaText || customConfig.heroCtaText || 'Get Tickets',
    secondaryCtaText: customConfig.secondaryCtaText || theme.secondaryCtaText || 'Explore Lineup',
    aboutSubtitle:
      customConfig.aboutHeading ||
      theme.aboutHeading ||
      customConfig.aboutSubtitle ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.aboutSubtitle,
    aboutTitle:
      customConfig.aboutTitle || theme.aboutTitle || DEFAULT_MUSIC_FESTIVAL_CONFIG.aboutTitle,
    aboutDescription:
      customConfig.aboutDescription ||
      theme.aboutDescription ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.aboutDescription,
    aboutQuote: customConfig.aboutQuote || theme.aboutQuote || '',
    aboutQuoteAuthor: customConfig.aboutQuoteAuthor || theme.aboutQuoteAuthor || '',
    displayDates: customConfig.displayDates || DEFAULT_MUSIC_FESTIVAL_CONFIG.displayDates,
    venue: event.venueName || customConfig.venue || DEFAULT_MUSIC_FESTIVAL_CONFIG.venue,
    venueAddress:
      event.venueAddress || customConfig.venueAddress || DEFAULT_MUSIC_FESTIVAL_CONFIG.venueAddress,
    primaryColor,
    secondaryColor:
      theme.secondaryColor ||
      customConfig.secondaryColor ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.secondaryColor,
    contactEmail:
      customConfig.contactEmail || theme.contactEmail || DEFAULT_MUSIC_FESTIVAL_CONFIG.contactEmail,
    contactPhone:
      customConfig.contactPhone || theme.contactPhone || DEFAULT_MUSIC_FESTIVAL_CONFIG.contactPhone,
    contactHeading:
      customConfig.contactHeading || theme.contactHeading || 'Connect With Summit Team',
    contactSubheading:
      customConfig.contactSubheading ||
      theme.contactSubheading ||
      'Questions on group engineering passes, sponsorships, or CFP submissions? Reach out below.',
    contactLocation: customConfig.contactLocation || theme.contactLocation || '',
  };

  // State Management (One-Page Website)
  void initialView;
  const [selectedArtist, setSelectedArtist] = useState<any>(null);
  const [activeDay, setActiveDay] = useState<string>('day1');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [speakerOffset, setSpeakerOffset] = useState(0);
  const ticketCardRef = useRef<HTMLDivElement>(null);

  // Registration Modal State
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>('PREMIUM');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState<any>(null);

  // Contact Form State
  const [contactFirstName, setContactFirstName] = useState('');
  const [contactLastName, setContactLastName] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<string | null>(null);

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<string | null>(null);

  // Live Countdown State (targets saved event.startAt, falls back to conf.eventDate)
  const timeLeft = useEventCountdown(event.startAt || conf.eventDate, event.endAt);

  // Smooth Scroll Navigation (One-Page Website)
  const navigateTo = (view: string, targetId?: string) => {
    setMobileMenuOpen(false);
    const id = targetId || view;
    if (!id || id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const openArtistDetails = (artist: any) => {
    setSelectedArtist(artist);
  };

  const registrationLocked = isSiteRegistrationLocked(isLivePreview, site);

  // Registration Submission Handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationLocked) {
      return;
    }

    setSubmitting(true);
    try {
      const slug = site.slug || 'music-festival';
      const matchedTier = (site.ticketTiers || []).find(
        (t: any) =>
          t.name?.toUpperCase() === selectedTier.toUpperCase() || t.id === selectedTier
      );
      if (matchedTier) {
        const payRes = await api.post(`/sites/${slug}/pay/initiate`, {
          attendeeName: regName,
          attendeeEmail: regEmail,
          attendeePhone: regPhone,
          ticketTierId: matchedTier.id,
          ticketType: matchedTier.name,
          quantity: ticketQuantity,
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
        attendeeOrg: `Phone: ${regPhone} | Qty: ${ticketQuantity}`,
        ticketType: selectedTier,
      });
      setTicketSuccess(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Contact Form Submission
  const [contactLoading, setContactLoading] = useState(false);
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
      const targetSlug = site?.slug || 'music-festival';
      const res = await api.post(`/sites/${targetSlug}/contact`, {
        firstName: contactFirstName.trim(),
        lastName: contactLastName.trim(),
        phone: contactPhoneInput.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
      });
      setContactStatus(
        res.data?.message || 'Thank you! Your inquiry has been received by the summit team.'
      );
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

  // Newsletter Submission
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus('Please enter a valid email address.');
      return;
    }
    setNewsletterLoading(true);
    setNewsletterStatus(null);
    try {
      const targetSlug = site?.slug || 'music-festival';
      const res = await api.post(`/sites/${targetSlug}/newsletter`, {
        email: newsletterEmail,
      });
      setNewsletterStatus(
        res.data?.message || 'Subscribed! You will receive summit speaker & schedule updates.'
      );
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterStatus(
        err.response?.data?.message || 'Subscription failed. Please check your email.'
      );
    } finally {
      setNewsletterLoading(false);
      setTimeout(() => setNewsletterStatus(null), 6000);
    }
  };

  // Organizer custom images (with safe fallbacks to tech-and-innovation assets)
  const images = {
    heroBg: customConfig.images?.heroBg || theme.heroBannerUrl || DEFAULT_MUSIC_FESTIVAL_IMAGES.heroBg,
    heroSecondary: customConfig.images?.heroSecondary || DEFAULT_MUSIC_FESTIVAL_IMAGES.heroSecondary,
    introImg: customConfig.images?.introImg || DEFAULT_MUSIC_FESTIVAL_IMAGES.introImg,
    ctaBanner:
      customConfig.images?.ctaBanner ||
      customConfig.images?.heroSecondary ||
      DEFAULT_MUSIC_FESTIVAL_IMAGES.ctaBanner,
    features: [
      customConfig.images?.feature1 || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1,
      customConfig.images?.feature2 || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature2,
      customConfig.images?.feature3 || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature3,
      customConfig.images?.feature4 || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature4,
    ],
    gallery: [
      customConfig.images?.gallery1 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery1,
      customConfig.images?.gallery2 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery2,
      customConfig.images?.gallery3 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery3,
      customConfig.images?.gallery4 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery4,
      customConfig.images?.gallery5 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery5,
      customConfig.images?.gallery6 || DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery6,
    ],
  };

  // Connect organizer speakers from BuilderPage
  const organizerArtists = (site.speakers || []).map((s: any, idx: number) => ({
    id: s.id || `speaker-${idx}`,
    name: s.name,
    genre: s.roleTitle || 'Keynote Speaker',
    stage: s.company || 'Main Stage',
    bio: s.bio || `${s.name} speaking at ${conf.festivalName}.`,
    image:
      s.avatarUrl ||
      DEFAULT_MUSIC_FESTIVAL_CONFIG.artists[idx % DEFAULT_MUSIC_FESTIVAL_CONFIG.artists.length]?.image ||
      DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1,
    socials: { twitter: '#', instagram: '#', spotify: '#' },
  }));
  const artistsList =
    organizerArtists.length > 0 ? organizerArtists : conf.artists || DEFAULT_MUSIC_FESTIVAL_CONFIG.artists;

  // Connect organizer sponsors from BuilderPage
  const organizerSponsors = (site.sponsors || []).map((sp: any) => ({
    name: sp.name,
    tier: sp.tier || 'Official Partner',
    logoText: sp.name.toUpperCase(),
    logoUrl: sp.logoUrl,
  }));
  const sponsorsList = organizerSponsors.length > 0 ? organizerSponsors : conf.sponsors;

  // Features list with dynamic text
  const featureIcons = [Cpu, Cloud, ShieldCheck, Bot, Code2, Rocket];
  const featuresList = [
    {
      num: '01',
      title: customConfig.feat1Title || theme.feat1Title || conf.features[0]?.title || 'AI & Machine Learning',
      desc: customConfig.feat1Desc || theme.feat1Desc || conf.features[0]?.desc || 'Production LLM architectures, agentic workflows, and applied intelligence.',
      Icon: featureIcons[0],
    },
    {
      num: '02',
      title: customConfig.feat2Title || theme.feat2Title || conf.features[1]?.title || 'Cloud & Distributed Systems',
      desc: customConfig.feat2Desc || theme.feat2Desc || conf.features[1]?.desc || 'Resilient multi-region infrastructure, Kubernetes, and edge compute.',
      Icon: featureIcons[1],
    },
    {
      num: '03',
      title: customConfig.feat3Title || theme.feat3Title || conf.features[2]?.title || 'Cybersecurity & Zero Trust',
      desc: customConfig.feat3Desc || theme.feat3Desc || conf.features[2]?.desc || 'AI-driven threat defense, cloud-native security, and SecOps automation.',
      Icon: featureIcons[2],
    },
    {
      num: '04',
      title: customConfig.feat4Title || theme.feat4Title || conf.features[3]?.title || 'Robotics & Autonomous Tech',
      desc: customConfig.feat4Desc || theme.feat4Desc || conf.features[3]?.desc || 'Live hardware showcases covering embodied AI and industrial automation.',
      Icon: featureIcons[3],
    },
    {
      num: '05',
      title: customConfig.feat5Title || theme.feat5Title || conf.features[4]?.title || 'Software Craft & DevTools',
      desc: customConfig.feat5Desc || theme.feat5Desc || conf.features[4]?.desc || 'Next-gen developer platforms, CI/CD velocity, and platform engineering.',
      Icon: featureIcons[4],
    },
    {
      num: '06',
      title: customConfig.feat6Title || theme.feat6Title || conf.features[5]?.title || 'Startups & Digital Transformation',
      desc: customConfig.feat6Desc || theme.feat6Desc || conf.features[5]?.desc || 'Founder playbooks, enterprise modernization, and venture pitch showcases.',
      Icon: featureIcons[5],
    },
  ];

  const defaultTechDays = [
    { key: 'day1', id: 'day1', label: 'Day 1', date: 'Sep 18, 2026', desc: 'AI & Cloud' },
    { key: 'day2', id: 'day2', label: 'Day 2', date: 'Sep 19, 2026', desc: 'Engineering & Startups' },
    { key: 'day3', id: 'day3', label: 'Day 3', date: 'Sep 20, 2026', desc: 'Security & Future' },
  ];
  const { dayTabs: scheduleDayTabs, scheduleMap: dynamicScheduleMap } = buildDynamicSchedule(
    site,
    conf.schedule || DEFAULT_MUSIC_FESTIVAL_CONFIG.schedule,
    defaultTechDays
  );
  const resolvedDay = dynamicScheduleMap[activeDay] ? activeDay : scheduleDayTabs[0]?.key || 'day1';
  const currentSchedule = dynamicScheduleMap[resolvedDay] || [];

  const galleryList = images.gallery.map((url: string, idx: number) => ({
    id: `g${idx + 1}`,
    url,
    caption: conf.gallery[idx]?.caption || `Tech & Innovation Highlight ${idx + 1}`,
  }));

  const visibleSpeakersCount = Math.min(3, artistsList.length);
  const visibleSpeakers = Array.from({ length: visibleSpeakersCount }, (_, i) => {
    return artistsList[(speakerOffset + i) % artistsList.length];
  });

  const platinumSponsors = sponsorsList.filter((s: any) => /title|platinum/i.test(s.tier || ''));
  const goldSponsors = sponsorsList.filter((s: any) => /gold/i.test(s.tier || ''));
  const silverSponsors = sponsorsList.filter(
    (s: any) => !/title|platinum|gold/i.test(s.tier || '')
  );

  return (
    <div
      className="min-h-screen overflow-x-clip bg-white text-[#181B2C] antialiased selection:bg-[#3D52FF] selection:text-white"
      style={{
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
      `}</style>

      {/* =================================================================== */}
      {/* 1. STICKY NAVBAR (Clean Light Bar + Blue Pill CTA)                  */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center space-x-3 group text-left shrink-0"
          >
            {theme.logoUrl ? (
              <img
                src={theme.logoUrl}
                alt={conf.festivalName}
                className="h-10 max-w-[160px] object-contain rounded-lg"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform"
                style={{ backgroundColor: conf.primaryColor }}
              >
                <Cpu className="w-5 h-5" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#181B2C] leading-tight">
                {conf.festivalName}
              </span>
              <span
                className="text-[10px] font-bold tracking-widest uppercase"
                style={{ color: conf.primaryColor }}
              >
                Tech &amp; Innovation
              </span>
            </div>
          </button>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7 text-sm font-medium text-[#5A6075]">
            <button
              onClick={() => navigateTo('home')}
              className="hover:text-[#181B2C] transition-colors"
              style={{ color: conf.primaryColor, fontWeight: 600 }}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('home', 'about')}
              className="hover:text-[#181B2C] transition-colors"
            >
              About
            </button>
            <button
              onClick={() => navigateTo('home', 'speakers')}
              className="hover:text-[#181B2C] transition-colors"
            >
              Speakers
            </button>
            <button
              onClick={() => navigateTo('home', 'schedules')}
              className="hover:text-[#181B2C] transition-colors"
            >
              Schedule
            </button>
            <button
              onClick={() => navigateTo('home', 'tickets')}
              className="hover:text-[#181B2C] transition-colors"
            >
              Tickets
            </button>
            <button
              onClick={() => navigateTo('home', 'sponsors')}
              className="hover:text-[#181B2C] transition-colors"
            >
              Sponsors
            </button>
            <Link
              to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
              className="font-semibold hover:opacity-80 transition-opacity"
              style={{ color: conf.primaryColor }}
            >
              Find My Ticket
            </Link>
          </nav>

          {/* Top-Right CTA */}
          <div className="hidden lg:flex items-center space-x-3 shrink-0">
            <button
              onClick={() => {
                setSelectedTier('PREMIUM');
                setRegModalOpen(true);
              }}
              style={{ backgroundColor: conf.primaryColor }}
              className="px-6 py-2.5 rounded-full text-white text-xs font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-95 transition-all"
            >
              Register Now
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-[#181B2C] hover:bg-slate-100 transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-5 space-y-4">
            <nav className="flex flex-col space-y-3 text-sm font-semibold text-[#181B2C]">
              <button onClick={() => navigateTo('home')} className="text-left py-1.5 border-b border-slate-100">Home</button>
              <button onClick={() => navigateTo('home', 'about')} className="text-left py-1.5 border-b border-slate-100">About</button>
              <button onClick={() => navigateTo('home', 'speakers')} className="text-left py-1.5 border-b border-slate-100">Speakers</button>
              <button onClick={() => navigateTo('home', 'schedules')} className="text-left py-1.5 border-b border-slate-100">Schedule</button>
              <button onClick={() => navigateTo('home', 'tickets')} className="text-left py-1.5 border-b border-slate-100">Tickets</button>
              <button onClick={() => navigateTo('home', 'sponsors')} className="text-left py-1.5 border-b border-slate-100">Sponsors</button>
              <Link
                to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
                onClick={() => setMobileMenuOpen(false)}
                className="text-left py-1.5 border-b border-slate-100"
                style={{ color: conf.primaryColor }}
              >
                Find My Ticket
              </Link>
            </nav>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSelectedTier('PREMIUM');
                setRegModalOpen(true);
              }}
              style={{ backgroundColor: conf.primaryColor }}
              className="w-full py-3 rounded-full text-white text-xs font-semibold uppercase tracking-wider"
            >
              Register Now
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* ONE-PAGE TECH & INNOVATION SUMMIT                                   */}
      {/* =================================================================== */}
      <main>
          {/* ================================================================= */}
          {/* 2. HERO SECTION (Creative Pill Image Collage + Bold Blue Title)   */}
          {/* ================================================================= */}
          <section id="home" className="bg-white py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              {/* Left Column: Rounded Pill / Capsule Image Collage */}
              <TechReveal variant="left" className="lg:col-span-5">
                <div className="relative flex items-center justify-center gap-4 sm:gap-5 max-w-md mx-auto">
                  {/* Primary Tall Pill Image */}
                  <div className="w-[58%] aspect-[3/4.6] rounded-full overflow-hidden border border-slate-200 shadow-lg bg-slate-900">
                    <img
                      src={images.heroBg}
                      alt={conf.heroHeading}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  {/* Secondary Smaller Capsule + Sparkle Accent */}
                  <div className="w-[38%] flex flex-col items-center gap-4 pt-8">
                    <div
                      className="w-10 h-10 flex items-center justify-center"
                      style={{ color: conf.primaryColor }}
                      aria-hidden="true"
                    >
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <div className="w-full aspect-[3/4.4] rounded-full overflow-hidden border border-slate-200 shadow-md bg-slate-900">
                      <img
                        src={images.heroSecondary}
                        alt="Tech Innovation Showcase"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  </div>
                </div>
              </TechReveal>

              {/* Right Column: Hero Title, Subtitle, Metrics & Speaker Avatars */}
              <TechReveal variant="right" className="lg:col-span-7 space-y-6">
                <h1
                  className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-tight leading-[1.06] break-words"
                  style={{ color: conf.primaryColor }}
                >
                  {conf.heroHeading}
                </h1>

                <p className="text-base sm:text-lg text-[#5A6075] max-w-xl leading-relaxed">
                  {conf.festivalSubtitle}
                </p>

                {/* 3 Bold Metric Columns */}
                <div className="grid grid-cols-3 gap-6 max-w-lg pt-2">
                  {[
                    { val: conf.stat1Val, label: conf.stat1Label },
                    { val: conf.stat2Val, label: conf.stat2Label },
                    { val: conf.stat3Val, label: conf.stat3Label },
                  ].map((st, idx) => (
                    <div key={idx} className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-bold text-[#181B2C] leading-none">
                        {st.val}
                      </span>
                      <span className="text-xs text-[#5A6075] font-medium leading-tight">
                        {st.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Overlapping Speaker Avatar Stack + CTA Link */}
                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <div className="flex items-center">
                    <div className="flex -space-x-2.5">
                      {artistsList.slice(0, 3).map((sp: any, i: number) => (
                        <img
                          key={sp.id || i}
                          src={sp.image}
                          alt={sp.name}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-white bg-slate-200"
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => navigateTo('home', 'speakers')}
                      className="ml-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#181B2C] hover:opacity-75 transition"
                    >
                      <span>Meet Speakers</span>
                      <ArrowUpRight className="w-4 h-4" style={{ color: conf.primaryColor }} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => {
                        setSelectedTier('PREMIUM');
                        setRegModalOpen(true);
                      }}
                      style={{ backgroundColor: conf.primaryColor }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-90 transition"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>{conf.heroCtaText}</span>
                    </button>
                    <button
                      onClick={() => navigateTo('home', 'schedules')}
                      className="px-6 py-3 rounded-full border border-slate-300 text-[#181B2C] text-xs font-semibold hover:bg-slate-50 transition"
                    >
                      {conf.secondaryCtaText}
                    </button>
                  </div>
                </div>
              </TechReveal>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 3. ABOUT THE SUMMIT (Left Rounded Image + Right Details)          */}
          {/* ================================================================= */}
          <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F8F9FC] border-y border-slate-100">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Rounded-2xl Photograph */}
              <TechReveal variant="left" className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-900 aspect-[4/4.3]">
                  <img
                    src={images.introImg}
                    alt={conf.aboutTitle}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </TechReveal>

              {/* Right Column: Narrative, Date & Venue, Buttons */}
              <TechReveal variant="right" className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075]">
                  <span className="w-5 h-px bg-slate-400" />
                  <span>{conf.aboutSubtitle}</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-[#181B2C]">
                  <span className="block">{conf.aboutTitle.split(' ').slice(0, 2).join(' ')}</span>
                  <span style={{ color: conf.primaryColor }}>
                    {conf.aboutTitle.split(' ').slice(2).join(' ') || 'Digital Frontier'}
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-[#5A6075] leading-relaxed">
                  {conf.aboutDescription}
                </p>

                {conf.aboutQuote && (
                  <div
                    className="p-4 rounded-xl bg-white border-l-4 shadow-sm space-y-1"
                    style={{ borderColor: conf.primaryColor }}
                  >
                    <p className="italic text-sm text-[#181B2C]">{conf.aboutQuote}</p>
                    {conf.aboutQuoteAuthor && (
                      <div className="text-xs font-semibold" style={{ color: conf.primaryColor }}>
                        {conf.aboutQuoteAuthor}
                      </div>
                    )}
                  </div>
                )}

                {/* 3-Point Checklist */}
                <div className="space-y-2.5">
                  {[conf.check1, conf.check2, conf.check3].map((chk, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-[#181B2C]">
                      <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: conf.primaryColor }} />
                      <span>{chk}</span>
                    </div>
                  ))}
                </div>

                {/* Date & Venue Metadata Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-3 border-t border-slate-200">
                  <div>
                    <div className="text-sm font-bold text-[#181B2C]">{conf.displayDates}</div>
                    <div className="text-xs text-[#5A6075] mt-0.5">09:00 AM – 06:00 PM</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#181B2C]">Location</div>
                    <div className="text-xs text-[#5A6075] mt-0.5">{conf.venue}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSelectedTier('PREMIUM');
                      setRegModalOpen(true);
                    }}
                    style={{ backgroundColor: conf.primaryColor }}
                    className="px-7 py-3 rounded-full text-white text-xs font-semibold shadow-sm hover:opacity-90 transition"
                  >
                    Get Tickets
                  </button>
                  <button
                    onClick={() => navigateTo('home', 'schedules')}
                    className="px-7 py-3 rounded-full border border-slate-300 bg-white text-[#181B2C] text-xs font-semibold hover:bg-slate-50 transition"
                  >
                    Learn More
                  </button>
                </div>
              </TechReveal>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 4. HIGHLIGHTS / TRACKS (6 Crisp White Cards)                      */}
          {/* ================================================================= */}
          <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto space-y-12">
              <TechReveal variant="up">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075] mb-2">
                      <span className="w-5 h-px bg-slate-400" />
                      <span>Highlights</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight leading-tight">
                      <span className="block">Innovation</span>
                      <span style={{ color: conf.primaryColor }}>Tracks &amp; Topics</span>
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A6075] max-w-sm pb-3 border-b border-slate-200">
                    Deep-dive engineering sessions covering AI, Cloud, Cybersecurity, Robotics, and Startup Architecture.
                  </p>
                </div>
              </TechReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuresList.map((f: any, idx: number) => {
                  const IconComp = f.Icon || Cpu;
                  return (
                    <TechReveal key={idx} variant="up" delayMs={idx * 70}>
                      <div className="p-7 rounded-2xl bg-white border border-slate-100 shadow-[0_4px_20px_rgba(24,27,44,0.04)] hover:shadow-lg hover:border-[#3D52FF]/30 transition-all duration-300 h-full flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-5">
                            <div
                              className="w-11 h-11 rounded-xl flex items-center justify-center"
                              style={{ backgroundColor: `${conf.primaryColor}14`, color: conf.primaryColor }}
                            >
                              <IconComp className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-bold text-slate-300">{f.num}</span>
                          </div>
                          <h3 className="text-lg font-bold text-[#181B2C] mb-2">{f.title}</h3>
                          <p className="text-xs sm:text-sm text-[#5A6075] leading-relaxed">{f.desc}</p>
                        </div>
                      </div>
                    </TechReveal>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 5. SPEAKERS LINEUP (Left Intro + Carousel Portrait Cards)         */}
          {/* ================================================================= */}
          <section id="speakers" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F8F9FC] border-y border-slate-100">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Intro & Navigation Controls */}
              <TechReveal variant="left" className="lg:col-span-4 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075]">
                  <span className="w-5 h-px bg-slate-400" />
                  <span>Line Up</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight leading-tight">
                  <span className="block">Keynote</span>
                  <span style={{ color: conf.primaryColor }}>Speakers</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#5A6075] leading-relaxed">
                  Meet the AI researchers, cloud architects, security leaders, and technical founders shaping the industry.
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() =>
                      setSpeakerOffset((prev) => (prev - 1 + artistsList.length) % artistsList.length)
                    }
                    aria-label="Previous speakers"
                    className="w-10 h-10 rounded-full border border-slate-300 bg-white text-[#181B2C] flex items-center justify-center hover:border-[#3D52FF] hover:text-[#3D52FF] transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSpeakerOffset((prev) => (prev + 1) % artistsList.length)}
                    aria-label="Next speakers"
                    className="w-10 h-10 rounded-full border border-slate-300 bg-white text-[#181B2C] flex items-center justify-center hover:border-[#3D52FF] hover:text-[#3D52FF] transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSpeakerOffset((prev) => (prev + 1) % artistsList.length)}
                    className="ml-2 text-xs font-semibold hover:underline inline-flex items-center gap-1"
                    style={{ color: conf.primaryColor }}
                  >
                    <span>Explore More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </TechReveal>

              {/* Right Portrait Cards */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {visibleSpeakers.map((artist: any, idx: number) => (
                  <TechReveal key={`${artist.id}-${idx}`} variant="up" delayMs={idx * 80}>
                    <div
                      onClick={() => openArtistDetails(artist)}
                      className="group relative rounded-2xl overflow-hidden aspect-[3/4] bg-slate-900 cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
                    >
                      <img
                        src={artist.image}
                        alt={artist.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181B2C]/95 via-[#181B2C]/25 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <h3 className="font-bold text-base leading-snug">{artist.name}</h3>
                        <p className="text-[11px] font-medium text-white/80 mt-0.5">{artist.genre}</p>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-300 mt-1 block">
                          {artist.stage}
                        </span>
                      </div>
                    </div>
                  </TechReveal>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 6. DARK NAVY COUNTDOWN BANNER (#1E2235)                           */}
          {/* ================================================================= */}
          <section className="py-14 px-4 sm:px-6 lg:px-8 bg-white">
            <TechReveal variant="up">
              <div className="max-w-5xl mx-auto rounded-2xl bg-[#1E2235] text-white px-6 sm:px-12 py-10 shadow-xl">
                {timeLeft.status === 'LIVE' ? (
                  <div className="text-center py-3">
                    <span className="inline-flex items-center gap-2 text-lg font-bold uppercase tracking-widest text-emerald-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Summit Is Live Now</span>
                    </span>
                  </div>
                ) : timeLeft.status === 'ENDED' ? (
                  <div className="text-center py-3">
                    <span className="text-lg font-bold uppercase tracking-widest text-slate-300">
                      Summit Has Concluded
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center items-center">
                    {[
                      { val: timeLeft.days, label: 'Days' },
                      { val: timeLeft.hours, label: 'Hours' },
                      { val: timeLeft.minutes, label: 'Minutes' },
                      { val: timeLeft.seconds, label: 'Seconds' },
                    ].map((unit) => (
                      <div key={unit.label} className="flex items-baseline justify-center gap-2">
                        <span
                          className="text-4xl sm:text-5xl font-extrabold tracking-tight"
                          style={{ color: conf.primaryColor }}
                        >
                          {String(unit.val).padStart(2, '0')}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-white/85">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TechReveal>
          </section>

          {/* ================================================================= */}
          {/* 7. EVENT SCHEDULE (Left Intro + Right Tabs & Timeline)            */}
          {/* ================================================================= */}
          <section id="schedules" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Intro */}
              <TechReveal variant="left" className="lg:col-span-4 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075]">
                  <span className="w-5 h-px bg-slate-400" />
                  <span>Schedule</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight leading-tight">
                  <span className="block">Summit</span>
                  <span style={{ color: conf.primaryColor }}>Agenda</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#5A6075] leading-relaxed">
                  Explore keynotes, hands-on engineering workshops, and security roundtables across all three days.
                </p>
                <button
                  onClick={() => navigateTo('home', 'tickets')}
                  className="inline-flex items-center gap-2 text-xs font-semibold hover:underline pt-1"
                  style={{ color: conf.primaryColor }}
                >
                  <span>Reserve Your Seat</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </TechReveal>

              {/* Right Tabs & Timeline */}
              <TechReveal variant="right" className="lg:col-span-8 space-y-8">
                <div className="grid grid-cols-3 gap-2 bg-[#F4F5FA] p-1.5 rounded-2xl border border-slate-100">
                  {scheduleDayTabs.map((tab) => {
                    const active = resolvedDay === tab.key;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveDay(tab.key)}
                        className={`py-3 px-3 rounded-xl text-center transition-all ${
                          active
                            ? 'bg-white shadow-sm text-[#181B2C]'
                            : 'text-[#5A6075] hover:text-[#181B2C]'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-bold">{tab.label}</div>
                        <div className="text-[10px] opacity-75">{tab.date}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                  {currentSchedule.map((item: any) => (
                    <div
                      key={item.id}
                      className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start hover:bg-[#F8F9FC] px-3 transition-colors"
                    >
                      <div
                        className="sm:col-span-3 text-sm font-bold"
                        style={{ color: conf.primaryColor }}
                      >
                        {item.time}
                      </div>
                      <div className="sm:col-span-9 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-base font-bold text-[#181B2C]">{item.artist}</h4>
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-[#5A6075]">
                            {item.stage}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#5A6075]">{item.genre}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TechReveal>
            </div>
          </section>

          {/* ================================================================= */}
          {/* TYPOGRAPHIC DIVIDER (Reference Motif)                             */}
          {/* ================================================================= */}
          <div className="py-6 overflow-hidden border-y border-slate-100 bg-[#F8F9FC] select-none">
            <div className="max-w-7xl mx-auto px-4 text-center whitespace-nowrap">
              <span className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#181B2C]">
                EXPERIENCE
              </span>
              <span
                className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mx-3"
                style={{ color: conf.primaryColor }}
              >
                /
              </span>
              <span className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-300">
                INNOVATION
              </span>
            </div>
          </div>

          {/* ================================================================= */}
          {/* 8. TICKETS / PRICING (3 Minimal White Cards)                      */}
          {/* ================================================================= */}
          <section id="tickets" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto space-y-12">
              <TechReveal variant="up">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075] mb-2">
                      <span className="w-5 h-px bg-slate-400" />
                      <span>Tickets</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight leading-tight">
                      <span className="block">Summit</span>
                      <span style={{ color: conf.primaryColor }}>Admissions</span>
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A6075] max-w-sm pb-3 border-b border-slate-200">
                    Choose your pass level. All tickets include instant QR badge delivery and session access.
                  </p>
                </div>
              </TechReveal>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7 items-stretch">
                {[
                  {
                    id: 'STANDARD',
                    name: conf.tier1Name,
                    price: conf.tier1Price,
                    perks: conf.tier1Perks,
                    featured: false,
                  },
                  {
                    id: 'PREMIUM',
                    name: conf.tier2Name,
                    price: conf.tier2Price,
                    perks: conf.tier2Perks,
                    featured: true,
                  },
                  {
                    id: 'VIP',
                    name: conf.tier3Name,
                    price: conf.tier3Price,
                    perks: conf.tier3Perks,
                    featured: false,
                  },
                ].map((tier, idx) => (
                  <TechReveal key={tier.id} variant="up" delayMs={idx * 90}>
                    <div
                      className={`h-full p-8 rounded-2xl border bg-white flex flex-col justify-between transition-all duration-300 ${
                        tier.featured
                          ? 'border-[#3D52FF] shadow-lg ring-1 ring-[#3D52FF]/15'
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
                          style={{ backgroundColor: `${conf.primaryColor}14`, color: conf.primaryColor }}
                        >
                          <Ticket className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-base text-[#181B2C]">{tier.name}</h3>
                        <div className="mt-3 flex items-baseline gap-1.5">
                          <span
                            className="text-4xl font-extrabold tracking-tight"
                            style={{ color: conf.primaryColor }}
                          >
                            {tier.price}
                          </span>
                          <span className="text-xs text-[#5A6075]">/ Person</span>
                        </div>
                        <ul className="mt-6 space-y-2.5 text-xs sm:text-sm text-[#5A6075] border-t border-slate-100 pt-5">
                          {tier.perks.split(',').map((perk: string, pIdx: number) => (
                            <li key={pIdx} className="flex items-start gap-2">
                              <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: conf.primaryColor }} />
                              <span>{perk.trim()}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedTier(tier.id);
                          setRegModalOpen(true);
                        }}
                        style={tier.featured ? { backgroundColor: conf.primaryColor } : undefined}
                        className={`w-full mt-8 py-3 rounded-full text-xs font-semibold transition-all ${
                          tier.featured
                            ? 'text-white shadow-sm hover:opacity-90'
                            : 'border border-slate-300 text-[#181B2C] hover:bg-slate-50'
                        }`}
                      >
                        Buy Now
                      </button>
                    </div>
                  </TechReveal>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 9. SPONSORS SECTION (Tiered White Logo Pills)                     */}
          {/* ================================================================= */}
          <section id="sponsors" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F8F9FC] border-y border-slate-100">
            <div className="max-w-6xl mx-auto space-y-12">
              <TechReveal variant="up">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075] mb-2">
                      <span className="w-5 h-px bg-slate-400" />
                      <span>Our Partners</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight leading-tight">
                      <span className="block">Innovation</span>
                      <span style={{ color: conf.primaryColor }}>Contributors</span>
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5A6075] max-w-sm pb-3 border-b border-slate-200">
                    {conf.sponsorsTagline}
                  </p>
                </div>
              </TechReveal>

              <div className="space-y-8">
                {[
                  { title: 'Platinum Sponsors', items: platinumSponsors },
                  { title: 'Gold Sponsors', items: goldSponsors },
                  { title: 'Silver & Community', items: silverSponsors },
                ]
                  .filter((grp) => grp.items.length > 0)
                  .map((grp) => (
                    <div key={grp.title} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-3 text-xs font-bold uppercase tracking-wider text-[#5A6075]">
                        {grp.title}
                      </div>
                      <div className="md:col-span-9 flex flex-wrap gap-4">
                        {grp.items.map((sp: any, idx: number) => (
                          <div
                            key={idx}
                            className="px-6 py-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center min-w-[150px] h-16 hover:border-[#3D52FF]/40 transition"
                          >
                            {sp.logoUrl ? (
                              <img
                                src={sp.logoUrl}
                                alt={sp.name}
                                className="max-h-9 max-w-[130px] object-contain"
                              />
                            ) : (
                              <span className="text-xs font-bold tracking-wider text-[#181B2C]">
                                {sp.logoText || sp.name}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 10. TECH GALLERY (Rounded Grid + Lightbox)                        */}
          {/* ================================================================= */}
          <section id="gallery" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-6xl mx-auto space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075] mb-2">
                    <span className="w-5 h-px bg-slate-400" />
                    <span>Moments</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#181B2C] tracking-tight">
                    Summit <span style={{ color: conf.primaryColor }}>Gallery</span>
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#5A6075] max-w-sm">
                  Click any highlight to inspect past keynotes, robotics demos, and engineering labs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {galleryList.map((item: any, idx: number) => (
                  <TechReveal key={item.id} variant="up" delayMs={idx * 70}>
                    <div
                      onClick={() => setLightboxIndex(idx)}
                      className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-200 cursor-pointer shadow-sm hover:shadow-lg transition-all"
                    >
                      <img
                        src={item.url}
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181B2C]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                        <span className="text-xs font-semibold text-white">{item.caption}</span>
                      </div>
                    </div>
                  </TechReveal>
                ))}
              </div>

              {/* Lightbox Modal */}
              {lightboxIndex !== null && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
                  <button
                    onClick={() => setLightboxIndex(null)}
                    className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  <div className="max-w-4xl w-full text-center space-y-4">
                    <img
                      src={galleryList[lightboxIndex]?.url}
                      alt={galleryList[lightboxIndex]?.caption}
                      className="max-h-[75vh] mx-auto rounded-2xl object-contain shadow-2xl"
                    />
                    <p className="text-sm text-slate-200 font-semibold">
                      {galleryList[lightboxIndex]?.caption}
                    </p>
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() =>
                          setLightboxIndex((lightboxIndex - 1 + galleryList.length) % galleryList.length)
                        }
                        className="px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryList.length)}
                        className="px-5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ================================================================= */}
          {/* 11. PROMO CTA BANNER (Dark Navy #1E2235 + Blue Highlight)         */}
          {/* ================================================================= */}
          <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
            <TechReveal variant="up">
              <div
                onClick={() => {
                  setSelectedTier('PREMIUM');
                  setRegModalOpen(true);
                }}
                className="max-w-5xl mx-auto rounded-2xl bg-[#1E2235] text-white px-8 sm:px-14 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 cursor-pointer group hover:bg-[#181B2C] transition-colors shadow-xl"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 text-center sm:text-left">
                  <div>
                    <span
                      className="text-4xl sm:text-5xl font-extrabold tracking-tight"
                      style={{ color: conf.primaryColor }}
                    >
                      30% Off
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      Secure Your Summit Pass Today
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Early-bird engineering and startup delegation rates available for a limited time.
                    </p>
                  </div>
                </div>
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  style={{ backgroundColor: `${conf.primaryColor}22`, color: conf.primaryColor }}
                >
                  <ArrowUpRight className="w-6 h-6" />
                </div>
              </div>
            </TechReveal>
          </section>

          {/* ================================================================= */}
          {/* 12. CONTACT, NEWSLETTER & VENUE                                   */}
          {/* ================================================================= */}
          <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F8F9FC] border-t border-slate-100">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left: Contact Form */}
              <div className="lg:col-span-7 bg-white p-7 sm:p-9 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075] mb-2">
                    <span className="w-5 h-px bg-slate-400" />
                    <span>Get In Touch</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#181B2C]">{conf.contactHeading}</h3>
                  <p className="text-xs sm:text-sm text-[#5A6075] mt-1">{conf.contactSubheading}</p>
                </div>

                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  {contactStatus && (
                    <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 font-semibold">
                      {contactStatus}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={contactFirstName}
                      onChange={(e) => setContactFirstName(e.target.value)}
                      placeholder="First Name *"
                      className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                    />
                    <input
                      type="text"
                      value={contactLastName}
                      onChange={(e) => setContactLastName(e.target.value)}
                      placeholder="Last Name"
                      className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="tel"
                      required
                      value={contactPhoneInput}
                      onChange={(e) => setContactPhoneInput(e.target.value)}
                      placeholder="Phone Number *"
                      className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                    />
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                    />
                  </div>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="Subject (e.g. Sponsorship or Group Pass)"
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                  />
                  <textarea
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Your message..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] placeholder-slate-400 focus:outline-none focus:border-[#3D52FF]"
                  />
                  <button
                    type="submit"
                    disabled={contactLoading}
                    style={{ backgroundColor: conf.primaryColor }}
                    className="px-8 py-3 rounded-full text-white font-semibold text-xs uppercase tracking-wider shadow-sm hover:opacity-90 transition disabled:opacity-50"
                  >
                    {contactLoading ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>

              {/* Right: Newsletter & Venue Info */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6075]">
                    <span className="w-5 h-px bg-slate-400" />
                    <span>Tech Dispatch</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#181B2C]">Subscribe to Updates</h3>
                  <p className="text-xs text-[#5A6075] leading-relaxed">
                    Get keynote announcements, workshop seat alerts, and engineering track releases.
                  </p>
                  <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8F9FC] border border-slate-200 text-xs text-[#181B2C] focus:outline-none focus:border-[#3D52FF]"
                    />
                    <button
                      type="submit"
                      disabled={newsletterLoading}
                      style={{ backgroundColor: conf.primaryColor }}
                      className="px-4 py-2.5 rounded-xl text-white text-xs font-semibold hover:opacity-90 transition"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                  {newsletterStatus && (
                    <p className="text-xs font-medium" style={{ color: conf.primaryColor }}>
                      {newsletterStatus}
                    </p>
                  )}
                </div>

                <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <h4 className="font-bold text-sm text-[#181B2C]">Venue &amp; Direct Desk</h4>
                  <div className="space-y-3 text-xs text-[#5A6075]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: conf.primaryColor }} />
                      <div>
                        <strong className="block text-[#181B2C]">{conf.venue}</strong>
                        <span>{conf.contactLocation || conf.venueAddress}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 shrink-0" style={{ color: conf.primaryColor }} />
                      <span>{conf.contactPhone}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 shrink-0" style={{ color: conf.primaryColor }} />
                      <span>{conf.contactEmail}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

      {/* =================================================================== */}
      {/* SPEAKER DETAIL MODAL (One-Page Friendly)                            */}
      {/* =================================================================== */}
      {selectedArtist && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 text-[#181B2C] shadow-2xl relative">
            <button
              onClick={() => setSelectedArtist(null)}
              aria-label="Close speaker details"
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 rounded-2xl overflow-hidden aspect-square border border-slate-200">
                <img src={selectedArtist.image} alt={selectedArtist.name} className="w-full h-full object-cover" />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <span
                  className="text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full inline-block"
                  style={{ backgroundColor: `${conf.primaryColor}14`, color: conf.primaryColor }}
                >
                  {selectedArtist.genre}
                </span>
                <h3 className="text-2xl font-extrabold text-[#181B2C]">{selectedArtist.name}</h3>
                <p className="text-xs font-semibold text-[#5A6075]">Speaking on {selectedArtist.stage}</p>
                <p className="text-xs sm:text-sm text-[#5A6075] leading-relaxed">{selectedArtist.bio}</p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedArtist(null);
                      setSelectedTier('PREMIUM');
                      setRegModalOpen(true);
                    }}
                    style={{ backgroundColor: conf.primaryColor }}
                    className="px-6 py-2.5 rounded-full text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition"
                  >
                    Get Tickets
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 13. MINIMAL LIGHT FOOTER                                            */}
      {/* =================================================================== */}
      <footer className="bg-white border-t border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A6075]">
          <div>&copy; {new Date().getFullYear()} {conf.festivalName}. Powered by Confera Platform.</div>
          <div className="flex items-center space-x-3 font-semibold text-[#181B2C]">
            <Cpu className="w-4 h-4" style={{ color: conf.primaryColor }} />
            <span>{conf.festivalName}</span>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => navigateTo('home', 'about')} className="hover:text-[#181B2C]">
              About
            </button>
            <span>&bull;</span>
            <button onClick={() => navigateTo('home', 'contact')} className="hover:text-[#181B2C]">
              Contact
            </button>
          </div>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION MODAL / DIGITAL TICKET WORKFLOW                        */}
      {/* =================================================================== */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-8 text-[#181B2C] shadow-2xl relative max-h-[90vh] overflow-y-auto">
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
                  ticketType: ticketSuccess.ticketType || 'PREMIUM',
                  attendeeName: ticketSuccess.attendeeName,
                  attendeeEmail: ticketSuccess.attendeeEmail,
                  attendeeOrg: ticketSuccess.attendeeOrg,
                  status: ticketSuccess.status || 'CONFIRMED',
                  conferenceName: conf.festivalName,
                  eventTitle: conf.festivalName,
                  logoUrl: theme.logoUrl,
                  dateStr: conf.displayDates || 'Summit Dates',
                  timeStr: 'Doors Open 08:30 AM',
                  venueStr: conf.venue || 'Main Convention Center',
                };
                return (
                  <div className="text-center space-y-4 py-2">
                    <PrintableTicketContainer ticket={passData} />
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#181B2C]">
                      Pass Issued!
                    </h3>
                    <p className="text-xs text-[#5A6075]">
                      Download, save, or print your summit pass. Retrieve anytime via{' '}
                      <Link
                        to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
                        className="font-bold hover:underline"
                        style={{ color: conf.primaryColor }}
                      >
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
                        className="px-4 py-2 rounded-xl border border-slate-300 text-[#181B2C] font-bold text-xs hover:bg-slate-50"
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
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: conf.primaryColor }}>
                    Summit Pass Checkout
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#181B2C]">
                    Select Delegate Pass
                  </h3>
                  <p className="text-xs text-[#5A6075] mt-1">
                    Fill in attendee credentials to receive your encrypted entrance badge.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#181B2C] mb-1">Pass Tier</label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-[#181B2C] bg-white focus:outline-none focus:border-[#3D52FF]"
                  >
                    <option value="STANDARD">{conf.tier1Name} ({conf.tier1Price})</option>
                    <option value="PREMIUM">{conf.tier2Name} ({conf.tier2Price})</option>
                    <option value="VIP">{conf.tier3Name} ({conf.tier3Price})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#181B2C] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Taylor Smith"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-[#181B2C] bg-[#F8F9FC] focus:outline-none focus:border-[#3D52FF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#181B2C] mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. taylor@company.io"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-[#181B2C] bg-[#F8F9FC] focus:outline-none focus:border-[#3D52FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#181B2C] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-[#181B2C] bg-[#F8F9FC] focus:outline-none focus:border-[#3D52FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#181B2C] mb-1">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ticketQuantity}
                      onChange={(e) => setTicketQuantity(parseInt(e.target.value) || 1)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-[#181B2C] bg-[#F8F9FC] focus:outline-none focus:border-[#3D52FF]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: conf.primaryColor }}
                  className="w-full mt-4 py-3.5 rounded-full text-white font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition disabled:opacity-50"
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

export default MusicFestival;
