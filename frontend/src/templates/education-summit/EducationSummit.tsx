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
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  Ticket,
  ChevronRight,
  ChevronLeft,
  X,
  CheckCircle,
  Menu,
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Compass,
  Lightbulb,
  ArrowRight,
  Globe,
  ExternalLink,
  Search,
  Check,
  FileText,
  School,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  Briefcase,
  Play
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';

// =============================================================================
// CENTRALIZED DEFAULT IMAGES FOR EDUCATION SUMMIT TEMPLATE
// =============================================================================
export const DEFAULT_EDUCATION_SUMMIT_IMAGES = {
  heroBg: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
  heroSecondary: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
  introImg: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
  ctaBanner: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1920&q=80',
  feature1: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
  feature2: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
  feature3: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=600&q=80',
  feature4: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80',
  feature5: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
  feature6: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80',
  gallery1: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=800&q=80',
  gallery2: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
  gallery3: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
  gallery4: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
  gallery5: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
  gallery6: 'https://images.unsplash.com/photo-1507842229451-79b1be8d62ee?auto=format&fit=crop&w=800&q=80',
};

// =============================================================================
// CENTRALIZED DEFAULT CONFIGURATION FOR EDUCATION SUMMIT TEMPLATE
// =============================================================================
export const DEFAULT_EDUCATION_SUMMIT_CONFIG = {
  summitName: 'GLOBAL EDUCATION SUMMIT 2026',
  summitSubtitle: 'Empowering Next-Generation Educators, Researchers, and Academic Pioneers',
  heroBadge: 'ANNUAL ACADEMIC CONVENTION',
  eventDate: '2026-10-15T09:00:00',
  displayDates: 'October 15 – 18, 2026',
  venue: 'Harvard Science Center & Global Hall, Cambridge MA',
  venueAddress: '1 Oxford St, Cambridge, MA 02138, United States',
  contactEmail: 'admissions@educationsummit.org',
  contactPhone: '+1 (617) 555-EDUC',
  primaryColor: '#1d4ed8', // Royal Blue
  secondaryColor: '#0f172a', // Slate 900
  accentColor: '#f59e0b', // Amber / Gold

  // Introduction
  introSubtitle: 'SHAPING THE FUTURE OF LEARNING',
  introTitle: 'Where Research Meets Transformational Teaching Practice',
  introDescription: 'The Global Education Summit is the premier gathering for academic leaders, higher-education faculty, EdTech innovators, and student researchers exploring modern pedagogy, AI in education, and curriculum equity.',
  introCheck1: 'Over 60 accredited continuing education units (CEUs) and certified micro-credentials',
  introCheck2: 'Keynote addresses from leading university presidents and policy researchers',
  introCheck3: 'Collaborative roundtables connecting researchers with global funding institutions',

  // Statistics
  stat1Val: '4,500+', stat1Label: 'Academic Delegates',
  stat2Val: '120+', stat2Label: 'Faculty Speakers',
  stat3Val: '48', stat3Label: 'Peer-Reviewed Sessions',
  stat4Val: '35+', stat4Label: 'Countries Represented',

  // 6 Why Attend Cards
  features: [
    { num: '01', title: 'Interactive Learning Labs', desc: 'Participate in hands-on curriculum design workshops and active learning simulations led by award-winning faculty.', icon: 'BookOpen' },
    { num: '02', title: 'Global Academic Networking', desc: 'Build enduring partnerships across universities, research institutes, and educational foundations worldwide.', icon: 'Users' },
    { num: '03', title: 'Expert Guidance & Mentorship', desc: '1-on-1 career clinics and academic publication mentorship sessions with journal editors and university deans.', icon: 'Compass' },
    { num: '04', title: 'Emerging EdTech & AI Masterclasses', desc: 'Explore ethical generative AI deployment in higher education, student privacy protocols, and digital access.', icon: 'Sparkles' },
    { num: '05', title: 'Accredited Certifications', desc: 'Earn institutional credentials and certified digital badges validating your specialized pedagogical expertise.', icon: 'Award' },
    { num: '06', title: 'Career Development & Placement', desc: 'Direct engagement with academic search committees, fellowship directors, and educational leadership recruiters.', icon: 'Briefcase' }
  ],

  // Speakers / Instructors
  speakers: [
    {
      id: 'sp-1',
      name: 'Dr. Elizabeth Vance',
      roleTitle: 'Dean of Computer Science & Learning Systems',
      company: 'MIT',
      bio: 'Pioneering researcher in intelligent tutoring systems and equitable STEM pedagogy with over 20 years of curriculum leadership.',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', linkedin: '#', web: '#' }
    },
    {
      id: 'sp-2',
      name: 'Prof. Marcus Sterling',
      roleTitle: 'Chair of Global Educational Policy',
      company: 'Oxford University',
      bio: 'Author of three foundational texts on institutional reform, cross-border university credentials, and access in developing economies.',
      avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', linkedin: '#', web: '#' }
    },
    {
      id: 'sp-3',
      name: 'Dr. Aisha Patel',
      roleTitle: 'Director of Cognitive Science & AI Learning',
      company: 'Stanford University',
      bio: 'Leading researcher investigating neural mechanisms of student retention and adaptive learning interfaces.',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', linkedin: '#', web: '#' }
    },
    {
      id: 'sp-4',
      name: 'Prof. David Chen',
      roleTitle: 'Lead Researcher in Pedagogical Technology',
      company: 'Cambridge University',
      bio: 'Advisor to international education ministries on high-impact hybrid instruction and lifelong learning architectures.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      socials: { twitter: '#', linkedin: '#', web: '#' }
    }
  ],

  // Interactive Multi-Day Schedule
  schedule: {
    day1: [
      { time: '08:30 AM - 09:30 AM', title: 'Registration & Welcome Breakfast Reception', speaker: 'Summit Steering Committee', room: 'Main Atrium', type: 'Networking' },
      { time: '09:45 AM - 11:15 AM', title: 'Keynote: Reimagining Higher Education for the AI Century', speaker: 'Dr. Elizabeth Vance (MIT)', room: 'Auditorium A', type: 'Keynote' },
      { time: '11:30 AM - 01:00 PM', title: 'Symposium: Global Academic Mobility & Cross-Border Degrees', speaker: 'Prof. Marcus Sterling (Oxford)', room: 'Hall 2', type: 'Panel' },
      { time: '02:00 PM - 03:30 PM', title: 'Hands-on Lab: Designing Adaptive Learning Modules', speaker: 'Dr. Aisha Patel (Stanford)', room: 'STEM Lab 101', type: 'Workshop' },
      { time: '04:00 PM - 05:30 PM', title: 'Poster Session: Doctoral & Early-Career Research Showcase', speaker: 'Faculty Reviewers', room: 'Exhibition Pavilion', type: 'Exhibition' }
    ],
    day2: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Ethical Pedagogy & Student Data Sovereignty', speaker: 'Prof. David Chen (Cambridge)', room: 'Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Interactive Seminar: Project-Based STEM Learning at Scale', speaker: 'Dr. Elizabeth Vance & Guest Panel', room: 'Hall 3', type: 'Masterclass' },
      { time: '01:30 PM - 03:00 PM', title: 'Workshop: Institutional Grant Writing for Educational Research', speaker: 'Foundation Program Directors', room: 'Seminar Room B', type: 'Workshop' },
      { time: '03:30 PM - 05:00 PM', title: 'Executive Roundtable: University Presidents & Deans Council', speaker: 'Academic Leadership', room: 'Executive Boardroom', type: 'Roundtable' }
    ],
    day3: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Lifelong Learning Ecosystems & Workforce Alliances', speaker: 'Global Educational Council', room: 'Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Student Research Presentations & Outstanding Paper Awards', speaker: 'Graduate Fellows', room: 'Hall 1', type: 'Awards' },
      { time: '01:30 PM - 03:00 PM', title: 'Concluding Plenary & Summit Communique Declaration', speaker: 'Summit Organizers', room: 'Auditorium A', type: 'Plenary' }
    ]
  },

  // Registration Packages
  tier1Name: 'Student / Scholar Pass',
  tier1Price: '$149',
  tier1Perks: 'Full access to academic sessions, Student research poster hall, Digital summit proceedings & slides, Certificate of participation, Daily lunch voucher',
  tier2Name: 'Standard Faculty Pass',
  tier2Price: '$349',
  tier2Perks: 'All Student Scholar perks, Interactive workshop seat guarantee, Official CEU credits accreditation, Access to speakers lounge, Summit banquet dinner ticket',
  tier3Name: 'Institutional VIP Pass',
  tier3Price: '$699',
  tier3Perks: 'All Faculty Pass benefits, Executive Dean & President Roundtable, 1-on-1 publication mentorship clinic, Priority front-row auditorium seating, Full post-event session recording library',

  // News Announcements
  news: [
    {
      id: 'news-1',
      title: 'Global STEM Research Fellowship Grants Announced for 2026',
      date: 'Sep 28, 2026',
      category: 'Research Grants',
      summary: 'The Summit Advisory Board in collaboration with leading educational foundations has opened 50 fully-funded research travel fellowships.',
      image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'news-2',
      title: 'Interactive Workshop Tracks and Masterclass Enrollment Now Live',
      date: 'Oct 02, 2026',
      category: 'Program Updates',
      summary: 'Delegates can now pre-register for specialized pedagogy labs and hands-on curriculum engineering workshops through their attendee portal.',
      image: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'news-3',
      title: '30 Leading International Universities Join Summit Consortium',
      date: 'Oct 08, 2026',
      category: 'Partnership',
      summary: 'Distinguished university faculties across North America, Europe, and Asia have pledged official delegation delegations and research tracks.',
      image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80'
    }
  ],

  // Testimonials
  testimonials: [
    {
      name: 'Dr. Sophia Lin',
      role: 'Postdoctoral Fellow in Cognitive Science',
      institution: 'Columbia University',
      text: 'The Education Summit provided unparalleled opportunities to present our longitudinal learning findings to deans and researchers who directly implement policy.',
      avatar: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&q=80'
    },
    {
      name: 'James Thornton',
      role: 'Curriculum Director',
      institution: 'Northeast Academic Alliance',
      text: 'The workshop on AI-assisted formative assessment was the most actionable session I have attended in a decade. Truly exceptional professional development.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    {
      name: 'Prof. Elena Rostova',
      role: 'Chair of Modern Languages',
      institution: 'University of Toronto',
      text: 'A beautifully organized conference with rigorous academic dialogue and high-energy networking. I will bring my entire department next year.',
      avatar: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=200&q=80'
    }
  ],

  // Sponsors / Partner Universities
  sponsorsTagline: 'Supported by World-Leading Universities & Educational Foundations',
  sponsors: [
    { name: 'Harvard University', tier: 'Host Institution', logoText: 'HARVARD' },
    { name: 'MIT Open Learning', tier: 'Academic Partner', logoText: 'MIT OPEN' },
    { name: 'Oxford University Press', tier: 'Publishing Partner', logoText: 'OXFORD PRESS' },
    { name: 'Stanford EdTech Lab', tier: 'Innovation Sponsor', logoText: 'STANFORD LAB' },
    { name: 'Cambridge Assessment', tier: 'Evaluation Partner', logoText: 'CAMBRIDGE' },
    { name: 'Global Education Fund', tier: 'Fellowship Sponsor', logoText: 'EDUFUND' }
  ],

  // FAQs
  faqs: [
    { q: 'Who should attend the Global Education Summit?', a: 'The summit is designed for higher-education faculty, university deans, researchers, K-12 academic directors, doctoral candidates, educational software developers, and policy researchers.' },
    { q: 'Are continuing education units (CEU) credits provided?', a: 'Yes, attendees can earn up to 45 accredited CEU hours and certified digital badges upon attending verified workshops and keynotes.' },
    { q: 'Can I present my research paper at the summit?', a: 'Peer-reviewed research sessions and poster sessions accept abstract submissions until August 15. Accepted papers are published in the Summit Proceedings indexed in major academic databases.' },
    { q: 'What is the refund and cancellation policy?', a: 'Full refunds are available up to 30 days prior to the event. Registrations can also be transferred to a colleague at any time without fee.' }
  ]
};

// =============================================================================
// PROPS INTERFACE
// =============================================================================
export interface EducationSummitProps {
  site?: any;
  isLivePreview?: boolean;
  initialView?: string;
}

export const EducationSummit: React.FC<EducationSummitProps> = ({
  site = {},
  isLivePreview = false,
  initialView = 'home'
}) => {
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
  } catch (e) { }

  // Merge values with defaults
  const conf = {
    ...DEFAULT_EDUCATION_SUMMIT_CONFIG,
    ...theme,
    ...customConfig,
    summitName: site.name || customConfig.eventName || customConfig.summitName || event.title || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitName,
    heroHeading: theme.heroTitle || customConfig.heroTitle || site.name || customConfig.eventName || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitName,
    summitSubtitle: theme.heroSubtitle || customConfig.summitSubtitle || event.tagline || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitSubtitle,
    displayDates: customConfig.displayDates || DEFAULT_EDUCATION_SUMMIT_CONFIG.displayDates,
    venue: event.venueName || customConfig.venue || DEFAULT_EDUCATION_SUMMIT_CONFIG.venue,
    venueAddress: event.venueAddress || customConfig.venueAddress || DEFAULT_EDUCATION_SUMMIT_CONFIG.venueAddress,
    primaryColor: theme.primaryColor || customConfig.primaryColor || DEFAULT_EDUCATION_SUMMIT_CONFIG.primaryColor,
    secondaryColor: theme.secondaryColor || customConfig.secondaryColor || DEFAULT_EDUCATION_SUMMIT_CONFIG.secondaryColor,
    contactEmail: customConfig.contactEmail || theme.contactEmail || DEFAULT_EDUCATION_SUMMIT_CONFIG.contactEmail,
    contactPhone: customConfig.contactPhone || theme.contactPhone || DEFAULT_EDUCATION_SUMMIT_CONFIG.contactPhone,
    contactHeading: customConfig.contactHeading || theme.contactHeading || 'Contact the Summit Secretariat',
    contactSubheading: customConfig.contactSubheading || theme.contactSubheading || 'Questions regarding research presentation abstracts, institutional discounts, or CEU credits? Our academic coordinators are here to assist.',
    contactLocation: customConfig.contactLocation || theme.contactLocation || '',
  };

  // State Management
  const [currentView, setCurrentView] = useState<string>(initialView);
  const [selectedSpeaker, setSelectedSpeaker] = useState<any>(null);
  const [activeDay, setActiveDay] = useState<string>('day1');

  const defaultEduDays = [
    { key: 'day1', id: 'day1', label: 'Day 1 • Oct 15', date: 'Oct 15', desc: 'Opening & Research' },
    { key: 'day2', id: 'day2', label: 'Day 2 • Oct 16', date: 'Oct 16', desc: 'EdTech & Labs' },
    { key: 'day3', id: 'day3', label: 'Day 3 • Oct 17', date: 'Oct 17', desc: 'Policy & Plenary' },
  ];
  const { dayTabs: scheduleDayTabs, scheduleMap: dynamicScheduleMap } = buildDynamicSchedule(
    site,
    conf.schedule || DEFAULT_EDUCATION_SUMMIT_CONFIG.schedule,
    defaultEduDays
  );
  const resolvedDay = dynamicScheduleMap[activeDay] ? activeDay : (scheduleDayTabs[0]?.key || 'day1');
  const currentSchedule = dynamicScheduleMap[resolvedDay] || [];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const navbarVisible = useAutoHideNavbar(headerRef, { isMenuOpen: mobileMenuOpen });
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  // Registration Modal State
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>('Standard Faculty Pass');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regInst, setRegInst] = useState('');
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

  const openSpeakerDetails = (sp: any) => {
    setSelectedSpeaker(sp);
    setCurrentView('speaker-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Registration Submission Handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLivePreview) {
      setTicketSuccess({
        ticketCode: `EDU-${Math.floor(100000 + Math.random() * 900000)}`,
        ticketType: selectedTier,
        attendeeName: regName || 'Academic Delegate',
        attendeeEmail: regEmail || 'scholar@university.edu',
        institution: regInst || 'Global Institute',
        quantity: ticketQuantity,
        eventTitle: conf.summitName
      });
      return;
    }

    setSubmitting(true);
    try {
      const slug = site.slug || 'education-summit';
      const matchedTier = (site.ticketTiers || []).find(
        (t: any) => t.name?.toUpperCase() === selectedTier.toUpperCase() || t.id === selectedTier
      );
      if (matchedTier) {
        const payRes = await api.post(`/sites/${slug}/pay/initiate`, {
          attendeeName: regName,
          attendeeEmail: regEmail,
          attendeeOrg: regInst,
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
        attendeeOrg: `${regInst} | Qty: ${ticketQuantity}`,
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
      const targetSlug = site?.slug || 'education-summit';
      const res = await api.post(`/sites/${targetSlug}/contact`, {
        firstName: contactFirstName.trim(),
        lastName: contactLastName.trim(),
        phone: contactPhoneInput.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim()
      });
      setContactStatus(res.data?.message || 'Thank you! Your academic inquiry has been received by the summit administration.');
      setContactFirstName('');
      setContactLastName('');
      setContactPhoneInput('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
    } catch (err: any) {
      setContactStatus(err.response?.data?.message || 'Unable to submit inquiry. Please try again.');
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
      setNewsletterStatus('Please enter a valid academic or professional email.');
      return;
    }
    setNewsletterLoading(true);
    setNewsletterStatus(null);
    try {
      const targetSlug = site?.slug || 'education-summit';
      const res = await api.post(`/sites/${targetSlug}/newsletter`, {
        email: newsletterEmail
      });
      setNewsletterStatus(res.data?.message || 'You are subscribed to the Summit Academic Digest and Grant Notifications!');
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
    heroBg: customConfig.images?.heroBg || theme.heroBannerUrl || DEFAULT_EDUCATION_SUMMIT_IMAGES.heroBg,
    heroSecondary: customConfig.images?.heroSecondary || DEFAULT_EDUCATION_SUMMIT_IMAGES.heroSecondary,
    introImg: customConfig.images?.introImg || DEFAULT_EDUCATION_SUMMIT_IMAGES.introImg,
    ctaBanner: customConfig.images?.ctaBanner || DEFAULT_EDUCATION_SUMMIT_IMAGES.ctaBanner,
    features: [
      customConfig.images?.feature1 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature1,
      customConfig.images?.feature2 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature2,
      customConfig.images?.feature3 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature3,
      customConfig.images?.feature4 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature4,
      customConfig.images?.feature5 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature5,
      customConfig.images?.feature6 || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature6,
    ],
    gallery: [
      { url: customConfig.images?.gallery1 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery1, caption: 'Harvard Science Center Lecture Auditorium' },
      { url: customConfig.images?.gallery2 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery2, caption: 'Faculty Collaborative Learning Workshop' },
      { url: customConfig.images?.gallery3 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery3, caption: 'Distinguished Keynote Address' },
      { url: customConfig.images?.gallery4 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery4, caption: 'STEM Laboratory Demonstration' },
      { url: customConfig.images?.gallery5 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery5, caption: 'Academic Excellence & Degree Convocation' },
      { url: customConfig.images?.gallery6 || DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery6, caption: 'University Archives Research Study' },
    ]
  };

  // Connect organizer speakers from BuilderPage
  const organizerSpeakers = (site.speakers || []).map((s: any, idx: number) => ({
    id: s.id || `speaker-${idx}`,
    name: s.name,
    roleTitle: s.roleTitle || 'Visiting Professor',
    company: s.company || 'Global Institute',
    bio: s.bio || `${s.name} is a renowned academic scholar presenting at ${conf.summitName}.`,
    avatarUrl: s.avatarUrl || DEFAULT_EDUCATION_SUMMIT_CONFIG.speakers[idx % DEFAULT_EDUCATION_SUMMIT_CONFIG.speakers.length]?.avatarUrl || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature1,
    socials: { twitter: '#', linkedin: '#', web: '#' }
  }));
  const speakersList = organizerSpeakers.length > 0 ? organizerSpeakers : conf.speakers;

  // Connect organizer sponsors from BuilderPage
  const organizerSponsors = (site.sponsors || []).map((sp: any) => ({
    name: sp.name,
    tier: sp.tier || 'Academic Partner',
    logoText: sp.name.toUpperCase(),
    logoUrl: sp.logoUrl
  }));
  const sponsorsList = organizerSponsors.length > 0 ? organizerSponsors : conf.sponsors;

  // Features list with dynamic text
  const featuresList = [
    { num: '01', title: customConfig.feat1Title || theme.feat1Title || conf.features[0]?.title || 'Interactive Learning Labs', desc: customConfig.feat1Desc || theme.feat1Desc || conf.features[0]?.desc || 'Participate in active learning curriculum design simulations.', icon: BookOpen },
    { num: '02', title: customConfig.feat2Title || theme.feat2Title || conf.features[1]?.title || 'Global Academic Networking', desc: customConfig.feat2Desc || theme.feat2Desc || conf.features[1]?.desc || 'Build enduring partnerships across research institutions worldwide.', icon: Users },
    { num: '03', title: customConfig.feat3Title || theme.feat3Title || conf.features[2]?.title || 'Expert Guidance & Mentorship', desc: customConfig.feat3Desc || theme.feat3Desc || conf.features[2]?.desc || '1-on-1 publication mentorship sessions with journal editors.', icon: Compass },
    { num: '04', title: customConfig.feat4Title || theme.feat4Title || conf.features[3]?.title || 'Emerging EdTech & AI Masterclasses', desc: customConfig.feat4Desc || theme.feat4Desc || conf.features[3]?.desc || 'Explore ethical generative AI deployment in higher education.', icon: Sparkles },
    { num: '05', title: customConfig.feat5Title || theme.feat5Title || conf.features[4]?.title || 'Accredited Certifications', desc: customConfig.feat5Desc || theme.feat5Desc || conf.features[4]?.desc || 'Earn institutional credentials and certified digital badges.', icon: Award },
    { num: '06', title: customConfig.feat6Title || theme.feat6Title || conf.features[5]?.title || 'Career Development & Placement', desc: customConfig.feat6Desc || theme.feat6Desc || conf.features[5]?.desc || 'Direct engagement with academic search committees and fellowship deans.', icon: Briefcase }
  ];

  return (
    <div
      className="min-h-screen overflow-x-clip bg-white text-slate-800 font-sans antialiased selection:bg-blue-100 selection:text-blue-900"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      {/* =================================================================== */}
      {/* 1. TOP CONTACT STRIP (Clean, Light Institutional Header)            */}
      {/* =================================================================== */}
      <div className="bg-slate-900 text-slate-300 py-2.5 px-4 sm:px-8 border-b border-slate-800 text-xs font-medium">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-6">
            <a href={`tel:${conf.contactPhone}`} className="flex items-center space-x-1.5 hover:text-white transition">
              <Phone className="w-3.5 h-3.5 text-blue-400" />
              <span>{conf.contactPhone}</span>
            </a>
            <a href={`mailto:${conf.contactEmail}`} className="flex items-center space-x-1.5 hover:text-white transition">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>{conf.contactEmail}</span>
            </a>
            <div className="hidden md:flex items-center space-x-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Cambridge, MA • USA</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-[11px] text-slate-400">Accredited by Higher Ed Consortium</span>
            <div className="flex items-center space-x-2 text-slate-400">
              <a href="#" className="hover:text-blue-400 transition" aria-label="Global Web"><Globe className="w-3.5 h-3.5" /></a>
              <a href="#" className="hover:text-blue-400 transition" aria-label="Academic Portal"><ExternalLink className="w-3.5 h-3.5" /></a>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. STICKY NAVBAR (Light Theme, Clear Navigation & CTA)             */}
      {/* =================================================================== */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-transform duration-300 ease-in-out ${
          navbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          {/* Logo & University Brand */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center space-x-3.5 group text-left"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={conf.summitName} className="h-11 max-w-[170px] object-contain rounded-lg" />
            ) : (
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform"
                style={{ background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #1e40af 100%)` }}
              >
                <GraduationCap className="w-6 h-6" />
              </div>
            )}
            <div>
              <span className="block font-black text-lg text-slate-900 tracking-tight leading-tight">
                {conf.summitName}
              </span>
              <span className="block text-[11px] font-bold text-blue-700 tracking-wider uppercase">
                Academic &amp; Research Convention
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-7 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <button
              onClick={() => navigateTo('home')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'home' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('about')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'about' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              About
            </button>
            <button
              onClick={() => navigateTo('programs')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'programs' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Programs
            </button>
            <button
              onClick={() => navigateTo('speakers')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'speakers' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Speakers
            </button>
            <button
              onClick={() => navigateTo('schedule')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'schedule' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Schedule
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'pricing' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Registration
            </button>
            <button
              onClick={() => navigateTo('gallery')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'gallery' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Gallery
            </button>
            <button
              onClick={() => navigateTo('contact')}
              className={`hover:text-blue-700 transition py-1 ${currentView === 'contact' ? 'text-blue-700 border-b-2 border-blue-700' : ''}`}
            >
              Contact
            </button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-blue-700 hover:text-blue-800 transition py-1">
              Find My Ticket
            </Link>
          </nav>

          {/* CTA & Mobile Menu Toggle */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setSelectedTier('Standard Faculty Pass');
                setRegModalOpen(true);
              }}
              style={{
                backgroundColor: conf.primaryColor
              }}
              className="hidden sm:inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white shadow-md shadow-blue-600/25 hover:bg-blue-700 active:scale-95 transition-all"
            >
              <Ticket className="w-4 h-4" />
              <span>Register Now</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 animate-fadeIn">
            <div className="flex flex-col space-y-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <button onClick={() => navigateTo('home')} className="text-left py-2 hover:text-blue-700">Home</button>
              <button onClick={() => navigateTo('about')} className="text-left py-2 hover:text-blue-700">About the Summit</button>
              <button onClick={() => navigateTo('programs')} className="text-left py-2 hover:text-blue-700">Programs &amp; Workshops</button>
              <button onClick={() => navigateTo('speakers')} className="text-left py-2 hover:text-blue-700">Instructors &amp; Faculty</button>
              <button onClick={() => navigateTo('schedule')} className="text-left py-2 hover:text-blue-700">Event Schedule</button>
              <button onClick={() => navigateTo('pricing')} className="text-left py-2 hover:text-blue-700">Registration Packages</button>
              <button onClick={() => navigateTo('gallery')} className="text-left py-2 hover:text-blue-700">Education Gallery</button>
              <button onClick={() => navigateTo('faq')} className="text-left py-2 hover:text-blue-700">FAQ &amp; Accreditations</button>
              <button onClick={() => navigateTo('contact')} className="text-left py-2 hover:text-blue-700">Contact</button>
              <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} onClick={() => setMobileMenuOpen(false)} className="text-left py-2 text-blue-700 hover:text-blue-800">Find My Ticket</Link>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSelectedTier('Standard Faculty Pass');
                setRegModalOpen(true);
              }}
              className="w-full py-3 rounded-xl bg-blue-700 text-white font-bold text-xs uppercase tracking-wider text-center block shadow-md"
            >
              Register Now
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* CONDITIONAL VIEW: HOME VIEW (ALL 14 SECTIONS)                       */}
      {/* =================================================================== */}
      {currentView === 'home' && (
        <main>
          {/* ================================================================= */}
          {/* 3. HERO SECTION (Light Academic Hero with Overlay & Countdown)     */}
          {/* ================================================================= */}
          <section id="home" className="relative min-h-[640px] lg:min-h-[720px] flex items-center justify-center overflow-hidden bg-slate-900">
            {/* Background Image with Readability Overlay */}
            <div className="absolute inset-0 z-0">
              <img
                src={images.heroBg}
                alt="University Academic Lecture Hall"
                className="w-full h-full object-cover object-center scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-blue-950/80" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 text-center flex flex-col items-center text-white">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-600/30 border border-blue-400/40 text-xs font-bold tracking-widest text-blue-200 uppercase mb-6 shadow-sm">
                <School className="w-4 h-4 text-amber-400" />
                <span>{conf.heroBadge}</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-white uppercase drop-shadow-md">
                {conf.heroHeading}
              </h1>

              {/* Subtitle */}
              <p className="mt-5 text-sm sm:text-lg md:text-xl text-slate-200 max-w-3xl font-normal leading-relaxed">
                {conf.summitSubtitle}
              </p>

              {/* Dates & Location */}
              <div className="mt-8 flex flex-wrap justify-center items-center gap-3 sm:gap-4 text-xs sm:text-sm font-semibold">
                <div className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-slate-100">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>{conf.displayDates}</span>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-slate-100">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span>{conf.venue}</span>
                </div>
              </div>

              {/* Live Countdown Timer */}
              <div className="mt-9 p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md max-w-md w-full shadow-xl">
                {timeLeft.status === 'LIVE' ? (
                  <div className="py-2 text-center">
                    <span className="inline-flex items-center space-x-2 text-sm sm:text-base font-black uppercase tracking-widest text-emerald-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Event Is Live</span>
                    </span>
                  </div>
                ) : timeLeft.status === 'ENDED' ? (
                  <div className="py-2 text-center">
                    <span className="text-sm sm:text-base font-black uppercase tracking-widest text-slate-200">
                      Event Has Ended
                    </span>
                  </div>
                ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                  <div className="p-2 sm:p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-300">Days</span>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-300">Hours</span>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-300">Mins</span>
                  </div>
                  <div className="p-2 sm:p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-xl sm:text-3xl font-black text-white font-mono">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-300">Secs</span>
                  </div>
                </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-9 flex flex-wrap justify-center items-center gap-4">
                <button
                  onClick={() => {
                    setSelectedTier('Standard Faculty Pass');
                    setRegModalOpen(true);
                  }}
                  style={{
                    backgroundColor: conf.primaryColor
                  }}
                  className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Register Now</span>
                </button>
                <button
                  onClick={() => navigateTo('home', 'schedule')}
                  className="px-7 py-3.5 rounded-xl font-bold text-xs sm:text-sm uppercase tracking-wider bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md transition hover:scale-105"
                >
                  View Schedule
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 4. INTRODUCTION SECTION (Overview, Details, and Statistics)        */}
          {/* ================================================================= */}
          <section id="about" className="py-20 sm:py-28 px-6 bg-slate-50 border-b border-slate-200">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Photograph with Academic Badge */}
              <div className="lg:col-span-6 relative group">
                <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200 aspect-[4/3] bg-white">
                  <img
                    src={images.introImg}
                    alt="Academic Seminar Keynote Lecture"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex justify-between items-center text-xs text-white">
                    <span className="font-bold uppercase tracking-wider text-blue-300">Cambridge, Massachusetts</span>
                    <span className="font-semibold text-slate-200">Harvard Science Center</span>
                  </div>
                </div>

                {/* Floating Stat Box */}
                <div className="absolute -bottom-6 -right-4 sm:right-6 bg-white rounded-2xl p-4 shadow-xl border border-slate-100 flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-black">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-xl font-black text-slate-900 leading-tight">60+ CEUs</span>
                    <span className="text-[11px] font-semibold text-slate-500">Accredited Credits</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Narrative & Key Features */}
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full inline-block">
                  {conf.introSubtitle}
                </span>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                  {conf.introTitle}
                </h2>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  {conf.introDescription}
                </p>

                {/* 3-Point Checklist */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="text-xs sm:text-sm text-slate-700 font-medium">{conf.introCheck1}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="text-xs sm:text-sm text-slate-700 font-medium">{conf.introCheck2}</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className="text-xs sm:text-sm text-slate-700 font-medium">{conf.introCheck3}</span>
                  </div>
                </div>

                <div className="pt-4 flex items-center space-x-4">
                  <button
                    onClick={() => navigateTo('about')}
                    className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider shadow-md transition"
                  >
                    <span>Read Full Overview</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => navigateTo('programs')}
                    className="text-xs font-bold text-blue-700 hover:underline py-2"
                  >
                    Explore Workshop Tracks &rarr;
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Statistics Cards */}
            <div className="max-w-7xl mx-auto mt-16 pt-12 border-t border-slate-200">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { val: conf.stat1Val, label: conf.stat1Label, icon: Users },
                  { val: conf.stat2Val, label: conf.stat2Label, icon: School },
                  { val: conf.stat3Val, label: conf.stat3Label, icon: FileText },
                  { val: conf.stat4Val, label: conf.stat4Label, icon: Globe },
                ].map((st, i) => (
                  <div key={i} className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <st.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                        {st.val}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {st.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 5. WHY ATTEND (6 Educational Pillar Cards)                        */}
          {/* ================================================================= */}
          <section className="py-20 sm:py-28 px-6 bg-white">
            <div className="max-w-7xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
                  Educational Value Pillars
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                  Why Attend Education Summit
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Engineered to advance classroom practice, stimulate interdisciplinary research partnerships, and accelerate institutional growth.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuresList.map((f: any, idx: number) => {
                  const IconComponent = f.icon;
                  return (
                    <div
                      key={idx}
                      className="p-8 rounded-3xl bg-slate-50/80 border border-slate-200 hover:border-blue-500 hover:bg-white hover:shadow-xl transition-all duration-300 relative group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <span className="text-3xl font-black text-blue-700 font-mono">
                            {f.num}
                          </span>
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-200 text-blue-700 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-700 group-hover:text-white transition-all">
                            <IconComponent className="w-6 h-6" />
                          </div>
                        </div>

                        <h3 className="text-xl font-bold text-slate-900 mb-2.5">
                          {f.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                          {f.desc}
                        </p>
                      </div>

                      <div className="pt-6 mt-6 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-semibold text-blue-700">Accredited Track</span>
                        <span className="text-slate-400 group-hover:text-blue-700 group-hover:translate-x-1 transition-all">
                          &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 6. SPEAKERS / INSTRUCTOR PROFILES                                 */}
          {/* ================================================================= */}
          <section id="speakers" className="py-20 sm:py-28 px-6 bg-slate-50 border-y border-slate-200">
            <div className="max-w-7xl mx-auto space-y-16">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-100/70 border border-blue-200 px-3.5 py-1 rounded-full">
                    Faculty &amp; Guest Lecturers
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                    Meet Our Distinguished Speakers
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Hear directly from renowned department chairs, university presidents, journal editors, and education policy advisors.
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => navigateTo('speakers')}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-sm transition"
                  >
                    <span>View All Instructors</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {speakersList.map((sp: any) => (
                  <div
                    key={sp.id}
                    onClick={() => openSpeakerDetails(sp)}
                    className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {/* Avatar Image */}
                      <div className="h-64 overflow-hidden bg-slate-100 relative">
                        <img
                          src={sp.avatarUrl}
                          alt={sp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold text-blue-800 shadow-sm">
                          {sp.company}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 space-y-2">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition">
                          {sp.name}
                        </h3>
                        <p className="text-xs font-semibold text-blue-700 leading-tight">
                          {sp.roleTitle}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-1">
                          {sp.bio}
                        </p>
                      </div>
                    </div>

                    <div className="p-6 pt-0 flex items-center justify-between text-xs text-slate-400">
                      <span className="font-semibold text-blue-700">View Bio &rarr;</span>
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-[11px] text-slate-500">Confirmed</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 7. EVENT SCHEDULE (Interactive Multi-Day Tabs)                    */}
          {/* ================================================================= */}
          <section id="schedule" className="py-20 sm:py-28 px-6 bg-white">
            <div className="max-w-5xl mx-auto space-y-12">
              <div className="text-center space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
                  Academic Agenda
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                  Comprehensive Event Schedule
                </h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">
                  Interactive track timings across keynotes, pedagogical masterclasses, research symposia, and networking breakfasts.
                </p>

                {/* Day Selector Tabs */}
                <div className="pt-6 flex justify-center">
                  <div className="inline-flex flex-wrap justify-center p-1.5 rounded-2xl bg-slate-100 border border-slate-200 gap-2">
                    {scheduleDayTabs.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => setActiveDay(d.id)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                          resolvedDay === d.id
                            ? 'bg-blue-700 text-white shadow-md'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                        }`}
                      >
                        <span className="block">{d.label}{d.date && d.date !== d.label ? ` • ${d.date}` : ''}</span>
                        <span className="block text-[10px] font-normal opacity-80">{d.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sessions List */}
              <div className="space-y-4">
                {currentSchedule.map((s: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-blue-400 hover:bg-white hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="p-3 rounded-xl bg-blue-50 text-blue-700 shrink-0">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold font-mono text-blue-700">{s.time}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                            {s.type}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                        <p className="text-xs text-slate-500 font-medium">Instructor: {s.speaker}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-xs shrink-0 pt-2 md:pt-0">
                      <div className="flex items-center space-x-1.5 text-slate-500 font-medium">
                        <MapPin className="w-4 h-4 text-amber-500" />
                        <span>{s.room}</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedTier('Standard Faculty Pass');
                          setRegModalOpen(true);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold transition"
                      >
                        Reserve Seat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 8. REGISTRATION PACKAGES (3 Pricing Cards with Benefits)          */}
          {/* ================================================================= */}
          <section id="pricing" className="py-20 sm:py-28 px-6 bg-slate-50 border-y border-slate-200">
            <div className="max-w-7xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-100/70 border border-blue-200 px-3.5 py-1 rounded-full">
                  Registration &amp; Enrollment
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                  Choose Your Pass Tier
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Subsidized academic rates for graduate researchers, standard faculty passes, and institutional delegations.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                {/* Tier 1: Student / Scholar */}
                <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Early Career Track</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{conf.tier1Name}</h3>
                    <div className="my-6">
                      <span className="text-4xl sm:text-5xl font-black text-slate-900">{conf.tier1Price}</span>
                      <span className="text-xs text-slate-500 font-semibold ml-2">/ Delegate</span>
                    </div>
                    <ul className="space-y-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-6">
                      {conf.tier1Perks.split(',').map((p: string, idx: number) => (
                        <li key={idx} className="flex items-start space-x-2.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{p.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedTier(conf.tier1Name);
                      setRegModalOpen(true);
                    }}
                    className="mt-8 w-full py-3.5 rounded-xl border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    Select Scholar Pass
                  </button>
                </div>

                {/* Tier 2: Standard Faculty (Featured) */}
                <div className="p-8 rounded-3xl bg-blue-700 text-white shadow-xl shadow-blue-700/20 relative flex flex-col justify-between scale-105 border-2 border-blue-500">
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-black uppercase tracking-wider shadow-md">
                    Most Popular Choice
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-200">Recommended for Faculty</span>
                    <h3 className="text-2xl font-black text-white mt-1">{conf.tier2Name}</h3>
                    <div className="my-6">
                      <span className="text-4xl sm:text-5xl font-black text-white">{conf.tier2Price}</span>
                      <span className="text-xs text-blue-200 font-semibold ml-2">/ Delegate</span>
                    </div>
                    <ul className="space-y-3 text-xs sm:text-sm text-blue-50 border-t border-blue-600/70 pt-6">
                      {conf.tier2Perks.split(',').map((p: string, idx: number) => (
                        <li key={idx} className="flex items-start space-x-2.5">
                          <Check className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                          <span>{p.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedTier(conf.tier2Name);
                      setRegModalOpen(true);
                    }}
                    className="mt-8 w-full py-3.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-black text-xs uppercase tracking-wider shadow-lg transition"
                  >
                    Enroll as Faculty
                  </button>
                </div>

                {/* Tier 3: Institutional VIP */}
                <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Executive &amp; Deans</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{conf.tier3Name}</h3>
                    <div className="my-6">
                      <span className="text-4xl sm:text-5xl font-black text-slate-900">{conf.tier3Price}</span>
                      <span className="text-xs text-slate-500 font-semibold ml-2">/ Institutional Pass</span>
                    </div>
                    <ul className="space-y-3 text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-6">
                      {conf.tier3Perks.split(',').map((p: string, idx: number) => (
                        <li key={idx} className="flex items-start space-x-2.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{p.trim()}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedTier(conf.tier3Name);
                      setRegModalOpen(true);
                    }}
                    className="mt-8 w-full py-3.5 rounded-xl border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white font-bold text-xs uppercase tracking-wider transition"
                  >
                    Select VIP Package
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 9. EDUCATION GALLERY (Classrooms, Workshops, Lightbox)            */}
          {/* ================================================================= */}
          <section id="gallery" className="py-20 sm:py-28 px-6 bg-white">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
                  Campus &amp; Session Archive
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                  Education Summit in Action
                </h2>
                <p className="text-sm text-slate-600">
                  Scenes from keynotes, research laboratory tours, pedagogy clinics, and collaborative student sessions.
                </p>
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {images.gallery.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative h-64 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200"
                  >
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 text-white">
                      <Search className="w-6 h-6 text-blue-400 mb-2" />
                      <p className="text-xs font-bold leading-tight">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Lightbox */}
              {lightboxIndex !== null && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
                  <button
                    onClick={() => setLightboxIndex(null)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  <div className="max-w-4xl max-h-[85vh] text-center space-y-4">
                    <img
                      src={images.gallery[lightboxIndex]?.url}
                      alt={images.gallery[lightboxIndex]?.caption}
                      className="max-h-[70vh] mx-auto rounded-2xl object-contain shadow-2xl"
                    />
                    <p className="text-sm text-slate-200 font-semibold">{images.gallery[lightboxIndex]?.caption}</p>
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex - 1 + images.gallery.length) % images.gallery.length)}
                        className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                      >
                        &larr; Previous
                      </button>
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex + 1) % images.gallery.length)}
                        className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ================================================================= */}
          {/* 10. REGISTRATION CTA (Promotional Institutional Banner)            */}
          {/* ================================================================= */}
          <section className="relative py-24 sm:py-28 px-6 overflow-hidden bg-blue-900 text-white">
            <div className="absolute inset-0 z-0">
              <img
                src={images.ctaBanner}
                alt="University Convocation Hall"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/90 to-blue-800/85" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full inline-block">
                Limited Institutional Delegation Seats
              </span>

              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                Advance Your Pedagogy &amp; Institutional Research
              </h2>

              <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
                Connect with 4,500+ global educators, earn continuing education units, and experience four days of transformative academic collaboration.
              </p>

              <div className="pt-4 flex flex-wrap justify-center items-center gap-4">
                <button
                  onClick={() => {
                    setSelectedTier('Standard Faculty Pass');
                    setRegModalOpen(true);
                  }}
                  className="px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl transition active:scale-95"
                >
                  Register Now
                </button>
                <button
                  onClick={() => navigateTo('contact')}
                  className="px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/30 text-xs sm:text-sm font-bold uppercase tracking-wider transition"
                >
                  Institutional Inquiries
                </button>
              </div>
            </div>
          </section>

          {/* ================================================================= */}
          {/* 11. CONTACT SECTION (Inquiries, Form, Map & Headquarters)          */}
          {/* ================================================================= */}
          <section id="contact" className="py-20 sm:py-28 px-6 bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto space-y-16">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-100/70 border border-blue-200 px-3.5 py-1 rounded-full">
                  Connect With Organizers
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                  {conf.contactHeading}
                </h2>
                <p className="text-sm text-slate-600">
                  {conf.contactSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Form */}
                <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-md">
                  <h3 className="text-xl font-bold text-slate-900 mb-6">Send an Academic Inquiry</h3>
                  {contactStatus && (
                    <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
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
                          placeholder="e.g. Jennifer"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Last Name</label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={(e) => setContactLastName(e.target.value)}
                          placeholder="e.g. Collins"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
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
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="e.g. jcollins@university.edu"
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Subject</label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        placeholder="e.g. Institutional Delegation / Paper Submission"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Message</label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="How can our summit coordinators help your institution?"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="w-full px-8 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider shadow-md transition disabled:opacity-50"
                    >
                      {contactLoading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>

                {/* Venue Details & Map Placeholder */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-md space-y-5">
                    <h3 className="font-bold text-lg text-slate-900">Summit Headquarters &amp; Venue</h3>
                    <div className="space-y-3.5 text-xs text-slate-600">
                      <div className="flex items-start space-x-3">
                        <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block text-slate-900">{conf.venue}</strong>
                          <span>{conf.contactLocation || conf.venueAddress}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="w-4 h-4 text-blue-700 shrink-0" />
                        <span>{conf.contactPhone}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-blue-700 shrink-0" />
                        <span>{conf.contactEmail}</span>
                      </div>
                    </div>
                  </div>

                  {/* Map Graphic Box */}
                  <div className="h-56 rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 relative flex items-center justify-center text-center p-6 shadow-sm">
                    <div className="space-y-2">
                      <MapPin className="w-8 h-8 text-blue-700 mx-auto animate-bounce" />
                      <h4 className="font-bold text-sm text-slate-900">Harvard Science Center Campus</h4>
                      <p className="text-xs text-slate-500">Oxford Street &bull; Cambridge MA</p>
                      <span className="inline-block text-[11px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                        Directions &bull; Parking &bull; Campus Shuttle
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* University & Sponsor Partners Bar */}
            <div className="max-w-7xl mx-auto mt-16 pt-12 border-t border-slate-200 text-center space-y-6">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                {conf.sponsorsTagline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-80 hover:opacity-100 transition-opacity">
                {sponsorsList.map((sp: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
                    {sp.logoUrl ? (
                      <img src={sp.logoUrl} alt={sp.name} className="h-8 max-w-[130px] object-contain" />
                    ) : (
                      <span className="text-xs font-mono font-bold tracking-wider text-slate-700">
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
      {/* INNER PAGES (Cleanly Integrated Views)                              */}
      {/* =================================================================== */}

      {/* A. INNER PAGE: ABOUT THE EVENT */}
      {currentView === 'about' && (
        <div className="py-16 px-6 max-w-5xl mx-auto space-y-12 animate-fadeIn">
          <div className="space-y-4 text-center max-w-3xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full inline-block">
              Institutional Heritage &amp; Mission
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
              About the Global Education Summit
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Founded by an international consortium of university deans and researchers, the Education Summit serves as the benchmark convention for advancing evidence-based teaching methodologies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-6">
            <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-200 h-80">
              <img src={images.introImg} alt="Academic Seminar" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-900">Our Core Objectives</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We believe that modern higher education requires cross-institutional collaboration. Through curated workshops and peer-reviewed presentations, our mission is to translate cognitive research into scalable classroom solutions.
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Equitable access to advanced STEM research frameworks</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Responsible, ethical integration of AI learning diagnostics</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Global accreditation harmonization and micro-credentialing</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 text-center">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* B. INNER PAGE: PROGRAMS & WORKSHOPS */}
      {currentView === 'programs' && (
        <div className="py-16 px-6 max-w-6xl mx-auto space-y-12 animate-fadeIn">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full inline-block">
              Curriculum Tracks
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
              Programs &amp; Workshops Directory
            </h1>
            <p className="text-sm text-slate-600">
              Explore specialized active learning tracks designed for department chairs, research coordinators, and teaching fellows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuresList.map((f: any, idx: number) => {
              const IconComp = f.icon;
              return (
                <div key={idx} className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
                  <span className="inline-block text-[11px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    Track {f.num} &bull; 8 CEU Hours
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-8 text-center">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* C. INNER PAGE: SCHEDULE */}
      {currentView === 'schedule' && (
        <div className="py-16 px-6 max-w-5xl mx-auto space-y-10 animate-fadeIn">
          <div className="text-center space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Full Program Matrix
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
              Interactive Summit Schedule
            </h1>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              Daily keynotes, masterclasses, and networking opportunities.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {scheduleDayTabs.map((d) => (
              <button
                key={d.id}
                onClick={() => setActiveDay(d.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold ${
                  resolvedDay === d.id ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {currentSchedule.map((s: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-700">{s.time}</span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{s.title}</h3>
                  <p className="text-xs text-slate-500">Instructor: {s.speaker} &bull; {s.room}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedTier('Standard Faculty Pass');
                    setRegModalOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold uppercase"
                >
                  Reserve
                </button>
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* D. INNER PAGE: SPEAKERS */}
      {currentView === 'speakers' && (
        <div className="py-16 px-6 max-w-6xl mx-auto space-y-12 animate-fadeIn">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Faculty Directory
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
              Instructors &amp; Guest Lecturers
            </h1>
            <p className="text-sm text-slate-600">
              Browse confirmed academic keynotes and masterclass instructors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {speakersList.map((sp: any) => (
              <div
                key={sp.id}
                onClick={() => openSpeakerDetails(sp)}
                className="p-6 rounded-3xl bg-slate-50 border border-slate-200 hover:border-blue-500 cursor-pointer transition shadow-sm hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <img src={sp.avatarUrl} alt={sp.name} className="w-full h-52 object-cover rounded-2xl mb-4" />
                  <h3 className="text-lg font-bold text-slate-900">{sp.name}</h3>
                  <span className="text-xs text-blue-700 font-bold block">{sp.roleTitle}</span>
                  <span className="text-xs text-slate-500 font-semibold">{sp.company}</span>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">{sp.bio}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-200 flex justify-between items-center text-xs">
                  <span className="text-blue-700 font-bold">View Profile &rarr;</span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* E. INNER PAGE: SPEAKER DETAILS */}
      {currentView === 'speaker-detail' && selectedSpeaker && (
        <div className="py-16 px-6 max-w-4xl mx-auto space-y-10 animate-fadeIn">
          <button onClick={() => navigateTo('speakers')} className="text-xs font-bold text-blue-700 hover:underline inline-flex items-center space-x-1">
            <span>&larr; Back to All Instructors</span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start bg-slate-50 p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
            <div className="md:col-span-5 rounded-2xl overflow-hidden shadow-md">
              <img src={selectedSpeaker.avatarUrl} alt={selectedSpeaker.name} className="w-full h-80 object-cover" />
            </div>
            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100/70 px-3 py-1 rounded-full">
                {selectedSpeaker.company}
              </span>
              <h1 className="text-3xl font-black text-slate-900">{selectedSpeaker.name}</h1>
              <h3 className="text-sm font-semibold text-blue-800">{selectedSpeaker.roleTitle}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2">
                {selectedSpeaker.bio}
              </p>
              <div className="pt-4 border-t border-slate-200 flex space-x-3 text-xs">
                <button
                  onClick={() => {
                    setSelectedTier('Standard Faculty Pass');
                    setRegModalOpen(true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-700 text-white font-bold"
                >
                  Book Session with {selectedSpeaker.name}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* F. INNER PAGE: PRICING */}
      {currentView === 'pricing' && (
        <div className="py-16 px-6 max-w-6xl mx-auto space-y-12 animate-fadeIn">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Passes &amp; Funding
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
              Registration Packages &amp; Pricing
            </h1>
            <p className="text-sm text-slate-600">
              Review full credential inclusions and institutional funding packages.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {[
              { name: conf.tier1Name, price: conf.tier1Price, perks: conf.tier1Perks },
              { name: conf.tier2Name, price: conf.tier2Price, perks: conf.tier2Perks, featured: true },
              { name: conf.tier3Name, price: conf.tier3Price, perks: conf.tier3Perks },
            ].map((t, idx) => (
              <div key={idx} className={`p-8 rounded-3xl border ${t.featured ? 'bg-blue-700 text-white border-blue-500 shadow-xl' : 'bg-slate-50 text-slate-900 border-slate-200'}`}>
                <h3 className="text-xl font-bold">{t.name}</h3>
                <div className="my-4 text-3xl font-black">{t.price}</div>
                <ul className="space-y-2 text-xs pt-4 border-t border-slate-200/50">
                  {t.perks.split(',').map((p: string, i: number) => (
                    <li key={i} className="flex items-center space-x-2">
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{p.trim()}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => {
                    setSelectedTier(t.name);
                    setRegModalOpen(true);
                  }}
                  className={`mt-6 w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider ${t.featured ? 'bg-white text-blue-900' : 'bg-slate-900 text-white'}`}
                >
                  Register
                </button>
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* G. INNER PAGE: GALLERY */}
      {currentView === 'gallery' && (
        <div className="py-16 px-6 max-w-6xl mx-auto space-y-10 animate-fadeIn">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Photo Archive
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
              Campus &amp; Session Gallery
            </h1>
            <p className="text-sm text-slate-600">High-resolution photography from previous summits and research events.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.gallery.map((g, idx) => (
              <div key={idx} onClick={() => setLightboxIndex(idx)} className="h-64 rounded-3xl overflow-hidden cursor-pointer shadow-sm border border-slate-200 group">
                <img src={g.url} alt={g.caption} className="w-full h-full object-cover group-hover:scale-105 transition" />
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* H. INNER PAGE: CONTACT */}
      {currentView === 'contact' && (
        <div className="py-16 px-6 max-w-4xl mx-auto space-y-8 animate-fadeIn">
          <div className="text-center space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Get in Touch
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">Contact Summit Secretariat</h1>
            <p className="text-sm text-slate-600">Our academic coordination team is available to assist your institution.</p>
          </div>

          <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-slate-700">
              <div>
                <strong className="block text-slate-900 mb-1">Email Inquiries</strong>
                <a href={`mailto:${conf.contactEmail}`} className="text-blue-700 hover:underline">{conf.contactEmail}</a>
              </div>
              <div>
                <strong className="block text-slate-900 mb-1">Phone Helpline</strong>
                <a href={`tel:${conf.contactPhone}`} className="text-blue-700 hover:underline">{conf.contactPhone}</a>
              </div>
              <div>
                <strong className="block text-slate-900 mb-1">Venue Address</strong>
                <span>{conf.venueAddress}</span>
              </div>
            </div>
          </div>

          <div className="text-center pt-6">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* I. INNER PAGE: FAQ */}
      {currentView === 'faq' && (
        <div className="py-16 px-6 max-w-4xl mx-auto space-y-10 animate-fadeIn">
          <div className="text-center space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Help &amp; Documentation
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900">Frequently Asked Questions</h1>
            <p className="text-sm text-slate-600">Common questions regarding accreditation, CEU credits, and travel grants.</p>
          </div>

          <div className="space-y-4">
            {conf.faqs.map((f: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="font-bold text-base text-slate-900 flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>{f.q}</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* J. INNER PAGE: COMING SOON */}
      {currentView === 'coming-soon' && (
        <div className="py-24 px-6 max-w-3xl mx-auto text-center space-y-6 animate-fadeIn">
          <span className="text-xs font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
            Future Cycle
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
            Education Summit 2027 Pre-Registration
          </h1>
          <p className="text-sm text-slate-600">
            Host institution selection and research call for papers will be announced in December 2026. Join the academic waitlist below.
          </p>
          <div className="max-w-md mx-auto pt-4">
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter university email"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs uppercase">
                Notify Me
              </button>
            </form>
          </div>
          <div className="pt-8">
            <button onClick={() => navigateTo('home')} className="text-xs font-bold text-blue-700 hover:underline">
              &larr; Return to Summit Homepage
            </button>
          </div>
        </div>
      )}

      {/* K. INNER PAGE: 404 NOT FOUND */}
      {currentView === 'not-found' && (
        <div className="py-24 px-6 max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
          <span className="text-6xl font-black text-blue-700 font-mono">404</span>
          <h1 className="text-3xl font-black text-slate-900">Academic Page Not Found</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            The curriculum module or document you are seeking may have been archived or moved to the summit portal.
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="px-6 py-3 rounded-xl bg-blue-700 text-white font-bold text-xs uppercase shadow-md"
          >
            Return to Summit Home
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 14. FOOTER (Clean, Light Institutional Footer)                     */}
      {/* =================================================================== */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 py-16 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Col 1: Brand & Description */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={conf.summitName} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{ background: `linear-gradient(135deg, ${conf.primaryColor} 0%, #1e40af 100%)` }}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                )}
                <span className="font-black text-base text-white uppercase tracking-tight">
                  {conf.summitName}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Annual benchmark academic convention uniting higher-education deans, doctoral researchers, and EdTech practitioners worldwide.
              </p>
            </div>

            {/* Col 2: Quick Navigation */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200 mb-4">Summit Navigation</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><button onClick={() => navigateTo('home')} className="hover:text-blue-400">Home</button></li>
                <li><button onClick={() => navigateTo('about')} className="hover:text-blue-400">About the Summit</button></li>
                <li><button onClick={() => navigateTo('programs')} className="hover:text-blue-400">Programs &amp; Workshops</button></li>
                <li><button onClick={() => navigateTo('schedule')} className="hover:text-blue-400">Academic Schedule</button></li>
                <li><button onClick={() => navigateTo('speakers')} className="hover:text-blue-400">Faculty Directory</button></li>
              </ul>
            </div>

            {/* Col 3: Resources & Accreditations */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200 mb-4">Academic Resources</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><button onClick={() => navigateTo('pricing')} className="hover:text-blue-400">Passes &amp; Funding</button></li>
                <li><button onClick={() => navigateTo('gallery')} className="hover:text-blue-400">Campus Photo Archive</button></li>
                <li><button onClick={() => navigateTo('faq')} className="hover:text-blue-400">CEU Credits &amp; FAQ</button></li>
                <li><button onClick={() => navigateTo('coming-soon')} className="hover:text-blue-400">Education Summit 2027</button></li>
              </ul>
            </div>

            {/* Col 4: Newsletter Digest */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200">Academic Digest</h4>
              <p className="text-xs text-slate-400">Subscribe for fellowship alerts, paper calls, and curriculum updates.</p>
              <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter university email"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition"
                >
                  Subscribe
                </button>
              </form>
              {newsletterStatus && <div className="text-[11px] text-blue-300">{newsletterStatus}</div>}
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
            <p>&copy; 2026 {conf.summitName}. All Rights Reserved. Built with Confera Platform.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-blue-400">Privacy Policy</a>
              <a href="#" className="hover:text-blue-400">Academic Integrity</a>
              <a href="#" className="hover:text-blue-400">Terms of Enrollment</a>
            </div>
          </div>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* REGISTRATION MODAL / DIGITAL CREDENTIAL WORKFLOW                    */}
      {/* =================================================================== */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-8 text-slate-900 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setRegModalOpen(false);
                setTicketSuccess(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400"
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
                  conferenceName: conf.summitName,
                  eventTitle: conf.summitName,
                  logoUrl: theme.logoUrl,
                  dateStr: conf.displayDates || 'Scheduled Summit',
                  timeStr: '09:00 AM – 05:00 PM',
                  venueStr: conf.venue || 'Harvard Science Center',
                };
                return (
                  <div className="text-center space-y-4 py-2">
                    <PrintableTicketContainer ticket={passData} />
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                      Delegate Pass Issued!
                    </h3>
                    <p className="text-xs text-slate-600">
                      Download, save, or print your pass below. Retrieve anytime via{' '}
                      <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-blue-700 font-bold hover:underline">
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
                        className="px-4 py-2 rounded-xl bg-blue-700 text-white font-bold text-xs uppercase tracking-wider"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full inline-block">
                    Enrollment Desk
                  </span>
                  <h3 className="text-2xl font-black text-slate-900">
                    Register for Education Summit
                  </h3>
                  <p className="text-xs text-slate-500">
                    Selected Package: <strong className="text-blue-700">{selectedTier}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Prof. Alan Turing"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Academic / Institutional Email *</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. aturing@cambridge.ac.uk"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">University / Organization</label>
                  <input
                    type="text"
                    value={regInst}
                    onChange={(e) => setRegInst(e.target.value)}
                    placeholder="e.g. University Faculty of Education"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Package Tier</label>
                    <select
                      value={selectedTier}
                      onChange={(e) => setSelectedTier(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    >
                      <option value={conf.tier1Name}>{conf.tier1Name} ({conf.tier1Price})</option>
                      <option value={conf.tier2Name}>{conf.tier2Name} ({conf.tier2Price})</option>
                      <option value={conf.tier3Name}>{conf.tier3Name} ({conf.tier3Price})</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Seats Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={ticketQuantity}
                      onChange={(e) => setTicketQuantity(parseInt(e.target.value) || 1)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                    >
                    </input>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider shadow-lg transition active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? 'Generating Credential...' : 'Confirm Registration'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
