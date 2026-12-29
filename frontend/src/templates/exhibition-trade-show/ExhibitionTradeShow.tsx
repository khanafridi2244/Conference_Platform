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
  Sparkles,
  HelpCircle,
  ShieldCheck,
  Briefcase,
  Play,
  Layers,
  Building2,
  Box,
  Store,
  Grid,
  Filter,
  Eye,
  Zap,
  TrendingUp,
  Tag,
  Share2,
  ArrowUpRight,
  Printer,
  ChevronDown,
  Info
} from 'lucide-react';
import api from '../../services/api';
import { buildDynamicSchedule } from '../../utils/scheduleHelpers';
import { useEventCountdown } from '../../hooks/useEventCountdown';
import { validateContactFields } from '../../utils/contactValidation';
import { mergeTemplateConfig } from '../../utils/templateConfig';

// =============================================================================
// SCROLL-TRIGGERED REVEAL ANIMATION (Curevo Smooth Entrance)
// =============================================================================
const CurevoReveal: React.FC<{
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
// CENTRALIZED DEFAULT IMAGES FOR HEALTHCARE & MEDICAL CONFERENCE TEMPLATE
// Stored in public/templates/healthcare/
// =============================================================================
export const DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES = {
  heroBg: '/templates/healthcare/hero/photo-1616161561088-27b0e908db3d.avif',
  heroSecondary: '/templates/healthcare/hero/photo-1669216368805-04a14268fc47.avif',
  ctaBanner: '/templates/healthcare/backgrounds/photo-1578496479763-c21c718af028.avif',
  introImg: '/templates/healthcare/about/photo-1706710821993-e689d994ebb6.avif',
  aboutExpo: '/templates/healthcare/about/photo-1758691462353-36b215702253.avif',
  boothDisplay: '/templates/healthcare/gallery/photo-1615631905485-5c7dbec0f0ad.avif',
  networking: '/templates/healthcare/gallery/photo-1758691462743-f9fc9e430d39.avif',
  productShowcase: '/templates/healthcare/gallery/photo-1616992510024-f1293eb00e41.avif',
  bannerHall: '/templates/healthcare/hero/photo-1691933880113-3c0d20a48451.avif',
  techBooth: '/templates/healthcare/gallery/photo-1622876969099-7b2cd8717b66.avif',
  presentation: '/templates/healthcare/gallery/photo-1560439450-1c27247249b1.avif',
  feature1: '/templates/healthcare/speakers/speaker-1.svg',
  feature2: '/templates/healthcare/speakers/speaker-2.svg',
  feature3: '/templates/healthcare/speakers/speaker-3.svg',
  feature4: '/templates/healthcare/speakers/speaker-4.svg',
  gallery1: '/templates/healthcare/gallery/photo-1560439450-1c27247249b1.avif',
  gallery2: '/templates/healthcare/gallery/photo-1615631905485-5c7dbec0f0ad.avif',
  gallery3: '/templates/healthcare/gallery/photo-1616992510024-f1293eb00e41.avif',
  gallery4: '/templates/healthcare/gallery/photo-1622876969099-7b2cd8717b66.avif',
  gallery5: '/templates/healthcare/gallery/photo-1640876777012-bdb00a6323e2.avif',
  gallery6: '/templates/healthcare/gallery/photo-1758691462743-f9fc9e430d39.avif',
  news1: '/templates/healthcare/backgrounds/photo-1666214280577-5f90bc36be92.avif',
  news2: '/templates/healthcare/backgrounds/photo-1688565631550-ff8aa569f71a.avif',
  news3: '/templates/healthcare/backgrounds/photo-1758691462878-6edc3d3da1be.avif',
  rep1: '/templates/healthcare/speakers/speaker-1.svg',
  rep2: '/templates/healthcare/speakers/speaker-2.svg',
  rep3: '/templates/healthcare/speakers/speaker-3.svg',
  rep4: '/templates/healthcare/speakers/speaker-4.svg',
};

// =============================================================================
// CENTRALIZED DEFAULT CONFIGURATION FOR HEALTHCARE & MEDICAL CONFERENCE
// =============================================================================
export const DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG = {
  expoName: 'GLOBAL HEALTHCARE & MEDICAL SUMMIT 2027',
  expoSubtitle: 'Leading clinical science, precision medicine, and digital health innovation for lasting patient impact.',
  heroBadge: 'ANNUAL INTERNATIONAL MEDICAL CONFERENCE',
  eventDate: '2027-11-18T09:00:00',
  displayDates: 'November 18 – 21, 2027',
  venue: 'Boston Convention & Medical Forum',
  venueAddress: '415 Summer St, Boston, MA 02210, United States',
  contactEmail: 'secretariat@globalhealthsummit.org',
  contactPhone: '+1 (617) 555-CARE',
  primaryColor: '#85fa6d', // Curevo Vibrant Lime Accent
  secondaryColor: '#26332d', // Curevo Deep Forest Green
  accentColor: '#5e7659', // Curevo Sage Green

  // About Section
  aboutBadge: 'HERE WHEN MEDICINE EVOLVES',
  aboutTitle: 'Advancing Evidence-Based Care & Clinical Breakthroughs',
  aboutDescription: 'The Global Healthcare & Medical Summit convenes over 4,500 physicians, clinical researchers, hospital executives, and MedTech pioneers across 4 dedicated symposium halls.',
  aboutCheck1: 'Accredited up to 24 CME/CEU continuing medical education credits',
  aboutCheck2: 'Dedicated clinical trial symposia, surgical robotics labs & hospital leadership salons',
  aboutCheck3: 'Over 120 peer-reviewed medical research presentations & MedTech showcases',

  // Statistics
  stat1Val: '4,500+', stat1Label: 'Physicians & Delegates',
  stat2Val: '180+', stat2Label: 'Medical Exhibitors',
  stat3Val: '120+', stat3Label: 'Clinical Sessions',
  stat4Val: '50+', stat4Label: 'Countries Represented',

  // Categories / Clinical Specialties
  categories: [
    { id: 'cat-1', name: 'Clinical AI & Diagnostics', tag: 'Diagnostics', count: '38 Sessions & Stands', icon: 'Box' },
    { id: 'cat-2', name: 'Precision Medicine & Genomics', tag: 'Genomics', count: '32 Sessions & Stands', icon: 'Sparkles' },
    { id: 'cat-3', name: 'Surgical Robotics & MedTech', tag: 'MedTech', count: '44 Sessions & Stands', icon: 'Layers' },
    { id: 'cat-4', name: 'Digital Health & Telemedicine', tag: 'DigitalHealth', count: '29 Sessions & Stands', icon: 'Grid' },
    { id: 'cat-5', name: 'Public Health & Epidemiology', tag: 'PublicHealth', count: '24 Sessions & Stands', icon: 'ShieldCheck' },
    { id: 'cat-6', name: 'Hospital Leadership & Care', tag: 'Leadership', count: '21 Sessions & Stands', icon: 'TrendingUp' }
  ],

  // Why Attend Cards
  whyAttend: [
    { num: '01', title: 'Accredited CME Education', desc: 'Earn verified continuing medical education credits across plenary keynotes and hands-on clinical workshops.', icon: 'Briefcase' },
    { num: '02', title: 'Live MedTech Demonstrations', desc: 'Inspect surgical robotics, point-of-care diagnostic analyzers, and wearable telemetry platforms.', icon: 'Zap' },
    { num: '03', title: 'Multidisciplinary Peer Panels', desc: 'Collaborate directly with chief medical officers, clinical trial leads, and biotech founders.', icon: 'Building2' },
    { num: '04', title: 'Translational Research Tracks', desc: 'Bridge bench-to-bedside breakthroughs in oncology, cardiology, and regenerative therapeutics.', icon: 'Compass' },
    { num: '05', title: 'Digital Health Innovation Hub', desc: 'Explore interoperable EHR workflows, ambient clinical scribing, and remote patient monitoring.', icon: 'Lightbulb' },
    { num: '06', title: 'Hospital Executive Roundtables', desc: 'Address health equity, value-based care models, and resilient clinical workforce strategies.', icon: 'Award' }
  ],

  // Exhibitors / Clinical & MedTech Partners Directory
  exhibitors: [
    {
      id: 'ex-1',
      name: 'BioPulse Clinical Diagnostics',
      booth: 'Booth A-102',
      hall: 'Hall A - Clinical Diagnostics',
      category: 'Diagnostics',
      logoText: 'BIOPULSE',
      badge: 'Featured Partner',
      country: 'Switzerland',
      description: 'Automated point-of-care molecular diagnostic analyzers and AI-assisted pathology imaging systems for hospital networks.',
      website: 'https://biopulse.example.com',
      repName: 'Dr. Sarah Jenkins, MD',
      repRole: 'Chief of Clinical Partnerships',
      repAvatar: '/templates/healthcare/speakers/speaker-1.svg',
      products: ['BioScan 300 Analyzer', 'PathAI Digital Slide Suite', 'RapidPCR Module']
    },
    {
      id: 'ex-2',
      name: 'HelixGen Precision Therapeutics',
      booth: 'Booth B-204',
      hall: 'Hall B - Genomics & Biotech',
      category: 'Genomics',
      logoText: 'HELIXGEN',
      badge: 'Sponsor',
      country: 'United States',
      description: 'Next-generation genomic sequencing pipelines and targeted biomarker panels for oncology and rare genetic disorders.',
      website: 'https://helixgen.example.com',
      repName: 'Prof. Michael Alvarez',
      repRole: 'Director of Precision Medicine',
      repAvatar: '/templates/healthcare/speakers/speaker-2.svg',
      products: ['HelixSeq 500 Platform', 'OncoPanel Assay', 'BioCloud Variant Engine']
    },
    {
      id: 'ex-3',
      name: 'CareFlow Digital Health',
      booth: 'Booth B-110',
      hall: 'Hall B - Digital Health',
      category: 'DigitalHealth',
      logoText: 'CAREFLOW',
      badge: 'Featured Partner',
      country: 'United Kingdom',
      description: 'FHIR-native telehealth platforms, ambient clinical documentation, and remote ICU telemetry dashboards.',
      website: 'https://careflow.example.com',
      repName: 'Dr. Priya Ramanathan',
      repRole: 'VP of Clinical Informatics',
      repAvatar: '/templates/healthcare/speakers/speaker-3.svg',
      products: ['CareScribe AI', 'TeleICU Command Hub', 'PatientBridge Portal']
    },
    {
      id: 'ex-4',
      name: 'MedBotix Surgical Systems',
      booth: 'Booth A-118',
      hall: 'Hall A - Surgical MedTech',
      category: 'MedTech',
      logoText: 'MEDBOTIX',
      badge: 'Innovation Leader',
      country: 'Germany',
      description: 'Minimally invasive micro-surgical robotics and real-time 3D intraoperative navigation for orthopedic and neuro surgery.',
      website: 'https://medbotix.example.com',
      repName: 'Dr. Henrik Lindqvist',
      repRole: 'Director of Surgical Robotics',
      repAvatar: '/templates/healthcare/speakers/speaker-4.svg',
      products: ['NeuroGuide Arm', 'OrthoVision 3D', 'HapticSurgeon Console']
    },
    {
      id: 'ex-5',
      name: 'VitalWatch Remote Telemetry',
      booth: 'Booth C-302',
      hall: 'Hall C - Connected Care',
      category: 'PublicHealth',
      logoText: 'VITALWATCH',
      badge: 'New Innovator',
      country: 'Canada',
      description: 'Continuous medical-grade cardiac and respiratory wearable patches enabling early hospital-at-home intervention.',
      website: 'https://vitalwatch.example.com',
      repName: 'Dr. Sarah Jenkins, MD',
      repRole: 'Medical Advisory Chair',
      repAvatar: '/templates/healthcare/speakers/speaker-1.svg',
      products: ['CardioPatch Pro', 'HomeWard Alert Cloud', 'PulseSync Gateway']
    },
    {
      id: 'ex-6',
      name: 'GlobalMed Health Systems',
      booth: 'Booth A-125',
      hall: 'Hall A - Hospital Leadership',
      category: 'Leadership',
      logoText: 'GLOBALMED',
      badge: 'Hospital Partner',
      country: 'Singapore',
      description: 'Integrated hospital quality accreditation, clinical supply resilience, and cross-border medical education programs.',
      website: 'https://globalmed.example.com',
      repName: 'Prof. Michael Alvarez',
      repRole: 'Managing Director',
      repAvatar: '/templates/healthcare/speakers/speaker-2.svg',
      products: ['CareQuality Index', 'ColdChain Vaccine Ops', 'Clinician Academy']
    }
  ],

  // Keynote & Clinical Speakers
  speakers: [
    {
      id: 'spk-1',
      name: 'Dr. Sarah Jenkins, MD',
      role: 'Chief of Clinical AI & Diagnostics',
      institution: 'Zurich University Hospital',
      specialty: 'Clinical AI',
      topic: 'Real-Time Point-of-Care Molecular Diagnostics & Pathology AI',
      avatar: '/templates/healthcare/speakers/speaker-1.svg',
    },
    {
      id: 'spk-2',
      name: 'Prof. Michael Alvarez',
      role: 'Director of Precision Medicine',
      institution: 'Mass General Cancer Center',
      specialty: 'Genomics',
      topic: 'Targeted Genomic Biomarkers in Oncology & Rare Disorders',
      avatar: '/templates/healthcare/speakers/speaker-2.svg',
    },
    {
      id: 'spk-3',
      name: 'Dr. Priya Ramanathan',
      role: 'VP of Clinical Informatics',
      institution: 'NHS Digital Innovation Hub',
      specialty: 'Digital Health',
      topic: 'FHIR-Native TeleICU & Ambient Clinical Documentation',
      avatar: '/templates/healthcare/speakers/speaker-3.svg',
    },
    {
      id: 'spk-4',
      name: 'Dr. Henrik Lindqvist',
      role: 'Director of Surgical Robotics',
      institution: 'Charité Berlin MedTech',
      specialty: 'Surgical Robotics',
      topic: '3D Intraoperative Navigation for Micro-Surgical Robotics',
      avatar: '/templates/healthcare/speakers/speaker-4.svg',
    },
  ],

  // Interactive Multi-Day Schedule
  schedule: {
    day1: [
      { time: '08:30 AM - 09:30 AM', title: 'Opening Ceremony & Deans Medical Breakfast', speaker: 'Summit Clinical Steering Committee', room: 'Grand Atrium & Hall A', type: 'Ceremony' },
      { time: '09:45 AM - 11:15 AM', title: 'Keynote: Clinical AI & Diagnostic Precision in 2026', speaker: 'Dr. Sarah Jenkins, MD (Boston Medical)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '11:30 AM - 01:00 PM', title: 'Live Showcase: Minimally Invasive Surgical Robotics', speaker: 'MedBotix Surgical Engineering Team', room: 'Clinical Stage 1', type: 'Live Demo' },
      { time: '02:00 PM - 03:30 PM', title: 'Symposium: Hospital-at-Home & Remote Patient Telemetry', speaker: 'CareFlow & VitalWatch Clinical Panel', room: 'Digital Health Hall B', type: 'Symposium' },
      { time: '04:00 PM - 05:30 PM', title: 'Panel: Ethical Governance of Healthcare Foundation Models', speaker: 'Multidisciplinary Bioethics Board', room: 'Hall 2 Stage', type: 'Panel' }
    ],
    day2: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Precision Oncology & Genomic Biomarker Discovery', speaker: 'Prof. Michael Alvarez (HelixGen)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Hands-On Workshop: Point-of-Care Molecular Diagnostics', speaker: 'Dr. Priya Ramanathan & Clinical Lab', room: 'Workshop Suite 1', type: 'CME Workshop' },
      { time: '01:30 PM - 03:00 PM', title: 'Roundtable: Ambient AI Documentation & Clinician Burnout', speaker: 'Chief Medical Information Officers', room: 'Executive Seminar Room', type: 'Roundtable' },
      { time: '03:30 PM - 05:00 PM', title: 'MedTech Venture Pitch: 12 Breakthrough Health Startups', speaker: 'Biotech & Digital Health Jury', room: 'Innovation Arena', type: 'Pitching' }
    ],
    day3: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Global Pandemic Preparedness & Public Health', speaker: 'Dr. Henrik Lindqvist (Global Health)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Poster Session: Peer-Reviewed Clinical Trials & Case Studies', speaker: 'Resident & Faculty Researchers', room: 'Research Pavilion', type: 'Research' },
      { time: '02:00 PM - 03:30 PM', title: 'Hospital Leadership Forum: Value-Based Care Economics', speaker: 'Hospital Network CEOs', room: 'MedTech Pavilion', type: 'Roundtable' },
      { time: '06:00 PM - 09:00 PM', title: 'Annual Medical Innovation Gala & Excellence Awards', speaker: 'Summit Advisory Board', room: 'Grand Ballroom', type: 'Gala Dinner' }
    ],
    day4: [
      { time: '09:30 AM - 11:30 AM', title: 'Community Health & Open MedTech Exhibition Day', speaker: 'All Clinical Partners', room: 'Halls A, B & C', type: 'Exhibition' },
      { time: '12:00 PM - 01:30 PM', title: 'Closing Plenary: 2026 Clinical Consensus Statement', speaker: 'Steering Committee', room: 'Main Auditorium A', type: 'Plenary' },
      { time: '02:00 PM - 04:00 PM', title: 'CME Credit Verification & Closing Networking', speaker: 'Secretariat Desk', room: 'Main Atrium', type: 'Networking' }
    ]
  },

  // Booth Floor Plan Layout
  floorPlanZones: [
    { zone: 'Hall A', name: 'Clinical Diagnostics & Surgical Robotics', color: '#85fa6d', totalBooths: 60, booked: 54 },
    { zone: 'Hall B', name: 'Genomics, Biotech & Digital Health', color: '#5e7659', totalBooths: 80, booked: 74 },
    { zone: 'Hall C', name: 'MedTech Startups & Research Posters', color: '#26332d', totalBooths: 40, booked: 36 }
  ],

  // Representative Floor Plan Booths
  floorPlanBooths: [
    { id: 'A-101', name: 'Boston Clinical AI Lab', zone: 'Hall A', sqMeters: 72, status: 'Booked', rep: 'Dr. Emily Carter', category: 'Diagnostics' },
    { id: 'A-102', name: 'BioPulse Clinical Diagnostics', zone: 'Hall A', sqMeters: 96, status: 'Featured', rep: 'Dr. Sarah Jenkins', category: 'Diagnostics' },
    { id: 'A-103', name: 'Nordic Imaging Systems', zone: 'Hall A', sqMeters: 64, status: 'Booked', rep: 'Dr. Lars Berg', category: 'Diagnostics' },
    { id: 'A-104', name: 'Apex CardioTech', zone: 'Hall A', sqMeters: 54, status: 'Booked', rep: 'Dr. Kenji Sato', category: 'MedTech' },
    { id: 'A-118', name: 'MedBotix Surgical Systems', zone: 'Hall A', sqMeters: 48, status: 'Featured', rep: 'Dr. Henrik Lindqvist', category: 'MedTech' },
    { id: 'A-125', name: 'GlobalMed Health Systems', zone: 'Hall A', sqMeters: 60, status: 'Booked', rep: 'Prof. Michael Alvarez', category: 'Leadership' },
    { id: 'B-201', name: 'Roche Molecular Partner', zone: 'Hall B', sqMeters: 120, status: 'Booked', rep: 'Dr. Anna Weber', category: 'Genomics' },
    { id: 'B-204', name: 'HelixGen Precision Therapeutics', zone: 'Hall B', sqMeters: 80, status: 'Featured', rep: 'Prof. Michael Alvarez', category: 'Genomics' },
    { id: 'B-110', name: 'CareFlow Digital Health', zone: 'Hall B', sqMeters: 72, status: 'Featured', rep: 'Dr. Priya Ramanathan', category: 'DigitalHealth' },
    { id: 'B-212', name: 'NovaBio Informatics', zone: 'Hall B', sqMeters: 64, status: 'Booked', rep: 'Dr. Claire Moreau', category: 'DigitalHealth' },
    { id: 'C-301', name: 'MedTech Research Stand', zone: 'Hall C', sqMeters: 36, status: 'Available', rep: 'Open for Booking', category: 'MedTech' },
    { id: 'C-302', name: 'VitalWatch Remote Telemetry', zone: 'Hall C', sqMeters: 54, status: 'Featured', rep: 'Dr. Sarah Jenkins', category: 'PublicHealth' }
  ],

  // Registration Packages
  tickets: [
    {
      id: 'pkg-1',
      name: 'Clinical Fellow Pass',
      badge: 'RESIDENTS & STUDENTS',
      price: '$99',
      period: 'Subsidized Academic Rate',
      description: 'Ideal for medical residents, nursing fellows, and doctoral researchers attending plenary sessions and poster halls.',
      features: [
        'Full 4-day access to all Medical & MedTech Halls',
        'Access to peer-reviewed clinical poster sessions',
        'Digital Summit Proceedings & Research Abstracts',
        'Certificate of Medical Conference Attendance',
        'General admission to open clinical panels'
      ],
      cta: 'Claim Fellow Pass',
      popular: false,
      tierKey: 'STANDARD'
    },
    {
      id: 'pkg-2',
      name: 'Physician & Delegate Pass',
      badge: 'MOST POPULAR',
      price: '$299',
      period: 'Includes 24 CME Credits',
      description: 'Designed for practicing physicians, clinical directors, and healthcare innovators seeking CME workshops and networking.',
      features: [
        'Everything included in Clinical Fellow Pass',
        'Official 24 CME/CEU Accreditation & Certificate',
        'Reserved seating at all Keynote & Plenary Sessions',
        'Access to Clinical AI & Surgical Robotics Workshops',
        'Complimentary catered lunches & barista lounge',
        'On-demand access to recorded medical sessions'
      ],
      cta: 'Register as Delegate',
      popular: true,
      tierKey: 'BUSINESS'
    },
    {
      id: 'pkg-3',
      name: 'Hospital Executive VIP',
      badge: 'ALL-ACCESS LEADERSHIP',
      price: '$649',
      period: 'Limited Executive Cohort',
      description: 'Comprehensive VIP credential for hospital C-suite executives, biotech founders, and institutional health leaders.',
      features: [
        'All Physician & Delegate Pass privileges included',
        'Exclusive Executive Lounge & private meeting suites',
        'Invitation to Annual Medical Innovation Gala Dinner',
        'Fast-track VIP badge pickup & priority seating',
        '1-on-1 briefing with keynote clinical researchers',
        'Complimentary on-site convention valet parking'
      ],
      cta: 'Claim VIP Credential',
      popular: false,
      tierKey: 'VIP'
    }
  ],

  // Testimonials
  testimonials: [
    {
      name: 'Dr. Sarah Jenkins, MD',
      role: 'Chief of Cardiology',
      company: 'Boston Clinical Network',
      text: 'The multidisciplinary clinical AI sessions were directly applicable to our hospital triage workflows. Easily the most impactful medical conference of the year.',
      avatar: '/images/templates/healthcare/speakers/speaker-1.svg'
    },
    {
      name: 'Prof. Michael Alvarez',
      role: 'Director of Precision Medicine',
      company: 'HelixGen Institute',
      text: 'From accredited CME workshops to high-caliber peer discussions on genomics, every detail of the summit was thoughtfully curated.',
      avatar: '/images/templates/healthcare/speakers/speaker-2.svg'
    },
    {
      name: 'Dr. Priya Ramanathan',
      role: 'VP of Clinical Informatics',
      company: 'CareFlow Health',
      text: 'Connecting with hospital CMIOs and MedTech innovators under one roof accelerated our clinical deployment roadmap by months.',
      avatar: '/images/templates/healthcare/speakers/speaker-3.svg'
    }
  ],

  // Sponsors / Partners
  sponsorsTagline: 'Supported by Leading Academic Medical Centers, Biotech & Health Systems',
  sponsors: [
    { name: 'BioPulse Clinical', tier: 'Headline Partner', logoText: 'BIOPULSE' },
    { name: 'HelixGen Research', tier: 'Headline Partner', logoText: 'HELIXGEN' },
    { name: 'CareFlow Health', tier: 'Platinum Partner', logoText: 'CAREFLOW' },
    { name: 'MedBotix Surgical', tier: 'MedTech Partner', logoText: 'MEDBOTIX' },
    { name: 'VitalWatch Care', tier: 'Digital Health Partner', logoText: 'VITALWATCH' },
    { name: 'GlobalMed Alliance', tier: 'Academic Partner', logoText: 'GLOBALMED' }
  ],

  // Latest News
  news: [
    {
      id: 'news-1',
      date: 'October 12, 2026',
      category: 'Clinical Accreditation',
      title: '24 CME/CEU Credits Approved Across All 2026 Medical Summit Tracks',
      snippet: 'Physicians, nurse practitioners, and clinical researchers can claim accredited continuing education credits upon session verification.',
      author: 'Medical Education Board',
      img: '/images/templates/healthcare/gallery/gallery-1.svg'
    },
    {
      id: 'news-2',
      date: 'September 28, 2026',
      category: 'Keynote Announcement',
      title: 'Global Health Leaders & Surgical Robotics Pioneers Join Opening Plenary',
      snippet: 'Plenary panels will address AI-assisted diagnostics, genomic therapeutics, and resilient hospital-at-home infrastructure.',
      author: 'Clinical Steering Committee',
      img: '/images/templates/healthcare/gallery/gallery-2.svg'
    },
    {
      id: 'news-3',
      date: 'September 15, 2026',
      category: 'Pavilion Release',
      title: 'Interactive MedTech Pavilion Map Now Open for Exhibitor Reservations',
      snippet: 'Registered delegates can inspect live clinical booth locations and pre-schedule medical device demonstrations.',
      author: 'Summit Operations',
      img: '/images/templates/healthcare/gallery/gallery-5.svg'
    }
  ],

  // FAQs
  faqs: [
    { q: 'How do I claim CME/CEU continuing medical education credits?', a: 'Physician and Executive pass holders scan their QR badge at accredited workshops and plenary sessions. Official CME certificates are issued automatically within 48 hours of summit conclusion.' },
    { q: 'Who is eligible for the Clinical Fellow Pass?', a: 'Medical students, residents, postdoctoral clinical fellows, and nursing scholars with valid institutional credentials qualify for the subsidized Clinical Fellow Pass.' },
    { q: 'What are the official conference and MedTech pavilion hours?', a: 'Symposium halls are open daily from 08:30 AM to 06:00 PM Wednesday through Friday, and from 09:30 AM to 04:00 PM on Saturday.' },
    { q: 'Can international medical delegates request a Visa Support Letter?', a: 'Yes. Upon completing registration, you can request an official stamped Invitation Letter through the secretariat desk to support your visa application.' },
    { q: 'How can medical device or biotech organizations reserve a booth?', a: 'Use the Apply for Booth Space button in the Exhibitors Directory or contact secretariat@globalhealthsummit.org for custom clinical pavilion stands.' },
    { q: 'Are accessibility accommodations and live captioning provided?', a: 'Yes, all keynote auditoriums and workshop rooms feature step-free access, assistive listening, and real-time live captioning.' }
  ]
};

// =============================================================================
// PROPS INTERFACE
// =============================================================================
export interface ExhibitionTradeShowProps {
  site?: any;
  isLivePreview?: boolean;
  initialView?: string;
}

export const ExhibitionTradeShow: React.FC<ExhibitionTradeShowProps> = ({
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
  const merged = mergeTemplateConfig(DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG, theme, customConfig);
  const conf: any = {
    ...merged,
    expoName: site.name || customConfig.eventName || customConfig.expoName || event.title || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoName,
    heroHeading: theme.heroTitle || customConfig.heroTitle || site.name || customConfig.eventName || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoName,
    expoSubtitle: theme.heroSubtitle || customConfig.expoSubtitle || event.tagline || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoSubtitle,
    heroCtaText: theme.heroCtaText || customConfig.heroCtaText || 'Claim Free Visitor Pass',
    heroBg: customConfig.images?.heroBg || theme.heroBannerUrl || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroBg,
    aboutExpo: customConfig.images?.introImg || customConfig.images?.heroSecondary || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.aboutExpo,
    aboutBadge: customConfig.aboutHeading || theme.aboutHeading || customConfig.aboutBadge || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.aboutBadge,
    aboutTitle: customConfig.aboutTitle || theme.aboutTitle || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.aboutTitle,
    aboutDescription: customConfig.aboutDescription || theme.aboutDescription || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.aboutDescription,
    aboutQuote: customConfig.aboutQuote || theme.aboutQuote || '',
    aboutQuoteAuthor: customConfig.aboutQuoteAuthor || theme.aboutQuoteAuthor || '',
    displayDates: customConfig.displayDates || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.displayDates,
    venue: event.venueName || customConfig.venue || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.venue,
    venueAddress: event.venueAddress || customConfig.venueAddress || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.venueAddress,
    primaryColor: theme.primaryColor || customConfig.primaryColor || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.primaryColor,
    secondaryColor: theme.secondaryColor || customConfig.secondaryColor || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.secondaryColor,
    contactEmail: customConfig.contactEmail || theme.contactEmail || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.contactEmail,
    contactPhone: customConfig.contactPhone || theme.contactPhone || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.contactPhone,
    contactHeading: customConfig.contactHeading || theme.contactHeading || 'Medical Conference Secretariat & CME Desk',
    contactSubheading: customConfig.contactSubheading || theme.contactSubheading || 'Have questions regarding CME accreditation, clinical abstract submissions, hospital group delegations, or MedTech exhibit booths? Contact our secretariat.',
    contactLocation: customConfig.contactLocation || theme.contactLocation || '',
    whyAttend: DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.whyAttend.map((card: any, idx: number) => ({
      ...card,
      title: customConfig[`feat${idx + 1}Title`] || theme[`feat${idx + 1}Title`] || card.title,
      desc: customConfig[`feat${idx + 1}Desc`] || theme[`feat${idx + 1}Desc`] || card.desc,
    })),
  };

  // State Management
  const [currentView, setCurrentView] = useState<string>(initialView);
  const [selectedExhibitor, setSelectedExhibitor] = useState<any>(null);
  const [selectedBooth, setSelectedBooth] = useState<any>(null);
  const [activeDay, setActiveDay] = useState<string>('day1');

  const defaultExpoDays = [
    { key: 'day1', id: 'day1', label: 'Day 1: Opening & Keynotes', date: 'Day 1', desc: 'Opening' },
    { key: 'day2', id: 'day2', label: 'Day 2: Live Tech Demos', date: 'Day 2', desc: 'Demos' },
    { key: 'day3', id: 'day3', label: 'Day 3: B2B Matchmaking', date: 'Day 3', desc: 'B2B' },
    { key: 'day4', id: 'day4', label: 'Day 4: Open Public Expo', date: 'Day 4', desc: 'Public' },
  ];
  const { dayTabs: scheduleDayTabs, scheduleMap: dynamicScheduleMap } = buildDynamicSchedule(
    site,
    conf.schedule || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.schedule,
    defaultExpoDays
  );
  const resolvedDay = dynamicScheduleMap[activeDay] ? activeDay : (scheduleDayTabs[0]?.key || 'day1');
  const currentSchedule = dynamicScheduleMap[resolvedDay] || [];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [exhibitorFilter, setExhibitorFilter] = useState('All');
  const [exhibitorSearch, setExhibitorSearch] = useState('');
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(0);

  // Registration Modal State
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>('Visitor Trade Pass');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regJobTitle, setRegJobTitle] = useState('');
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

  // Public Exhibitor Booth Application State
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyCompany, setApplyCompany] = useState('');
  const [applyRepName, setApplyRepName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [applyCategory, setApplyCategory] = useState('Robotics');
  const [applyCountry, setApplyCountry] = useState('United States');
  const [applyWebsite, setApplyWebsite] = useState('');
  const [applyBoothPref, setApplyBoothPref] = useState('Standard Pavilion Stand');
  const [applyDescription, setApplyDescription] = useState('');
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  // Live Countdown timer state (targets saved event.startAt)
  const timeLeft = useEventCountdown(event.startAt || conf.eventDate, event.endAt);

  // Smooth scroll handler
  const navigateTo = (view: string, hashId?: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (hashId && view === 'home') {
      setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // Open Registration Modal
  const openRegistration = (tierName: string = 'Visitor Trade Pass') => {
    setSelectedTier(tierName);
    setTicketSuccess(null);
    setRegModalOpen(true);
  };

  const registrationLocked = isSiteRegistrationLocked(isLivePreview, site);

  // Handle Registration Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registrationLocked) return;
    if (!regName || !regEmail) {
      alert('Please fill in your name and corporate email address.');
      return;
    }
    setSubmitting(true);
    try {
      const slug = site.slug || 'exhibition-trade-show';
      const matchedTier = (site.ticketTiers || []).find(
        (t: any) => t.name?.toUpperCase() === selectedTier.toUpperCase() || t.id === selectedTier
      );
      if (matchedTier) {
        const payRes = await api.post(`/sites/${slug}/pay/initiate`, {
          attendeeName: regName,
          attendeeEmail: regEmail,
          attendeeOrg: regCompany || 'Trade Organization',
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
        attendeeOrg: regCompany || 'Trade Organization',
        ticketType: selectedTier.toUpperCase().includes('VIP') ? 'VIP' : selectedTier.toUpperCase().includes('DELEGATE') ? 'BUSINESS' : 'STANDARD',
        quantity: ticketQuantity
      });
      setTicketSuccess(res.data?.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Contact Submit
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
      const targetSlug = site?.slug || 'exhibition-trade-show';
      const res = await api.post(`/sites/${targetSlug}/contact`, {
        firstName: contactFirstName.trim(),
        lastName: contactLastName.trim(),
        phone: contactPhoneInput.trim(),
        email: contactEmail.trim(),
        subject: contactSubject.trim(),
        message: contactMessage.trim()
      });
      setContactStatus(res.data?.message || 'Thank you for reaching out. An Exhibition Liaison Officer will respond within 4 business hours.');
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

  // Handle Newsletter Submit
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus('Please enter a valid business email.');
      return;
    }
    setNewsletterLoading(true);
    setNewsletterStatus(null);
    try {
      const targetSlug = site?.slug || 'exhibition-trade-show';
      const res = await api.post(`/sites/${targetSlug}/newsletter`, {
        email: newsletterEmail
      });
      setNewsletterStatus(res.data?.message || 'Subscribed! You will receive trade updates and buyer catalogs.');
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterStatus(err.response?.data?.message || 'Subscription failed. Please check your email.');
    } finally {
      setNewsletterLoading(false);
      setTimeout(() => setNewsletterStatus(null), 6000);
    }
  };

  // Handle Public Exhibitor Application
  const handleApplyExhibitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyCompany || !applyRepName || !applyEmail) {
      setApplyError('Please fill in required company and contact information.');
      return;
    }
    setApplyLoading(true);
    setApplyError(null);
    try {
      const targetSlug = site?.slug || 'exhibition-trade-show';
      const res = await api.post(`/sites/${targetSlug}/exhibitors/apply`, {
        companyName: applyCompany,
        name: applyRepName,
        email: applyEmail,
        phone: applyPhone,
        category: applyCategory,
        country: applyCountry,
        websiteUrl: applyWebsite,
        boothPreference: applyBoothPref,
        description: applyDescription,
      });
      setApplySuccess(res.data?.message || 'Booth application submitted successfully! Our team will contact you.');
      setApplyCompany('');
      setApplyRepName('');
      setApplyEmail('');
      setApplyPhone('');
      setApplyDescription('');
      setTimeout(() => {
        setApplySuccess(null);
        setApplyModalOpen(false);
      }, 4000);
    } catch (err: any) {
      setApplyError(err.response?.data?.message || 'Failed to submit exhibitor application. Please try again.');
    } finally {
      setApplyLoading(false);
    }
  };

  // Merge live dynamic exhibitors with default showcase catalog
  const liveExhibitors = (site?.exhibitors && site.exhibitors.length > 0)
    ? site.exhibitors.map((ex: any) => ({
        id: ex.id,
        name: ex.companyName || ex.name,
        booth: ex.boothNumber || 'Pavilion Stand',
        hall: ex.hall || 'Main Trade Pavilion',
        category: ex.category || 'General',
        logoText: (ex.companyName || ex.name || 'EXPO').substring(0, 5).toUpperCase(),
        badge: ex.status === 'APPROVED' ? 'Verified Exhibitor' : ex.status,
        country: ex.country || 'Global',
        description: ex.description || 'Exhibiting international trade innovations and solutions.',
        website: ex.websiteUrl || '#',
        repName: ex.name,
        repRole: 'Authorized Representative',
        repAvatar: ex.logoUrl || '/templates/exhibition/images/rep-1.jpg',
        products: ex.products
          ? (typeof ex.products === 'string' ? ex.products.split(',').map((p: string) => p.trim()) : ex.products)
          : ['Industrial Solutions Showcase']
      }))
    : conf.exhibitors;

  // Filter exhibitors
  const filteredExhibitors = (liveExhibitors || []).filter((ex: any) => {
    const matchesCategory = exhibitorFilter === 'All' || ex.category === exhibitorFilter;
    const matchesSearch = !exhibitorSearch ||
      ex.name.toLowerCase().includes(exhibitorSearch.toLowerCase()) ||
      ex.booth.toLowerCase().includes(exhibitorSearch.toLowerCase()) ||
      ex.description.toLowerCase().includes(exhibitorSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Gallery items
  const galleryItems = [
    { src: customConfig.images?.gallery1 || conf.gallery1 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery1, caption: 'Main Trade Hall A - Opening Day Rush', tag: 'Expo Halls' },
    { src: customConfig.images?.gallery2 || conf.gallery2 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery2, caption: 'Precision Automation Booth Demonstrations', tag: 'Booths' },
    { src: customConfig.images?.gallery3 || conf.gallery3 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery3, caption: 'Executive B2B Buyer Matchmaking Lounge', tag: 'Networking' },
    { src: customConfig.images?.gallery4 || conf.gallery4 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery4, caption: 'Next-Gen Robotics Showcase on Display', tag: 'Products' },
    { src: customConfig.images?.gallery5 || conf.gallery5 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery5, caption: 'Plenary Keynote Session on Global Tariffs', tag: 'Expo Halls' },
    { src: customConfig.images?.gallery6 || conf.gallery6 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery6, caption: 'Bilateral Supplier Contract Negotiations', tag: 'Networking' }
  ];

  return (
    <div className="curevo-root min-h-screen overflow-x-clip bg-[#f4fff5] text-[#26332d] font-sans selection:bg-[#85fa6d] selection:text-[#26332d]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=Playfair+Display:ital,wght@0,500;1,400;1,600&display=swap');
        .curevo-root {
          font-family: 'Open Sans', system-ui, -apple-system, sans-serif;
          scroll-behavior: smooth;
        }
        .curevo-serif {
          font-family: 'Playfair Display', Georgia, serif;
        }
      `}</style>

      {/* ========================================================= */}
      {/* 2. FLOATING CUREVO PILL NAVBAR                            */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 bg-gradient-to-b from-[#26332d]/95 via-[#26332d]/80 to-transparent pointer-events-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] rounded-full bg-[#26332d]/90 backdrop-blur-xl border border-[#85fa6d]/20 shadow-xl shadow-[#26332d]/15 flex items-center justify-between pointer-events-auto">
          {/* Logo */}
          <div
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={conf.expoName} className="h-9 max-w-[140px] object-contain rounded-lg" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#85fa6d] flex items-center justify-center text-[#26332d] shadow-md shadow-[#85fa6d]/25 group-hover:scale-105 transition-transform shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
            )}
            <div>
              <div className="font-bold text-sm sm:text-base tracking-tight text-white leading-tight group-hover:text-[#85fa6d] transition-colors">
                {conf.expoName}
              </div>
              <div className="text-[10px] uppercase font-semibold tracking-widest text-[#daffd3]/75">
                Healthcare &amp; Medical
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold tracking-wide text-[#daffd3]/85">
            <button
              onClick={() => navigateTo('home')}
              className={`px-3 py-1.5 rounded-full transition-colors ${currentView === 'home' ? 'bg-[#daffd3]/15 text-[#85fa6d]' : 'hover:text-white'}`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('home', 'about')}
              className="px-3 py-1.5 rounded-full transition-colors hover:text-white"
            >
              About Us
            </button>
            <button
              onClick={() => navigateTo('home', 'schedule')}
              className="px-3 py-1.5 rounded-full transition-colors hover:text-white"
            >
              Schedules
            </button>
            <button
              onClick={() => navigateTo('home', 'speakers')}
              className="px-3 py-1.5 rounded-full transition-colors hover:text-white"
            >
              Speaker
            </button>
            <button
              onClick={() => navigateTo('home', 'contact')}
              className="px-3 py-1.5 rounded-full transition-colors hover:text-white"
            >
              Contact
            </button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-[#85fa6d] hover:underline transition-colors">
              Find My Ticket
            </Link>
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => openRegistration('Clinician & Delegate Pass')}
              className="hidden sm:inline-flex items-center justify-center gap-2.5 pl-5 pr-2 py-1.5 rounded-full bg-[#85fa6d] hover:bg-[#9eff88] text-[#26332d] text-xs font-bold tracking-wide shadow-md shadow-[#85fa6d]/20 active:scale-95 transition-all"
            >
              <span>Register Now</span>
              <span className="w-7 h-7 rounded-full bg-[#26332d] text-white flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[#daffd3] hover:bg-white/10 transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 max-w-7xl mx-auto rounded-3xl bg-[#26332d] border border-[#85fa6d]/20 px-6 py-5 space-y-3 text-xs font-semibold tracking-wide text-[#daffd3] shadow-2xl pointer-events-auto">
            <button onClick={() => navigateTo('home')} className="block w-full text-left py-1.5 hover:text-[#85fa6d]">Home</button>
            <button onClick={() => navigateTo('home', 'about')} className="block w-full text-left py-1.5 hover:text-[#85fa6d]">About Us</button>
            <button onClick={() => navigateTo('home', 'schedule')} className="block w-full text-left py-1.5 hover:text-[#85fa6d]">Schedules</button>
            <button onClick={() => navigateTo('home', 'speakers')} className="block w-full text-left py-1.5 hover:text-[#85fa6d]">Speaker</button>
            <button onClick={() => navigateTo('home', 'contact')} className="block w-full text-left py-1.5 hover:text-[#85fa6d]">Contact</button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} onClick={() => setMobileMenuOpen(false)} className="block w-full text-left py-1.5 text-[#85fa6d]">Find My Ticket</Link>
            <div className="pt-2">
              <button
                onClick={() => { setMobileMenuOpen(false); openRegistration('Clinician & Delegate Pass'); }}
                className="w-full py-3 rounded-full bg-[#85fa6d] text-[#26332d] text-center font-bold tracking-wide shadow-md"
              >
                Register Now
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* RENDER CURRENT VIEW                                       */}
      {/* ========================================================= */}
      {currentView === 'home' && (
        <main>
          {/* 3. HERO SECTION (CUREVO FOREST GREEN + LIME ACCENTS) */}
          <section className="relative min-h-[660px] lg:min-h-[740px] flex items-center justify-center bg-[#26332d] overflow-hidden text-white -mt-20 pt-24 pb-16">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105 opacity-35"
              style={{
                backgroundImage: `url(${conf.heroBg || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroBg})`
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#26332d]/85 via-[#26332d]/70 to-[#26332d]" />

            {/* Soft mint/lime radial glow */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#85fa6d]/12 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#daffd3]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-14 text-center space-y-7">
              {/* Title */}
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-[64px] font-bold tracking-tight text-white leading-[1.08] break-words">
                {conf.heroHeading.includes('&') ? (
                  <>
                    {conf.heroHeading.split('&')[0]} &amp;{' '}
                    <span className="curevo-serif italic font-normal text-[#85fa6d]">
                      {conf.heroHeading.split('&')[1]}
                    </span>
                  </>
                ) : (
                  conf.heroHeading
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base lg:text-lg text-[#daffd3]/80 max-w-2xl mx-auto font-normal leading-relaxed">
                {conf.expoSubtitle}
              </p>

              {/* Event Metadata Pills */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1 text-xs font-medium text-[#daffd3]">
                <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#daffd3]/8 backdrop-blur-sm border border-[#85fa6d]/20">
                  <Calendar className="w-4 h-4 text-[#85fa6d]" />
                  <span>{conf.displayDates}</span>
                </span>
                <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#daffd3]/8 backdrop-blur-sm border border-[#85fa6d]/20">
                  <MapPin className="w-4 h-4 text-[#85fa6d]" />
                  <span>{conf.venue}</span>
                </span>
                <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#daffd3]/8 backdrop-blur-sm border border-[#85fa6d]/20">
                  <Users className="w-4 h-4 text-[#85fa6d]" />
                  <span>18,000+ Clinicians &amp; Researchers</span>
                </span>
              </div>

              {/* Countdown Timer */}
              {timeLeft.status === 'LIVE' ? null : timeLeft.status === 'ENDED' ? (
                <div className="pt-2 flex justify-center">
                  <div className="px-6 py-3 rounded-full bg-[#daffd3]/10 backdrop-blur-md border border-[#85fa6d]/20 text-[#daffd3] font-bold text-sm sm:text-base uppercase tracking-widest shadow-lg">
                    Congress Has Concluded
                  </div>
                </div>
              ) : (
              <div className="pt-2 flex items-center justify-center gap-3 sm:gap-5 text-white">
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-[#daffd3]/8 backdrop-blur-md border border-[#85fa6d]/20 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.days}</div>
                  <div className="text-[10px] text-[#85fa6d] font-semibold uppercase tracking-wider mt-0.5">Days</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-[#daffd3]/8 backdrop-blur-md border border-[#85fa6d]/20 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.hours}</div>
                  <div className="text-[10px] text-[#85fa6d] font-semibold uppercase tracking-wider mt-0.5">Hours</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-[#daffd3]/8 backdrop-blur-md border border-[#85fa6d]/20 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{timeLeft.minutes}</div>
                  <div className="text-[10px] text-[#85fa6d] font-semibold uppercase tracking-wider mt-0.5">Mins</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-[#daffd3]/8 backdrop-blur-md border border-[#85fa6d]/20 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-bold text-[#85fa6d]">{String(timeLeft.seconds).padStart(2, '0')}</div>
                  <div className="text-[10px] text-[#85fa6d] font-semibold uppercase tracking-wider mt-0.5">Secs</div>
                </div>
              </div>
              )}

              {/* CTAs */}
              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => openRegistration('Clinician & Delegate Pass')}
                  className="pl-7 pr-2.5 py-2.5 rounded-full bg-[#85fa6d] hover:bg-[#9eff88] text-[#26332d] text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#85fa6d]/25 active:scale-95 transition-all flex items-center gap-3"
                >
                  <span>Register For Delegate Pass</span>
                  <span className="w-8 h-8 rounded-full bg-[#26332d] text-white flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </button>
                <button
                  onClick={() => navigateTo('home', 'schedule')}
                  className="px-7 py-3.5 rounded-full bg-[#daffd3]/10 hover:bg-[#daffd3]/20 text-[#daffd3] text-xs font-bold uppercase tracking-wider border border-[#85fa6d]/25 backdrop-blur-md transition-all flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-[#85fa6d]" />
                  <span>View Clinical Schedule</span>
                </button>
              </div>
            </div>
          </section>

          {/* 4. ABOUT EXHIBITION SECTION */}
          {/* 4. ABOUT SECTION */}
          <section id="about" className="py-20 lg:py-28 bg-[#f4fff5] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Images Collage */}
                <CurevoReveal className="lg:col-span-6 relative">
                  <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#d6e5d4]">
                    <img
                      src={conf.aboutExpo || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.aboutExpo}
                      alt="Medical Conference Auditorium"
                      className="w-full h-[420px] object-cover"
                    />
                  </div>
                  {/* Floating Stat Card */}
                  <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-[#26332d] text-white p-5 rounded-2xl shadow-xl border border-[#85fa6d]/25 max-w-[240px]">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#85fa6d] text-[#26332d] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-[#daffd3]">28.5 CME</div>
                        <div className="text-[11px] text-[#daffd3]/80 font-medium leading-tight">ACCME Accredited Credits Available</div>
                      </div>
                    </div>
                  </div>
                </CurevoReveal>

                {/* Text Content */}
                <CurevoReveal delayMs={120} className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ebf9e8] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                    <Building2 className="w-3.5 h-3.5 text-[#26332d]" />
                    <span>{conf.aboutBadge}</span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#26332d] tracking-tight leading-tight">
                    {conf.aboutTitle}
                  </h2>

                  <p className="text-[#5e7659] text-sm sm:text-base leading-relaxed">
                    {conf.aboutDescription}
                  </p>

                  {conf.aboutQuote && (
                    <div className="p-4 rounded-2xl bg-[#ebf9e8] border-l-4 border-[#85fa6d] shadow-sm space-y-1.5">
                      <p className="italic text-sm text-[#26332d] leading-relaxed">{conf.aboutQuote}</p>
                      {conf.aboutQuoteAuthor && (
                        <div className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">
                          {conf.aboutQuoteAuthor}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-3 pt-2">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#85fa6d] text-[#26332d] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#26332d]">{conf.aboutCheck1}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#85fa6d] text-[#26332d] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#26332d]">{conf.aboutCheck2}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-[#85fa6d] text-[#26332d] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#26332d]">{conf.aboutCheck3}</span>
                    </div>
                  </div>

                  {/* 4 Statistics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#d6e5d4]">
                    <div>
                      <div className="text-2xl sm:text-3xl font-bold text-[#26332d]">{conf.stat1Val}</div>
                      <div className="text-[11px] text-[#5e7659] font-semibold uppercase mt-0.5">{conf.stat1Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-bold text-[#5e7659]">{conf.stat2Val}</div>
                      <div className="text-[11px] text-[#5e7659] font-semibold uppercase mt-0.5">{conf.stat2Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-bold text-[#26332d]">{conf.stat3Val}</div>
                      <div className="text-[11px] text-[#5e7659] font-semibold uppercase mt-0.5">{conf.stat3Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-bold text-[#5e7659]">{conf.stat4Val}</div>
                      <div className="text-[11px] text-[#5e7659] font-semibold uppercase mt-0.5">{conf.stat4Label}</div>
                    </div>
                  </div>
                </CurevoReveal>
              </div>
            </div>
          </section>

          {/* 6. WHY ATTEND SECTION (DARK FOREST GREEN BAND) */}
          <section className="py-20 lg:py-28 bg-[#26332d] text-white border-b border-[#85fa6d]/15">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <CurevoReveal className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#daffd3]/10 border border-[#85fa6d]/25 text-[11px] font-bold text-[#85fa6d] uppercase tracking-wider">
                  <span>CLINICAL &amp; SCIENTIFIC VALUE</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#daffd3] tracking-tight">
                  Why Healthcare Leaders Attend
                </h2>
                <p className="text-[#daffd3]/75 text-sm">
                  Designed for physicians, hospital executives, clinical researchers, and MedTech pioneers advancing patient care.
                </p>
              </CurevoReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(conf.whyAttend || []).map((card: any, idx: number) => (
                  <CurevoReveal key={card.num} delayMs={idx * 60}>
                    <div
                      className="h-full p-7 rounded-2xl bg-[#daffd3]/5 border border-[#85fa6d]/15 hover:border-[#85fa6d]/40 transition-all space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-[#85fa6d] text-[#26332d] flex items-center justify-center font-bold text-sm">
                          {card.num}
                        </div>
                        <Briefcase className="w-5 h-5 text-[#85fa6d]/70" />
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        {card.title}
                      </h3>
                      <p className="text-xs text-[#daffd3]/75 leading-relaxed font-normal">
                        {card.desc}
                      </p>
                    </div>
                  </CurevoReveal>
                ))}
              </div>
            </div>
          </section>

          {/* 7. KEYNOTE & CLINICAL SPEAKERS SECTION */}
          <section id="speakers" className="py-20 lg:py-28 bg-[#f4fff5] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <CurevoReveal className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ebf9e8] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                    <span>FACULTY &amp; KEYNOTE SPEAKERS</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight">
                    Distinguished <span className="curevo-serif italic font-normal text-[#5e7659]">Clinical</span> Speakers
                  </h2>
                  <p className="text-[#5e7659] text-sm">
                    Learn from chief medical officers, surgical robotics pioneers, and precision medicine researchers leading global healthcare.
                  </p>
                </CurevoReveal>
                <div>
                  <button
                    onClick={() => openRegistration('Clinician & Delegate Pass')}
                    className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#26332d] hover:bg-[#5e7659] text-white text-xs font-bold transition"
                  >
                    <span>Reserve Keynote Seat</span>
                    <span className="w-7 h-7 rounded-full bg-[#85fa6d] text-[#26332d] flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(conf.speakers || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.speakers).map((spk: any, idx: number) => {
                  const featureKey = `feature${idx + 1}`;
                  const speakerImg = customConfig.images?.[featureKey] || spk.avatar || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.rep1;
                  return (
                    <CurevoReveal key={spk.id || idx} delayMs={idx * 70}>
                      <div className="h-full rounded-3xl bg-white border border-[#d6e5d4] overflow-hidden shadow-sm hover:shadow-xl hover:border-[#85fa6d] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                        <div>
                          <div className="relative h-60 bg-[#ebf9e8] overflow-hidden">
                            <img
                              src={speakerImg}
                              alt={spk.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 left-3">
                              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#26332d]/90 text-[#85fa6d] backdrop-blur-sm">
                                {spk.specialty}
                              </span>
                            </div>
                          </div>
                          <div className="p-5 space-y-2">
                            <h3 className="text-base font-bold text-[#26332d] leading-snug">
                              {spk.name}
                            </h3>
                            <div className="text-xs font-semibold text-[#5e7659]">
                              {spk.role}
                            </div>
                            <div className="text-[11px] text-[#5e7659]/80 font-medium">
                              {spk.institution}
                            </div>
                            {spk.topic && (
                              <p className="text-xs text-[#26332d]/80 pt-2 border-t border-[#d6e5d4]/70 leading-relaxed">
                                {spk.topic}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="px-5 pb-5">
                          <button
                            onClick={() => navigateTo('home', 'schedule')}
                            className="w-full py-2.5 rounded-full bg-[#ebf9e8] hover:bg-[#85fa6d] text-[#26332d] text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                          >
                            <span>View Session</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </CurevoReveal>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 8. EVENT SCHEDULE TABS */}
          <section id="schedule" className="py-20 lg:py-28 bg-[#ebf9e8] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <CurevoReveal className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#f4fff5] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                  <span>SCIENTIFIC PROGRAM &amp; CME SESSIONS</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight">
                  Multi-Day Clinical Schedule
                </h2>
                <p className="text-[#5e7659] text-sm">
                  Plan your attendance across accredited CME keynotes, surgical demonstrations, and clinical research symposia.
                </p>
              </CurevoReveal>

              {/* Day Tabs */}
              <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10">
                {scheduleDayTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveDay(tab.key)}
                    className={`px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${resolvedDay === tab.key ? 'bg-[#26332d] text-[#85fa6d] shadow-md' : 'bg-[#f4fff5] border border-[#d6e5d4] text-[#26332d] hover:bg-white'}`}
                  >
                    {tab.label}{tab.date && tab.date !== tab.label ? ` • ${tab.date}` : ''}
                  </button>
                ))}
              </div>

              {/* Schedule Timeline Cards */}
              <div className="max-w-4xl mx-auto space-y-4">
                {currentSchedule.map((session: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-[#f4fff5] border border-[#d6e5d4] shadow-sm hover:shadow-md hover:border-[#85fa6d] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 md:max-w-xl">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5e7659]">
                        <span className="font-bold text-[#26332d] bg-[#85fa6d]/40 px-2.5 py-0.5 rounded-full">
                          {session.time}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#5e7659]" />
                          <span>{session.room}</span>
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-[#26332d] leading-snug">
                        {session.title}
                      </h4>
                      <p className="text-xs text-[#5e7659] font-medium">
                        Presenter: <span className="text-[#26332d] font-semibold">{session.speaker}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#ebf9e8] border border-[#d6e5d4] text-[#26332d]">
                        {session.type}
                      </span>
                      <button
                        onClick={() => openRegistration('Clinician & Delegate Pass')}
                        className="px-4 py-2 rounded-full bg-[#26332d] hover:bg-[#85fa6d] hover:text-[#26332d] text-white text-xs font-bold transition-colors"
                      >
                        Reserve Seat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 10. REGISTRATION & PRICING PACKAGES */}
          <section id="pricing" className="py-20 lg:py-28 bg-[#ebf9e8] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <CurevoReveal className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#f4fff5] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                  <span>CONGRESS CREDENTIALS &amp; CME PASSES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight">
                  Delegate &amp; CME Registration Packages
                </h2>
                <p className="text-[#5e7659] text-sm">
                  Register for clinical symposium credentials, ACCME-accredited workshop passes, and MedTech leadership access.
                </p>
              </CurevoReveal>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
                {(conf.tickets || []).map((pkg: any, idx: number) => (
                  <CurevoReveal key={pkg.id} delayMs={idx * 80}>
                    <div
                      className={`h-full rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 relative ${
                        pkg.popular
                          ? 'bg-[#26332d] text-white border-2 border-[#85fa6d] shadow-2xl lg:scale-105 z-10'
                          : 'bg-[#f4fff5] text-[#26332d] border border-[#d6e5d4] shadow-lg hover:shadow-xl'
                      }`}
                    >
                      {pkg.popular && (
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#85fa6d] text-[#26332d] text-[10px] font-bold uppercase tracking-widest shadow-md">
                          {pkg.badge}
                        </div>
                      )}

                      <div className="space-y-5">
                        <div>
                          <h3 className={`text-xl font-bold ${pkg.popular ? 'text-[#daffd3]' : 'text-[#26332d]'}`}>{pkg.name}</h3>
                          <p className={`text-xs mt-1 leading-relaxed ${pkg.popular ? 'text-[#daffd3]/75' : 'text-[#5e7659]'}`}>{pkg.description}</p>
                        </div>

                        <div className="py-2">
                          <div className={`text-4xl sm:text-5xl font-bold ${pkg.popular ? 'text-white' : 'text-[#26332d]'}`}>{pkg.price}</div>
                          <div className={`text-[11px] font-semibold uppercase tracking-wider mt-1 ${pkg.popular ? 'text-[#85fa6d]' : 'text-[#5e7659]'}`}>{pkg.period}</div>
                        </div>

                        <div className={`space-y-3 pt-3 border-t ${pkg.popular ? 'border-[#daffd3]/15' : 'border-[#d6e5d4]'}`}>
                          {pkg.features.map((feat: string, fIdx: number) => (
                            <div key={fIdx} className={`flex items-start gap-2.5 text-xs ${pkg.popular ? 'text-[#daffd3]/90' : 'text-[#26332d]'}`}>
                              <Check className={`w-4 h-4 mt-0.5 shrink-0 stroke-[2.5] ${pkg.popular ? 'text-[#85fa6d]' : 'text-[#5e7659]'}`} />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-8">
                        <button
                          onClick={() => openRegistration(pkg.name)}
                          className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 ${
                            pkg.popular
                              ? 'bg-[#85fa6d] hover:bg-[#9eff88] text-[#26332d]'
                              : 'bg-[#26332d] hover:bg-[#5e7659] text-white'
                          }`}
                        >
                          {pkg.cta}
                        </button>
                      </div>
                    </div>
                  </CurevoReveal>
                ))}
              </div>
            </div>
          </section>

          {/* 11. SPONSORS & PARTNERS */}
          <section className="py-16 bg-[#f4fff5] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center space-y-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#5e7659]">
                {conf.sponsorsTagline}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
                {(conf.sponsors || []).map((sp: any, i: number) => (
                  <div key={i} className="p-5 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] hover:border-[#85fa6d] transition-colors text-center">
                    <div className="font-mono font-bold text-[#26332d] text-sm tracking-wider">{sp.logoText}</div>
                    <div className="text-[9px] uppercase font-bold text-[#5e7659] mt-0.5">{sp.tier}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 12. CONFERENCE GALLERY */}
          <section id="gallery" className="py-20 lg:py-28 bg-[#ebf9e8] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <CurevoReveal className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#f4fff5] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                  <span>CLINICAL PHOTO ARCHIVE</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight">
                  Medical Congress Visuals
                </h2>
                <p className="text-[#5e7659] text-sm">
                  Highlights from live MedTech demonstrations, keynote plenaries, and global clinical workshops.
                </p>
              </CurevoReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleryItems.map((item, idx) => (
                  <CurevoReveal key={idx} delayMs={idx * 60}>
                    <div
                      onClick={() => setLightboxIndex(idx)}
                      className="relative rounded-2xl overflow-hidden shadow-md group cursor-pointer bg-[#26332d] h-64 border border-[#d6e5d4]"
                    >
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#26332d]/90 via-[#26332d]/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#85fa6d] text-[#26332d]">
                          {item.tag}
                        </span>
                        <p className="text-xs font-bold mt-1.5 text-[#daffd3]">{item.caption}</p>
                      </div>
                    </div>
                  </CurevoReveal>
                ))}
              </div>
            </div>
          </section>

          {/* 13. FAQ SECTION */}
          <section id="faq" className="py-20 lg:py-28 bg-[#f4fff5] border-b border-[#d6e5d4]">
            <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-12">
              <CurevoReveal className="text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ebf9e8] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                  <span>CLINICAL &amp; CME INQUIRIES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight">
                  Frequently Asked Questions
                </h2>
                <p className="text-[#5e7659] text-sm">
                  Essential congress guidelines for physicians, CME attendees, medical exhibitors, and international delegates.
                </p>
              </CurevoReveal>

              <div className="space-y-3">
                {(conf.faqs || []).map((faq: any, idx: number) => {
                  const isOpen = activeFaqIndex === idx;
                  return (
                    <div key={idx} className="rounded-2xl bg-white border border-[#d6e5d4] shadow-sm overflow-hidden">
                      <button
                        onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 text-left font-bold text-[#26332d] flex items-center justify-between text-sm sm:text-base hover:text-[#5e7659] transition-colors"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-[#5e7659] transition-transform ${isOpen ? 'rotate-180 text-[#26332d]' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#5e7659] leading-relaxed border-t border-[#d6e5d4]/60 bg-[#f4fff5]/50">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 14. CONTACT SECTION */}
          <section id="contact" className="py-20 lg:py-28 bg-[#ebf9e8] border-b border-[#d6e5d4]">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Contact Info Column */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#f4fff5] border border-[#d6e5d4] text-[11px] font-bold text-[#5e7659] uppercase tracking-wider">
                    <span>SECRETARIAT DESK</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#26332d] tracking-tight leading-tight">
                    {conf.contactHeading}
                  </h2>
                  <p className="text-[#5e7659] text-sm leading-relaxed">
                    {conf.contactSubheading}
                  </p>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#f4fff5] border border-[#d6e5d4]">
                      <MapPin className="w-5 h-5 text-[#26332d] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#26332d]">Congress Venue Address</div>
                        <div className="text-xs text-[#5e7659]">{conf.contactLocation || conf.venueAddress}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#f4fff5] border border-[#d6e5d4]">
                      <Mail className="w-5 h-5 text-[#26332d] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#26332d]">CME &amp; Secretariat Email</div>
                        <div className="text-xs text-[#5e7659]">{conf.contactEmail}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#f4fff5] border border-[#d6e5d4]">
                      <Phone className="w-5 h-5 text-[#26332d] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#26332d]">Direct Telephone Desk</div>
                        <div className="text-xs text-[#5e7659]">{conf.contactPhone}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Column */}
                <div className="lg:col-span-7 bg-[#f4fff5] p-8 sm:p-10 rounded-3xl border border-[#d6e5d4] shadow-xl space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-[#26332d]">Send Secretariat an Inquiry</h3>
                    <p className="text-xs text-[#5e7659] mt-1">We respond to accredited clinician, abstract, and MedTech inquiries within 4 business hours.</p>
                  </div>

                  {contactStatus && (
                    <div className="p-4 rounded-xl bg-[#ebf9e8] border border-[#85fa6d] text-[#26332d] text-xs font-semibold">
                      {contactStatus}
                    </div>
                  )}

                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">First Name *</label>
                        <input
                          type="text"
                          required
                          value={contactFirstName}
                          onChange={e => setContactFirstName(e.target.value)}
                          placeholder="First Name"
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">Last Name</label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={e => setContactLastName(e.target.value)}
                          placeholder="Last Name"
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={contactPhoneInput}
                          onChange={e => setContactPhoneInput(e.target.value)}
                          placeholder="+1 (617) 555-0192"
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={e => setContactEmail(e.target.value)}
                          placeholder="clinician@hospital.org"
                          className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">Subject</label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={e => setContactSubject(e.target.value)}
                        placeholder="e.g. CME Accreditation, Abstract Submission, or MedTech Booth"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#26332d] uppercase mb-1.5">Message</label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={e => setContactMessage(e.target.value)}
                        placeholder="Detail your inquiry regarding CME credits, clinical workshops, or delegation passes..."
                        className="w-full px-4 py-3 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] focus:ring-2 focus:ring-[#85fa6d] outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="w-full py-3.5 rounded-full bg-[#26332d] hover:bg-[#5e7659] text-[#85fa6d] text-xs font-bold uppercase tracking-wider shadow-md transition-all active:scale-95 disabled:opacity-50"
                    >
                      {contactLoading ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ========================================================= */}
      {/* INNER PAGES (When currentView !== 'home')                 */}
      {/* ========================================================= */}
      {currentView === 'about' && (
        <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">About the Congress</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Advancing Precision Medicine &amp; Care</h1>
            <p className="text-[#5e7659] text-base leading-relaxed">
              {conf.aboutDescription}
            </p>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl h-[420px] border border-[#d6e5d4]">
            <img src={conf.aboutExpo || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.aboutExpo} alt="Medical Congress Hall" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] space-y-2">
              <div className="text-3xl font-bold text-[#26332d]">{conf.stat1Val}</div>
              <div className="font-bold text-[#26332d] text-sm">{conf.stat1Label}</div>
              <p className="text-xs text-[#5e7659]">Accredited plenary halls, live surgical theaters, and clinical simulation labs.</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] space-y-2">
              <div className="text-3xl font-bold text-[#26332d]">{conf.stat2Val}</div>
              <div className="font-bold text-[#26332d] text-sm">{conf.stat2Label}</div>
              <p className="text-xs text-[#5e7659]">Verified medical device innovators, clinical AI platforms, and life sciences leaders.</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] space-y-2">
              <div className="text-3xl font-bold text-[#26332d]">{conf.stat3Val}</div>
              <div className="font-bold text-[#26332d] text-sm">{conf.stat3Label}</div>
              <p className="text-xs text-[#5e7659]">International clinical delegations, academic medical centers, and research institutes.</p>
            </div>
          </div>
        </div>
      )}

      {currentView === 'exhibitors' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">MedTech &amp; Pharma Directory</span>
              <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Medical Exhibitor Directory</h1>
              <p className="text-[#5e7659] text-sm max-w-2xl">Search all participating healthcare organizations by clinical specialty, pavilion booth, or keyword.</p>
            </div>
            <button
              onClick={() => setApplyModalOpen(true)}
              className="px-6 py-3 rounded-full bg-[#85fa6d] hover:bg-[#9eff88] text-[#26332d] font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition shrink-0"
            >
              Apply for Pavilion Booth
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#ebf9e8] p-4 rounded-2xl border border-[#d6e5d4]">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-[#5e7659] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search organization, booth ID or solution..."
                value={exhibitorSearch}
                onChange={e => setExhibitorSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6e5d4] text-xs bg-white text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
              {['All', 'Surgical AI', 'Digital Health', 'MedTech', 'Genomics', 'Cardiology', 'Pharma'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setExhibitorFilter(cat)}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${exhibitorFilter === cat ? 'bg-[#26332d] text-[#85fa6d] shadow-sm' : 'bg-white border border-[#d6e5d4] text-[#26332d] hover:bg-[#f4fff5]'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Exhibitor Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExhibitors.map((ex: any) => (
              <div
                key={ex.id}
                className="p-6 rounded-2xl bg-white border border-[#d6e5d4] shadow-sm hover:shadow-xl hover:border-[#85fa6d] transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-[#ebf9e8] border border-[#d6e5d4] text-[#26332d]">{ex.booth}</span>
                    <span className="text-xs font-semibold text-[#5e7659]">{ex.country}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#26332d]">{ex.name}</h3>
                  <p className="text-xs text-[#5e7659] line-clamp-3 leading-relaxed">{ex.description}</p>
                </div>
                <div className="pt-5 mt-5 border-t border-[#d6e5d4] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={ex.repAvatar} alt={ex.repName} className="w-7 h-7 rounded-full object-cover border border-[#d6e5d4]" />
                    <span className="text-[11px] font-bold text-[#26332d]">{ex.repName}</span>
                  </div>
                  <button
                    onClick={() => setSelectedExhibitor(ex)}
                    className="text-xs font-bold text-[#26332d] hover:text-[#5e7659] flex items-center gap-1"
                  >
                    <span>View Profile</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'schedule' && (
        <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3 text-center max-w-xl mx-auto">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Scientific &amp; CME Timetable</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Clinical Schedule</h1>
            <p className="text-[#5e7659] text-sm">Full chronological agenda of CME keynotes, surgical simulations, and clinical roundtables.</p>
          </div>
          {/* Day Tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {scheduleDayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveDay(tab.key)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase ${resolvedDay === tab.key ? 'bg-[#26332d] text-[#85fa6d]' : 'bg-[#ebf9e8] border border-[#d6e5d4] text-[#26332d] hover:bg-white'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="space-y-4">
            {currentSchedule.map((s: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-[#d6e5d4] shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="text-xs font-bold text-[#5e7659]">{s.time} • {s.room}</div>
                  <h4 className="text-base font-bold text-[#26332d] mt-1">{s.title}</h4>
                  <div className="text-xs text-[#5e7659] mt-0.5">Presenter: {s.speaker}</div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ebf9e8] border border-[#d6e5d4] text-[#26332d] shrink-0">{s.type}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'floorplan' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Pavilion Architecture</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Medical Pavilion Floor Plan</h1>
            <p className="text-[#5e7659] text-sm max-w-2xl">{conf.venue} layout with live pavilion occupancy map.</p>
          </div>
          {/* Re-render interactive floor plan */}
          <div className="p-8 rounded-3xl bg-[#26332d] text-white shadow-2xl border border-[#85fa6d]/20">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {(conf.floorPlanBooths || []).map((b: any) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBooth(b)}
                  className="p-3.5 rounded-xl border border-[#daffd3]/20 bg-[#daffd3]/5 cursor-pointer hover:border-[#85fa6d] transition"
                >
                  <div className="font-mono text-xs font-bold text-[#85fa6d]">{b.id}</div>
                  <div className="text-xs font-bold truncate mt-1 text-white">{b.name}</div>
                  <div className="text-[10px] text-[#daffd3]/70">{b.sqMeters}m² • {b.status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentView === 'pricing' && (
        <div className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">CME &amp; Delegate Credentials</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Registration &amp; Passes</h1>
            <p className="text-[#5e7659] text-sm">Select your medical congress credential package.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {(conf.tickets || []).map((pkg: any) => (
              <div key={pkg.id} className="p-8 rounded-3xl bg-white border border-[#d6e5d4] shadow-lg flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-[#26332d]">{pkg.name}</h3>
                  <div className="text-4xl font-bold text-[#26332d]">{pkg.price}</div>
                  <p className="text-xs text-[#5e7659]">{pkg.description}</p>
                  <div className="space-y-2 pt-4 border-t border-[#d6e5d4]">
                    {pkg.features.map((f: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-[#26332d]">
                        <Check className="w-3.5 h-3.5 text-[#5e7659] shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => openRegistration(pkg.name)}
                  className="w-full mt-6 py-3 rounded-full bg-[#26332d] text-[#85fa6d] text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#5e7659] hover:text-white transition"
                >
                  {pkg.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'sponsors' && (
        <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-8 space-y-10 text-center">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Medical Partnerships</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Sponsors &amp; Partners</h1>
            <p className="text-[#5e7659] text-sm max-w-xl mx-auto">Healthcare institutions and MedTech innovators supporting the congress.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6">
            {(conf.sponsors || []).map((sp: any, i: number) => (
              <div key={i} className="p-8 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] text-center space-y-2">
                <div className="text-lg font-bold font-mono text-[#26332d]">{sp.logoText}</div>
                <div className="text-xs font-bold text-[#5e7659] uppercase">{sp.tier}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'gallery' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Visual Highlights</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Congress Gallery</h1>
            <p className="text-[#5e7659] text-sm">Browse high-resolution photographs from clinical workshops and plenary halls.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxIndex(idx)}
                className="h-64 rounded-2xl overflow-hidden cursor-pointer shadow-md border border-[#d6e5d4] relative group"
              >
                <img src={item.src} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-[#26332d]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#daffd3] text-xs font-bold">
                  <span>Click to Expand</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'faq' && (
        <div className="py-16 sm:py-24 max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="space-y-3 text-center">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Frequently Asked Questions</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Congress FAQ</h1>
          </div>
          <div className="space-y-3">
            {(conf.faqs || []).map((faq: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-[#d6e5d4] shadow-sm space-y-2">
                <h3 className="font-bold text-[#26332d] text-base">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-[#5e7659] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'contact' && (
        <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">Secretariat Desk</span>
            <h1 className="text-3xl sm:text-5xl font-bold text-[#26332d]">Connect with Medical Secretariat</h1>
            <p className="text-[#5e7659] text-sm">{conf.venueAddress} • {conf.contactPhone} • {conf.contactEmail}</p>
          </div>
          <div className="p-8 rounded-3xl bg-[#ebf9e8] border border-[#d6e5d4]">
            <form onSubmit={handleContactSubmit} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-[#26332d]">Full Name</label>
                <input required type="text" className="w-full p-3 rounded-xl border border-[#d6e5d4] text-xs bg-white text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-[#26332d]">Institutional Email</label>
                <input required type="email" className="w-full p-3 rounded-xl border border-[#d6e5d4] text-xs bg-white text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1 text-[#26332d]">Message</label>
                <textarea required rows={4} className="w-full p-3 rounded-xl border border-[#d6e5d4] text-xs bg-white text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]" />
              </div>
              <button type="submit" className="px-8 py-3 rounded-full bg-[#26332d] hover:bg-[#5e7659] text-[#85fa6d] hover:text-white text-xs font-bold uppercase tracking-wider shadow-md transition">
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}

      {currentView === 'coming-soon' && (
        <div className="py-28 max-w-3xl mx-auto px-4 text-center space-y-6">
          <span className="text-xs font-bold text-[#5e7659] uppercase tracking-widest">Next Congress Notice</span>
          <h1 className="text-4xl sm:text-6xl font-bold text-[#26332d]">2027 Abstract &amp; Booth Reservations</h1>
          <p className="text-[#5e7659] text-sm">Priority clinical abstract submissions and MedTech pavilion bookings open following the closing plenary.</p>
          <button onClick={() => navigateTo('home')} className="px-6 py-2.5 rounded-full bg-[#26332d] text-[#85fa6d] text-xs font-bold uppercase">
            Return to Current Congress
          </button>
        </div>
      )}

      {currentView === '404' && (
        <div className="py-28 max-w-xl mx-auto px-4 text-center space-y-5">
          <div className="text-6xl font-bold text-[#26332d]">404</div>
          <h2 className="text-2xl font-bold text-[#26332d]">Page Not Found</h2>
          <p className="text-xs text-[#5e7659]">The clinical track or directory page you requested could not be located.</p>
          <button onClick={() => navigateTo('home')} className="px-6 py-2.5 rounded-full bg-[#26332d] text-[#85fa6d] text-xs font-bold uppercase">
            Return Home
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 17. FOOTER (CUREVO FOREST GREEN)                          */}
      {/* ========================================================= */}
      <footer className="bg-[#26332d] text-[#daffd3]/85 pt-16 pb-12 border-t border-[#85fa6d]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Col 1: Brand */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={conf.expoName} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#85fa6d] flex items-center justify-center text-[#26332d] shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                )}
                <span className="font-bold text-lg text-white tracking-tight">{conf.expoName}</span>
              </div>
              <p className="text-xs text-[#daffd3]/70 leading-relaxed max-w-sm">
                Uniting physicians, clinical researchers, hospital executives, and MedTech innovators to accelerate precision care and medical discovery.
              </p>
              <div className="text-xs text-[#daffd3]/75 space-y-1">
                <div>Venue: <span className="text-white font-semibold">{conf.venue}</span></div>
                <div>Dates: <span className="text-white font-semibold">{conf.displayDates}</span></div>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-[#85fa6d] uppercase tracking-wider">Navigation</div>
              <ul className="space-y-2 text-[#daffd3]/75">
                <li><button onClick={() => navigateTo('home')} className="hover:text-[#85fa6d]">Home</button></li>
                <li><button onClick={() => navigateTo('about')} className="hover:text-[#85fa6d]">About Congress</button></li>
                <li><button onClick={() => navigateTo('exhibitors')} className="hover:text-[#85fa6d]">Medical Exhibitors</button></li>
                <li><button onClick={() => navigateTo('schedule')} className="hover:text-[#85fa6d]">Scientific Schedule</button></li>
                <li><button onClick={() => navigateTo('floorplan')} className="hover:text-[#85fa6d]">Pavilion Floor Plan</button></li>
              </ul>
            </div>

            {/* Col 3: Resources */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-[#85fa6d] uppercase tracking-wider">Delegate Resources</div>
              <ul className="space-y-2 text-[#daffd3]/75">
                <li><button onClick={() => navigateTo('pricing')} className="hover:text-[#85fa6d]">CME &amp; Delegate Passes</button></li>
                <li><button onClick={() => navigateTo('sponsors')} className="hover:text-[#85fa6d]">Sponsors &amp; Partners</button></li>
                <li><button onClick={() => navigateTo('gallery')} className="hover:text-[#85fa6d]">Congress Gallery</button></li>
                <li><button onClick={() => navigateTo('faq')} className="hover:text-[#85fa6d]">CME FAQ</button></li>
                <li><button onClick={() => navigateTo('contact')} className="hover:text-[#85fa6d]">Venue &amp; Contact</button></li>
              </ul>
            </div>

            {/* Col 4: Newsletter */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-[#85fa6d] uppercase tracking-wider">Medical Dispatch</div>
              <p className="text-[11px] text-[#daffd3]/70">Receive clinical keynote updates, CME announcements, and abstract deadlines.</p>
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Institutional Email"
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  className="px-3 py-2 rounded-full bg-[#daffd3]/10 border border-[#85fa6d]/25 text-white placeholder-[#daffd3]/50 text-xs outline-none flex-1"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="px-4 py-2 rounded-full bg-[#85fa6d] text-[#26332d] font-bold hover:bg-[#9eff88] transition disabled:opacity-50"
                >
                  {newsletterLoading ? '...' : 'Join'}
                </button>
              </form>
              {newsletterStatus && <span className="text-[10px] text-[#85fa6d] block">{newsletterStatus}</span>}
            </div>
          </div>

          <div className="pt-8 border-t border-[#daffd3]/15 flex flex-col sm:flex-row items-center justify-between text-xs text-[#daffd3]/60 gap-4">
            <div>&copy; 2026 Confera Inc. All rights reserved. Healthcare &amp; Medical Conference Template.</div>
            <div className="flex gap-4">
              <a href="#" className="hover:text-[#85fa6d]">Privacy Policy</a>
              <a href="#" className="hover:text-[#85fa6d]">CME Accreditation</a>
              <a href="#" className="hover:text-[#85fa6d]">Delegate Guidelines</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* MODAL: EXHIBITOR DETAILS & BOOTH LOCATION                  */}
      {/* ========================================================= */}
      {selectedExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332d]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#f4fff5] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-[#d6e5d4] max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedExhibitor(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#ebf9e8] text-[#5e7659] transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#26332d] text-[#85fa6d]">
                  {selectedExhibitor.booth}
                </span>
                <span className="text-xs font-bold text-[#5e7659]">{selectedExhibitor.hall}</span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-[#26332d]">{selectedExhibitor.name}</h3>
                <div className="text-xs text-[#5e7659] font-medium mt-0.5">{selectedExhibitor.country} • {selectedExhibitor.category}</div>
              </div>

              <p className="text-xs sm:text-sm text-[#5e7659] leading-relaxed">
                {selectedExhibitor.description}
              </p>

              <div className="p-4 rounded-2xl bg-[#ebf9e8] border border-[#d6e5d4] space-y-2">
                <div className="text-xs font-bold uppercase text-[#26332d]">Featured Clinical Solutions</div>
                <div className="flex flex-wrap gap-2">
                  {selectedExhibitor.products?.map((p: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-white border border-[#d6e5d4] font-semibold text-[#26332d]">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <img src={selectedExhibitor.repAvatar} alt={selectedExhibitor.repName} className="w-12 h-12 rounded-full object-cover border-2 border-[#85fa6d]" />
                <div>
                  <div className="font-bold text-[#26332d] text-xs sm:text-sm">{selectedExhibitor.repName}</div>
                  <div className="text-[11px] text-[#5e7659]">{selectedExhibitor.repRole}</div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => {
                    setSelectedExhibitor(null);
                    openRegistration('Clinician & Delegate Pass');
                  }}
                  className="flex-1 py-3 rounded-full bg-[#26332d] text-[#85fa6d] text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#5e7659] hover:text-white transition"
                >
                  Book Pavilion Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: REGISTRATION & DIGITAL BADGE ISSUANCE              */}
      {/* ========================================================= */}
      {regModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332d]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#f4fff5] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-[#d6e5d4] max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => { setRegModalOpen(false); setTicketSuccess(null); }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#ebf9e8] text-[#5e7659] transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!ticketSuccess ? (
              registrationLocked ? (
                <RegistrationLockedNotice onClose={() => setRegModalOpen(false)} />
              ) : (
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase text-[#5e7659] tracking-wider">DELEGATE CREDENTIAL REGISTRATION</div>
                  <h3 className="text-2xl font-bold text-[#26332d] mt-1">{selectedTier}</h3>
                  <p className="text-xs text-[#5e7659] mt-0.5">Please provide your clinical or institutional details to generate an encrypted QR pass.</p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#26332d] uppercase mb-1">Full Delegate Name *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="e.g. Dr. Elena Vance"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#26332d] uppercase mb-1">Institutional Email Address *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="e.g. e.vance@hospital.org"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#26332d] uppercase mb-1">Hospital / Organization</label>
                      <input
                        type="text"
                        value={regCompany}
                        onChange={e => setRegCompany(e.target.value)}
                        placeholder="e.g. Mass General"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#26332d] uppercase mb-1">Clinical Role / Title</label>
                      <input
                        type="text"
                        value={regJobTitle}
                        onChange={e => setRegJobTitle(e.target.value)}
                        placeholder="e.g. Chief of Cardiology"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#d6e5d4] text-xs text-[#26332d] outline-none focus:ring-2 focus:ring-[#85fa6d]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-4 py-3.5 rounded-full bg-[#26332d] hover:bg-[#5e7659] text-[#85fa6d] hover:text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? 'Generating Official QR Pass...' : 'Confirm Registration & Issue Pass'}
                  </button>
                </form>
              </div>
              )
            ) : (
              /* Digital Pass Result Card */
              (() => {
                const passData: TicketPassData = {
                  ticketCode: ticketSuccess.ticketCode,
                  ticketType: ticketSuccess.ticketType || 'STANDARD',
                  attendeeName: ticketSuccess.attendeeName,
                  attendeeEmail: ticketSuccess.attendeeEmail,
                  attendeeOrg: ticketSuccess.attendeeOrg,
                  status: ticketSuccess.status || 'CONFIRMED',
                  conferenceName: conf.expoName,
                  eventTitle: conf.expoName,
                  logoUrl: theme.logoUrl,
                  dateStr: ticketSuccess.date || conf.displayDates,
                  timeStr: '09:00 AM – 06:00 PM',
                  venueStr: ticketSuccess.venue || conf.venue,
                };
                return (
                  <div className="space-y-4 text-center">
                    <PrintableTicketContainer ticket={passData} />
                    <div className="w-12 h-12 rounded-full bg-[#85fa6d]/30 text-[#26332d] flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#26332d]">Delegate Credential Confirmed</h3>
                      <p className="text-xs text-[#5e7659] mt-1">
                        Download, save, or print your official congress pass. Retrieve anytime at{' '}
                        <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-[#26332d] font-bold underline">
                          Find My Pass
                        </Link>.
                      </p>
                    </div>
                    <TicketPassCard ref={ticketCardRef} ticket={passData} />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <TicketActionButtons ticket={passData} cardRef={ticketCardRef} compact />
                      <button
                        onClick={() => { setRegModalOpen(false); setTicketSuccess(null); }}
                        className="px-5 py-2 rounded-full bg-[#26332d] text-[#85fa6d] text-xs font-bold uppercase tracking-wider hover:bg-[#5e7659] hover:text-white"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: GALLERY LIGHTBOX                                   */}
      {/* ========================================================= */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
          <button
            onClick={() => setLightboxIndex((lightboxIndex - 1 + galleryItems.length) % galleryItems.length)}
            className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="max-w-4xl max-h-[85vh] text-center space-y-3">
            <img
              src={galleryItems[lightboxIndex]?.src}
              alt={galleryItems[lightboxIndex]?.caption}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain mx-auto shadow-2xl"
            />
            <p className="text-sm font-bold text-slate-200">{galleryItems[lightboxIndex]?.caption}</p>
          </div>
          <button
            onClick={() => setLightboxIndex((lightboxIndex + 1) % galleryItems.length)}
            className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: APPLY FOR EXHIBITOR BOOTH SPACE                    */}
      {/* ========================================================= */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#26332d]/75 backdrop-blur-sm">
          <div className="bg-[#f4fff5] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#d6e5d4] relative max-h-[90vh] overflow-y-auto space-y-5">
            <button
              onClick={() => setApplyModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#ebf9e8] text-[#5e7659] transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold text-[#5e7659] uppercase tracking-wider">MedTech Exhibitor Registration</span>
              <h3 className="text-2xl font-bold text-[#26332d] mt-1">Apply for Pavilion Booth</h3>
              <p className="text-xs text-[#5e7659] mt-1">
                Submit your organization profile and pavilion preferences. Our Congress Secretariat will review your application.
              </p>
            </div>

            {applySuccess ? (
              <div className="p-4 rounded-2xl bg-[#ebf9e8] border border-[#85fa6d] text-[#26332d] text-sm font-semibold text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-[#5e7659] mx-auto" />
                <p>{applySuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleApplyExhibitor} className="space-y-3.5 text-xs">
                {applyError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold">
                    {applyError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Company / Brand Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Nexus Robotics"
                      value={applyCompany}
                      onChange={e => setApplyCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Representative Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={applyRepName}
                      onChange={e => setApplyRepName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Business Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="contact@company.com"
                      value={applyEmail}
                      onChange={e => setApplyEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+1 555-0199"
                      value={applyPhone}
                      onChange={e => setApplyPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#26332d] mb-1">Clinical / MedTech Sector</label>
                    <select
                      value={applyCategory}
                      onChange={e => setApplyCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e5d4] bg-white focus:ring-2 focus:ring-[#85fa6d] outline-none text-[#26332d]"
                    >
                      <option value="Surgical AI">Surgical AI &amp; Robotics</option>
                      <option value="Digital Health">Digital Health &amp; Telehealth</option>
                      <option value="MedTech">Medical Devices &amp; Diagnostics</option>
                      <option value="Genomics">Genomics &amp; Precision Medicine</option>
                      <option value="Cardiology">Cardiology &amp; Vascular Tech</option>
                      <option value="Pharma">Biopharma &amp; Clinical Trials</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#26332d] mb-1">Country</label>
                    <input
                      type="text"
                      placeholder="e.g. Switzerland, USA"
                      value={applyCountry}
                      onChange={e => setApplyCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e5d4] bg-white focus:ring-2 focus:ring-[#85fa6d] outline-none text-[#26332d]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#26332d] mb-1">Website URL</label>
                    <input
                      type="url"
                      placeholder="https://organization.org"
                      value={applyWebsite}
                      onChange={e => setApplyWebsite(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e5d4] bg-white focus:ring-2 focus:ring-[#85fa6d] outline-none text-[#26332d]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#26332d] mb-1">Pavilion Preference</label>
                    <input
                      type="text"
                      placeholder="e.g. Corner Pavilion 6x6m"
                      value={applyBoothPref}
                      onChange={e => setApplyBoothPref(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e5d4] bg-white focus:ring-2 focus:ring-[#85fa6d] outline-none text-[#26332d]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#26332d] mb-1">Clinical Showcase Description</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe the medical devices, therapies, or clinical platforms you plan to showcase..."
                    value={applyDescription}
                    onChange={e => setApplyDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e5d4] bg-white focus:ring-2 focus:ring-[#85fa6d] outline-none resize-none text-[#26332d]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={applyLoading}
                  className="w-full py-3.5 rounded-full bg-[#26332d] hover:bg-[#5e7659] text-[#85fa6d] hover:text-white font-bold uppercase tracking-wider shadow-md transition disabled:opacity-60"
                >
                  {applyLoading ? 'Submitting Application...' : 'Submit Pavilion Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
