import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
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
  ShieldCheck,
  Briefcase,
  ArrowUp
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';
import { mergeTemplateConfig } from '../../utils/templateConfig';

/** Scroll-triggered reveal wrapper matching Pergo fadeInUp entrance animations */
const SummitReveal: React.FC<{
  children: React.ReactNode;
  variant?: 'up' | 'left' | 'right' | 'fade';
  delayMs?: number;
  className?: string;
}> = ({ children, variant = 'up', delayMs = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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

  const variantClass =
    variant === 'left'
      ? 'acara-reveal-left'
      : variant === 'right'
      ? 'acara-reveal-right'
      : variant === 'fade'
      ? 'acara-reveal-fade'
      : 'acara-reveal-up';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`acara-reveal ${variantClass} ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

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
  eventDate: '2027-10-15T09:00:00',
  displayDates: 'October 15 – 18, 2027',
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

  // Merge values with defaults (skipping empty strings so defaults stay intact)
  const merged = mergeTemplateConfig(DEFAULT_EDUCATION_SUMMIT_CONFIG, theme, customConfig);
  const conf = {
    ...merged,
    summitName: site.name || customConfig.eventName || customConfig.summitName || event.title || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitName,
    heroHeading: theme.heroTitle || customConfig.heroTitle || site.name || customConfig.eventName || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitName,
    summitSubtitle: theme.heroSubtitle || customConfig.summitSubtitle || event.tagline || DEFAULT_EDUCATION_SUMMIT_CONFIG.summitSubtitle,
    heroCtaText: theme.heroCtaText || customConfig.heroCtaText || 'Register Now',
    introSubtitle: customConfig.aboutHeading || theme.aboutHeading || customConfig.introSubtitle || DEFAULT_EDUCATION_SUMMIT_CONFIG.introSubtitle,
    introTitle: customConfig.aboutTitle || theme.aboutTitle || customConfig.introTitle || DEFAULT_EDUCATION_SUMMIT_CONFIG.introTitle,
    introDescription: customConfig.aboutDescription || theme.aboutDescription || customConfig.introDescription || DEFAULT_EDUCATION_SUMMIT_CONFIG.introDescription,
    aboutQuote: customConfig.aboutQuote || theme.aboutQuote || '',
    aboutQuoteAuthor: customConfig.aboutQuoteAuthor || theme.aboutQuoteAuthor || '',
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

  // State Management (One-Page Site)
  void initialView;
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
  const [galleryFilter, setGalleryFilter] = useState<string>('ALL');
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 72);
      setShowScrollTop(y > 600);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const openSpeakerDetails = (sp: any) => {
    setSelectedSpeaker(sp);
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

  const isLightHeader = scrolled;

  const galleryCategories = ['ALL', 'CAMPUS', 'WORKSHOPS', 'KEYNOTES'];
  const categorizedGallery = images.gallery.map((item, idx) => ({
    ...item,
    category: idx % 3 === 0 ? 'CAMPUS' : idx % 3 === 1 ? 'WORKSHOPS' : 'KEYNOTES',
    originalIdx: idx,
  }));
  const filteredGallery =
    galleryFilter === 'ALL'
      ? categorizedGallery
      : categorizedGallery.filter((item) => item.category === galleryFilter);

  return (
    <div
      className="min-h-screen overflow-x-clip bg-white text-[#333333] font-sans antialiased selection:bg-[#FF3366]/15 selection:text-[#FF3366]"
      style={{ fontFamily: "'Montserrat', 'Inter', system-ui, -apple-system, sans-serif" }}
    >
      {/* =================================================================== */}
      {/* 1. SCROLL-ADAPTIVE STICKY NAVBAR (Pergo Light/Dark Transition)      */}
      {/* =================================================================== */}
      <header
        className={`sticky top-0 z-40 transition-all duration-400 ${
          isLightHeader
            ? 'bg-[#FCFCFC]/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_12px_rgba(50,50,50,0.08)]'
            : 'bg-[#2C353F]/95 backdrop-blur-md border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo & University Brand */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center space-x-3.5 group text-left shrink-0"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={conf.summitName} className="h-11 max-w-[170px] object-contain rounded-lg" />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform"
                style={{ backgroundColor: '#FF3366' }}
              >
                <GraduationCap className="w-5 h-5" />
              </div>
            )}
            <div>
              <span
                className={`block font-bold text-base sm:text-lg tracking-tight leading-tight transition-colors ${
                  isLightHeader ? 'text-[#222222]' : 'text-white'
                }`}
              >
                {conf.summitName}
              </span>
              <span className="block text-[10px] font-semibold text-[#FF3366] tracking-[1.2px] uppercase">
                Academic &amp; Research Summit
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            className={`hidden lg:flex items-center space-x-5 xl:space-x-6 text-xs font-semibold uppercase tracking-wider transition-colors ${
              isLightHeader ? 'text-[#555555]' : 'text-white/85'
            }`}
          >
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'schedule', label: 'Agenda' },
              { id: 'pricing', label: 'Pricing' },
              { id: 'speakers', label: 'Speakers' },
              { id: 'contact', label: 'Contact' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className="hover:text-[#FF3366] transition-colors py-1 whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
            <Link
              to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
              className="text-[#FF3366] hover:opacity-80 transition py-1 whitespace-nowrap"
            >
              Find My Ticket
            </Link>
          </nav>

          {/* Pill Outline CTA & Mobile Menu Toggle */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setSelectedTier(conf.tier2Name);
                setRegModalOpen(true);
              }}
              className={`hidden sm:inline-flex items-center gap-2 px-6 py-2.5 rounded-full border-[1.5px] font-semibold text-xs uppercase tracking-wider transition-all duration-300 group ${
                isLightHeader
                  ? 'border-[#3A3A3A] text-[#222222] hover:bg-[#FF3366] hover:border-[#FF3366] hover:text-white'
                  : 'border-white text-white hover:bg-[#FF3366] hover:border-[#FF3366]'
              }`}
            >
              <span>Book Your Seat</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2 rounded-xl transition ${
                isLightHeader ? 'text-[#222222] hover:bg-slate-100' : 'text-white hover:bg-white/10'
              }`}
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3 animate-fadeIn">
            <div className="flex flex-col space-y-2 text-xs font-semibold uppercase tracking-wider text-[#333333]">
              <button onClick={() => navigateTo('home')} className="text-left py-2 hover:text-[#FF3366]">Home</button>
              <button onClick={() => navigateTo('about')} className="text-left py-2 hover:text-[#FF3366]">About</button>
              <button onClick={() => navigateTo('speakers')} className="text-left py-2 hover:text-[#FF3366]">Speakers</button>
              <button onClick={() => navigateTo('schedule')} className="text-left py-2 hover:text-[#FF3366]">Agenda</button>
              <button onClick={() => navigateTo('pricing')} className="text-left py-2 hover:text-[#FF3366]">Pricing</button>
              <button onClick={() => navigateTo('contact')} className="text-left py-2 hover:text-[#FF3366]">Contact</button>
              <button onClick={() => navigateTo('footer-venue')} className="text-left py-2 hover:text-[#FF3366]">Venue</button>
              <Link
                to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'}
                onClick={() => setMobileMenuOpen(false)}
                className="text-left py-2 text-[#FF3366]"
              >
                Find My Ticket
              </Link>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSelectedTier(conf.tier2Name);
                setRegModalOpen(true);
              }}
              className="w-full py-3 rounded-full bg-[#FF3366] text-white font-semibold text-xs uppercase tracking-wider text-center block shadow-md"
            >
              Book Your Seat
            </button>
          </div>
        )}
      </header>

      {/* =================================================================== */}
      {/* ONE-PAGE SUMMIT SITE                                                */}
      {/* =================================================================== */}
      <main>
          {/* --------------------------------------------------------------- */}
          {/* 1. HERO SECTION (#2C353F Parallax + #FF3366 Badge + Countdown)  */}
          {/* --------------------------------------------------------------- */}
          <section
            id="home"
            className="relative min-h-[680px] lg:min-h-[760px] flex items-center justify-center overflow-hidden bg-[#2C353F] text-white"
            style={{ clipPath: 'inset(0)' }}
          >
            <div className="fixed inset-0 z-0 pointer-events-none bg-[#2C353F]" aria-hidden="true">
              <img
                src={images.heroBg}
                alt="University Academic Lecture Hall"
                className="w-full h-full object-cover object-center opacity-35"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(44, 53, 63, 0.92) 0%, rgba(44, 53, 63, 0.80) 55%, rgba(22, 28, 34, 0.92) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center space-y-7">
              <SummitReveal variant="up" delayMs={0}>
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-2 rounded-full bg-[#FF3366] text-white text-xs sm:text-sm font-semibold tracking-wide shadow-lg">
                  <Calendar className="w-4 h-4" />
                  <span>{conf.displayDates} &bull; {conf.venue}</span>
                </div>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={120}>
                <h1 className="text-4xl sm:text-6xl lg:text-[72px] font-bold uppercase tracking-[1px] leading-[1.08] text-white">
                  {conf.heroHeading}
                </h1>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={220}>
                <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed font-normal">
                  {conf.summitSubtitle}
                </p>
              </SummitReveal>

              {/* 4-Column Countdown Clock */}
              <SummitReveal variant="up" delayMs={320}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto pt-2">
                  {[
                    { val: String(timeLeft.days).padStart(2, '0'), label: 'DAYS' },
                    { val: String(timeLeft.hours).padStart(2, '0'), label: 'HRS' },
                    { val: String(timeLeft.minutes).padStart(2, '0'), label: 'MIN' },
                    { val: String(timeLeft.seconds).padStart(2, '0'), label: 'SEC' },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="text-center py-4 px-3 rounded-xl bg-white/5 border border-white/15 backdrop-blur-sm"
                    >
                      <div className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-none">
                        {unit.val}
                      </div>
                      <div className="text-[11px] font-semibold uppercase tracking-[2px] text-[#FF3366] mt-2">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={420}>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => {
                      setSelectedTier(conf.tier2Name);
                      setRegModalOpen(true);
                    }}
                    className="group inline-flex items-center gap-2.5 px-9 py-3.5 rounded-full bg-[#FF3366] hover:bg-white text-white hover:text-[#222222] text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-xl transition-all duration-300"
                  >
                    <span>{conf.heroCtaText}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  <button
                    onClick={() => navigateTo('home', 'schedule')}
                    className="inline-flex items-center gap-2 px-9 py-3.5 rounded-full border-[1.5px] border-white text-white hover:bg-white hover:text-[#222222] text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all duration-300"
                  >
                    <span>View Schedule</span>
                  </button>
                </div>
              </SummitReveal>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 2. ABOUT SECTION (#FFFFFF + Collage + #FF3366 Animated Counters) */}
          {/* --------------------------------------------------------------- */}
          <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <SummitReveal variant="left" className="lg:col-span-6">
                <div className="relative pb-0 sm:pb-8 pr-0 sm:pr-6">
                  <div className="rounded-xl overflow-hidden shadow-xl border border-slate-200">
                    <img
                      src={images.introImg}
                      alt={conf.introTitle}
                      className="w-full h-[320px] sm:h-[420px] object-cover hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  </div>
                  <div className="hidden sm:block absolute -bottom-2 right-0 w-56 h-40 rounded-xl overflow-hidden border-4 border-white shadow-2xl">
                    <img
                      src={images.heroSecondary}
                      alt="Collaborative Academic Workshop"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              </SummitReveal>

              <SummitReveal variant="right" className="lg:col-span-6 space-y-6">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  {conf.introSubtitle}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#222222] tracking-[-0.5px] leading-[1.14]">
                  {conf.introTitle}
                </h2>
                <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                  {conf.introDescription}
                </p>

                <ul className="space-y-3 pt-1">
                  {[conf.introCheck1, conf.introCheck2, conf.introCheck3].map((chk, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#333333]">
                      <CheckCircle className="w-5 h-5 text-[#FF3366] shrink-0 mt-0.5" />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>

                {conf.aboutQuote && (
                  <blockquote className="p-4 rounded-lg bg-[#F0F0F0] border-l-4 border-[#FF3366] text-sm italic text-[#333333]">
                    "{conf.aboutQuote}"
                    {conf.aboutQuoteAuthor && (
                      <footer className="mt-1 not-italic text-xs font-bold text-[#222222]">
                        — {conf.aboutQuoteAuthor}
                      </footer>
                    )}
                  </blockquote>
                )}

                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#DEDEDE]">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-[#FF3366]">
                      <AnimatedCounter target={120} suffix="+" duration={2200} />
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#555555] mt-1">
                      Speakers
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-[#FF3366]">
                      <AnimatedCounter target={4500} suffix="+" duration={2400} />
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#555555] mt-1">
                      Attendees
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-[#FF3366]">
                      <AnimatedCounter target={48} duration={2000} />
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#555555] mt-1">
                      Programs
                    </div>
                  </div>
                </div>
              </SummitReveal>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 3. MAIN GOALS & SPLIT HIGHLIGHT (#F0F0F0 + White 50/50 Card)    */}
          {/* --------------------------------------------------------------- */}
          <section id="programs" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F0F0F0]">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Academic Mission
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  The Main Goals of The Summit
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">
                  Connecting faculty, researchers, and educational innovators around actionable curriculum transformation.
                </p>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={120}>
                <div className="bg-white rounded-xl border border-[#DEDEDE] shadow-[0_4px_24px_rgba(0,0,0,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6">
                    <h3 className="text-2xl sm:text-4xl font-bold text-[#222222] tracking-[-0.4px] leading-tight">
                      New Pedagogies &amp; Global Possibilities
                    </h3>
                    <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                      From AI-assisted classrooms to cross-border academic accreditation, every track is built for measurable institutional impact.
                    </p>
                    <div className="space-y-3 pt-2">
                      <h5 className="text-sm font-bold uppercase tracking-wider text-[#222222]">
                        Who Should Attend?
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {featuresList.slice(0, 4).map((feat) => (
                          <div key={feat.num} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#444444]">
                            <Check className="w-4 h-4 text-[#FF3366] shrink-0 mt-0.5 stroke-[2.5]" />
                            <span className="font-medium">{feat.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-6 min-h-[300px] lg:min-h-[420px] relative">
                    <img
                      src={images.features[0]}
                      alt="Summit Academic Goals"
                      className="w-full h-full object-cover lg:absolute lg:inset-0"
                      loading="lazy"
                    />
                  </div>
                </div>
              </SummitReveal>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 4. CONFERENCE SCHEDULE (#FFFFFF + 3 Equal Tabs + 2-Col Agenda)  */}
          {/* --------------------------------------------------------------- */}
          <section id="schedule" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Event Program
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  Conference Schedule
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">
                  Explore keynotes, interactive research workshops, and leadership roundtables across all summit days.
                </p>
              </SummitReveal>

              <div className="max-w-5xl mx-auto space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F0F0F0] p-1.5 rounded-xl border border-[#DEDEDE]">
                  {scheduleDayTabs.map((d) => {
                    const isActive = resolvedDay === d.key;
                    return (
                      <button
                        key={d.key}
                        onClick={() => setActiveDay(d.key)}
                        className={`py-3.5 px-4 rounded-lg text-center text-xs sm:text-sm font-semibold transition-all duration-300 ${
                          isActive
                            ? 'bg-[#FF3366] text-white shadow-sm'
                            : 'bg-transparent text-[#333333] hover:bg-white/80'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>

                <div className="divide-y divide-[#DEDEDE] border-t border-b border-[#DEDEDE]">
                  {currentSchedule.map((item: any, idx: number) => (
                    <SummitReveal key={`${resolvedDay}-${idx}`} variant="up" delayMs={idx * 70}>
                      <div className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start hover:bg-[#F8F9FA] rounded-lg px-4 transition-colors">
                      <div className="md:col-span-3 flex items-center gap-2 text-sm font-semibold text-[#FF3366]">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>{item.time}</span>
                      </div>
                      <div className="md:col-span-9 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h5 className="text-lg sm:text-[21px] font-bold text-[#222222]">
                            {item.title}
                          </h5>
                          {item.type && (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F0F0F0] text-[#555555] text-[10px] font-semibold uppercase tracking-wider">
                              {item.type}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#555555]">
                          {item.speaker} {item.room ? `• ${item.room}` : ''}
                        </p>
                      </div>
                    </div>
                  </SummitReveal>
                ))}
              </div>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 5. FILTERABLE GALLERY (#2C353F + Filter Pills + Hover Overlay)  */}
          {/* --------------------------------------------------------------- */}
          <section id="gallery" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#2C353F] text-white">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Campus &amp; Session Archive
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.5px]">
                  Gallery From Previous Summits
                </h2>
                <p className="text-sm sm:text-base text-white/75">
                  Highlights from keynotes, laboratory sessions, and global faculty collaborations.
                </p>
              </SummitReveal>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {galleryCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                      galleryFilter === cat
                        ? 'bg-[#FF3366] text-white shadow-md'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGallery.map((item, idx) => (
                  <SummitReveal key={item.originalIdx} variant="up" delayMs={idx * 70}>
                    <div
                      onClick={() => setLightboxIndex(item.originalIdx)}
                      className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-[#1E252D] border border-white/10 shadow-lg"
                    >
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-400"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                      <div className="translate-x-4 group-hover:translate-x-0 transition-transform duration-300 space-y-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF3366]">
                          {item.category}
                        </span>
                        <p className="text-base font-bold text-white leading-snug">{item.caption}</p>
                      </div>
                    </div>
                    </div>
                  </SummitReveal>
                ))}
              </div>

              {lightboxIndex !== null && (
                <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
                  <button
                    onClick={() => setLightboxIndex(null)}
                    className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-[#FF3366] text-white transition"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  <div className="max-w-4xl max-h-[85vh] text-center space-y-4">
                    <img
                      src={images.gallery[lightboxIndex]?.url}
                      alt={images.gallery[lightboxIndex]?.caption}
                      className="max-h-[70vh] mx-auto rounded-lg object-contain shadow-2xl"
                    />
                    <p className="text-sm text-slate-200 font-semibold">{images.gallery[lightboxIndex]?.caption}</p>
                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex - 1 + images.gallery.length) % images.gallery.length)}
                        className="px-5 py-2 rounded-full bg-white/15 hover:bg-[#FF3366] text-white text-xs font-semibold transition"
                      >
                        &larr; Previous
                      </button>
                      <button
                        onClick={() => setLightboxIndex((lightboxIndex + 1) % images.gallery.length)}
                        className="px-5 py-2 rounded-full bg-white/15 hover:bg-[#FF3366] text-white text-xs font-semibold transition"
                      >
                        Next &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 8. CONFERENCE TICKETS / PRICING (#F0F0F0 + 3 Pergo Cards)       */}
          {/* --------------------------------------------------------------- */}
          <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F0F0F0]">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Registration &amp; Enrollment
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  Conference Tickets
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">
                  Subsidized academic rates for graduate researchers, standard faculty passes, and institutional delegations.
                </p>
              </SummitReveal>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                {[
                  { name: conf.tier1Name, price: conf.tier1Price, perks: conf.tier1Perks, delay: 0 },
                  { name: conf.tier2Name, price: conf.tier2Price, perks: conf.tier2Perks, delay: 120, featured: true },
                  { name: conf.tier3Name, price: conf.tier3Price, perks: conf.tier3Perks, delay: 240 },
                ].map((tier) => (
                  <SummitReveal key={tier.name} variant="up" delayMs={tier.delay} className="h-full">
                    <div
                      className={`h-full bg-white rounded-xl border p-8 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-center relative ${
                        tier.featured ? 'border-[#FF3366] ring-1 ring-[#FF3366]/20' : 'border-[#DEDEDE]'
                      }`}
                    >
                      <div>
                        {tier.featured && (
                          <span className="inline-block mb-3 px-3 py-1 rounded-full bg-[#FF3366]/10 text-[#FF3366] text-[10px] font-bold uppercase tracking-wider">
                            Recommended
                          </span>
                        )}
                        <h4 className="text-lg font-bold text-[#222222]">{tier.name}</h4>
                        <div className="my-6">
                          <span className="text-5xl sm:text-[64px] font-bold text-[#222222] tracking-tight leading-none">
                            {tier.price}
                          </span>
                          <span className="block text-xs text-[#666666] mt-2">Price excluding VAT</span>
                        </div>
                        <ul className="space-y-2.5 text-xs sm:text-sm text-[#555555] border-t border-b border-[#DEDEDE] py-6 text-left">
                          {tier.perks.split(',').map((p: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <Check className="w-4 h-4 text-[#FF3366] shrink-0 mt-0.5" />
                              <span>{p.trim()}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedTier(tier.name);
                          setRegModalOpen(true);
                        }}
                        className={`mt-8 w-full py-3.5 px-6 rounded-full border-[1.5px] text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                          tier.featured
                            ? 'bg-[#FF3366] border-[#FF3366] text-white hover:bg-[#222222] hover:border-[#222222]'
                            : 'border-[#3A3A3A] text-[#222222] hover:bg-[#FF3366] hover:border-[#FF3366] hover:text-white'
                        }`}
                      >
                        Book Now
                      </button>
                    </div>
                  </SummitReveal>
                ))}
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 9. KEYNOTE SPEAKERS (#FFFFFF + 4-Col Grid)                      */}
          {/* --------------------------------------------------------------- */}
          <section id="speakers" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Academic Voices
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  Keynote Speakers
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">
                  Meet the university deans, cognitive scientists, and policy leaders guiding the summit.
                </p>
              </SummitReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {speakersList.map((sp: any, idx: number) => (
                  <SummitReveal key={sp.id || idx} variant="up" delayMs={idx * 90}>
                    <div
                      onClick={() => openSpeakerDetails(sp)}
                      className="group cursor-pointer rounded-xl border border-[#DEDEDE] bg-white overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                    >
                      <div className="aspect-square overflow-hidden bg-slate-100">
                        <img
                          src={sp.avatarUrl}
                          alt={sp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-5 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold text-[#222222] group-hover:text-[#FF3366] transition-colors">
                            {sp.name}
                          </h3>
                          <p className="text-xs font-semibold text-[#FF3366]">{sp.company || sp.roleTitle}</p>
                          <p className="text-xs text-[#555555] leading-relaxed line-clamp-2 pt-1">{sp.bio}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#222222] group-hover:text-[#FF3366] pt-2 inline-flex items-center gap-1 transition-colors">
                          <span>View Profile</span>
                          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </SummitReveal>
                ))}
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 10. SEAT RESERVATION FORM (#2C353F + Solid #FF3366 CTA)         */}
          {/* --------------------------------------------------------------- */}
          <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#2C353F] text-white">
            <div className="max-w-xl mx-auto text-center space-y-8">
              <SummitReveal variant="up" className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Priority Enrollment
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-[-0.5px]">
                  Don&apos;t Miss The Last Seats!
                </h2>
                <p className="text-sm sm:text-base text-white/75">
                  Reserve your seat for {conf.summitName} in seconds.
                </p>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={120}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setRegModalOpen(true);
                  }}
                  className="space-y-4 text-left bg-white/5 border border-white/10 p-6 sm:p-8 rounded-xl backdrop-blur-sm"
                >
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="First Name"
                    className="w-full px-4 py-3.5 rounded-lg bg-white text-[#222222] text-sm placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#FF3366]"
                  />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full px-4 py-3.5 rounded-lg bg-white text-[#222222] text-sm placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#FF3366]"
                  />
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-lg bg-white text-[#222222] text-sm focus:outline-none focus:ring-2 focus:ring-[#FF3366]"
                  >
                    <option value={conf.tier1Name}>{conf.tier1Name} ({conf.tier1Price})</option>
                    <option value={conf.tier2Name}>{conf.tier2Name} ({conf.tier2Price})</option>
                    <option value={conf.tier3Name}>{conf.tier3Name} ({conf.tier3Price})</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#FF3366] hover:bg-[#e62958] text-white font-semibold text-sm uppercase tracking-wider transition-colors shadow-lg"
                  >
                    Reserve My Seat
                  </button>
                </form>
              </SummitReveal>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 11. SPONSORS & PARTNERS (#FFFFFF + Logo Grid)                   */}
          {/* --------------------------------------------------------------- */}
          <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto space-y-12 text-center">
              <SummitReveal variant="up" className="max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Institutional Partners
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  Our Sponsors &amp; Partners
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">{conf.sponsorsTagline}</p>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={100}>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
                  {sponsorsList.map((sp: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-5 rounded-xl border border-[#DEDEDE] bg-white hover:border-[#FF3366] hover:shadow-md transition-all flex items-center justify-center min-h-[88px]"
                    >
                      {sp.logoUrl ? (
                        <img src={sp.logoUrl} alt={sp.name} className="h-9 max-w-[130px] object-contain" />
                      ) : (
                        <span className="text-xs font-bold tracking-wider text-[#333333]">
                          {sp.logoText || sp.name}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </SummitReveal>
            </div>
          </section>

          {/* --------------------------------------------------------------- */}
          {/* 13. CONTACT FORM (#F0F0F0 + Crisp White Card)                   */}
          {/* --------------------------------------------------------------- */}
          <section id="contact" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#F0F0F0]">
            <div className="max-w-7xl mx-auto space-y-12">
              <SummitReveal variant="up" className="text-center max-w-2xl mx-auto space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[1.5px] text-[#FF3366] block">
                  Secretariat Desk
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#222222] tracking-[-0.5px]">
                  {conf.contactHeading}
                </h2>
                <p className="text-sm sm:text-base text-[#555555]">{conf.contactSubheading}</p>
              </SummitReveal>

              <SummitReveal variant="up" delayMs={100}>
                <div className="max-w-3xl mx-auto bg-white p-6 sm:p-10 rounded-xl border border-[#DEDEDE] shadow-sm">
                {contactStatus && (
                  <div className="mb-6 p-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{contactStatus}</span>
                  </div>
                )}
                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={contactFirstName}
                      onChange={(e) => setContactFirstName(e.target.value)}
                      placeholder="First Name *"
                      className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                    />
                    <input
                      type="text"
                      value={contactLastName}
                      onChange={(e) => setContactLastName(e.target.value)}
                      placeholder="Last Name"
                      className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="tel"
                      required
                      value={contactPhoneInput}
                      onChange={(e) => setContactPhoneInput(e.target.value)}
                      placeholder="Phone Number *"
                      className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                    />
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                    />
                  </div>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                  />
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Your academic or institutional message..."
                    className="w-full px-4 py-3 bg-white border border-[#D0D0D0] text-sm text-[#222222] focus:outline-none focus:border-[#FF3366]"
                  />
                  <button
                    type="submit"
                    disabled={contactLoading}
                    className="w-full py-3.5 rounded-full bg-[#FF3366] hover:bg-[#222222] text-white font-semibold text-sm uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    {contactLoading ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
                </div>
              </SummitReveal>
            </div>
          </section>
        </main>
      {/* =================================================================== */}
      {/* 14. FOOTER (3-Column Layout: Brand, Quick Nav, Location & Contact)  */}
      {/* =================================================================== */}
      <footer id="footer-venue" className="bg-white text-[#555555] border-t border-[#DEDEDE] py-16 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Col 1: Brand & Description */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center space-x-3">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={conf.summitName} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: '#FF3366' }}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                )}
                <span className="font-bold text-base text-[#222222] uppercase tracking-tight">
                  {conf.summitName}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed font-normal max-w-sm">
                Annual benchmark academic convention uniting higher-education deans, doctoral researchers, and EdTech practitioners worldwide.
              </p>
            </div>

            {/* Col 2: Quick Navigation */}
            <div className="md:col-span-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-[#222222] mb-4">Quick Navigation</h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#555555]">
                <li><button onClick={() => navigateTo('home')} className="hover:text-[#FF3366] transition-colors">Home</button></li>
                <li><button onClick={() => navigateTo('about')} className="hover:text-[#FF3366] transition-colors">About the Summit</button></li>
                <li><button onClick={() => navigateTo('schedule')} className="hover:text-[#FF3366] transition-colors">Academic Schedule</button></li>
                <li><button onClick={() => navigateTo('speakers')} className="hover:text-[#FF3366] transition-colors">Keynote Speakers</button></li>
                <li><button onClick={() => navigateTo('pricing')} className="hover:text-[#FF3366] transition-colors">Passes &amp; Funding</button></li>
              </ul>
            </div>

            {/* Col 3: Location & Contact */}
            <div className="md:col-span-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-[#222222] mb-4">Location &amp; Contact</h4>
              <ul className="space-y-3 text-xs sm:text-sm text-[#555555]">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FF3366] shrink-0 mt-0.5" />
                  <span>
                    {conf.venue}
                    {(conf.contactLocation || conf.venueAddress) ? `, ${conf.contactLocation || conf.venueAddress}` : ''}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#FF3366] shrink-0" />
                  <span>{conf.contactEmail}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#FF3366] shrink-0" />
                  <span>{conf.contactPhone}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#FF3366] shrink-0" />
                  <span>{conf.displayDates} • 08:30 AM – 06:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-[#DEDEDE] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#666666] gap-4">
            <p>&copy; 2026 {conf.summitName}. All Rights Reserved. Built with Confera Platform.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-[#FF3366] transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-[#FF3366] transition-colors">Academic Integrity</a>
              <a href="#" className="hover:text-[#FF3366] transition-colors">Terms of Enrollment</a>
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
            ) : registrationLocked ? (
              <RegistrationLockedNotice onClose={() => setRegModalOpen(false)} />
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

      {/* =================================================================== */}
      {/* SPEAKER DETAIL MODAL (One-Page Friendly)                            */}
      {/* =================================================================== */}
      {selectedSpeaker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setSelectedSpeaker(null)}
              aria-label="Close speaker details"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
              <div className="sm:col-span-5 rounded-2xl overflow-hidden shadow-md aspect-square">
                <img src={selectedSpeaker.avatarUrl} alt={selectedSpeaker.name} className="w-full h-full object-cover" />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF3366] bg-[#FF3366]/10 px-3 py-1 rounded-full inline-block">
                  {selectedSpeaker.company}
                </span>
                <h3 className="text-2xl font-bold text-[#222222]">{selectedSpeaker.name}</h3>
                <p className="text-xs font-semibold text-[#555555]">{selectedSpeaker.roleTitle}</p>
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">{selectedSpeaker.bio}</p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedSpeaker(null);
                      setSelectedTier(conf.tier2Name);
                      setRegModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#FF3366] hover:bg-[#222222] text-white font-semibold text-xs uppercase tracking-wider transition-colors"
                  >
                    Book Session Pass
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* BACK TO TOP FLOATING BUTTON (#scrollUp)                             */}
      {/* =================================================================== */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#222222]/85 hover:bg-[#FF3366] text-white flex items-center justify-center shadow-lg transition-all duration-300"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
