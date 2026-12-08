import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAutoHideNavbar } from '../../hooks/useAutoHideNavbar';
import {
  TicketPassCard,
  TicketPassData,
  TicketActionButtons,
  PrintableTicketContainer,
} from '../../components/tickets/TicketPassCard';
import {
  Music,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Ticket,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Menu,
  X,
  Printer,
  CheckCircle,
  ExternalLink,
  Users,
  Award,
  Coffee,
  Utensils,
  PartyPopper,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  Mail,
  Phone,
  Flame,
  Radio,
  Headphones,
  Compass,
  Heart,
  Share2,
  Check,
  Search,
  Volume2,
  Disc,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';

// =============================================================================
// CENTRALIZED DEFAULT IMAGES FOR MUSIC FESTIVAL TEMPLATE
// =============================================================================
export const DEFAULT_MUSIC_FESTIVAL_IMAGES = {
  heroBg: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1920&q=80',
  heroSecondary: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1920&q=80',
  introImg: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=80',
  ctaBanner: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1920&q=80',
  feature1: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
  feature2: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80',
  feature3: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80',
  feature4: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
  gallery1: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
  gallery2: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80',
  gallery3: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80',
  gallery4: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
  gallery5: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=800&q=80',
  gallery6: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80',
};

// =============================================================================
// CENTRALIZED DEFAULT CONFIGURATION FOR MUSIC FESTIVAL TEMPLATE
// =============================================================================
export const DEFAULT_MUSIC_FESTIVAL_CONFIG = {
  festivalName: 'SOUNDWAVE FESTIVAL 2026',
  festivalSubtitle: 'Three Days of Non-Stop Live Music & Visual Spectacle',
  eventDate: '2026-08-14T18:00:00',
  displayDates: 'Aug 14 – 16, 2026',
  venue: 'Riverside Park Amphitheater, Austin TX',
  venueAddress: '1200 Barton Springs Rd, Austin, TX 78704',
  phone: '+1 (512) 555-MUSIC',
  email: 'hello@soundwavefest.com',
  primaryColor: '#c026d3', // Electric Magenta / Purple
  secondaryColor: '#f97316', // Neon Sunset Orange
  heroBadge: 'LIVE MUSIC EXPERIENCE',
  aboutTitle: 'Experience the Energy of Live Music',
  aboutSubtitle: 'ABOUT THE FESTIVAL',
  aboutDescription:
    'Soundwave Festival is the ultimate celebration of live sound, lighting arts, and community celebration. Over three unforgettable days and nights, world-renowned headliners and trailblazing indie artists share 3 state-of-the-art stages with pristine audio engineering and breathtaking visual productions.',
  check1: 'Over 50 international and breakthrough performers across electronic, indie, and hip-hop',
  check2: '3 immersive stages with 360-degree spatial audio and laser visual displays',
  check3: 'Curated craft culinary village, local food trucks, and interactive art installations',
  sponsorsTagline: 'Proudly supported by our world-class music and creative partners',
  contactEmail: 'hello@soundwavefest.com',
  contactPhone: '+1 (512) 555-MUSIC',

  // Ticket Tiers
  tier1Name: 'Standard Pass',
  tier1Price: '$49',
  tier1Perks: 'General admission all 3 days, Access to Main & Grove stages, Festival mobile guide, Free water refill stations',
  tier2Name: 'Premium Pass',
  tier2Price: '$99',
  tier2Perks: 'All Standard features, Expedited festival entry lanes, Dedicated front-stage viewing zone, Exclusive festival shirt & poster, Air-conditioned lounge access',
  tier3Name: 'VIP Backstage',
  tier3Price: '$199',
  tier3Perks: 'All Premium perks, Backstage hospitality lounge access, Complimentary artisan food & drinks, Dedicated VIP bar & restrooms, Artist meet & greet raffle entry',

  // Stats
  stat1Val: '50+', stat1Label: 'Live Artists',
  stat2Val: '3', stat2Label: 'Festival Days',
  stat3Val: '25K+', stat3Label: 'Music Lovers',
  stat4Val: '3', stat4Label: 'Audio Stages',

  // Feature Cards (Why Attend)
  features: [
    { num: '01', title: 'World-Class Artists', desc: 'Global chart-toppers and breakthrough underground selectors across rock, synth, EDM and hip-hop.', icon: 'Radio' },
    { num: '02', title: 'Live Music Experiences', desc: 'Concert-grade spatial sound rigs and synchronized LED light shows delivering goosebumps.', icon: 'Volume2' },
    { num: '03', title: 'Multiple Music Stages', desc: 'Three simultaneous stages featuring distinct sonic atmospheres from day into night.', icon: 'Flame' },
    { num: '04', title: 'Food and Entertainment', desc: 'Award-winning local food trucks, craft beverage bars, arcade tents, and chillout gardens.', icon: 'Utensils' },
    { num: '05', title: 'Meet Music Lovers', desc: 'Join a vibrant, welcoming family of music obsessives united by rhythm, dance, and discovery.', icon: 'Users' },
    { num: '06', title: 'Unforgettable Memories', desc: 'Sunset anthems, unforgettable encore singalongs, and festival memories to last a lifetime.', icon: 'Heart' },
  ],

  // Artists Lineup
  artists: [
    {
      id: 'aurora-blaze',
      name: 'Aurora Blaze',
      genre: 'Electronic / Synthwave',
      stage: 'Main Arena',
      bio: 'Pioneering synthwave producer and live vocalist renowned for cinematic analog soundscapes and high-energy stage presence.',
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    },
    {
      id: 'the-neon-wolves',
      name: 'The Neon Wolves',
      genre: 'Indie Rock / Post-Punk',
      stage: 'Electric Grove',
      bio: 'Four-piece garage rock sensation known for thunderous drum lines, gritty guitars, and crowd-surfing encores.',
      image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    },
    {
      id: 'dj-cipher',
      name: 'DJ Cipher',
      genre: 'Progressive House & Techno',
      stage: 'Subway Bass Lab',
      bio: 'Underground club hero bringing deep sub-bass grooves, hypnotic arpeggios, and relentless 4/4 beats to the night.',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    },
    {
      id: 'luna-sol',
      name: 'Luna Sol',
      genre: 'Neo-Soul / Afrobeats',
      stage: 'Main Arena',
      bio: 'Critically acclaimed singer-songwriter blending soulful acoustic melodies with infectious West African percussion.',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    },
    {
      id: 'echo-pulse',
      name: 'Echo Pulse',
      genre: 'Ambient Dub & Chill',
      stage: 'Electric Grove',
      bio: 'Duo crafting lush reverbs, modular synthesizer explorations, and downtempo rhythms for twilight listening.',
      image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    },
    {
      id: 'solstice-sound',
      name: 'Solstice Sound',
      genre: 'Psychedelic Funk',
      stage: 'Subway Bass Lab',
      bio: 'High-octane brass and rhythm collective fusing 70s funk breaks with futuristic electronic synthesizers.',
      image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', instagram: '#', spotify: '#' }
    }
  ],

  // Schedules (3 Days)
  schedule: {
    day1: [
      { id: 'd1-1', time: '14:00 - 15:15', artist: 'Opening DJ Showcase', genre: 'Warmup Beats', stage: 'Electric Grove', isBreak: false },
      { id: 'd1-2', time: '15:30 - 16:45', artist: 'Solstice Sound', genre: 'Psychedelic Funk', stage: 'Subway Bass Lab', isBreak: false },
      { id: 'd1-3', time: '16:45 - 17:30', artist: 'Sunset Food & Drink Mixer', genre: 'Festival Break', stage: 'Dining Pavilion', isBreak: true },
      { id: 'd1-4', time: '17:30 - 19:00', artist: 'The Neon Wolves', genre: 'Indie Rock', stage: 'Main Arena', isBreak: false },
      { id: 'd1-5', time: '19:15 - 21:00', artist: 'DJ Cipher', genre: 'Progressive House', stage: 'Subway Bass Lab', isBreak: false },
      { id: 'd1-6', time: '21:30 - 23:30', artist: 'Aurora Blaze (Headliner)', genre: 'Live Synth Spectacle', stage: 'Main Arena', isBreak: false }
    ],
    day2: [
      { id: 'd2-1', time: '13:00 - 14:15', artist: 'Acoustic Morning Sessions', genre: 'Folk / Indie', stage: 'Electric Grove', isBreak: false },
      { id: 'd2-2', time: '14:30 - 16:00', artist: 'Echo Pulse', genre: 'Ambient Dub', stage: 'Subway Bass Lab', isBreak: false },
      { id: 'd2-3', time: '16:00 - 17:00', artist: 'Community DJ Cypher & Breakdance', genre: 'Culture Break', stage: 'Courtyard', isBreak: true },
      { id: 'd2-4', time: '17:00 - 18:45', artist: 'Solstice Sound (Encore Set)', genre: 'Funk & Soul', stage: 'Main Arena', isBreak: false },
      { id: 'd2-5', time: '19:00 - 20:45', artist: 'Luna Sol', genre: 'Neo-Soul & Afrobeat', stage: 'Main Arena', isBreak: false },
      { id: 'd2-6', time: '21:00 - 23:30', artist: 'Midnight Laser Rave with DJ Cipher', genre: 'Peak-Time Techno', stage: 'Subway Bass Lab', isBreak: false }
    ],
    day3: [
      { id: 'd3-1', time: '14:00 - 15:30', artist: 'Rising Indie Showcase', genre: 'Alt-Pop', stage: 'Electric Grove', isBreak: false },
      { id: 'd3-2', time: '15:45 - 17:00', artist: 'Luna Sol (Acoustic Sunset)', genre: 'Soul Roots', stage: 'Main Arena', isBreak: false },
      { id: 'd3-3', time: '17:00 - 18:00', artist: 'Festival Award Announcements', genre: 'Ceremony', stage: 'Main Arena', isBreak: true },
      { id: 'd3-4', time: '18:00 - 19:45', artist: 'The Neon Wolves', genre: 'Rock Finale', stage: 'Main Arena', isBreak: false },
      { id: 'd3-5', time: '20:00 - 22:30', artist: 'Aurora Blaze & Guest All-Stars', genre: 'Grand Finale Showcase', stage: 'Main Arena', isBreak: false },
      { id: 'd3-6', time: '22:30 - 00:00', artist: 'Closing Fireworks & DJ Afterglow', genre: 'Celebration Party', stage: 'All Stages', isBreak: true }
    ]
  },

  // Gallery
  gallery: [
    { id: 'g1', url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80', caption: 'Main Arena Crowd Surge during Midnight Set' },
    { id: 'g2', url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=800&q=80', caption: 'Electrifying Guitar Solo on Electric Grove' },
    { id: 'g3', url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=80', caption: 'Sunset Panorama over Austin Amphitheater' },
    { id: 'g4', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80', caption: 'Laser and Pyrotechnic Stage Display' },
    { id: 'g5', url: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=800&q=80', caption: 'DJ Cipher commanding the Bass Lab crowd' },
    { id: 'g6', url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80', caption: 'Aurora Blaze live vocal performance' }
  ],

  // Testimonials
  testimonials: [
    {
      id: 't1',
      name: 'Maya Lin',
      role: 'Festival Attendee & Indie Musician',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      text: 'Soundwave Festival was hands down the best live music weekend of my life. The audio engineering on the main arena was crystal-clear and the crowd atmosphere was pure euphoria!'
    },
    {
      id: 't2',
      name: 'Marcus Vance',
      role: 'Electronic Music Producer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      text: 'From fast wristband QR check-in to pristine stage production and incredible food stalls, every single detail was executed with absolute perfection. Can not wait for 2026!'
    },
    {
      id: 't3',
      name: 'Chloe Zhang',
      role: 'Creative Arts Journalist',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      text: 'The lineup curation was unmatched—discovering new indie gems alongside monumental headline sets under the stars. The VIP pass was worth every single penny.'
    }
  ],

  // Latest News
  news: [
    {
      id: 'n1',
      title: 'Full 2026 Stage Lineup & Set Times Announced',
      date: 'July 15, 2026',
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      summary: 'Explore the hour-by-hour schedules across all 3 festival stages and discover the official midnight surprise headliner.'
    },
    {
      id: 'n2',
      title: 'Soundwave Expands Artisan Food Village with 20 Local Chefs',
      date: 'July 28, 2026',
      image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80',
      summary: 'From slow-smoked Texas BBQ to vegan street tacos and craft cold brews, check out the complete gourmet food lineup.'
    },
    {
      id: 'n3',
      title: 'Eco-Friendly Festival: 100% Zero Single-Use Plastics',
      date: 'August 02, 2026',
      image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80',
      summary: 'Learn about our comprehensive green initiatives, solar-powered stages, and free reusable stainless steel cups for all ticket holders.'
    }
  ],

  // Sponsors
  sponsors: [
    { name: 'Red Bull Music', tier: 'Title Partner', logoText: 'RED BULL SOUND' },
    { name: 'Spotify Live', tier: 'Platinum', logoText: 'SPOTIFY' },
    { name: 'Pioneer DJ', tier: 'Platinum', logoText: 'PIONEER DJ' },
    { name: 'Roland Sound', tier: 'Gold', logoText: 'ROLAND' },
    { name: 'Marshall Audio', tier: 'Gold', logoText: 'MARSHALL' },
    { name: 'Austin Chronicle', tier: 'Media Partner', logoText: 'AUSTIN CHRONICLE' }
  ]
};

// =============================================================================
// PROPS INTERFACE
// =============================================================================
export interface MusicFestivalProps {
  site?: any;
  isLivePreview?: boolean;
  initialView?: string;
}

export const MusicFestival: React.FC<MusicFestivalProps> = ({ site = {}, isLivePreview = false, initialView = 'home' }) => {
  const theme = site.themeConfig || {};
  const event = site.event || {};

  // Parse sectionsConfig custom overrides
  let customConfig: any = {};
  try {
    if (theme.sectionsConfig) {
      customConfig = typeof theme.sectionsConfig === 'string'
        ? JSON.parse(theme.sectionsConfig)
        : theme.sectionsConfig;
    }
  } catch (e) {}

  // Merge values with defaults
  const conf = {
    ...DEFAULT_MUSIC_FESTIVAL_CONFIG,
    ...theme,
    ...customConfig,
    festivalName: site.name || customConfig.eventName || customConfig.festivalName || event.title || DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalName,
    heroHeading: theme.heroTitle || customConfig.heroTitle || site.name || customConfig.eventName || DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalName,
    festivalSubtitle: theme.heroSubtitle || customConfig.festivalSubtitle || event.tagline || DEFAULT_MUSIC_FESTIVAL_CONFIG.festivalSubtitle,
    displayDates: customConfig.displayDates || DEFAULT_MUSIC_FESTIVAL_CONFIG.displayDates,
    venue: event.venueName || customConfig.venue || DEFAULT_MUSIC_FESTIVAL_CONFIG.venue,
    venueAddress: event.venueAddress || customConfig.venueAddress || DEFAULT_MUSIC_FESTIVAL_CONFIG.venueAddress,
    primaryColor: theme.primaryColor || customConfig.primaryColor || DEFAULT_MUSIC_FESTIVAL_CONFIG.primaryColor,
    secondaryColor: theme.secondaryColor || customConfig.secondaryColor || DEFAULT_MUSIC_FESTIVAL_CONFIG.secondaryColor,
    contactEmail: customConfig.contactEmail || theme.contactEmail || DEFAULT_MUSIC_FESTIVAL_CONFIG.contactEmail,
    contactPhone: customConfig.contactPhone || theme.contactPhone || DEFAULT_MUSIC_FESTIVAL_CONFIG.contactPhone,
    contactHeading: customConfig.contactHeading || theme.contactHeading || 'Contact Management',
    contactSubheading: customConfig.contactSubheading || theme.contactSubheading || 'Have questions about accessibility, vendor spaces, or VIP packages? Drop us a line.',
    contactLocation: customConfig.contactLocation || theme.contactLocation || '',
  };

  // State Management
  const [currentView, setCurrentView] = useState<string>(initialView);
  const [selectedArtist, setSelectedArtist] = useState<any>(null);
  const [activeDay, setActiveDay] = useState<string>('day1');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const navbarVisible = useAutoHideNavbar(headerRef, { isMenuOpen: mobileMenuOpen });
  const [testimonialIndex, setTestimonialIndex] = useState(0);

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

  // Navigate to View or Smooth Scroll
  const navigateTo = (view: string, targetId?: string) => {
    setMobileMenuOpen(false);
    if (view === 'home' && targetId) {
      if (currentView !== 'home') {
        setCurrentView('home');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openArtistDetails = (artist: any) => {
    setSelectedArtist(artist);
    setCurrentView('artist-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Registration Submission Handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLivePreview) {
      setTicketSuccess({
        ticketCode: `SWF-${Math.floor(100000 + Math.random() * 900000)}`,
        ticketType: selectedTier,
        attendeeName: regName || 'Music Festival Delegate',
        attendeeEmail: regEmail || 'fan@soundwave.com',
        quantity: ticketQuantity,
        eventTitle: conf.festivalName
      });
      return;
    }

    setSubmitting(true);
    try {
      const slug = site.slug || 'music-festival';
      const matchedTier = (site.ticketTiers || []).find(
        (t: any) => t.name?.toUpperCase() === selectedTier.toUpperCase() || t.id === selectedTier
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
        ticketType: selectedTier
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
        message: contactMessage.trim()
      });
      setContactStatus(res.data?.message || 'Thank you! Your message has been received by festival management.');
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
        email: newsletterEmail
      });
      setNewsletterStatus(res.data?.message || 'You are on the VIP festival updates list! Check your inbox soon.');
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterStatus(err.response?.data?.message || 'Subscription failed. Please check your email.');
    } finally {
      setNewsletterLoading(false);
      setTimeout(() => setNewsletterStatus(null), 6000);
    }
  };

  // Organizer custom images
  const images = {
    heroBg: customConfig.images?.heroBg || theme.heroBannerUrl || DEFAULT_MUSIC_FESTIVAL_IMAGES.heroBg,
    heroSecondary: customConfig.images?.heroSecondary || DEFAULT_MUSIC_FESTIVAL_IMAGES.heroSecondary,
    introImg: customConfig.images?.introImg || DEFAULT_MUSIC_FESTIVAL_IMAGES.introImg,
    ctaBanner: customConfig.images?.ctaBanner || customConfig.images?.heroSecondary || DEFAULT_MUSIC_FESTIVAL_IMAGES.ctaBanner,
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
    id: s.id || `artist-${idx}`,
    name: s.name,
    genre: s.roleTitle || 'Live Performance',
    stage: s.company || 'Main Arena',
    bio: s.bio || `${s.name} performing live at ${conf.festivalName}.`,
    image: s.avatarUrl || DEFAULT_MUSIC_FESTIVAL_CONFIG.artists[idx % DEFAULT_MUSIC_FESTIVAL_CONFIG.artists.length]?.image || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1,
    socials: { twitter: '#', instagram: '#', spotify: '#' }
  }));
  const artistsList = organizerArtists.length > 0 ? organizerArtists : (conf.artists || DEFAULT_MUSIC_FESTIVAL_CONFIG.artists);

  // Connect organizer sponsors from BuilderPage
  const organizerSponsors = (site.sponsors || []).map((sp: any) => ({
    name: sp.name,
    tier: sp.tier || 'Official Partner',
    logoText: sp.name.toUpperCase(),
    logoUrl: sp.logoUrl
  }));
  const sponsorsList = organizerSponsors.length > 0 ? organizerSponsors : conf.sponsors;

  // Features list with dynamic text
  const featuresList = [
    { num: '01', title: customConfig.feat1Title || theme.feat1Title || conf.features[0]?.title || 'World-Class Artists', desc: customConfig.feat1Desc || theme.feat1Desc || conf.features[0]?.desc || 'Global chart-toppers and breakthrough underground selectors.' },
    { num: '02', title: customConfig.feat2Title || theme.feat2Title || conf.features[1]?.title || 'Live Music Experiences', desc: customConfig.feat2Desc || theme.feat2Desc || conf.features[1]?.desc || 'Concert-grade spatial sound rigs and synchronized LED light shows.' },
    { num: '03', title: customConfig.feat3Title || theme.feat3Title || conf.features[2]?.title || 'Multiple Music Stages', desc: customConfig.feat3Desc || theme.feat3Desc || conf.features[2]?.desc || 'Three simultaneous stages featuring distinct sonic atmospheres.' },
    { num: '04', title: customConfig.feat4Title || theme.feat4Title || conf.features[3]?.title || 'Food and Entertainment', desc: customConfig.feat4Desc || theme.feat4Desc || conf.features[3]?.desc || 'Award-winning local food trucks, craft beverage bars, and arcade tents.' },
    { num: '05', title: customConfig.feat5Title || theme.feat5Title || conf.features[4]?.title || 'Meet Music Lovers', desc: customConfig.feat5Desc || theme.feat5Desc || conf.features[4]?.desc || 'Join a vibrant, welcoming family of music obsessives.' },
    { num: '06', title: customConfig.feat6Title || theme.feat6Title || conf.features[5]?.title || 'Unforgettable Memories', desc: customConfig.feat6Desc || theme.feat6Desc || conf.features[5]?.desc || 'Sunset anthems, unforgettable encore singalongs, and festival memories.' },
  ];

  const defaultFestivalDays = [
    { key: 'day1', id: 'day1', label: 'Day 1 (Friday)', date: 'Aug 14', desc: 'Opening' },
    { key: 'day2', id: 'day2', label: 'Day 2 (Saturday)', date: 'Aug 15', desc: 'Main Stage' },
    { key: 'day3', id: 'day3', label: 'Day 3 (Sunday)', date: 'Aug 16', desc: 'Finale' },
  ];
  const { dayTabs: scheduleDayTabs, scheduleMap: dynamicScheduleMap } = buildDynamicSchedule(
    site,
    conf.schedule || DEFAULT_MUSIC_FESTIVAL_CONFIG.schedule,
    defaultFestivalDays
  );
  const resolvedDay = dynamicScheduleMap[activeDay] ? activeDay : (scheduleDayTabs[0]?.key || 'day1');
  const currentSchedule = dynamicScheduleMap[resolvedDay] || [];
  const galleryList = images.gallery.map((url: string, idx: number) => ({
    id: `g${idx + 1}`,
    url: url,
    caption: conf.gallery[idx]?.caption || `Festival Highlight Moment ${idx + 1}`
  }));
  const testimonials = conf.testimonials || DEFAULT_MUSIC_FESTIVAL_CONFIG.testimonials;

  return (
    <div
      className="min-h-screen overflow-x-clip bg-[#070710] text-slate-100 font-sans selection:bg-fuchsia-600 selection:text-white"
      style={{
        fontFamily: "'Mulish', -apple-system, BlinkMacSystemFont, sans-serif"
      }}
    >
      {/* =================================================================== */}
      {/* 1. TOP CONTACT STRIP                                                */}
      {/* =================================================================== */}
      <div className="bg-[#040409] border-b border-white/5 py-2 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Left: Contact Info */}
          <div className="flex items-center space-x-6 text-[11px]">
            <a href={`tel:${conf.phone}`} className="flex items-center space-x-1.5 hover:text-fuchsia-400 transition">
              <Phone className="w-3.5 h-3.5 text-fuchsia-500" />
              <span>{conf.phone}</span>
            </a>
            <a href={`mailto:${conf.email}`} className="flex items-center space-x-1.5 hover:text-fuchsia-400 transition">
              <Mail className="w-3.5 h-3.5 text-fuchsia-500" />
              <span>{conf.email}</span>
            </a>
          </div>

          {/* Right: Social Media Icons */}
          <div className="flex items-center space-x-3 text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 hidden md:inline">Follow Festival</span>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition" aria-label="Instagram">
              <Instagram className="w-3.5 h-3.5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition" aria-label="Twitter">
              <Twitter className="w-3.5 h-3.5" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition" aria-label="Facebook">
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition" aria-label="YouTube">
              <Youtube className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. NAVBAR (Sticky & Responsive)                                     */}
      {/* =================================================================== */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-[#070710]/95 backdrop-blur-md border-b border-white/10 transition-transform duration-300 ease-in-out ${
          navbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Left: Music Festival Logo & Event Name */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center space-x-3 group text-left"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={conf.festivalName} className="h-11 max-w-[170px] object-contain rounded-xl" />
            ) : (
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-fuchsia-600/30 group-hover:scale-105 transition-transform"
                style={{
                  background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #7928ca 100%)`
                }}
              >
                <Music className="w-6 h-6" />
              </div>
            )}
            <div className="flex flex-col">
              <span
                className="font-black text-base sm:text-lg tracking-tight text-white leading-tight uppercase"
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                {conf.festivalName}
              </span>
              <span className="text-[10px] font-extrabold tracking-widest text-fuchsia-400 uppercase">
                Music Festival 2026
              </span>
            </div>
          </button>

          {/* Center Navigation Links (Only the 5 required links) */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-bold uppercase tracking-wider text-slate-300">
            <button
              onClick={() => navigateTo('home')}
              className={`hover:text-fuchsia-400 transition ${currentView === 'home' ? 'text-fuchsia-400' : ''}`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('home', 'about')}
              className="hover:text-fuchsia-400 transition"
            >
              About
            </button>
            <button
              onClick={() => navigateTo('home', 'schedules')}
              className="hover:text-fuchsia-400 transition"
            >
              Schedules
            </button>
            <button
              onClick={() => navigateTo('home', 'speakers')}
              className="hover:text-fuchsia-400 transition"
            >
              Speakers
            </button>
            <button
              onClick={() => navigateTo('home', 'sponsors')}
              className="hover:text-fuchsia-400 transition"
            >
              Sponsors
            </button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-orange-400 hover:text-orange-300 transition">
              Find My Ticket
            </Link>
          </nav>

          {/* Top-Right: Prominent REGISTER NOW Button */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => {
                setSelectedTier('PREMIUM');
                setRegModalOpen(true);
              }}
              style={{
                background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
              }}
              className="px-6 py-3 rounded-full text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-fuchsia-600/30 hover:scale-105 active:scale-95 transition-all"
            >
              Register Now
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-white/10 transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-fuchsia-400" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0d0d18] border-b border-white/10 px-6 py-6 space-y-4 animate-fadeIn">
            <nav className="flex flex-col space-y-3 text-sm font-bold uppercase tracking-wider text-slate-200">
              <button
                onClick={() => navigateTo('home')}
                className="text-left py-2 hover:text-fuchsia-400 border-b border-white/5"
              >
                Home
              </button>
              <button
                onClick={() => navigateTo('home', 'about')}
                className="text-left py-2 hover:text-fuchsia-400 border-b border-white/5"
              >
                About
              </button>
              <button
                onClick={() => navigateTo('home', 'schedules')}
                className="text-left py-2 hover:text-fuchsia-400 border-b border-white/5"
              >
                Schedules
              </button>
              <button
                onClick={() => navigateTo('home', 'speakers')}
                className="text-left py-2 hover:text-fuchsia-400 border-b border-white/5"
              >
                Speakers / Artists
              </button>
              <button
                onClick={() => navigateTo('home', 'sponsors')}
                className="text-left py-2 hover:text-fuchsia-400 border-b border-white/5"
              >
                Sponsors
              </button>
              <Link
                to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
                onClick={() => setMobileMenuOpen(false)}
                className="text-left py-2 text-orange-400 hover:text-orange-300 border-b border-white/5"
              >
                Find My Ticket
              </Link>
            </nav>
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSelectedTier('PREMIUM');
                  setRegModalOpen(true);
                }}
                style={{
                  background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                }}
                className="w-full py-3.5 rounded-full text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-fuchsia-600/30"
              >
                Register Now
              </button>
            </div>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* CONDITIONAL VIEW RENDERING: HOME VIEW (ALL 14 SECTIONS)             */}
      {/* =================================================================== */}
      {currentView === 'home' && (
        <main>
          {/* ================================================================= */}
          {/* 3. HERO SECTION (High Energy Concert Background)                  */}
          {/* ================================================================= */}
          <section id="home" className="relative min-h-[700px] lg:min-h-[780px] flex items-center justify-center overflow-hidden">
            {/* Background Image with Dark Contrast Overlay */}
            <div className="absolute inset-0 z-0">
              <img
                src={images.heroBg}
                alt="Music Festival Crowd Concert"
                className="w-full h-full object-cover object-center scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070710] via-[#070710]/80 to-[#070710]/60" />
              <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#070710]/40 to-[#070710]/95" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center flex flex-col items-center">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-fuchsia-950/70 border border-fuchsia-500/40 text-xs font-black tracking-widest text-fuchsia-300 uppercase mb-6 shadow-lg shadow-fuchsia-900/30">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{conf.heroBadge || 'LIVE MUSIC EXPERIENCE'}</span>
              </div>

              {/* Main Headline */}
              <h1
                className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] text-white uppercase drop-shadow-lg break-words"
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                {conf.heroHeading}
              </h1>

              {/* Subtitle */}
              <p className="mt-5 text-base sm:text-xl text-slate-300 max-w-2xl font-medium leading-relaxed">
                {conf.festivalSubtitle}
              </p>

              {/* Dates & Location */}
              <div className="mt-8 flex flex-wrap justify-center items-center gap-4 text-xs sm:text-sm font-bold">
                <div className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-slate-200">
                  <Calendar className="w-4 h-4 text-fuchsia-400" />
                  <span>{conf.displayDates}</span>
                </div>
                <div className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-black/60 border border-white/15 backdrop-blur-md text-slate-200">
                  <MapPin className="w-4 h-4 text-orange-400" />
                  <span>{conf.venue}</span>
                </div>
              </div>

              {/* Live Countdown Timer */}
              <div className="mt-10 p-4 sm:p-6 rounded-3xl bg-black/70 border border-fuchsia-500/30 backdrop-blur-md max-w-xl w-full shadow-2xl shadow-fuchsia-950/50">
                {timeLeft.status === 'LIVE' ? (
                  <div className="py-2 text-center">
                    <span className="inline-flex items-center space-x-2 text-base sm:text-xl font-black uppercase tracking-widest text-emerald-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Event Is Live</span>
                    </span>
                  </div>
                ) : timeLeft.status === 'ENDED' ? (
                  <div className="py-2 text-center">
                    <span className="text-base sm:text-xl font-black uppercase tracking-widest text-slate-300">
                      Event Has Ended
                    </span>
                  </div>
                ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <span className="block text-2xl sm:text-4xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-fuchsia-400">Days</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <span className="block text-2xl sm:text-4xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-fuchsia-400">Hours</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <span className="block text-2xl sm:text-4xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-fuchsia-400">Mins</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <span className="block text-2xl sm:text-4xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-orange-400">Secs</span>
                  </div>
                </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-10 flex flex-wrap justify-center items-center gap-4">
                <button
                  onClick={() => {
                    setSelectedTier('PREMIUM');
                    setRegModalOpen(true);
                  }}
                  style={{
                    background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                  }}
                  className="inline-flex items-center space-x-2 px-8 py-4 rounded-full font-black text-xs sm:text-sm uppercase tracking-wider text-white shadow-xl shadow-fuchsia-600/40 hover:scale-105 active:scale-95 transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Buy Tickets</span>
                </button>
                <button
                  onClick={() => navigateTo('home', 'speakers')}
                  className="px-8 py-4 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md transition hover:scale-105"
                >
                  Explore Lineup
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 4. ABOUT THE FESTIVAL (Two-Column Layout)                          */}
          {/* ================================================================= */}
          <section id="about" className="py-24 px-6 bg-[#0c0c16] border-y border-white/5">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Photograph */}
              <div className="lg:col-span-6 relative group">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/10 aspect-[4/3]">
                  <img
                    src={images.introImg}
                    alt="Live Stage Concert Guitarist"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center text-xs text-white">
                    <span className="font-bold uppercase tracking-wider text-fuchsia-400">Austin, Texas</span>
                    <span className="font-mono text-slate-300">3 Stages &bull; 50+ Acts</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Narrative */}
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1.5 rounded-full inline-block">
                  {conf.aboutSubtitle}
                </span>

                <h2
                  className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  {conf.aboutTitle}
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                  {conf.aboutDescription}
                </p>

                {/* 3-Point Checklist */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm text-slate-200">{conf.check1}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm text-slate-200">{conf.check2}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-sm text-slate-200">{conf.check3}</span>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => navigateTo('event-details')}
                    className="inline-flex items-center space-x-2 px-7 py-3 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-fuchsia-600/30 transition hover:scale-105"
                  >
                    <span>Discover More</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 5. WHY ATTEND (6 Numbered Feature Cards 01-06)                    */}
          {/* ================================================================= */}
          <section className="py-24 px-6 bg-[#070710]">
            <div className="max-w-6xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                  Festival Highlights
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  Why You Can't Miss This
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Carefully engineered stages, electrifying performances, and immersive festival energy designed for lifelong memories.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuresList.map((f: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-8 rounded-3xl bg-[#0f0f1c] border border-white/5 hover:border-fuchsia-500/50 hover:bg-[#141426] transition-all duration-300 relative group flex flex-col justify-between"
                  >
                    <div>
                      {/* Number Badge */}
                      <div className="flex items-center justify-between mb-6">
                        <span
                          className="text-3xl font-black text-fuchsia-500"
                          style={{ fontFamily: "'Poppins', sans-serif" }}
                        >
                          {f.num}
                        </span>
                        <div className="w-10 h-10 rounded-2xl bg-white/5 text-fuchsia-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Music className="w-5 h-5" />
                        </div>
                      </div>

                      <h3
                        className="text-xl font-bold text-white mb-2"
                        style={{ fontFamily: "'Poppins', sans-serif" }}
                      >
                        {f.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 6. ARTIST LINEUP (Meet the Artists Grid)                          */}
          {/* ================================================================= */}
          <section id="speakers" className="py-24 px-6 bg-[#0c0c16] border-y border-white/5">
            <div className="max-w-6xl mx-auto space-y-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                    World-Class Talent
                  </span>
                  <h2
                    className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase mt-2"
                    style={{ fontFamily: "'Poppins', sans-serif" }}
                  >
                    Meet the Artists
                  </h2>
                </div>
                <button
                  onClick={() => navigateTo('artists')}
                  className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-full border border-fuchsia-500/40 text-xs font-bold text-fuchsia-300 hover:bg-fuchsia-500/10 transition self-start sm:self-auto uppercase tracking-wider"
                >
                  <span>View All Artists</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4 Featured Artist Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {artistsList.slice(0, 4).map((artist: any) => (
                  <div
                    key={artist.id}
                    onClick={() => openArtistDetails(artist)}
                    className="group relative rounded-3xl overflow-hidden bg-[#111122] border border-white/5 hover:border-fuchsia-500 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                  >
                    {/* Artist Image */}
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={artist.image}
                        alt={artist.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111122] via-transparent to-transparent opacity-80" />

                      {/* Social Icons (Hover Reveal) */}
                      <div className="absolute top-3 right-3 flex flex-col space-y-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="w-7 h-7 rounded-full bg-black/70 backdrop-blur-md flex items-center justify-center text-white hover:text-fuchsia-400">
                          <Instagram className="w-3.5 h-3.5" />
                        </span>
                        <span className="w-7 h-7 rounded-full bg-black/70 backdrop-blur-md flex items-center justify-center text-white hover:text-fuchsia-400">
                          <Twitter className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Artist Meta */}
                    <div className="p-5 text-center">
                      <h3
                        className="font-bold text-lg text-white group-hover:text-fuchsia-400 transition"
                        style={{ fontFamily: "'Poppins', sans-serif" }}
                      >
                        {artist.name}
                      </h3>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-orange-400 mt-1">
                        {artist.genre}
                      </p>
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        {artist.stage}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 7. EVENT SCHEDULE (Interactive Multi-Day Timeline)                */}
          {/* ================================================================= */}
          <section id="schedules" className="py-24 px-6 bg-[#070710]">
            <div className="max-w-5xl mx-auto space-y-12">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                  Timeline & Stages
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  Performance Schedule
                </h2>
                <p className="text-sm text-slate-400">
                  Select a festival day to view artist performance slots, stage assignments, and special encore showcases.
                </p>
              </div>

              {/* Day Tabs */}
              <div className="flex flex-wrap justify-center gap-3">
                {scheduleDayTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveDay(tab.key)}
                    className={`px-6 py-3.5 rounded-2xl text-xs sm:text-sm font-bold uppercase tracking-wider transition-all flex flex-col items-center min-w-[120px] ${
                      resolvedDay === tab.key
                        ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-lg shadow-fuchsia-900/40'
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[10px] opacity-75">{tab.date}</span>
                  </button>
                ))}
              </div>

              {/* Performance Rows */}
              <div className="space-y-4">
                {currentSchedule.map((item: any) => (
                  <div
                    key={item.id}
                    className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      item.isBreak
                        ? 'bg-amber-950/20 border-amber-600/30'
                        : 'bg-[#0f0f1c] border-white/5 hover:border-fuchsia-500/40'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      {/* Time Slot Badge */}
                      <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-fuchsia-400 font-mono text-xs font-bold shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.time}</span>
                      </div>

                      {/* Performance Details */}
                      <div>
                        <h4
                          className="text-base font-bold text-white"
                          style={{ fontFamily: "'Poppins', sans-serif" }}
                        >
                          {item.artist}
                        </h4>
                        <span className="text-xs text-slate-400">{item.genre}</span>
                      </div>
                    </div>

                    {/* Stage Badge */}
                    <div className="flex items-center space-x-3 self-end sm:self-auto">
                      <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-fuchsia-950/60 text-fuchsia-300 border border-fuchsia-500/30">
                        {item.stage}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-4">
                <button
                  onClick={() => navigateTo('schedule')}
                  className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-fuchsia-400 hover:text-fuchsia-300"
                >
                  <span>Explore Full Multi-Stage Timetable</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 8. TICKET PACKAGES (Standard, Premium, VIP)                       */}
          {/* ================================================================= */}
          <section id="tickets" className="py-24 px-6 bg-[#0c0c16] border-y border-white/5">
            <div className="max-w-6xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                  Delegate Passes
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  Ticket Packages
                </h2>
                <p className="text-sm text-slate-400">
                  Select your festival access level. All tickets include digital mobile barcode passes and re-entry privileges.
                </p>
              </div>

              {/* 3 Ticket Pricing Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Standard Pass */}
                <div className="p-8 rounded-3xl bg-[#0f0f1c] border border-white/10 flex flex-col justify-between hover:border-white/20 transition-all">
                  <div>
                    <h3 className="font-bold text-lg text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {conf.tier1Name}
                    </h3>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-5xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {conf.tier1Price}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">/ 3-day pass</span>
                    </div>

                    <ul className="mt-8 space-y-3 text-xs text-slate-300">
                      {conf.tier1Perks.split(',').map((perk: string, idx: number) => (
                        <li key={idx} className="flex items-center space-x-2.5">
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{perk.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedTier('STANDARD');
                      setRegModalOpen(true);
                    }}
                    className="w-full mt-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    Buy Standard Pass
                  </button>
                </div>

                {/* Premium Pass (Highlighted / Recommended) */}
                <div className="p-8 rounded-3xl bg-gradient-to-b from-[#190d2e] to-[#120824] border-2 border-fuchsia-500 shadow-2xl shadow-fuchsia-950/60 flex flex-col justify-between relative transform md:-translate-y-2">
                  <span className="absolute -top-3.5 right-6 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-gradient-to-r from-fuchsia-600 to-orange-500 text-white shadow-md">
                    Recommended
                  </span>

                  <div>
                    <h3 className="font-bold text-lg text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {conf.tier2Name}
                    </h3>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-5xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {conf.tier2Price}
                      </span>
                      <span className="text-xs text-fuchsia-300 ml-2">/ 3-day pass</span>
                    </div>

                    <ul className="mt-8 space-y-3 text-xs text-slate-200">
                      {conf.tier2Perks.split(',').map((perk: string, idx: number) => (
                        <li key={idx} className="flex items-center space-x-2.5">
                          <CheckCircle className="w-4 h-4 text-fuchsia-400 shrink-0" />
                          <span>{perk.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedTier('PREMIUM');
                      setRegModalOpen(true);
                    }}
                    style={{
                      background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                    }}
                    className="w-full mt-8 py-3.5 rounded-full text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-fuchsia-600/40 hover:scale-105 active:scale-95 transition-all"
                  >
                    Buy Premium Pass
                  </button>
                </div>

                {/* VIP Backstage */}
                <div className="p-8 rounded-3xl bg-[#0f0f1c] border border-white/10 flex flex-col justify-between hover:border-white/20 transition-all">
                  <div>
                    <h3 className="font-bold text-lg text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {conf.tier3Name}
                    </h3>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-5xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {conf.tier3Price}
                      </span>
                      <span className="text-xs text-slate-400 ml-2">/ VIP all-access</span>
                    </div>

                    <ul className="mt-8 space-y-3 text-xs text-slate-300">
                      {conf.tier3Perks.split(',').map((perk: string, idx: number) => (
                        <li key={idx} className="flex items-center space-x-2.5">
                          <CheckCircle className="w-4 h-4 text-orange-400 shrink-0" />
                          <span>{perk.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedTier('VIP');
                      setRegModalOpen(true);
                    }}
                    className="w-full mt-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    Buy VIP Pass
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 9. FESTIVAL GALLERY (With Lightbox)                               */}
          {/* ================================================================= */}
          <section id="gallery" className="py-24 px-6 bg-[#070710]">
            <div className="max-w-6xl mx-auto space-y-12">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                  Visual Memories
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  Festival Gallery
                </h2>
                <p className="text-sm text-slate-400">
                  Click any photo to explore our high-resolution concert gallery and stage moments.
                </p>
              </div>

              {/* 6-Photo Responsive Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleryList.map((item: any, idx: number) => (
                  <div
                    key={item.id}
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative rounded-3xl overflow-hidden aspect-[4/3] bg-black/60 border border-white/10 cursor-pointer shadow-lg hover:border-fuchsia-500/60 transition-all duration-300"
                  >
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                      <span className="text-xs font-bold text-white">{item.caption}</span>
                    </div>
                  </div>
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
                    <p className="text-sm text-slate-200 font-semibold">{galleryList[lightboxIndex]?.caption}</p>
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex - 1 + galleryList.length) % galleryList.length)}
                        className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryList.length)}
                        className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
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
          {/* 10. SECOND TICKET CALL TO ACTION (Full-Width Promo Banner)         */}
          {/* ================================================================= */}
          <section className="relative py-28 px-6 overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img
                src={images.ctaBanner}
                alt="Concert Sunset Stage"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#070710]/95 via-[#070710]/80 to-[#7928ca]/70" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-fuchsia-300 bg-white/10 px-4 py-1.5 rounded-full inline-block backdrop-blur-md">
                Limited Pass Allocation
              </span>
              <h2
                className="text-4xl sm:text-6xl font-black text-white tracking-tight uppercase"
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                Don't Miss the Music Experience
              </h2>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
                Early bird tiers sell out fast every year. Secure your digital pass today and prepare for three days of rhythm and wonder.
              </p>
              <div className="pt-4">
                <button
                  onClick={() => {
                    setSelectedTier('PREMIUM');
                    setRegModalOpen(true);
                  }}
                  style={{
                    background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                  }}
                  className="px-10 py-4 rounded-full text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-2xl shadow-fuchsia-600/50 hover:scale-105 active:scale-95 transition-all"
                >
                  Get Your Ticket Now &rarr;
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 11. CONTACT (Two-Column Section)                                  */}
          {/* ================================================================= */}
          <section id="contact" className="py-24 px-6 bg-[#0c0c16] border-t border-white/5">
            <div className="max-w-6xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                  Get In Touch
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  {conf.contactHeading}
                </h2>
                <p className="text-sm text-slate-400">
                  {conf.contactSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Left: Contact Form */}
                <div className="lg:col-span-7 p-8 rounded-3xl bg-[#0f0f1c] border border-white/10">
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    {contactStatus && (
                      <div className="p-3.5 rounded-xl bg-fuchsia-950/60 border border-fuchsia-500/40 text-xs text-fuchsia-200 font-semibold">
                        {contactStatus}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">First Name *</label>
                        <input
                          type="text"
                          required
                          value={contactFirstName}
                          onChange={(e) => setContactFirstName(e.target.value)}
                          placeholder="e.g. Alex"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Last Name</label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={(e) => setContactLastName(e.target.value)}
                          placeholder="e.g. Morgan"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={contactPhoneInput}
                          onChange={(e) => setContactPhoneInput(e.target.value)}
                          placeholder="+92 313 5399064"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="e.g. alex@music.com"
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Subject</label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        placeholder="e.g. VIP Accommodations / Press Inquiry"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Message</label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="How can festival coordinators help you?"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="w-full px-8 py-3 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-fuchsia-600/30 transition disabled:opacity-50"
                    >
                      {contactLoading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>

                {/* Right: Festival Venue & Location Placeholder */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="p-8 rounded-3xl bg-[#0f0f1c] border border-white/10 space-y-4">
                    <h3 className="font-bold text-lg text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      Venue & Headquarters
                    </h3>

                    <div className="space-y-3 text-xs text-slate-300">
                      <div className="flex items-start space-x-3">
                        <MapPin className="w-4 h-4 text-fuchsia-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block text-white">{conf.venue}</strong>
                          <span>{conf.contactLocation || conf.venueAddress}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-fuchsia-400 shrink-0" />
                        <span>{conf.contactPhone}</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-fuchsia-400 shrink-0" />
                        <span>{conf.contactEmail}</span>
                      </div>
                    </div>

                    {/* Interactive Map Placeholder */}
                    <div className="pt-2">
                      <div className="w-full h-44 rounded-2xl bg-[#080812] border border-white/10 flex flex-col items-center justify-center text-center p-4 text-slate-400 space-y-2">
                        <Compass className="w-8 h-8 text-fuchsia-500 animate-pulse" />
                        <span className="text-xs font-bold text-slate-200">Austin Riverside Festival Grounds</span>
                        <span className="text-[10px] text-slate-500">Free Shuttle service from downtown transit stations</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* SPONSORS SECTION                                                  */}
          {/* ================================================================= */}
          <section id="sponsors" className="py-16 px-6 bg-[#070710] border-t border-white/5">
            <div className="max-w-6xl mx-auto space-y-8 text-center">
              <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
                {conf.sponsorsTagline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-80 hover:opacity-100 transition-opacity">
                {sponsorsList.map((sp: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    {sp.logoUrl ? (
                      <img src={sp.logoUrl} alt={sp.name} className="h-8 max-w-[130px] object-contain" />
                    ) : (
                      <span className="text-xs font-mono font-bold tracking-wider text-slate-300">
                        {sp.logoText || sp.name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =================================================================== */}
      {/* INNER PAGES (Cleanly Integrated Subviews)                           */}
      {/* =================================================================== */}

      {/* A. INNER PAGE: FULL EVENT SCHEDULE */}
      {currentView === 'schedule' && (
        <div className="py-16 px-6 max-w-5xl mx-auto space-y-10 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs text-fuchsia-400 font-bold uppercase tracking-wider">
            <button onClick={() => navigateTo('home')} className="hover:underline">Home</button>
            <span>/</span>
            <span>Complete Festival Schedule</span>
          </div>

          <div>
            <h1 className="text-4xl sm:text-5xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Festival Schedule & Timetable
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Full multi-day schedule with artist performance stages and audio visual specifications.
            </p>
          </div>

          {/* Day selection */}
          <div className="flex flex-wrap gap-3">
            {scheduleDayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveDay(tab.key)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
                  resolvedDay === tab.key ? 'bg-fuchsia-600 text-white' : 'bg-white/5 text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {currentSchedule.map((slot: any) => (
              <div key={slot.id} className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-fuchsia-400 font-bold">{slot.time}</div>
                  <h3 className="text-xl font-bold text-white mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>{slot.artist}</h3>
                  <span className="text-xs text-slate-400">{slot.genre}</span>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-white/5 text-xs font-bold text-orange-400 self-start sm:self-auto">
                  {slot.stage}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-6">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-fuchsia-400 hover:underline">
              &larr; Return to Festival Homepage
            </button>
          </div>
        </div>
      )}

      {/* B. INNER PAGE: EVENT DETAILS */}
      {currentView === 'event-details' && (
        <div className="py-16 px-6 max-w-4xl mx-auto space-y-8 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs text-fuchsia-400 font-bold uppercase tracking-wider">
            <button onClick={() => navigateTo('home')} className="hover:underline">Home</button>
            <span>/</span>
            <span>Event Details</span>
          </div>

          <h1 className="text-4xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Event Details & Guidelines
          </h1>

          <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
            <div className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 space-y-3">
              <h3 className="text-lg font-bold text-white">Entry & Wristband Exchange</h3>
              <p>Gates open daily at 1:00 PM. Exchange your digital QR ticket pass for an RFID festival wristband at the Main Gate Box Office. Re-entry is permitted until 9:00 PM daily.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 space-y-3">
              <h3 className="text-lg font-bold text-white">Transportation & Parking</h3>
              <p>Designated parking lots are located at South Congress Station. Dedicated festival shuttles run every 10 minutes between downtown Austin hotels and the Amphitheater entrance.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 space-y-3">
              <h3 className="text-lg font-bold text-white">Safety & Sustainability</h3>
              <p>Soundwave is a zero-waste event. Free hydration stations are available across all zones. Medical and welfare staff are stationed adjacent to the Grove Stage 24/7.</p>
            </div>
          </div>

          <button onClick={() => navigateTo('home')} className="text-xs font-bold text-fuchsia-400 hover:underline">
            &larr; Return to Festival Homepage
          </button>
        </div>
      )}

      {/* C. INNER PAGE: ALL ARTISTS */}
      {currentView === 'artists' && (
        <div className="py-16 px-6 max-w-6xl mx-auto space-y-10 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs text-fuchsia-400 font-bold uppercase tracking-wider">
            <button onClick={() => navigateTo('home')} className="hover:underline">Home</button>
            <span>/</span>
            <span>All Artists</span>
          </div>

          <div>
            <h1 className="text-4xl sm:text-5xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Artist Lineup Directory
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Browse the complete roster of confirmed headliners, selectors, and guest collectives.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {artistsList.map((artist: any) => (
              <div
                key={artist.id}
                onClick={() => openArtistDetails(artist)}
                className="p-6 rounded-3xl bg-[#0f0f1c] border border-white/10 hover:border-fuchsia-500 cursor-pointer transition flex flex-col justify-between"
              >
                <div>
                  <img src={artist.image} alt={artist.name} className="w-full h-56 object-cover rounded-2xl mb-4" />
                  <h3 className="text-xl font-bold text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>{artist.name}</h3>
                  <span className="text-xs text-fuchsia-400 font-bold uppercase">{artist.genre}</span>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">{artist.bio}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-white/5 flex justify-between items-center text-xs">
                  <span className="text-orange-400 font-semibold">{artist.stage}</span>
                  <span className="text-fuchsia-400 font-bold">View Profile &rarr;</span>
                </div>
              </div>
            ))}
          </div>

          <button onClick={() => navigateTo('home')} className="text-xs font-bold text-fuchsia-400 hover:underline">
            &larr; Return to Festival Homepage
          </button>
        </div>
      )}

      {/* D. INNER PAGE: ARTIST DETAIL (/artists/[slug]) */}
      {currentView === 'artist-detail' && selectedArtist && (
        <div className="py-16 px-6 max-w-4xl mx-auto space-y-10 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs text-fuchsia-400 font-bold uppercase tracking-wider">
            <button onClick={() => navigateTo('home')} className="hover:underline">Home</button>
            <span>/</span>
            <button onClick={() => navigateTo('artists')} className="hover:underline">Artists</button>
            <span>/</span>
            <span>{selectedArtist.name}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 rounded-3xl overflow-hidden aspect-square border border-white/10 shadow-2xl">
              <img src={selectedArtist.image} alt={selectedArtist.name} className="w-full h-full object-cover" />
            </div>

            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
                {selectedArtist.genre}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {selectedArtist.name}
              </h1>
              <div className="text-xs text-orange-400 font-bold">
                Performing Live on {selectedArtist.stage}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedArtist.bio}
              </p>

              <div className="pt-4 flex items-center space-x-3 text-slate-400">
                <span className="text-xs uppercase font-bold text-slate-500">Connect:</span>
                <a href="#instagram" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="#twitter" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-fuchsia-600 hover:text-white transition">
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex justify-between">
            <button onClick={() => navigateTo('artists')} className="text-xs font-bold text-fuchsia-400 hover:underline">
              &larr; Back to Lineup Directory
            </button>
            <button
              onClick={() => {
                setSelectedTier('PREMIUM');
                setRegModalOpen(true);
              }}
              className="px-6 py-2.5 rounded-full bg-fuchsia-600 text-white text-xs font-bold uppercase tracking-wider"
            >
              Get Tickets to See {selectedArtist.name}
            </button>
          </div>
        </div>
      )}

      {/* E. INNER PAGE: SPONSORS (Organized by Tier) */}
      {currentView === 'sponsors' && (
        <div className="py-16 px-6 max-w-5xl mx-auto space-y-12 animate-fadeIn">
          <div className="flex items-center space-x-2 text-xs text-fuchsia-400 font-bold uppercase tracking-wider">
            <button onClick={() => navigateTo('home')} className="hover:underline">Home</button>
            <span>/</span>
            <span>Festival Sponsors & Partners</span>
          </div>

          <div>
            <h1 className="text-4xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Our Official Partners
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Soundwave Festival is made possible through visionary brand collaborations and media partnerships.
            </p>
          </div>

          {/* Tier groups */}
          <div className="space-y-10">
            <div>
              <h3 className="text-xs font-extrabold text-fuchsia-400 uppercase tracking-widest mb-4">Title & Platinum Partners</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {conf.sponsors.slice(0, 3).map((sp: any, i: number) => (
                  <div key={i} className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 text-center font-bold text-white">
                    {sp.name}
                    <span className="block text-[10px] text-fuchsia-400 mt-1 uppercase font-normal">{sp.tier}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold text-orange-400 uppercase tracking-widest mb-4">Gold & Media Supporters</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {conf.sponsors.slice(3).map((sp: any, i: number) => (
                  <div key={i} className="p-6 rounded-2xl bg-[#0f0f1c] border border-white/10 text-center font-bold text-white">
                    {sp.name}
                    <span className="block text-[10px] text-orange-400 mt-1 uppercase font-normal">{sp.tier}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button onClick={() => navigateTo('home')} className="text-xs font-bold text-fuchsia-400 hover:underline">
            &larr; Return to Festival Homepage
          </button>
        </div>
      )}

      {/* F. INNER PAGE: COMING SOON / VIP WAITLIST */}
      {currentView === 'coming-soon' && (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-6 animate-fadeIn">
          <span className="text-xs font-black uppercase tracking-widest text-fuchsia-400 bg-fuchsia-950/70 border border-fuchsia-500/30 px-3.5 py-1 rounded-full">
            Coming Soon
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white uppercase" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Soundwave 2027 Pre-Registration
          </h1>
          <p className="text-sm text-slate-300 max-w-md">
            Join the priority notification list to receive 48-hour early bird ticket access and surprise lineup releases.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md w-full">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="px-4 py-3 rounded-full bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500 flex-1"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider"
            >
              Notify Me
            </button>
          </form>

          {newsletterStatus && <div className="text-xs text-fuchsia-300">{newsletterStatus}</div>}

          <button onClick={() => navigateTo('home')} className="text-xs font-bold text-fuchsia-400 hover:underline pt-4">
            &larr; Return to Festival Homepage
          </button>
        </div>
      )}

      {/* G. INNER PAGE: SHARED 404 PAGE */}
      {currentView === 'not-found' && (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-6 animate-fadeIn">
          <span className="text-6xl font-black text-fuchsia-500" style={{ fontFamily: "'Poppins', sans-serif" }}>404</span>
          <h1 className="text-2xl sm:text-3xl font-black text-white uppercase">Lost in the Festival Grounds</h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            The page you requested could not be found. Head back to the main stage to check out the music schedule.
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="px-6 py-3 rounded-full bg-fuchsia-600 text-white text-xs font-bold uppercase tracking-wider"
          >
            Return to Main Stage
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 14. FOOTER (Clean, Comprehensive, Responsive)                       */}
      {/* =================================================================== */}
      <footer className="bg-[#040409] border-t border-white/5 py-16 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Col 1: Brand & Description */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={conf.festivalName} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{
                      background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                    }}
                  >
                    <Music className="w-5 h-5" />
                  </div>
                )}
                <span className="font-black text-base text-white uppercase tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  {conf.festivalName}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Austin's premier annual live music festival featuring 3 immersive audio-visual stages, global headliners, and community celebration.
              </p>
            </div>

            {/* Col 2: Quick Navigation */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200 mb-4">Quick Navigation</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><button onClick={() => navigateTo('home')} className="hover:text-fuchsia-400">Home</button></li>
                <li><button onClick={() => navigateTo('home', 'about')} className="hover:text-fuchsia-400">About the Festival</button></li>
                <li><button onClick={() => navigateTo('home', 'schedules')} className="hover:text-fuchsia-400">Festival Schedules</button></li>
                <li><button onClick={() => navigateTo('home', 'speakers')} className="hover:text-fuchsia-400">Artists Lineup</button></li>
                <li><button onClick={() => navigateTo('home', 'tickets')} className="hover:text-fuchsia-400">Ticket Packages</button></li>
              </ul>
            </div>

            {/* Col 3: Inner Pages Directory */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200 mb-4">Inner Pages</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><button onClick={() => navigateTo('schedule')} className="hover:text-fuchsia-400">Event Schedule</button></li>
                <li><button onClick={() => navigateTo('event-details')} className="hover:text-fuchsia-400">Event Details</button></li>
                <li><button onClick={() => navigateTo('artists')} className="hover:text-fuchsia-400">Artist Directory</button></li>
                <li><button onClick={() => navigateTo('sponsors')} className="hover:text-fuchsia-400">Sponsors by Tier</button></li>
                <li><button onClick={() => navigateTo('home', 'contact')} className="hover:text-fuchsia-400">Contact Us</button></li>
              </ul>
            </div>

            {/* Col 4: Newsletter Signup */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200">Festival Newsletter</h4>
              <p className="text-xs text-slate-400">Subscribe for secret guest DJ sets, schedule updates, and gate announcements.</p>
              <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-500"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xs uppercase tracking-wider transition"
                >
                  Subscribe
                </button>
              </form>
              {newsletterStatus && <div className="text-[11px] text-fuchsia-300">{newsletterStatus}</div>}
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <div>
              &copy; {new Date().getFullYear()} {conf.festivalName}. All rights reserved &bull; Powered by Confera Platform.
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={() => navigateTo('event-details')} className="hover:text-slate-400">Privacy Policy</button>
              <span>&bull;</span>
              <button onClick={() => navigateTo('event-details')} className="hover:text-slate-400">Terms of Entry</button>
              <span>&bull;</span>
              <button onClick={() => navigateTo('event-details')} className="hover:text-slate-400">Festival Code</button>
            </div>
          </div>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION MODAL / DIGITAL TICKET WORKFLOW                        */}
      {/* =================================================================== */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f0f1c] border border-white/15 rounded-3xl max-w-md w-full p-6 sm:p-8 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setRegModalOpen(false);
                setTicketSuccess(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-slate-400"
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
                  dateStr: conf.displayDates || 'Festival Dates',
                  timeStr: 'Doors Open 04:00 PM',
                  venueStr: conf.venue || 'Main Festival Grounds',
                };
                return (
                  <div className="text-center space-y-4 py-2">
                    <PrintableTicketContainer ticket={passData} />
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      Pass Issued!
                    </h3>
                    <p className="text-xs text-slate-400">
                      Download, save, or print your festival pass. Retrieve anytime via{' '}
                      <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-orange-400 font-bold hover:underline">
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
                        className="px-4 py-2 rounded-xl border border-white/20 text-slate-300 font-bold text-xs hover:bg-white/10"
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
                  <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-400">
                    Festival Pass Checkout
                  </span>
                  <h3 className="text-2xl font-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    Select Delegate Pass
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Fill in attendee credentials to receive encrypted entrance badge.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Pass Tier</label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs text-white bg-black/40 focus:outline-none focus:border-fuchsia-500"
                  >
                    <option value="STANDARD" className="bg-[#0f0f1c]">{conf.tier1Name} ({conf.tier1Price})</option>
                    <option value="PREMIUM" className="bg-[#0f0f1c]">{conf.tier2Name} ({conf.tier2Price})</option>
                    <option value="VIP" className="bg-[#0f0f1c]">{conf.tier3Name} ({conf.tier3Price})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Taylor Smith"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs text-white bg-white/5 focus:outline-none focus:border-fuchsia-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. taylor@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs text-white bg-white/5 focus:outline-none focus:border-fuchsia-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs text-white bg-white/5 focus:outline-none focus:border-fuchsia-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ticketQuantity}
                      onChange={(e) => setTicketQuantity(parseInt(e.target.value) || 1)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 text-xs text-white bg-white/5 focus:outline-none focus:border-fuchsia-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #ea580c 100%)`
                  }}
                  className="w-full mt-4 py-3.5 rounded-full text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-fuchsia-600/30 hover:opacity-95 transition disabled:opacity-50"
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
