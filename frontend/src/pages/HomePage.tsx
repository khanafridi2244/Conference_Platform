import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { validateContactFields } from '../utils/contactValidation';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PrimaryButton } from '../components/ui/Buttons';
import {
  Calendar,
  Users,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  Minus,
  Mail,
  Clock,
  Send,
  Award,
  Check,
  Music,
  GraduationCap,
  Star,
  Phone,
  Trophy,
  Palette,
  Eye,
  Zap,
  Lightbulb,
  Building2,
  MessageCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Quote
} from 'lucide-react';

/** Scroll-triggered reveal wrapper matching Acara entrance animations */
const Reveal: React.FC<{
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
      { threshold: 0.12 }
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

/** Animated count-up metric matching Acara's 2000ms counters */
const AnimatedCounter: React.FC<{
  target: number;
  suffix?: string;
  decimals?: number;
  duration?: number;
}> = ({ target, suffix = '', decimals = 0, duration = 1800 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const startTime = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(target * eased);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setValue(target);
            }
          };
          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value)}
      {suffix}
    </span>
  );
};

export const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Scroll to section smoothly if URL hash is present
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 120);
      }
    }
  }, []);

  // FAQ Items State
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const faqItems = [
    {
      question: 'How does multi-tenant isolation work for each organizer website?',
      answer: 'Every organizer website runs on a shared, scalable cloud infrastructure while maintaining a strictly segregated tenant database partition. Your attendee records, speaker data, custom theme settings, and private reports are isolated from other organizers and validated at the backend middleware layer.'
    },
    {
      question: 'Can I connect a custom domain or custom URL slug?',
      answer: 'Yes! By default, your conference receives a clean URL slug (e.g. confera.io/sites/your-conference). You can also map custom subdomains (conference.yourdomain.com) or primary domains via simple DNS CNAME records.'
    },
    {
      question: 'What starter designs and templates are included out of the box?',
      answer: "Confera's website studio allows organizers to fully customize their conference layout, branding colors, typography, multi-track schedules, and keynote spotlights. Choose from our production-ready Design Conference, Education Summit, Music Festival, and Exhibition & Trade Show templates."
    },
    {
      question: 'How do attendee tickets and QR check-ins work on site?',
      answer: 'When delegates register through your conference portal, our system automatically generates a unique encrypted QR badge and emails it to them. Organizers can scan badges live on mobile or tablet to check attendees in with sub-second response times.'
    },
    {
      question: 'Can I handle multi-track agendas and keynote speaker rosters?',
      answer: 'Absolutely. Confera includes full agenda builders with support for multiple tracks, breakout rooms, downloadable talk slides, speaker social profiles, and sponsor visibility tiers.'
    },
    {
      question: 'Can attendees recover or re-download their tickets later?',
      answer: 'Yes. Every published Confera conference website includes a built-in Find My Ticket portal where attendees can verify their registered email via OTP and instantly view, print, or download their ticket as a PDF.'
    }
  ];

  // Official Platform Contact Info State (fetched dynamically from backend)
  const [platformContact, setPlatformContact] = useState<{
    email: string;
    phone: string;
    whatsapp: string;
  } | null>(null);
  const [contactInfoLoading, setContactInfoLoading] = useState(true);
  const [contactInfoError, setContactInfoError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchPlatformContact = async () => {
      setContactInfoLoading(true);
      setContactInfoError(null);
      try {
        const res = await api.get('/platform-contact');
        if (isMounted && res.data?.data) {
          setPlatformContact(res.data.data);
        }
      } catch (err: any) {
        if (isMounted) {
          setContactInfoError(
            err.response?.data?.message || 'Unable to load official contact information right now.'
          );
        }
      } finally {
        if (isMounted) setContactInfoLoading(false);
      }
    };
    fetchPlatformContact();
    return () => {
      isMounted = false;
    };
  }, []);

  // Contact Form State
  const [contactFirstName, setContactFirstName] = useState('');
  const [contactLastName, setContactLastName] = useState('');
  const [contactPhoneInput, setContactPhoneInput] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactLoading) return;

    const validationError = validateContactFields({
      firstName: contactFirstName,
      lastName: contactLastName,
      phone: contactPhoneInput,
      email: contactEmail,
      subject: contactSubject,
      message: contactMessage,
    });

    if (validationError) {
      setContactError(validationError);
      return;
    }

    setContactLoading(true);
    setContactError(null);

    try {
      await api.post('/sites/tech-innovators-2026/contact', {
        firstName: contactFirstName.trim(),
        lastName: contactLastName.trim(),
        phone: contactPhoneInput.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim(),
      });
      setContactSubmitted(true);
    } catch (err: any) {
      setContactError(
        err.response?.data?.message || 'Failed to send your message. Please try again.'
      );
    } finally {
      setContactLoading(false);
    }
  };

  const highlightCards = [
    {
      title: 'Experience',
      description: 'Over a decade of multi-tenant conference architecture and corporate summit delivery expertise.',
      icon: Award,
      dark: true,
      hoverImage: '/images/conference-speaker.webp',
    },
    {
      title: 'Creativity',
      description: 'Bespoke production themes with fluid styling, responsive layouts, and real-time branding customizers.',
      icon: Palette,
      dark: false,
      hoverImage: '/images/photo-1573164574572-cb89e39749b4.avif',
    },
    {
      title: 'Attention to Detail',
      description: 'Sub-second attendee QR check-ins, encrypted dual JWT auth, and multi-track schedules.',
      icon: ShieldCheck,
      dark: true,
      hoverImage: '/images/photo-1758270704262-ecc82b23dc37.avif',
    },
    {
      title: 'Professionalism',
      description: 'Enterprise 99.99% high-availability SLA with dedicated 24/7 technical operations.',
      icon: Trophy,
      dark: false,
      hoverImage: '/images/concert-crowd.webp',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0D1718] font-sans selection:bg-[#4CA986] selection:text-white">
      <Navbar />

      {/* ========================================================= */}
      {/* 1. HERO SECTION (Fixed Background + Rounded Bottom Edges) */}
      {/* ========================================================= */}
      <section
        id="hero"
        className="relative z-10 min-h-[600px] sm:min-h-[660px] flex items-center bg-[#0D1718]"
        style={{ clipPath: 'inset(0 round 0 0 28px 28px)' }}
      >
        {/* Fixed Hero Background Layer — remains stationary while page scrolls */}
        <div className="fixed inset-0 z-0 pointer-events-none bg-[#0D1718]" aria-hidden="true">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/photo-1524178232363-1fb2b075b655.avif')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(22, 66, 60, 0.94) 0%, rgba(22, 66, 60, 0.78) 52%, rgba(13, 23, 24, 0.42) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">

            {/* Left Column: Eyebrow, Display Headline, Subtitle, White Pill CTA */}
            <Reveal variant="left" className="lg:col-span-8 space-y-6 text-left">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[1.2px] text-[#9DE2CC]">
                <span className="w-6 h-[1.5px] bg-[#4CA986]" />
                <span>Welcome to Confera</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[72px] font-semibold text-white tracking-[-1.3px] leading-[1.08] max-w-3xl">
                Professional Planning for{' '}
                <span className="text-[#9DE2CC]">Successful Conferences.</span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-xl leading-relaxed font-normal">
                Elevate Your Corporate Conference Experience with Our Professional Planning &amp; Multi-Tenant Management Services
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <PrimaryButton
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  size="lg"
                  className="px-8 h-12 text-sm font-semibold bg-white hover:bg-[#C4DAD2] text-[#0D1718] rounded-full shadow-lg transition-all active:scale-[0.98]"
                >
                  <span>{isAuthenticated ? 'Go to Workspace →' : 'Book The Conference →'}</span>
                </PrimaryButton>

                <a
                  href="#templates"
                  className="inline-flex items-center gap-2 px-7 h-12 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-[#4CA986] hover:border-[#4CA986] text-sm font-semibold text-white transition-all"
                >
                  <span>Explore Templates</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </Reveal>

            {/* Right Column: Acara Floating Translucent Dark-Teal Glass Stats Card */}
            <Reveal variant="right" delayMs={150} className="lg:col-span-4 flex lg:justify-end">
              <div
                className="w-full max-w-[340px] rounded-[16px] p-6 sm:p-7 border border-white/15 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.28)] space-y-6"
                style={{ backgroundColor: 'rgba(22, 66, 60, 0.52)' }}
              >
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      <AnimatedCounter target={500} suffix="+" />
                    </div>
                    <div className="text-[11px] font-semibold uppercase tracking-[1px] text-[#9DE2CC] mt-1">
                      Conferences Hosted
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#9DE2CC]">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      <AnimatedCounter target={1} suffix="M+" />
                    </div>
                    <div className="text-[11px] font-semibold uppercase tracking-[1px] text-[#9DE2CC] mt-1">
                      Global Attendees
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#9DE2CC]">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                      <AnimatedCounter target={50} suffix="+" />
                    </div>
                    <div className="text-[11px] font-semibold uppercase tracking-[1px] text-[#9DE2CC] mt-1">
                      Countries Reached
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[#9DE2CC]">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Reveal>

          </div>
        </div>
      </section>

      {/* Foreground Content Wrapper — scrolls smoothly over the fixed hero background */}
      <div className="relative z-10 bg-white">
      {/* ========================================================= */}
      {/* 2. SERVICES SECTION (Acara Checkerboard + Hover Photo)    */}
      {/* ========================================================= */}
      <section id="services" className="scroll-mt-20 py-16 sm:py-24 bg-[#F2F6F7] border-b border-slate-200/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-20">

          {/* A. 4 Signature Acara Checkerboard Value Cards (with 1s Photo Hover Reveal) */}
          <div>
            <Reveal variant="up" className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
                Service &amp; Excellence
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#0D1718] tracking-[-1.1px] leading-tight">
                Elevating Conferences for a Smarter Tomorrow
              </h2>
              <p className="text-sm sm:text-base text-[#4F5757] font-normal">
                Built for conference organizers who demand reliability, custom branding, and seamless attendee management.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {highlightCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.title} variant="up" delayMs={idx * 90}>
                    <div
                      className={`group relative overflow-hidden rounded-[24px] p-7 h-full min-h-[250px] flex flex-col justify-between transition-all duration-500 shadow-sm hover:shadow-xl ${
                        card.dark
                          ? 'bg-[#16423C] text-white'
                          : 'bg-white text-[#0D1718] border border-slate-200/70'
                      }`}
                    >
                      {/* Acara 1s Hover Background Photo Reveal */}
                      <div
                        className="absolute inset-0 bg-cover bg-center opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none"
                        style={{ backgroundImage: `url('${card.hoverImage}')` }}
                      />
                      <div className="absolute inset-0 bg-[#16423C]/90 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                      <div className="relative z-10 space-y-4">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-500 ${
                            card.dark
                              ? 'bg-white/10 text-[#9DE2CC] group-hover:bg-[#4CA986] group-hover:text-white'
                              : 'bg-[#F2F6F7] text-[#4CA986] group-hover:bg-[#4CA986] group-hover:text-white'
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>

                        <h3
                          className={`text-xl font-semibold tracking-[-0.5px] transition-colors duration-500 ${
                            card.dark
                              ? 'text-white'
                              : 'text-[#0D1718] group-hover:text-white'
                          }`}
                        >
                          {card.title}
                        </h3>

                        <p
                          className={`text-sm leading-relaxed transition-colors duration-500 ${
                            card.dark
                              ? 'text-white/80 group-hover:text-[#F2F6F7]'
                              : 'text-[#4F5757] group-hover:text-[#F2F6F7]'
                          }`}
                        >
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* B. Core Services Offerings (Acara Latest Event Card Style) */}
          <div>
            <Reveal variant="up" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
                  What We Offer
                </span>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#0D1718] tracking-[-1px]">
                  We Offer a Range of Conference Services.
                </h2>
                <p className="text-sm text-[#4F5757] max-w-xl font-normal">
                  Tailored workflows for conferences, singing &amp; music festivals, and academic symposiums.
                </p>
              </div>

              <PrimaryButton
                to="/register"
                size="sm"
                className="px-7 py-3 text-xs font-semibold bg-[#4CA986] hover:bg-[#16423C] text-white rounded-full shadow-sm transition-colors self-start md:self-auto"
              >
                <span>View All Services →</span>
              </PrimaryButton>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {/* 1. Conferences & Corporate Summits */}
              <Reveal variant="up" delayMs={0}>
                <div className="flex flex-col h-full bg-white rounded-[24px] overflow-hidden border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group p-4">
                  <div className="h-[210px] w-full overflow-hidden rounded-[18px] bg-slate-100 relative">
                    <img
                      src="/images/photo-1573164574572-cb89e39749b4.avif"
                      alt="Conferences & Corporate Summits"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 right-3 px-3.5 py-1 rounded-full bg-white text-[#16423C] text-[11px] font-semibold uppercase tracking-wider shadow-sm">
                      Corporate
                    </span>
                  </div>

                  <div className="pt-5 px-2 pb-2 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-[#0D1718] tracking-[-0.5px] mb-2 group-hover:text-[#16423C] transition-colors">
                        Conferences &amp; Corporate Summits
                      </h3>
                      <p className="text-sm text-[#4F5757] leading-relaxed font-normal">
                        Professionally managed keynotes, multi-track agendas, and sponsor showcases for corporate audiences of any size.
                      </p>
                    </div>

                    <div className="pt-5 mt-auto">
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* 2. Music & Electronic Events */}
              <Reveal variant="up" delayMs={100}>
                <div className="flex flex-col h-full bg-white rounded-[24px] overflow-hidden border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group p-4">
                  <div className="h-[210px] w-full overflow-hidden rounded-[18px] bg-slate-100 relative">
                    <img
                      src="\images\photo-1514320291840-2e0a9bf2a9ae.avif"
                      alt="Music & Electronic Events"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 right-3 px-3.5 py-1 rounded-full bg-white text-[#16423C] text-[11px] font-semibold uppercase tracking-wider shadow-sm">
                      Live Events
                    </span>
                  </div>

                  <div className="pt-5 px-2 pb-2 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-[#0D1718] tracking-[-0.5px] mb-2 group-hover:text-[#16423C] transition-colors">
                        Music &amp; Electronic Events
                      </h3>
                      <p className="text-sm text-[#4F5757] leading-relaxed font-normal">
                        Stage-ready layouts with lineup schedules, ticket tiers, and instant QR entry for live music and festival nights.
                      </p>
                    </div>

                    <div className="pt-5 mt-auto">
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* 3. Academic & Educational Summits */}
              <Reveal variant="up" delayMs={200} className="md:col-span-2 lg:col-span-1">
                <div className="flex flex-col h-full bg-white rounded-[24px] overflow-hidden border border-slate-200/70 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group p-4">
                  <div className="h-[210px] w-full overflow-hidden rounded-[18px] bg-slate-100 relative">
                    <img
                      src="/images/photo-1758270704262-ecc82b23dc37.avif"
                      alt="Academic & Educational Summits"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 right-3 px-3.5 py-1 rounded-full bg-white text-[#16423C] text-[11px] font-semibold uppercase tracking-wider shadow-sm">
                      Academic
                    </span>
                  </div>

                  <div className="pt-5 px-2 pb-2 flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-[#0D1718] tracking-[-0.5px] mb-2 group-hover:text-[#16423C] transition-colors">
                        Academic &amp; Educational Summits
                      </h3>
                      <p className="text-sm text-[#4F5757] leading-relaxed font-normal">
                        Structured sessions, speaker profiles, and attendee passes built for universities, research forums, and workshops.
                      </p>
                    </div>

                    <div className="pt-5 mt-auto">
                      <Link
                        to="/register"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <span>Learn More</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. TEMPLATES SECTION (Production Starter Layouts)         */}
      {/* ========================================================= */}
      <section id="templates" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200/70 relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">

          {/* Section Header */}
          <Reveal variant="up" className="text-center max-w-3xl mx-auto mb-14 sm:mb-16 space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
              Ready to Use Templates
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-[-1.1px] text-[#0D1718] leading-tight">
              Production Starter Layouts
            </h2>
            <p className="text-sm sm:text-base text-[#4F5757] max-w-2xl mx-auto font-normal leading-relaxed">
              Choose from our professionally designed templates and get your event website up and running in minutes. Each template is fully customizable and responsive.
            </p>
          </Reveal>

          {/* Browser Mockup Cards Grid - 4 Production Templates */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            {/* ---------------- CARD 1: DESIGN CONFERENCE ---------------- */}
            <Reveal variant="up" delayMs={0}>
              <div className="h-full bg-[#F2F6F7] rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200/70 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-[#0D1718] flex flex-col justify-between p-4 text-white">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: "url('/templates/conference/images/hero/hero-bg.jpg')",
                      filter: 'brightness(0.42)'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1718] via-[#16423C]/40 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5 font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#4CA986]" />
                      <span className="text-white font-bold">Confera</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                      <span>Home</span>
                      <span>Speakers</span>
                      <span>Schedule</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#4CA986] text-white">
                      Get Tickets
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1">
                    <h4 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      Design<br /><span className="text-[#9DE2CC]">Conference</span>
                    </h4>
                    <p className="text-[11px] text-white/80 font-medium">
                      Connect. Learn. Innovate.
                    </p>
                    <div className="flex items-center space-x-2 text-[9px] text-white/70 pt-0.5">
                      <span>Apr 25–27, 2026</span>
                      <span>• New York, USA</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F2F6F7] text-[#4CA986] flex items-center justify-center shrink-0">
                        <Lightbulb className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#0D1718] tracking-tight">
                        Design Conference
                      </h3>
                    </div>

                    <p className="text-xs text-[#4F5757] leading-relaxed font-normal">
                      A clean and modern template for design, tech and creative events.
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Light
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Conference
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Creative
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <Link
                      to="/templates/design-conference"
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full border border-slate-300 text-xs font-semibold text-[#0D1718] hover:bg-[#F2F6F7] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>
                    <Link
                      to={isAuthenticated ? "/dashboard?template=design-conference" : "/register?template=design-conference"}
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>Use Template</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* ---------------- CARD 2: EDUCATION SUMMIT ---------------- */}
            <Reveal variant="up" delayMs={80}>
              <div className="h-full bg-[#F2F6F7] rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200/70 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-[#0D1718] flex flex-col justify-between p-4 text-white">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80')",
                      filter: 'brightness(0.42)'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1718] via-[#16423C]/40 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5 font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#4CA986]" />
                      <span className="text-white font-bold">Confera</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                      <span>Home</span>
                      <span>About</span>
                      <span>Programs</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#4CA986] text-white">
                      Register
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1">
                    <div className="text-[8px] font-semibold text-[#9DE2CC] uppercase tracking-widest">Academic Convention</div>
                    <h4 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      Education<br /><span className="text-[#9DE2CC]">Summit</span>
                    </h4>
                    <p className="text-[11px] text-white/80 font-medium">
                      Oct 15–18, 2026 • Cambridge, MA
                    </p>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F2F6F7] text-[#4CA986] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#0D1718] tracking-tight">
                        Education Summit
                      </h3>
                    </div>

                    <p className="text-xs text-[#4F5757] leading-relaxed font-normal">
                      A professional website for educational conferences, academic seminars, workshops, and learning events.
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Education
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Academic
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Conference
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <Link
                      to="/templates/education-summit"
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full border border-slate-300 text-xs font-semibold text-[#0D1718] hover:bg-[#F2F6F7] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>
                    <Link
                      to={isAuthenticated ? "/dashboard?template=education-summit" : "/register?template=education-summit"}
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>Use Template</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* ---------------- CARD 3: MUSIC FESTIVAL ---------------- */}
            <Reveal variant="up" delayMs={160}>
              <div className="h-full bg-[#F2F6F7] rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200/70 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-[#0D1718] flex flex-col justify-between p-4 text-white">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: "url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80')",
                      filter: 'brightness(0.42)'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1718] via-[#16423C]/40 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5 font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#4CA986]" />
                      <span className="text-white font-bold">Soundwave</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                      <span>Home</span>
                      <span>About</span>
                      <span>Schedules</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#4CA986] text-white">
                      Tickets
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1">
                    <div className="text-[8px] font-semibold text-[#9DE2CC] uppercase tracking-widest">Live Music Experience</div>
                    <h4 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      Soundwave<br /><span className="text-[#9DE2CC]">Festival</span>
                    </h4>
                    <p className="text-[11px] text-white/80 font-medium">
                      Aug 14–16, 2026 • Austin, TX
                    </p>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F2F6F7] text-[#4CA986] flex items-center justify-center shrink-0">
                        <Music className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#0D1718] tracking-tight">
                        Music Festival
                      </h3>
                    </div>

                    <p className="text-xs text-[#4F5757] leading-relaxed font-normal">
                      Create an exciting music event website with artist lineups, live performance schedules, ticket packages, and festival galleries.
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Music
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Festival
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Tickets
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <Link
                      to="/templates/music-festival"
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full border border-slate-300 text-xs font-semibold text-[#0D1718] hover:bg-[#F2F6F7] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>
                    <Link
                      to={isAuthenticated ? "/dashboard?template=music-festival" : "/register?template=music-festival"}
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>Use Template</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* ---------------- CARD 4: EXHIBITION & TRADE SHOW ---------------- */}
            <Reveal variant="up" delayMs={240}>
              <div className="h-full bg-[#F2F6F7] rounded-[24px] border border-slate-200/80 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                <div className="px-4 py-2.5 bg-white border-b border-slate-200/70 flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-[#0D1718] flex flex-col justify-between p-4 text-white">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: "url('/templates/exhibition/images/hero-hall.jpg')",
                      filter: 'brightness(0.42)'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1718] via-[#16423C]/40 to-transparent" />

                  <div className="relative z-10 flex items-center justify-between text-[10px]">
                    <div className="flex items-center space-x-1.5 font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#4CA986]" />
                      <span className="text-white font-bold">Confera</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                      <span>Home</span>
                      <span>About</span>
                      <span>Exhibitors</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#4CA986] text-white">
                      Register
                    </span>
                  </div>

                  <div className="relative z-10 space-y-1">
                    <div className="text-[8px] font-semibold text-[#9DE2CC] uppercase tracking-widest">Trade &amp; Industry Expo</div>
                    <h4 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                      Exhibition &amp;<br /><span className="text-[#9DE2CC]">Trade Show</span>
                    </h4>
                    <p className="text-[11px] text-white/80 font-medium">
                      Nov 18–21, 2026 • Chicago, IL
                    </p>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F2F6F7] text-[#4CA986] flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#0D1718] tracking-tight">
                        Exhibition &amp; Trade Show
                      </h3>
                    </div>

                    <p className="text-xs text-[#4F5757] leading-relaxed font-normal">
                      A professional website for exhibitions, trade shows, product showcases, industry expos, and business networking events.
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Exhibition
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Trade Show
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F6F7] text-[#16423C]">
                        Business
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <Link
                      to="/templates/exhibition-trade-show"
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full border border-slate-300 text-xs font-semibold text-[#0D1718] hover:bg-[#F2F6F7] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>
                    <Link
                      to={isAuthenticated ? "/dashboard?template=exhibition-trade-show" : "/register?template=exhibition-trade-show"}
                      className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-xs font-semibold transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>Use Template</span>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. ABOUT US SECTION (Acara 2-Col + Avatar Pill + Stagger) */}
      {/* ========================================================= */}
      <section id="about" className="scroll-mt-20 py-16 sm:py-24 bg-[#F2F6F7] border-b border-slate-200/70 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 min-[960px]:grid-cols-12 gap-8 lg:gap-10 items-center">

            {/* Left Column: Rounded-24px Photo + Acara Avatar Pill + Secondary Photo */}
            <Reveal variant="left" className="min-[960px]:col-span-6 w-full flex justify-center min-[960px]:justify-start">
              <div className="relative w-full max-w-[560px] pt-4 pb-10 px-2 sm:px-0">
                <div className="group relative rounded-[24px] overflow-hidden border-4 border-white shadow-[0_20px_50px_rgba(13,23,24,0.12)] bg-slate-900">
                  <img
                    src="images/photo-1591115765373-5207764f72e7.avif"
                    alt="Confera conference keynote speaker addressing an audience in a modern auditorium"
                    className="w-full h-[290px] min-[480px]:h-[340px] sm:h-[400px] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16423C]/35 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Overlapping Acara White Bottom-Left Avatar Pill */}
                <div className="absolute -bottom-3 sm:-bottom-4 left-2 sm:left-4 z-20 bg-white rounded-full border border-slate-200/80 shadow-[0_14px_36px_rgba(13,23,24,0.12)] px-4 py-2.5 flex items-center gap-3.5 animate-float-card-2">
                  <div className="flex -space-x-2.5">
                    <img
                      src="/images/Mohamed-Juma.jpg"
                      alt="Mohamed Juma Al Shamisi"
                      className="w-9 h-9 rounded-full object-cover border-2 border-white"
                    />
                    <img
                      src="/images/Ahmed-Elsewedy.jpg"
                      alt="Ahmed Elsewedy"
                      className="w-9 h-9 rounded-full object-cover border-2 border-white"
                    />
                    <img
                      src="/images/Sadaf-Abbas.webp"
                      alt="Sadaf Abbas"
                      className="w-9 h-9 rounded-full object-cover border-2 border-white"
                    />
                  </div>
                  <div className="pr-1">
                    <div className="text-base sm:text-lg font-bold text-[#0D1718] leading-none">
                      <AnimatedCounter target={500} suffix="+" />
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.8px] text-[#4CA986] mt-0.5">
                      Events Managed
                    </div>
                  </div>
                </div>

                {/* Secondary Overlapping Photo */}
                <div className="group/concert absolute -bottom-5 sm:-bottom-6 right-1 min-[520px]:-right-2 sm:-right-4 w-36 min-[480px]:w-44 sm:w-52 h-28 min-[480px]:h-32 sm:h-40 rounded-[20px] overflow-hidden border-4 border-white shadow-[0_18px_40px_rgba(13,23,24,0.16)] z-10 bg-slate-900">
                  <img
                    src="images/photo-1542744173-8e7e53415bb0.avif"
                    alt="Energetic concert crowd cheering with hands raised towards illuminated stage lights"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/concert:scale-105"
                    loading="lazy"
                  />
                </div>
              </div>
            </Reveal>

            {/* Right Column: Text & Staggered Checkmarks */}
            <Reveal variant="right" className="min-[960px]:col-span-6 space-y-6 sm:space-y-7">
              <div className="space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
                  About Us
                </span>
                <h2
                  id="who-we-are-heading"
                  className="text-3xl sm:text-4xl min-[1100px]:text-[44px] font-semibold text-[#0D1718] tracking-[-1.1px] leading-[1.14]"
                >
                  We Make Every Event an Experience to Remember.
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#4F5757] leading-relaxed font-normal">
                Confera is a full-service event planning and management platform, designed to help you create, manage, and scale unforgettable events with ease.
              </p>

              {/* Two-Column Sage-Green Checklist with Staggered Reveal */}
              <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-x-6 gap-y-3.5 pt-1">
                {[
                  'Branded conference websites',
                  'Automated QR ticketing',
                  'Live attendee check-in',
                  'Database isolation',
                  'Multi-track agendas',
                  '24/7 technical support',
                ].map((item, idx) => (
                  <Reveal key={item} variant="up" delayMs={idx * 75}>
                    <div className="flex items-center space-x-3">
                      <div className="w-5 h-5 rounded-full bg-[#4CA986] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-sm font-medium text-[#0D1718]">{item}</span>
                    </div>
                  </Reveal>
                ))}
              </div>

              <div className="w-full h-px bg-slate-300/70 my-4" />

              {/* Action Strip */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 pt-1">
                <PrimaryButton
                  to="/register"
                  size="md"
                  className="px-8 py-3.5 text-sm font-semibold bg-[#4CA986] hover:bg-[#16423C] text-white rounded-full shadow-sm transition-colors flex items-center gap-2 group"
                >
                  <span>More About Us</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </PrimaryButton>

                <a
                  href="tel:+1232341234"
                  className="flex items-center space-x-3.5 group rounded-2xl p-1 transition-transform hover:scale-[1.02]"
                  aria-label="Call to inquire at +123-234-1234"
                >
                  <div className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#4CA986] group-hover:bg-[#16423C] group-hover:text-white transition-all shadow-sm shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="text-[11px] uppercase font-semibold tracking-wider text-[#798080]">
                      Call to Inquire
                    </div>
                    <div className="text-base font-bold text-[#0D1718] group-hover:text-[#16423C] transition-colors leading-tight">
                      +123-234-1234
                    </div>
                  </div>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. FAQ SECTION (Acara 2-Column Split + Pill Accordion)    */}
      {/* ========================================================= */}
      <section id="faq" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Tall Rounded Photo — fixed scale, extends vertically from bottom */}
            <Reveal variant="left" className="lg:col-span-5 flex">
              <div className="relative w-full h-[360px] sm:h-[420px] lg:h-full lg:min-h-[480px] rounded-[24px] overflow-hidden shadow-[0_20px_50px_rgba(13,23,24,0.10)] bg-slate-100">
                <img
                  src="images/photo-1581090690925-3898802525e2.avif"
                  alt="Conference organizer answering attendee questions"
                  className="w-full h-full lg:h-[680px] lg:absolute lg:top-0 lg:left-0 object-cover object-center"
                  loading="lazy"
                />
              </div>
            </Reveal>

            {/* Right Column: Left-Aligned Heading + 6 Pill Accordion Items */}
            <Reveal variant="right" className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#4F5757] block leading-none">
                  FAQ
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#0D1718] tracking-[-1.1px] leading-[1.1]">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3 w-full">
                {faqItems.map((item, index) => {
                  const isOpen = activeFaq === index;
                  return (
                    <div key={index}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setActiveFaq(isOpen ? null : index)}
                        className={`w-full py-4 px-6 text-left flex items-center justify-between text-sm sm:text-base font-medium rounded-full transition-all duration-300 ease-in-out ${
                          isOpen
                            ? 'bg-[#4CA986] text-white border border-[#4CA986]'
                            : index === 0
                            ? 'bg-[#F2F6F7] text-[#0D1718] border border-[#0D1718] hover:bg-[#9DE2CC]/50'
                            : 'bg-[#F2F6F7] text-[#0D1718] border border-transparent hover:bg-[#9DE2CC]/50'
                        }`}
                      >
                        <span className="pr-4">{item.question}</span>
                        <span
                          className={`shrink-0 transition-transform duration-300 ${
                            isOpen ? 'text-white rotate-180' : 'text-[#4CA986] rotate-0'
                          }`}
                        >
                          {isOpen ? <Minus className="w-4 h-4 stroke-[2.5]" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                        </span>
                      </button>

                      <div
                        role="region"
                        aria-hidden={!isOpen}
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100 mt-2'
                            : 'grid-rows-[0fr] opacity-0 mt-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-6 py-4 rounded-[20px] bg-[#F2F6F7] text-sm text-[#4F5757] leading-relaxed">
                            {item.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5B. REVIEWS SECTION (Acara Testimonials Card Style)       */}
      {/* ========================================================= */}
      <section id="reviews" className="scroll-mt-20 py-16 sm:py-24 bg-[#F2F6F7] border-b border-slate-200/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <Reveal variant="up" className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#0D1718] tracking-[-1px] leading-tight">
              What People Say About Us
            </h2>
            <p className="text-sm sm:text-base text-[#4F5757] leading-relaxed font-normal">
              Hear from conference organizers, educational institutions, and music event professionals who use Confera.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {/* 1. Mohamed Juma Al Shamisi - AD Ports Group */}
            <Reveal variant="up" delayMs={0}>
              <div className="bg-white rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/70 shadow-sm hover:shadow-xl transition-all duration-300 relative">
                <div>
                  <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#4CA986] text-[#4CA986]" />
                    ))}
                  </div>
                  <p className="text-[#4F5757] text-sm sm:text-[15px] leading-relaxed font-normal">
                    "Confera streamlined our international trade summits and corporate conferences from registration to on-site QR check-in. The dedicated portal gave our team complete control."
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
                  <div className="flex items-center space-x-3.5">
                    <img
                      src="/images/Mohamed-Juma.jpg"
                      alt="Mohamed Juma Al Shamisi profile photo"
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#F2F6F7] shrink-0"
                      loading="lazy"
                    />
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#0D1718] text-sm sm:text-base leading-snug">
                        Mohamed Juma Al Shamisi
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-[#4CA986] font-semibold mt-0.5">
                        AD Ports Group
                      </span>
                    </div>
                  </div>
                  <Quote className="w-7 h-7 text-[#4CA986]/35 shrink-0" />
                </div>
              </div>
            </Reveal>

            {/* 2. Ahmed Elsewedy - Elsewedy Electric */}
            <Reveal variant="up" delayMs={100}>
              <div className="bg-white rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/70 shadow-sm hover:shadow-xl transition-all duration-300 relative">
                <div>
                  <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#4CA986] text-[#4CA986]" />
                    ))}
                  </div>
                  <p className="text-[#4F5757] text-sm sm:text-[15px] leading-relaxed font-normal">
                    "Confera made it effortless to launch branded portals for our energy summits and technical symposiums. Multi-track agendas and attendee analytics kept every session running on schedule."
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
                  <div className="flex items-center space-x-3.5">
                    <img
                      src="/images/Ahmed-Elsewedy.jpg"
                      alt="Ahmed Elsewedy profile photo"
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#F2F6F7] shrink-0"
                      loading="lazy"
                    />
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#0D1718] text-sm sm:text-base leading-snug">
                        Ahmed Elsewedy
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-[#4CA986] font-semibold mt-0.5">
                        Elsewedy Electric
                      </span>
                    </div>
                  </div>
                  <Quote className="w-7 h-7 text-[#4CA986]/35 shrink-0" />
                </div>
              </div>
            </Reveal>

            {/* 3. Sadaf Abbas - Oak Business Consultant */}
            <Reveal variant="up" delayMs={200} className="md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto lg:max-w-none w-full">
              <div className="bg-white rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/70 shadow-sm hover:shadow-xl transition-all duration-300 relative">
                <div>
                  <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#4CA986] text-[#4CA986]" />
                    ))}
                  </div>
                  <p className="text-[#4F5757] text-sm sm:text-[15px] leading-relaxed font-normal">
                    "Managing registrations, custom branding, and attendee passes for our corporate advisory forums has never been smoother. Confera gives our events a polished presence in minutes."
                  </p>
                </div>

                <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100">
                  <div className="flex items-center space-x-3.5">
                    <img
                      src="/images/Sadaf-Abbas.webp"
                      alt="Sadaf Abbas profile photo"
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#F2F6F7] shrink-0"
                      loading="lazy"
                    />
                    <div className="flex flex-col">
                      <span className="font-semibold text-[#0D1718] text-sm sm:text-base leading-snug">
                        Sadaf Abbas
                      </span>
                      <span className="text-[11px] uppercase tracking-wider text-[#4CA986] font-semibold mt-0.5">
                        Oak Business Consultant
                      </span>
                    </div>
                  </div>
                  <Quote className="w-7 h-7 text-[#4CA986]/35 shrink-0" />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. GET STARTED BANNER + CONTACT SECTION                   */}
      {/* ========================================================= */}
      <section id="contact" className="scroll-mt-20 py-16 sm:py-24 bg-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-16">

          {/* Acara "Get Started" Photo Banner with Anchored White Card + Ripple */}
          <Reveal variant="fade">
            <div className="relative rounded-[24px] overflow-hidden min-h-[280px] flex items-center p-6 sm:p-10 bg-[#16423C]">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-40"
                style={{ backgroundImage: "url('/images/conference-main.jpg')" }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(22,66,60,0.92) 0%, rgba(22,66,60,0.65) 60%, rgba(13,23,24,0.4) 100%)',
                }}
              />

              <div className="relative z-10 w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="bg-white rounded-[24px] p-7 sm:p-9 max-w-lg shadow-2xl space-y-4">
                  <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
                    Get Started
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-[#0D1718] tracking-[-0.8px] leading-tight">
                    Just a Few Clicks, Launch Your Conference Now
                  </h3>
                  <p className="text-sm text-[#4F5757]">
                    Deploy an isolated conference portal with live agenda, QR tickets, and real-time analytics in minutes.
                  </p>
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/register'}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#4CA986] hover:bg-[#16423C] text-white text-sm font-semibold transition-colors"
                  >
                    <span>{isAuthenticated ? 'Open Workspace' : 'Get Started'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Acara Pulsing Ripple Accent */}
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  aria-label="Start your conference workspace"
                  className="hidden lg:flex w-16 h-16 rounded-full bg-white text-[#16423C] items-center justify-center shadow-xl acara-ripple hover:scale-105 transition-transform mr-8"
                >
                  <Sparkles className="w-6 h-6 text-[#4CA986]" />
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Contact Details */}
            <Reveal variant="left" className="lg:col-span-5 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-[1.2px] text-[#16423C] block">
                Get In Touch
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#0D1718] tracking-[-1px] leading-tight">
                Speak with Our Conference Planning Specialists
              </h2>

              <p className="text-sm sm:text-base text-[#4F5757] leading-relaxed font-normal">
                Have questions regarding enterprise multi-tenant deployments, custom domain integrations, or large-scale attendee pass issuance?
              </p>

              <div className="pt-4 space-y-3.5">
                {contactInfoLoading ? (
                  <div className="space-y-3 animate-pulse">
                    {[1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-[#F2F6F7] border border-slate-200"
                      >
                        <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                        <div className="space-y-1.5 flex-1">
                          <div className="h-3 w-20 bg-slate-200 rounded" />
                          <div className="h-4 w-44 bg-slate-200 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : contactInfoError ? (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{contactInfoError}</span>
                  </div>
                ) : platformContact ? (
                  <div className="space-y-3">
                    {/* Email Us */}
                    <a
                      href={`mailto:${platformContact.email}`}
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-[#F2F6F7] border border-slate-200/70 hover:border-[#4CA986] hover:bg-white hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4CA986] group-hover:bg-[#16423C] group-hover:text-white transition-colors shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#798080]">
                          Email Us
                        </span>
                        <span className="block text-sm font-semibold text-[#0D1718] group-hover:text-[#16423C] transition-colors truncate">
                          {platformContact.email}
                        </span>
                      </div>
                    </a>

                    {/* Call Us */}
                    <a
                      href={`tel:${platformContact.phone}`}
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-[#F2F6F7] border border-slate-200/70 hover:border-[#4CA986] hover:bg-white hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4CA986] group-hover:bg-[#16423C] group-hover:text-white transition-colors shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#798080]">
                          Call Us
                        </span>
                        <span className="block text-sm font-semibold text-[#0D1718] group-hover:text-[#16423C] transition-colors">
                          {platformContact.phone}
                        </span>
                      </div>
                    </a>

                    {/* WhatsApp Us */}
                    <a
                      href={`https://wa.me/${platformContact.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-[#F2F6F7] border border-slate-200/70 hover:border-[#4CA986] hover:bg-white hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#4CA986] group-hover:bg-[#4CA986] group-hover:text-white transition-colors shrink-0">
                        <MessageCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#798080]">
                          WhatsApp Us
                        </span>
                        <span className="block text-sm font-semibold text-[#0D1718] group-hover:text-[#16423C] transition-colors">
                          {platformContact.whatsapp}
                        </span>
                      </div>
                    </a>
                  </div>
                ) : null}

                <div className="flex items-center space-x-3 pt-2 text-xs text-[#4F5757]">
                  <Clock className="w-4 h-4 text-[#4CA986] shrink-0" />
                  <span>24/7 dedicated organizer infrastructure support</span>
                </div>
              </div>
            </Reveal>

            {/* Right Contact Form Card */}
            <Reveal variant="right" className="lg:col-span-7">
              <div className="bg-[#F2F6F7] border border-slate-200/70 rounded-[24px] p-7 sm:p-10 shadow-sm">
                {contactSubmitted ? (
                  <div className="p-8 rounded-2xl bg-white border border-[#9DE2CC] text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-[#4CA986] mx-auto" />
                    <h4 className="text-xl font-semibold text-[#0D1718]">Inquiry Transmitted Successfully</h4>
                    <p className="text-xs text-[#4F5757] max-w-md mx-auto leading-relaxed">
                      Thank you, {contactFirstName}. Your message has been received and our team will respond to {contactEmail} shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactFirstName('');
                        setContactLastName('');
                        setContactPhoneInput('');
                        setContactEmail('');
                        setContactSubject('');
                        setContactMessage('');
                        setContactError(null);
                      }}
                      className="inline-flex items-center px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#4CA986] hover:bg-[#16423C] transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    {contactError && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{contactError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                          First Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={contactFirstName}
                          onChange={(e) => setContactFirstName(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={(e) => setContactLastName(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={contactPhoneInput}
                          onChange={(e) => setContactPhoneInput(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#16423C] mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0D1718] placeholder-slate-400 focus:outline-none focus:border-[#4CA986] focus:ring-2 focus:ring-[#4CA986]/15 transition"
                      />
                    </div>

                    <PrimaryButton
                      type="submit"
                      size="md"
                      disabled={contactLoading}
                      className="w-full flex items-center justify-center space-x-2 bg-[#4CA986] hover:bg-[#16423C] py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {contactLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </PrimaryButton>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Footer />
      </div>
    </div>
  );
};

export default HomePage;
