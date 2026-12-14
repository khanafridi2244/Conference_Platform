import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { validateContactFields } from '../utils/contactValidation';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PrimaryButton } from '../components/ui/Buttons';
import {
  Calendar,
  Layers,
  Globe,
  Users,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  Lock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Mail,
  Clock,
  Send,
  MapPin,
  Sparkles,
  Award,
  Check,
  LayoutDashboard,
  Shield,
  Ticket,
  ChevronRight,
  Sliders,
  Music,
  GraduationCap,
  Star,
  Play,
  Phone,
  Trophy,
  Palette,
  Briefcase,
  Eye,
  Zap,
  Lightbulb,
  Gamepad2,
  Building2,
  MessageCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isSuperAdmin } = useAuth();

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

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Active Conference Templates (Ready for new templates)
  const starterDesigns: any[] = [];

  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);

  // FAQ Items State
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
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
      answer: "Confera's website studio allows organizers to fully customize their conference layout, branding colors, typography, multi-track schedules, and keynote spotlights. A new collection of production starter templates is currently in development and will be available soon."
    },
    {
      question: 'How do attendee tickets and QR check-ins work on site?',
      answer: 'When delegates register through your conference portal, our system automatically generates a unique encrypted QR badge and emails it to them. Organizers can scan badges live on mobile or tablet to check attendees in with sub-second response times.'
    },
    {
      question: 'Can I handle multi-track agendas and keynote speaker rosters?',
      answer: 'Absolutely. Confera includes full agenda builders with support for multiple tracks, breakout rooms, downloadable talk slides, speaker social profiles, and sponsor visibility tiers.'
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

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] text-slate-900 font-sans selection:bg-[#FF6B00] selection:text-white">
      <Navbar />

      {/* ========================================================= */}
      {/* 1. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section id="hero" className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[620px] flex flex-col justify-between items-center text-center overflow-hidden">
        {/* Background image — covers entire hero */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "url('/images/photo-1524178232363-1fb2b075b655.avif')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d1117]/85 via-[#191e24]/75 to-[#1a0a00]/70" />
        {/* Subtle dot-grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* Orange accent glow bottom-right */}
        <div className="absolute -bottom-24 -right-24 w-[400px] h-[400px] rounded-full bg-[#FF6B00]/10 blur-3xl pointer-events-none" />

        {/* Hero Content Area — Vertically centered in the available space above the cards */}
        <div className="relative z-10 w-full max-w-[920px] mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-center items-center py-8 sm:py-10">
          <div className="w-full space-y-6 sm:space-y-7">
            {/* Display Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-extrabold text-white tracking-tight leading-[1.1]">
              Professional{' '}
              <span className="text-[#FF6B00]">Planning</span>{' '}
              for
              <br className="hidden sm:inline" />{' '}
              Successful Conferences.
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base md:text-[17px] text-white/80 max-w-2xl mx-auto font-normal leading-relaxed">
              Elevate Your Corporate Conference Experience with Our Professional Planning &amp; Multi-Tenant Management Services
            </p>

            {/* CTA Row */}
            <div className="pt-2 flex items-center justify-center">
              {/* Primary solid orange pill button */}
              <PrimaryButton
                to={isAuthenticated ? '/dashboard' : '/register'}
                size="lg"
                className="px-9 h-12 text-xs font-black uppercase tracking-widest bg-[#FF6B00] hover:bg-[#e05e00] shadow-[0_6px_24px_rgba(255,107,0,0.40)] rounded-full text-white transition-all active:scale-[0.97]"
              >
                <span>{isAuthenticated ? 'Go to Workspace →' : 'Book The Conference →'}</span>
              </PrimaryButton>
            </div>
          </div>
        </div>

        {/* Reserved clearance for overlapping cards at the bottom */}
        <div className="h-14 sm:h-16 w-full pointer-events-none shrink-0" />

        {/* Bottom fade into next section */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#fdfbf7] to-transparent pointer-events-none" />
      </section>

      {/* ========================================================= */}
      {/* 2. SERVICES SECTION (Features & Core Offerings)          */}
      {/* ========================================================= */}
      <section id="services" className="scroll-mt-20 relative z-20 pb-16 sm:pb-24 bg-[#fdfbf7] border-b border-slate-200/80">
        {/* A. 4 Overlapping Value Cards (Features) */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 w-full -mt-14 sm:-mt-16 mb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Experience */}
            <div className="bg-white rounded-[16px] p-6 sm:p-7 border border-slate-200/80 shadow-[0_12px_32px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all flex flex-col justify-between text-center group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Experience</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  Over a decade of multi-tenant conference architecture and corporate summit delivery expertise.
                </p>
              </div>
            </div>

            {/* Card 2: Creativity */}
            <div className="bg-white rounded-[16px] p-6 sm:p-7 border border-slate-200/80 shadow-[0_12px_32px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all flex flex-col justify-between text-center group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Palette className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Creativity</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  5 bespoke production themes with fluid styling, responsive layouts, and branding customizers.
                </p>
              </div>
            </div>

            {/* Card 3: Attention to Detail */}
            <div className="bg-white rounded-[16px] p-6 sm:p-7 border border-slate-200/80 shadow-[0_12px_32px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all flex flex-col justify-between text-center group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Attention to Detail</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  Sub-second attendee QR check-ins, encrypted dual JWT auth, and multi-track schedules.
                </p>
              </div>
            </div>

            {/* Card 4: Professionalism */}
            <div className="bg-[#FF6B00] text-white rounded-[16px] p-6 sm:p-7 shadow-[0_12px_32px_rgba(255,107,0,0.35)] hover:bg-[#e05e00] transition-all flex flex-col justify-between text-center group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-white/20 text-white flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Professionalism</h3>
                <p className="text-xs text-white/90 leading-relaxed font-normal">
                  Enterprise 99.99% high-availability SLA with dedicated 24/7 technical operations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* B. Core Services Offerings */}
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F97316] block">
              What We Offer
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              We Offer a Range of Conference Services.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              Tailored workflows for conferences, singing &amp; music festivals, and academic symposiums.
            </p>

            <div className="pt-3">
              <PrimaryButton
                to="/register"
                size="sm"
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#FF6B00] hover:bg-[#e05e00] text-white rounded-full shadow-sm"
              >
                <span>View All Services</span>
              </PrimaryButton>
            </div>
          </div>

          {/* 3 Service Domain Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 1. Conferences & Corporate Summits */}
            <div className="flex flex-col h-full bg-white rounded-[18px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="h-[210px] sm:h-[220px] w-full overflow-hidden bg-slate-100 relative">
                <img
                  src="/images/photo-1573164574572-cb89e39749b4.avif"
                  alt="Conferences & Corporate Summits"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2.5 group-hover:text-[#FF6B00] transition-colors">
                    Conferences &amp; Corporate Summits
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    Professionally managed keynotes, multi-track agendas, and sponsor showcases for corporate audiences of any size.
                  </p>
                </div>

                <div className="pt-5 mt-auto">
                  <Link
                    to="/register"
                    className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#FF6B00] hover:text-[#e05e00] transition-colors group/link"
                  >
                    <span>Learn More</span>
                    <span className="ml-1 text-sm leading-none group-hover/link:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* 2. Music & Electronic Events */}
            <div className="flex flex-col h-full bg-white rounded-[18px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="h-[210px] sm:h-[220px] w-full overflow-hidden bg-slate-100 relative">
                <img
                  src="/images/premium_photo-1682600101311-1121bc732450.avif"
                  alt="Music & Electronic Events"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2.5 group-hover:text-[#FF6B00] transition-colors">
                    Music &amp; Electronic Events
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    Stage-ready layouts with lineup schedules, ticket tiers, and instant QR entry for live music and festival nights.
                  </p>
                </div>

                <div className="pt-5 mt-auto">
                  <Link
                    to="/register"
                    className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#FF6B00] hover:text-[#e05e00] transition-colors group/link"
                  >
                    <span>Learn More</span>
                    <span className="ml-1 text-sm leading-none group-hover/link:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* 3. Academic & Educational Summits */}
            <div className="flex flex-col h-full bg-white rounded-[18px] overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              <div className="h-[210px] sm:h-[220px] w-full overflow-hidden bg-slate-100 relative">
                <img
                  src="/images/photo-1758270704262-ecc82b23dc37.avif"
                  alt="Academic & Educational Summits"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between bg-white">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2.5 group-hover:text-[#FF6B00] transition-colors">
                    Academic &amp; Educational Summits
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-normal">
                    Structured sessions, speaker profiles, and attendee passes built for universities, research forums, and workshops.
                  </p>
                </div>

                <div className="pt-5 mt-auto">
                  <Link
                    to="/register"
                    className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-[#FF6B00] hover:text-[#e05e00] transition-colors group/link"
                  >
                    <span>Learn More</span>
                    <span className="ml-1 text-sm leading-none group-hover/link:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. TEMPLATES SECTION (Production Starter Layouts)         */}
      {/* ========================================================= */}
      <section id="templates" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200/80 relative overflow-hidden">
        {/* Soft decorative background glows matching reference design */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-orange-100/40 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-200/30 rounded-full blur-3xl pointer-events-none translate-x-1/3 translate-y-1/3" />
        {/* Decorative corner accents from reference */}
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-gradient-to-br from-[#fed7aa]/30 to-transparent rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-1/3 -right-20 w-80 h-96 bg-gradient-to-l from-[#ffedd5]/50 via-[#fed7aa]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 relative z-10">

          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F97316] block">
              Ready to use Templates
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-[#1e1b4b] uppercase leading-tight font-sans">
              PRODUCTION STARTER LAYOUTS
            </h2>

            <p className="mt-3.5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
              Choose from our professionally designed templates and get your event website up and running in minutes. Each template is fully customizable and responsive.
            </p>
          </div>

          {/* Browser Mockup Cards Grid - 4 Production Templates from src/templates */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
            {/* ---------------- CARD 1: DESIGN CONFERENCE ---------------- */}
            <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
              {/* Browser Window Header */}
              <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200/70 flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
              </div>

              {/* Browser Mockup Screen */}
              <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-slate-950 flex flex-col justify-between p-4 text-white">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: "url('/templates/conference/images/hero/hero-bg.jpg')",
                    filter: 'brightness(0.38)'
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Inner Mockup Navbar */}
                <div className="relative z-10 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                    <span className="text-white font-bold">Confera</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                    <span>Home</span>
                    <span>Speakers</span>
                    <span>Schedule</span>
                    <span>Venue</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm">
                    Get Tickets
                  </span>
                </div>

                {/* Inner Mockup Hero Content */}
                <div className="relative z-10 space-y-1">
                  <h4 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    Design<br /><span className="text-[#F97316]">Conference</span>
                  </h4>
                  <p className="text-[11px] text-white/80 font-medium">
                    Connect. Learn. Innovate.
                  </p>
                  <div className="flex items-center space-x-2 text-[9px] text-white/70 pt-0.5">
                    <span>📅 Apr 25–27, 2026</span>
                    <span>📍 New York, USA</span>
                  </div>
                  <div className="pt-1.5">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm shadow-orange-500/30">
                      <span>Get Tickets</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta & Controls */}
              <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center shadow-sm shrink-0">
                      <Lightbulb className="w-5 h-5 text-[#F97316]" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      Design Conference
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    A clean and modern template for design, tech and creative events.
                  </p>

                  {/* Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Light
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Conference
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Creative
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/templates/design-conference"
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </Link>
                  <Link
                    to={isAuthenticated ? "/dashboard?template=design-conference" : "/register?template=design-conference"}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-[#F97316] hover:bg-[#ea580c] text-white text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-[0.98]"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>Use This Template</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* ---------------- CARD 2: EDUCATION SUMMIT ---------------- */}
            <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
              {/* Browser Window Header */}
              <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200/70 flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
              </div>

              {/* Browser Mockup Screen */}
              <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-slate-900 flex flex-col justify-between p-4 text-white">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: "url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80')",
                    filter: 'brightness(0.42)'
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Inner Mockup Navbar */}
                <div className="relative z-10 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                    <span className="text-white font-bold">Confera</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                    <span>Home</span>
                    <span>About</span>
                    <span>Programs</span>
                    <span>Schedule</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm">
                    Register Now
                  </span>
                </div>

                {/* Inner Mockup Hero Content */}
                <div className="relative z-10 space-y-1">
                  <div className="text-[8px] font-black text-orange-300 uppercase tracking-widest">🎓 Academic Convention</div>
                  <h4 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    Education<br /><span className="text-[#F97316]">Summit</span>
                  </h4>
                  <p className="text-[11px] text-white/80 font-medium">
                    Oct 15–18, 2026 • Cambridge, MA
                  </p>
                  <div className="pt-1.5">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm shadow-orange-500/30">
                      <span>Register Now</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta & Controls */}
              <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center shadow-sm shrink-0">
                      <GraduationCap className="w-5 h-5 text-[#F97316]" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      Education Summit
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    A professional website for educational conferences, academic seminars, workshops, and learning events.
                  </p>

                  {/* Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Education
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Academic
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Learning
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Conference
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/templates/education-summit"
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </Link>
                  <Link
                    to={isAuthenticated ? "/dashboard?template=education-summit" : "/register?template=education-summit"}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-[#F97316] hover:bg-[#ea580c] text-white text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-[0.98]"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>Use This Template</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* ---------------- CARD 3: MUSIC FESTIVAL ---------------- */}
            <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
              {/* Browser Window Header */}
              <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200/70 flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
              </div>

              {/* Browser Mockup Screen */}
              <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-[#0a0a0f] flex flex-col justify-between p-4 text-white">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: "url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80')",
                    filter: 'brightness(0.38)'
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-orange-950/20 to-transparent" />

                {/* Inner Mockup Navbar */}
                <div className="relative z-10 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                    <span className="text-white font-bold">Soundwave</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                    <span>Home</span>
                    <span>About</span>
                    <span>Schedules</span>
                    <span>Speakers</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm">
                    Register Now
                  </span>
                </div>

                {/* Inner Mockup Hero Content */}
                <div className="relative z-10 space-y-1">
                  <div className="text-[8px] font-black text-orange-300 uppercase tracking-widest">🎵 Live Music Experience</div>
                  <h4 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    Soundwave<br /><span className="text-[#F97316]">Festival</span>
                  </h4>
                  <p className="text-[11px] text-white/80 font-medium">
                    Aug 14–16, 2026 • Austin, TX
                  </p>
                  <div className="pt-1.5">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm shadow-orange-500/30">
                      <span>Buy Tickets</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta & Controls */}
              <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center shadow-sm shrink-0">
                      <Music className="w-5 h-5 text-[#F97316]" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      Music Festival
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    Create an exciting music event website with artist lineups, live performance schedules, ticket packages, festival galleries, and everything your audience needs.
                  </p>

                  {/* Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Music
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Festival
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Concert
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Tickets
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/templates/music-festival"
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </Link>
                  <Link
                    to={isAuthenticated ? "/dashboard?template=music-festival" : "/register?template=music-festival"}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-[#F97316] hover:bg-[#ea580c] text-white text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-[0.98]"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>Use This Template</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* ---------------- CARD 4: EXHIBITION & TRADE SHOW ---------------- */}
            <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
              {/* Browser Window Header */}
              <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200/70 flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
              </div>

              {/* Browser Mockup Screen */}
              <div className="h-[220px] sm:h-[235px] relative overflow-hidden bg-slate-950 flex flex-col justify-between p-4 text-white">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: "url('/templates/exhibition/images/hero-hall.jpg')",
                    filter: 'brightness(0.42)'
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Inner Mockup Navbar */}
                <div className="relative z-10 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#F97316]" />
                    <span className="text-white font-bold">Confera</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[9px] text-white/80 font-medium">
                    <span>Home</span>
                    <span>About</span>
                    <span>Exhibitors</span>
                    <span>Schedule</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm">
                    Register Now
                  </span>
                </div>

                {/* Inner Mockup Hero Content */}
                <div className="relative z-10 space-y-1">
                  <div className="text-[8px] font-black text-orange-300 uppercase tracking-widest">🏢 Trade &amp; Industry Expo</div>
                  <h4 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    Exhibition &amp;<br /><span className="text-[#F97316]">Trade Show</span>
                  </h4>
                  <p className="text-[11px] text-white/80 font-medium">
                    Nov 18–21, 2026 • Chicago, IL
                  </p>
                  <div className="pt-1.5">
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[9px] font-bold bg-[#F97316] text-white shadow-sm shadow-orange-500/30">
                      <span>Register Now</span>
                      <span>→</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta & Controls */}
              <div className="p-6 flex flex-col flex-1 justify-between space-y-5 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center shadow-sm shrink-0">
                      <Building2 className="w-5 h-5 text-[#F97316]" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      Exhibition &amp; Trade Show
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    A professional website for exhibitions, trade shows, product showcases, industry expos, and business networking events.
                  </p>

                  {/* Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Exhibition
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Trade Show
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Expo
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700">
                      Business
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/templates/exhibition-trade-show"
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview</span>
                  </Link>
                  <Link
                    to={isAuthenticated ? "/dashboard?template=exhibition-trade-show" : "/register?template=exhibition-trade-show"}
                    className="inline-flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-[#F97316] hover:bg-[#ea580c] text-white text-xs font-bold shadow-md shadow-orange-500/20 transition active:scale-[0.98]"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>Use This Template</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Divider Tagline matching the image */}
          <div className="mt-16 sm:mt-20 flex items-center justify-center">
            <div className="h-[1.5px] bg-gradient-to-r from-transparent via-orange-300 to-orange-400 w-28 sm:w-56" />
            <span className="px-4 sm:px-6 text-xs sm:text-sm font-bold tracking-wide text-slate-800 uppercase">
              Create Your Perfect Event Website
            </span>
            <div className="h-[1.5px] bg-gradient-to-l from-transparent via-orange-300 to-orange-400 w-28 sm:w-56" />
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 4. ABOUT US SECTION (Who We Are + Architecture Specs)     */}
      {/* ========================================================= */}
      <section id="about" className="scroll-mt-20 py-16 sm:py-24 bg-[#fdfaf7] border-b border-slate-200/80 relative overflow-hidden">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-20">
          {/* Part A: Who We Are & Heritage */}
          <div className="grid grid-cols-1 min-[960px]:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Image Collage & Floating Stats */}
            <div className="min-[960px]:col-span-6 w-full flex justify-center min-[960px]:justify-start">
              <div className="relative w-full max-w-[480px] pt-6 pb-8 px-2 sm:px-0">
                {/* Decorative background glow & circles */}
                <div
                  className="absolute -top-8 -left-8 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-[#fed7aa]/50 to-[#ffedd5]/20 blur-2xl pointer-events-none -z-10"
                  aria-hidden="true"
                />
                <div
                  className="absolute top-1/2 -left-16 -translate-y-1/2 w-48 h-48 rounded-full bg-[#fed7aa]/35 blur-xl pointer-events-none -z-10"
                  aria-hidden="true"
                />

                {/* Orange accent radiating rays (top-left) */}
                <div
                  className="absolute -top-4 left-6 sm:left-8 flex items-end gap-1.5 pointer-events-none z-10"
                  aria-hidden="true"
                >
                  <span className="w-1.5 h-4 sm:h-5 bg-[#f97316] rounded-full -rotate-[42deg] origin-bottom inline-block" />
                  <span className="w-1.5 h-6 sm:h-7 bg-[#f97316] rounded-full -rotate-[12deg] origin-bottom inline-block" />
                  <span className="w-1.5 h-4.5 sm:h-5 bg-[#f97316] rounded-full rotate-[18deg] origin-bottom inline-block" />
                </div>

                {/* Main large photo (Speaker & Audience) */}
                <div className="group relative rounded-[24px] sm:rounded-[28px] overflow-hidden border-[5px] sm:border-[6px] border-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] -rotate-[2.5deg] hover:-rotate-[1deg] hover:shadow-[0_25px_60px_rgba(249,115,22,0.16)] transition-all duration-500 ease-out bg-slate-900 cursor-pointer">
                  <img
                    src="/images/conference-speaker.webp"
                    alt="Confera conference keynote speaker addressing an audience in a modern auditorium"
                    className="w-full h-[270px] min-[480px]:h-[320px] sm:h-[380px] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-60 pointer-events-none" />
                </div>

                {/* Floating Statistic Card 1 (Top-Right): 10+ Years of Experience */}
                <div className="absolute -top-4 sm:-top-6 right-1 min-[520px]:-right-2 sm:-right-4 z-20 bg-white rounded-2xl sm:rounded-[22px] border border-slate-100/90 shadow-[0_12px_32px_rgba(15,23,42,0.12)] p-2.5 min-[520px]:p-3.5 sm:p-4 flex items-center gap-2.5 sm:gap-3.5 animate-float-card-1">
                  <div className="text-[#f97316] shrink-0 p-1 bg-orange-50/80 rounded-xl border border-orange-100/70">
                    <Calendar className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg sm:text-2xl font-black text-[#0f172a] tracking-tight leading-none">
                      10+
                    </span>
                    <span className="text-[10px] sm:text-xs font-semibold text-[#475569] leading-tight mt-1">
                      Years of<br />Experience
                    </span>
                  </div>
                </div>

                {/* Overlapping smaller photo (Concert crowd with stage lights) */}
                <div className="group/concert absolute -bottom-5 sm:-bottom-7 right-1 min-[520px]:-right-3 sm:-right-5 w-40 min-[480px]:w-48 sm:w-60 h-32 min-[480px]:h-40 sm:h-48 rounded-[18px] sm:rounded-[24px] overflow-hidden border-[4px] sm:border-[6px] border-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] rotate-[4deg] hover:rotate-[2deg] hover:scale-105 hover:shadow-[0_24px_50px_rgba(249,115,22,0.22)] transition-all duration-500 ease-out z-10 bg-slate-900 cursor-pointer">
                  <img
                    src="/images/concert-crowd.webp"
                    alt="Energetic concert crowd cheering with hands raised towards illuminated stage lights"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/concert:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Statistic Card 2 (Bottom-Left): 500+ Events Managed */}
                <div className="absolute -bottom-4 sm:-bottom-6 left-1 min-[520px]:-left-2 sm:-left-4 z-20 bg-white rounded-2xl sm:rounded-[22px] border border-slate-100/90 shadow-[0_12px_32px_rgba(15,23,42,0.12)] p-2.5 min-[520px]:p-3.5 sm:p-4 flex items-center gap-2.5 sm:gap-3.5 animate-float-card-2">
                  <div className="text-[#f97316] shrink-0 p-1 bg-orange-50/80 rounded-xl border border-orange-100/70">
                    <Users className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg sm:text-2xl font-black text-[#0f172a] tracking-tight leading-none">
                      500+
                    </span>
                    <span className="text-[10px] sm:text-xs font-semibold text-[#475569] leading-tight mt-1">
                      Events Managed
                    </span>
                  </div>
                </div>

                {/* Orange decorative dot grid */}
                <div
                  className="absolute -bottom-8 left-28 min-[520px]:left-36 sm:left-44 grid grid-cols-6 gap-2 sm:gap-2.5 pointer-events-none -z-10"
                  aria-hidden="true"
                >
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#f97316] opacity-45 inline-block" />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Text & Features */}
            <div className="min-[960px]:col-span-6 space-y-6 sm:space-y-7 min-[960px]:pl-4">
              <div className="space-y-3">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#f97316] text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                  WHO WE ARE
                </span>
                <h2
                  id="who-we-are-heading"
                  className="text-3xl sm:text-4xl min-[1100px]:text-[42px] font-black text-[#0f172a] tracking-tight leading-[1.18] sm:leading-[1.16]"
                >
                  We Make Every Event <br className="hidden sm:inline" />
                  an <span className="text-[#f97316]">Experience</span> to Remember.
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed font-normal">
                Confera is a full-service event planning and management platform, designed to help you create, manage, and scale unforgettable events with ease.
              </p>

              {/* Two-Column Checklist */}
              <div className="grid grid-cols-1 min-[520px]:grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-3.5 pt-1">
                <div className="space-y-3.5">
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">Branded conference websites</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">Automated QR ticketing</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">Live attendee check-in</span>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">Database isolation</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">Multi-track agendas</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-[#f97316] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span className="text-sm font-semibold text-[#0f172a]">24/7 technical support</span>
                  </div>
                </div>
              </div>

              {/* Subtle Divider */}
              <div className="w-full h-px bg-slate-200/80 my-4 sm:my-6" />

              {/* Action Strip (Button & Clickable Phone Block) */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 pt-1">
                <PrimaryButton
                  to="/register"
                  size="md"
                  className="px-8 py-3.5 text-xs font-bold uppercase tracking-wider bg-[#f97316] hover:bg-[#ea580c] text-white rounded-full shadow-lg shadow-orange-500/25 hover:shadow-orange-500/35 transition-all flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:ring-offset-2"
                >
                  <span>MORE ABOUT US</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </PrimaryButton>

                <a
                  href="tel:+1232341234"
                  className="flex items-center space-x-3.5 group rounded-2xl p-1 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:ring-offset-2 transition-transform hover:scale-[1.02]"
                  aria-label="Call to inquire at +123-234-1234"
                >
                  <div className="w-12 h-12 rounded-full border-2 border-[#f97316] flex items-center justify-center text-[#f97316] group-hover:bg-[#f97316] group-hover:text-white transition-all shadow-sm shrink-0">
                    <Phone className="w-5 h-5 fill-current stroke-current" />
                  </div>
                  <div className="text-left">
                    <div className="text-[11px] uppercase font-bold tracking-wider text-[#475569]">
                      Call to Inquire
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#0f172a] group-hover:text-[#f97316] transition-colors leading-tight">
                      +123-234-1234
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5. FAQ SECTION (Accordion with Expandable Answers)         */}
      {/* ========================================================= */}
      <section id="faq" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F97316] block">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Got Questions? We Have Answers.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Everything you need to know about setting up conferences and managing attendee passes.
            </p>
          </div>

          <div className="space-y-3.5">
            {faqItems.map((item, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="bg-[#fdfbf7] rounded-[16px] border border-slate-200 transition-all overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full py-4 px-6 text-left flex items-center justify-between text-base font-bold text-slate-900 hover:text-[#FF6B00] transition-colors"
                  >
                    <span>{item.question}</span>
                    <div className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center shrink-0 ml-4 shadow-sm">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#FF6B00]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-200 pt-4">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 5B. REVIEWS SECTION (What Our Clients Are Saying)         */}
      {/* ========================================================= */}
      <section id="reviews" className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          {/* Section Heading & Subtitle */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F97316] block">
              Clients Reviews
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-tight">
              What Our Clients Are Saying
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Hear from conference organizers, educational institutions, and music event professionals who use Confera.
            </p>
          </div>

          {/* Three Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {/* 1. Conference Organizer */}
            <div className="bg-[#f5f5f7] rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/60 shadow-xs hover:shadow-md transition-all duration-300">
              <div>
                {/* 5 Black Stars */}
                <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-black text-black stroke-black" />
                  ))}
                </div>
                {/* Review Text */}
                <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed font-normal">
                  "Confera made managing our conference registrations, speaker schedules, and attendee check-ins incredibly simple. Everything worked smoothly."
                </p>
              </div>

              {/* Profile Block */}
              <div className="flex items-center space-x-3.5 pt-6 mt-6 border-t border-slate-200/50">
                <img
                  src="/images/client-conference.webp"
                  alt="Conference Organizer profile photo"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  loading="lazy"
                />
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    Conference Organizer
                  </span>
                  <span className="text-xs text-slate-500 font-medium leading-normal mt-0.5">
                    Corporate Conference Organizer
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Education */}
            <div className="bg-[#f5f5f7] rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/60 shadow-xs hover:shadow-md transition-all duration-300">
              <div>
                {/* 5 Black Stars */}
                <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-black text-black stroke-black" />
                  ))}
                </div>
                {/* Review Text */}
                <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed font-normal">
                  "Confera helped us organize our academic events and workshops efficiently. Managing registrations and attendees has never been easier."
                </p>
              </div>

              {/* Profile Block */}
              <div className="flex items-center space-x-3.5 pt-6 mt-6 border-t border-slate-200/50">
                <img
                  src="/images/client-academic.webp"
                  alt="Academic Coordinator profile photo"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  loading="lazy"
                />
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    Academic Coordinator
                  </span>
                  <span className="text-xs text-slate-500 font-medium leading-normal mt-0.5">
                    Educational Institution
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Music Event Organizer */}
            <div className="bg-[#f5f5f7] rounded-[24px] p-7 sm:p-8 flex flex-col justify-between h-full border border-slate-200/60 shadow-xs hover:shadow-md transition-all duration-300 md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto lg:max-w-none w-full">
              <div>
                {/* 5 Black Stars */}
                <div className="flex items-center space-x-1 mb-5" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-black text-black stroke-black" />
                  ))}
                </div>
                {/* Review Text */}
                <p className="text-slate-700 text-sm sm:text-[15px] leading-relaxed font-normal">
                  "From ticket registration to QR entry, Confera made managing our music events seamless. It provided a smooth experience for our attendees."
                </p>
              </div>

              {/* Profile Block */}
              <div className="flex items-center space-x-3.5 pt-6 mt-6 border-t border-slate-200/50">
                <img
                  src="/images/client-music.webp"
                  alt="Music Event Organizer profile photo"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  loading="lazy"
                />
                <div className="flex flex-col">
                  <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    Music Event Organizer
                  </span>
                  <span className="text-xs text-slate-500 font-medium leading-normal mt-0.5">
                    Music &amp; Festival Management
                  </span>
                </div>
              </div>
            </div>
          </div>


        </div>
      </section>

      {/* ========================================================= */}
      {/* 6. CONTACT SECTION (Info & Interactive Form)              */}
      {/* ========================================================= */}
      <section id="contact" className="scroll-mt-20 py-16 sm:py-24 bg-[#fdfbf7]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Contact Details */}
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#F97316] block">
                Get In Touch
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Speak with Our Conference Planning Specialists
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                Have questions regarding enterprise multi-tenant deployments, custom domain integrations, or large-scale attendee pass issuance?
              </p>

              <div className="pt-4 space-y-3.5">
                {contactInfoLoading ? (
                  <div className="space-y-3 animate-pulse">
                    {[1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-white border border-slate-200"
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
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-[#FF6B00] hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-orange-50 border border-orange-200/70 flex items-center justify-center text-[#FF6B00] group-hover:bg-[#FF6B00] group-hover:text-white transition-colors shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Email Us
                        </span>
                        <span className="block text-sm font-semibold text-slate-900 group-hover:text-[#FF6B00] transition-colors truncate">
                          {platformContact.email}
                        </span>
                      </div>
                    </a>

                    {/* Call Us */}
                    <a
                      href={`tel:${platformContact.phone}`}
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-[#FF6B00] hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-orange-50 border border-orange-200/70 flex items-center justify-center text-[#FF6B00] group-hover:bg-[#FF6B00] group-hover:text-white transition-colors shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Call Us
                        </span>
                        <span className="block text-sm font-semibold text-slate-900 group-hover:text-[#FF6B00] transition-colors">
                          {platformContact.phone}
                        </span>
                      </div>
                    </a>

                    {/* WhatsApp Us */}
                    <a
                      href={`https://wa.me/${platformContact.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-3.5 p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 hover:shadow-md transition-all group"
                    >
                      <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors shrink-0">
                        <MessageCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          WhatsApp Us
                        </span>
                        <span className="block text-sm font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {platformContact.whatsapp}
                        </span>
                      </div>
                    </a>
                  </div>
                ) : null}

                <div className="flex items-center space-x-3 pt-2 text-xs text-slate-500">
                  <Clock className="w-4 h-4 text-[#FF6B00] shrink-0" />
                  <span>24/7 dedicated organizer infrastructure support</span>
                </div>
              </div>
            </div>

            {/* Right Contact Form Card */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-slate-200 rounded-[24px] p-7 sm:p-10 shadow-sm">
                {contactSubmitted ? (
                  <div className="p-8 rounded-[16px] bg-emerald-50 border border-emerald-200 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h4 className="text-xl font-bold text-slate-900">Inquiry Transmitted Successfully</h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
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
                      className="inline-flex items-center px-4 py-2 rounded-full text-xs font-bold text-emerald-700 bg-white border border-emerald-200 hover:bg-emerald-100 transition"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    {contactError && (
                      <div className="p-3.5 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{contactError}</span>
                      </div>
                    )}

                    {/* Row 1: First Name* & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          First Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={contactFirstName}
                          onChange={(e) => setContactFirstName(e.target.value)}
                          // placeholder="Elena"
                          className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={(e) => setContactLastName(e.target.value)}
                          // placeholder="Rostova"
                          className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                        />
                      </div>
                    </div>

                    {/* Row 2: Phone Number* & Email Address* */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={contactPhoneInput}
                          onChange={(e) => setContactPhoneInput(e.target.value)}
                          //placeholder="+92 313 5399064"
                          className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          //placeholder="elena@company.com"
                          className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                        />
                      </div>
                    </div>

                    {/* Row 3: Subject */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        //placeholder="e.g. Enterprise Conference Inquiry or Platform Support"
                        className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                      />
                    </div>

                    {/* Row 4: Message */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        // placeholder="How can our team help you?"
                        className="w-full px-4 py-2.5 rounded-[12px] border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#FF6B00] transition"
                      />
                    </div>

                    <PrimaryButton
                      type="submit"
                      size="md"
                      disabled={contactLoading}
                      className="w-full flex items-center justify-center space-x-2 bg-[#FF6B00] hover:bg-[#e05e00] py-3 rounded-full text-xs font-bold uppercase tracking-wider shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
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
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
