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

// =============================================================================
// CENTRALIZED DEFAULT IMAGES FOR EXHIBITION & TRADE SHOW TEMPLATE
// =============================================================================
export const DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES = {
  heroBg: '/templates/exhibition/images/hero-hall.jpg',
  heroSecondary: '/templates/exhibition/images/banner-hall.jpg',
  ctaBanner: '/templates/exhibition/images/banner-hall.jpg',
  introImg: '/templates/exhibition/images/about-expo.jpg',
  aboutExpo: '/templates/exhibition/images/about-expo.jpg',
  boothDisplay: '/templates/exhibition/images/booth-display.jpg',
  networking: '/templates/exhibition/images/networking.jpg',
  productShowcase: '/templates/exhibition/images/product-showcase.jpg',
  bannerHall: '/templates/exhibition/images/banner-hall.jpg',
  techBooth: '/templates/exhibition/images/tech-booth.jpg',
  presentation: '/templates/exhibition/images/presentation.jpg',
  feature1: '/templates/exhibition/images/networking.jpg',
  feature2: '/templates/exhibition/images/product-showcase.jpg',
  feature3: '/templates/exhibition/images/tech-booth.jpg',
  feature4: '/templates/exhibition/images/presentation.jpg',
  gallery1: '/templates/exhibition/images/gallery-1.jpg',
  gallery2: '/templates/exhibition/images/gallery-2.jpg',
  gallery3: '/templates/exhibition/images/gallery-3.jpg',
  gallery4: '/templates/exhibition/images/gallery-4.jpg',
  gallery5: '/templates/exhibition/images/gallery-5.jpg',
  gallery6: '/templates/exhibition/images/gallery-6.jpg',
  news1: '/templates/exhibition/images/news-1.jpg',
  news2: '/templates/exhibition/images/news-2.jpg',
  news3: '/templates/exhibition/images/news-3.jpg',
  rep1: '/templates/exhibition/images/rep-1.jpg',
  rep2: '/templates/exhibition/images/rep-2.jpg',
  rep3: '/templates/exhibition/images/rep-3.jpg',
  rep4: '/templates/exhibition/images/rep-4.jpg',
};

// =============================================================================
// CENTRALIZED DEFAULT CONFIGURATION FOR EXHIBITION & TRADE SHOW TEMPLATE
// =============================================================================
export const DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG = {
  expoName: 'GLOBAL TRADE & INDUSTRIAL EXPO 2026',
  expoSubtitle: 'The Premier International Marketplace for Smart Technology, Industrial Automation & Global Sourcing',
  heroBadge: '40TH ANNUAL INTERNATIONAL TRADE SHOW',
  eventDate: '2026-11-18T09:00:00',
  displayDates: 'November 18 – 21, 2026',
  venue: 'McCormick Place Convention & Exhibition Center',
  venueAddress: '2301 S King Dr, Chicago, IL 60616, United States',
  contactEmail: 'exhibitors@globaltradeexpo.com',
  contactPhone: '+1 (312) 555-EXPO',
  primaryColor: '#FF6B00', // Vibrant Trade Orange
  secondaryColor: '#0f172a', // Deep Navy Charcoal
  accentColor: '#2563eb', // Royal Blue

  // About Section
  aboutBadge: 'THE WORLD IN ONE HALL',
  aboutTitle: 'Empowering Cross-Border Commerce & Industrial Breakthroughs',
  aboutDescription: 'The Global Trade & Industrial Expo convenes over 850 leading manufacturers, tech innovators, distributors, and institutional buyers across 4 premier exhibition halls spanning 85,000 square meters.',
  aboutCheck1: 'Over $1.4 Billion in bilateral commercial agreements negotiated on-site',
  aboutCheck2: 'Dedicated B2B procurement match-making salons & private deal lounges',
  aboutCheck3: 'Over 120 global product debuts, live robotics demonstrations & patent reveals',

  // Statistics
  stat1Val: '45,000+', stat1Label: 'Trade Buyers & Visitors',
  stat2Val: '850+', stat2Label: 'Global Exhibitors',
  stat3Val: '120+', stat3Label: 'Live Product Launches',
  stat4Val: '60+', stat4Label: 'Countries Represented',

  // Categories / Featured Showcases
  categories: [
    { id: 'cat-1', name: 'Smart Industrial Robotics', tag: 'Robotics', count: '142 Exhibitors', icon: 'Box' },
    { id: 'cat-2', name: 'Clean Energy & Green Tech', tag: 'CleanTech', count: '118 Exhibitors', icon: 'Sparkles' },
    { id: 'cat-3', name: 'Enterprise AI & Cloud Platforms', tag: 'Enterprise AI', count: '196 Exhibitors', icon: 'Layers' },
    { id: 'cat-4', name: 'Advanced Manufacturing & IoT', tag: 'IoT', count: '165 Exhibitors', icon: 'Grid' },
    { id: 'cat-5', name: 'Healthcare & MedTech Solutions', tag: 'MedTech', count: '124 Exhibitors', icon: 'ShieldCheck' },
    { id: 'cat-6', name: 'Global Logistics & Supply Chain', tag: 'SupplyChain', count: '105 Exhibitors', icon: 'TrendingUp' }
  ],

  // Why Attend Cards
  whyAttend: [
    { num: '01', title: 'High-Velocity B2B Matchmaking', desc: 'Pre-scheduled 1-on-1 bilateral buyer meetings matched by AI algorithms based on procurement mandates.', icon: 'Briefcase' },
    { num: '02', title: 'Live Product Unveilings', desc: 'Experience breakthrough commercial hardware, smart tooling, and automated software before market release.', icon: 'Zap' },
    { num: '03', title: 'Direct Factory & Sourcing Access', desc: 'Negotiate OEM/ODM volume pricing directly with tier-1 international manufacturing leadership.', icon: 'Building2' },
    { num: '04', title: 'Commercial Keynotes & Panels', desc: 'Hear geopolitical trade analysis, tariff updates, and supply chain forecast models from trade ministers.', icon: 'Compass' },
    { num: '05', title: 'Startup Innovation Pavilion', desc: 'Discover 80 venture-backed industrial tech startups pitching disruptive solutions to global distributors.', icon: 'Lightbulb' },
    { num: '06', title: 'Certified Industrial Workshops', desc: 'Attend accredited masterclasses on international customs compliance, CE/UL standards, and export logistics.', icon: 'Award' }
  ],

  // Exhibitor Directory
  exhibitors: [
    {
      id: 'ex-1',
      name: 'Apex Robotics Automation',
      booth: 'Booth A-102',
      hall: 'Hall A - Heavy Tech',
      category: 'Robotics',
      logoText: 'APEX',
      badge: 'Featured Exhibitor',
      country: 'Germany',
      description: 'Pioneering autonomous warehouse cobots, six-axis industrial arms, and automated optical inspection systems for high-throughput assembly lines.',
      website: 'https://apexrobotics.example.com',
      repName: 'Heinrich Becker',
      repRole: 'Head of International Sales',
      repAvatar: '/templates/exhibition/images/rep-1.jpg',
      products: ['Titan-6 Articulated Arm', 'ApexFleet AGV System', 'VisionPro Sensor Suite']
    },
    {
      id: 'ex-2',
      name: 'TerraGreen Energy Systems',
      booth: 'Booth B-204',
      hall: 'Hall B - CleanTech',
      category: 'CleanTech',
      logoText: 'TERRA',
      badge: 'Sponsor',
      country: 'Sweden',
      description: 'Industrial megawatt energy storage arrays, smart grid inverters, and hydrogen fuel cell modules designed for continuous factory power resilience.',
      website: 'https://terragreen.example.com',
      repName: 'Astrid Lindqvist',
      repRole: 'VP of Commercial Strategy',
      repAvatar: '/templates/exhibition/images/rep-2.jpg',
      products: ['TerraBlock 5MWh Battery', 'HydroPower Cell-X', 'GridSync Smart Switch']
    },
    {
      id: 'ex-3',
      name: 'OmniCloud Cognitive Systems',
      booth: 'Booth B-110',
      hall: 'Hall B - Enterprise AI',
      category: 'Enterprise AI',
      logoText: 'OMNI',
      badge: 'Featured Exhibitor',
      country: 'United States',
      description: 'Autonomous edge computer vision, predictive equipment maintenance algorithms, and supply chain inventory forecasting platforms.',
      website: 'https://omnicloud.example.com',
      repName: 'Marcus Vance',
      repRole: 'Chief Product Officer',
      repAvatar: '/templates/exhibition/images/rep-3.jpg',
      products: ['OmniInsight Predictive Engine', 'EdgeVision Industrial Hub', 'OmniChain Optimizer']
    },
    {
      id: 'ex-4',
      name: 'SensoriX Industrial IoT',
      booth: 'Booth A-118',
      hall: 'Hall A - Heavy Tech',
      category: 'IoT',
      logoText: 'SENSORIX',
      badge: 'Verified Buyer',
      country: 'Japan',
      description: 'Ultra-low-power vibration, thermal, and acoustic sensors engineered for harsh chemical and automotive plant monitoring.',
      website: 'https://sensorix.example.com',
      repName: 'Kenji Takahashi',
      repRole: 'Director of Global Accounts',
      repAvatar: '/templates/exhibition/images/rep-4.jpg',
      products: ['SensorX Pro Acoustic Node', 'VibeCheck Wireless Unit', 'ThermalGuard 4K']
    },
    {
      id: 'ex-5',
      name: 'BioPulse Medical Technologies',
      booth: 'Booth C-302',
      hall: 'Hall C - Innovation Hub',
      category: 'MedTech',
      logoText: 'BIOPULSE',
      badge: 'New Innovator',
      country: 'Switzerland',
      description: 'Precision automated diagnostic analyzers and robotic surgical positioning suites certified for hospital networks worldwide.',
      website: 'https://biopulse.example.com',
      repName: 'Dr. Clara Monnet',
      repRole: 'Director of Clinical Partnerships',
      repAvatar: '/templates/exhibition/images/rep-1.jpg',
      products: ['BioScan 300 Analyzer', 'PrecisionArm Surgical Stand', 'PulseTelemetry Hub']
    },
    {
      id: 'ex-6',
      name: 'GlobalRoute Freight & Sourcing',
      booth: 'Booth A-125',
      hall: 'Hall A - Heavy Tech',
      category: 'SupplyChain',
      logoText: 'GLOBALROUTE',
      badge: 'Logistics Partner',
      country: 'Singapore',
      description: 'End-to-end multimodal container forwarding, expedited bonded warehousing, and digital customs clearance automation.',
      website: 'https://globalroute.example.com',
      repName: 'Derrick Wong',
      repRole: 'Commercial Managing Director',
      repAvatar: '/templates/exhibition/images/rep-3.jpg',
      products: ['RouteX Ocean Express', 'ClearPass Customs AI', 'TempShield Cold Chain']
    }
  ],

  // Interactive Multi-Day Schedule
  schedule: {
    day1: [
      { time: '08:30 AM - 09:30 AM', title: 'Official Ribbon-Cutting Ceremony & VIP Buyer Breakfast', speaker: 'Trade Commissioner & Expo Directors', room: 'Grand Foyer & Hall A', type: 'Ceremony' },
      { time: '09:45 AM - 11:15 AM', title: 'Keynote: Global Supply Chain Resilience & Modernization 2026', speaker: 'Dr. Katherine Miller (Global Trade Council)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '11:30 AM - 01:00 PM', title: 'Product Showcase: Next-Gen Autonomous Robotics on Stage', speaker: 'Apex Robotics Technical Team', room: 'Innovation Stage 1', type: 'Product Demo' },
      { time: '02:00 PM - 03:30 PM', title: 'B2B Sourcing Summit: Connecting Western Buyers with Asian Suppliers', speaker: 'International Chamber of Commerce', room: 'Procurement Salon B', type: 'Matchmaking' },
      { time: '04:00 PM - 05:30 PM', title: 'Panel: Clean Energy Standards & Industrial Decarbonization Mandates', speaker: 'TerraGreen Energy Panelists', room: 'Hall 2 Stage', type: 'Panel' }
    ],
    day2: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Enterprise Generative AI Transforming Industrial Shop Floors', speaker: 'Marcus Vance (OmniCloud)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Live Demonstration: High-Speed Precision Sensors & IoT Arrays', speaker: 'SensoriX Engineering Lab', room: 'Innovation Stage 1', type: 'Product Demo' },
      { time: '01:30 PM - 03:00 PM', title: 'Workshop: Customs Tariffs & Trade Compliance in North America & Europe', speaker: 'Global Customs Advisory Group', room: 'Executive Seminar Room', type: 'Workshop' },
      { time: '03:30 PM - 05:00 PM', title: 'Pitch Session: Top 15 Seed-Stage Industrial Tech Innovators', speaker: 'Venture Capital Jury & Founders', room: 'Startup Arena', type: 'Pitching' }
    ],
    day3: [
      { time: '09:00 AM - 10:30 AM', title: 'Keynote: Cross-Border Logistics Automation & Port Infrastructure', speaker: 'Derrick Wong (GlobalRoute)', room: 'Main Auditorium A', type: 'Keynote' },
      { time: '10:45 AM - 12:15 PM', title: 'Commercial Agreements Salon: Bilateral Trade Sourcing Consultations', speaker: 'Trade Delegations & Enterprise Buyers', room: 'Deal Lounge Hall A', type: 'Matchmaking' },
      { time: '02:00 PM - 03:30 PM', title: 'MedTech Innovation Roundtable: Digital Health Devices & Regulatory Paths', speaker: 'BioPulse Medical & Hospital Buyers', room: 'MedTech Pavilion', type: 'Roundtable' },
      { time: '06:00 PM - 09:00 PM', title: 'Annual Trade Expo Gala Dinner & Best-in-Show Awards', speaker: 'Expo Steering Committee', room: 'Grand Ballroom', type: 'Gala Dinner' }
    ],
    day4: [
      { time: '09:30 AM - 11:30 AM', title: 'Open Trade Floor & Public Sourcing Day', speaker: 'All Exhibitors', room: 'Halls A, B & C', type: 'Exhibition' },
      { time: '12:00 PM - 01:30 PM', title: 'Executive Debrief: 2026 Commercial Contracts Announcement & Press Briefing', speaker: 'Steering Committee', room: 'Press Conference Room', type: 'Press' },
      { time: '02:00 PM - 04:00 PM', title: 'Closing Exhibition Floor Hours & 2027 Advance Booth Reservations', speaker: 'Exhibition Management Office', room: 'Main Atrium', type: 'Networking' }
    ]
  },

  // Booth Floor Plan Layout
  floorPlanZones: [
    { zone: 'Hall A', name: 'Heavy Industrial & Robotics Zone', color: '#ea580c', totalBooths: 120, booked: 114 },
    { zone: 'Hall B', name: 'Enterprise AI & CleanTech Pavilion', color: '#2563eb', totalBooths: 160, booked: 152 },
    { zone: 'Hall C', name: 'Startup Alley & Innovation Hub', color: '#16a34a', totalBooths: 80, booked: 74 }
  ],

  // Representative Floor Plan Booths
  floorPlanBooths: [
    { id: 'A-101', name: 'KUKA Robotics GmbH', zone: 'Hall A', sqMeters: 72, status: 'Booked', rep: 'Hans Gruber', category: 'Robotics' },
    { id: 'A-102', name: 'Apex Robotics Automation', zone: 'Hall A', sqMeters: 96, status: 'Featured', rep: 'Heinrich Becker', category: 'Robotics' },
    { id: 'A-103', name: 'Fanuc Automation Japan', zone: 'Hall A', sqMeters: 64, status: 'Booked', rep: 'Sato Yamamoto', category: 'Robotics' },
    { id: 'A-104', name: 'Yaskawa Electric Corp', zone: 'Hall A', sqMeters: 54, status: 'Booked', rep: 'Koji Tanaka', category: 'Robotics' },
    { id: 'A-118', name: 'SensoriX Industrial IoT', zone: 'Hall A', sqMeters: 48, status: 'Featured', rep: 'Kenji Takahashi', category: 'IoT' },
    { id: 'A-125', name: 'GlobalRoute Freight & Sourcing', zone: 'Hall A', sqMeters: 60, status: 'Booked', rep: 'Derrick Wong', category: 'SupplyChain' },
    { id: 'B-201', name: 'Siemens Industrial Digital', zone: 'Hall B', sqMeters: 120, status: 'Booked', rep: 'Wolfgang Schmidt', category: 'Enterprise AI' },
    { id: 'B-204', name: 'TerraGreen Energy Systems', zone: 'Hall B', sqMeters: 80, status: 'Featured', rep: 'Astrid Lindqvist', category: 'CleanTech' },
    { id: 'B-110', name: 'OmniCloud Cognitive Systems', zone: 'Hall B', sqMeters: 72, status: 'Featured', rep: 'Marcus Vance', category: 'Enterprise AI' },
    { id: 'B-212', name: 'Schneider Electric Energy', zone: 'Hall B', sqMeters: 64, status: 'Booked', rep: 'Jean-Luc Moreau', category: 'CleanTech' },
    { id: 'C-301', name: 'NextGen Quantum Sensors', zone: 'Hall C', sqMeters: 36, status: 'Available', rep: 'Open for Booking', category: 'Innovation' },
    { id: 'C-302', name: 'BioPulse Medical Technologies', zone: 'Hall C', sqMeters: 54, status: 'Featured', rep: 'Dr. Clara Monnet', category: 'MedTech' }
  ],

  // Registration Packages
  tickets: [
    {
      id: 'pkg-1',
      name: 'Visitor Trade Pass',
      badge: 'POPULAR FOR BUYERS',
      price: '$0',
      period: 'Complimentary Pre-Registration',
      description: 'Ideal for trade professionals, procurement specialists, and engineers looking to explore exhibition halls and live showcases.',
      features: [
        'Full 4-day access to all 3 Exhibition Halls (A, B, C)',
        'Access to live product demonstration stages',
        'Official printed & digital Exhibition Catalog Directory',
        'Official mobile app for exhibitor booth navigation',
        'General admission to open panel discussions'
      ],
      cta: 'Claim Free Pass',
      popular: false,
      tierKey: 'STANDARD'
    },
    {
      id: 'pkg-2',
      name: 'Business Delegate Pass',
      badge: 'RECOMMENDED FOR EXECUTIVES',
      price: '$249',
      period: 'Early Bird Rate (Regular $399)',
      description: 'Designed for senior buyers, factory owners, and executives seeking access to high-impact keynotes and executive networking lounges.',
      features: [
        'Everything included in Visitor Trade Pass',
        'Reserved front-row seating at all 4 Keynote Sessions',
        'Unlimited access to Executive B2B Networking Lounge',
        'AI-driven 1-on-1 bilateral buyer matchmaking tool',
        'Complimentary gourmet lunch & barista coffee station',
        'Post-event downloadable presentation slides & whitepapers'
      ],
      cta: 'Register as Delegate',
      popular: true,
      tierKey: 'BUSINESS'
    },
    {
      id: 'pkg-3',
      name: 'VIP Buyer & Exhibitor Pass',
      badge: 'ALL-ACCESS PROCUREMENT',
      price: '$699',
      period: 'Limited to 250 Enterprise Delegates',
      description: 'Comprehensive VIP credential for procurement directors, institutional investors, and enterprise trade delegations.',
      features: [
        'All Business Delegate Pass privileges included',
        'Exclusive VIP Lounge with dedicated private meeting suites',
        'Invitation to Annual Gala Dinner & Trade Awards Reception',
        'Fast-track VIP registration check-in with expedited badge issuance',
        'Dedicated concierge for private boardroom reservations',
        'Complimentary McCormick Place on-site VIP valet parking'
      ],
      cta: 'Claim VIP Credential',
      popular: false,
      tierKey: 'VIP'
    }
  ],

  // Testimonials
  testimonials: [
    {
      name: 'Robert H. Langdon',
      role: 'Chief Procurement Officer',
      company: 'Nordic Industrial Alliance',
      text: 'The B2B matchmaking service was outstanding. In just three days on the exhibition floor, we finalized supplier contracts worth over $14M that previously would have taken six months of overseas travel.',
      avatar: '/templates/exhibition/images/rep-2.jpg'
    },
    {
      name: 'Elena Rostova',
      role: 'Managing Director of Operations',
      company: 'EuroMech Automations',
      text: 'Exhibiting here gave our new robotics line immediate global traction. We secured distributor agreements spanning 12 countries. The crowd quality is undeniably senior decision-makers.',
      avatar: '/templates/exhibition/images/rep-1.jpg'
    },
    {
      name: 'Victor K. Mensah',
      role: 'Trade Development Commissioner',
      company: 'African Industrial Chamber',
      text: 'A masterfully organized exposition. The floor plan logistics, speaker caliber, and high-energy bilateral lounges set the gold standard for international trade events.',
      avatar: '/templates/exhibition/images/rep-3.jpg'
    }
  ],

  // Sponsors / Partners
  sponsorsTagline: 'Supported by Leading Multinationals, Trade Associations & Financial Institutions',
  sponsors: [
    { name: 'Siemens Industrial', tier: 'Headline Sponsor', logoText: 'SIEMENS' },
    { name: 'ABB Automation', tier: 'Headline Sponsor', logoText: 'ABB' },
    { name: 'Schneider Electric', tier: 'Diamond Partner', logoText: 'SCHNEIDER' },
    { name: 'DHL Global Forwarding', tier: 'Official Logistics Partner', logoText: 'DHL EXPRESS' },
    { name: 'Mitsubishi Electric', tier: 'Technology Partner', logoText: 'MITSUBISHI' },
    { name: 'Bloomberg Trade', tier: 'Global Media Partner', logoText: 'BLOOMBERG' }
  ],

  // Latest News
  news: [
    {
      id: 'news-1',
      date: 'October 12, 2026',
      category: 'Exhibitor Spotlight',
      title: 'Record 850 Exhibitors Confirmed for 2026 Edition Across 4 Massive Halls',
      snippet: 'Exhibition organizers confirm full capacity across McCormick Place halls with over 120 groundbreaking commercial product unveilings scheduled.',
      author: 'Trade Press Bureau',
      img: '/templates/exhibition/images/news-1.jpg'
    },
    {
      id: 'news-2',
      date: 'September 28, 2026',
      category: 'Keynote Announcement',
      title: 'Global Trade Ministers & Industry Leaders Announced for Day 1 Opening Plenary',
      snippet: 'Keynote panels will address the future of cross-border customs integration, tariff transparency, and automated port logistics.',
      author: 'Steering Committee',
      img: '/templates/exhibition/images/news-2.jpg'
    },
    {
      id: 'news-3',
      date: 'September 15, 2026',
      category: 'Floor Plan Release',
      title: 'Interactive 3D Floor Plan Launched: Pre-Book Booth Demonstrations Online',
      snippet: 'Registered delegates can now reserve 1-on-1 appointments directly at exhibitor stands through the enhanced digital floor plan portal.',
      author: 'Technology Operations',
      img: '/templates/exhibition/images/news-3.jpg'
    }
  ],

  // FAQs
  faqs: [
    { q: 'Who is eligible to register for a Complimentary Visitor Trade Pass?', a: 'Trade professionals, buyers, engineers, factory managers, distributors, and accredited media can register for a complimentary trade badge prior to the cut-off date. General public admission is open exclusively on Day 4.' },
    { q: 'How does the B2B Matchmaking and Meeting Lounge operate?', a: 'Business and VIP delegates receive login credentials to our matchmaking portal 3 weeks before the expo. You can view registered buyer profiles and pre-schedule 30-minute meetings in our private networking lounges.' },
    { q: 'What are the official exhibition hall opening hours?', a: 'Halls A, B, and C are open daily from 09:00 AM to 06:00 PM Wednesday through Friday, and from 09:30 AM to 04:00 PM on Saturday for open public sourcing.' },
    { q: 'Can international trade delegates obtain an official Visa Support Letter?', a: 'Yes. Upon completing your registration, you can request an official stamped Invitation Letter directly through your registration dashboard to support your consular visa application.' },
    { q: 'How do exhibitors book and customize booth stands?', a: 'Exhibitors can select available booths from our interactive floor plan or contact the Exhibition Operations team at exhibitors@globaltradeexpo.com for custom pavilion configurations.' },
    { q: 'Are parking and transit services available at the venue?', a: 'Yes, McCormick Place features over 5,000 on-site parking spaces, dedicated taxi lines, and continuous complimentary shuttle buses running between official partner hotels.' }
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

  // Merge values with defaults
  const conf = {
    ...DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG,
    ...theme,
    ...customConfig,
    expoName: site.name || customConfig.eventName || customConfig.expoName || event.title || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoName,
    heroHeading: theme.heroTitle || customConfig.heroTitle || site.name || customConfig.eventName || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoName,
    expoSubtitle: theme.heroSubtitle || customConfig.expoSubtitle || event.tagline || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.expoSubtitle,
    displayDates: customConfig.displayDates || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.displayDates,
    venue: event.venueName || customConfig.venue || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.venue,
    venueAddress: event.venueAddress || customConfig.venueAddress || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.venueAddress,
    primaryColor: theme.primaryColor || customConfig.primaryColor || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.primaryColor,
    secondaryColor: theme.secondaryColor || customConfig.secondaryColor || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.secondaryColor,
    contactEmail: customConfig.contactEmail || theme.contactEmail || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.contactEmail,
    contactPhone: customConfig.contactPhone || theme.contactPhone || DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG.contactPhone,
    contactHeading: customConfig.contactHeading || theme.contactHeading || 'Exhibition Operations & Concierge',
    contactSubheading: customConfig.contactSubheading || theme.contactSubheading || 'Have questions regarding custom booth fabrication, electrical drops, B2B VIP matchmaker access, or visa support letters? Contact our operations bureau.',
    contactLocation: customConfig.contactLocation || theme.contactLocation || '',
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
  const headerRef = useRef<HTMLElement>(null);
  const ticketCardRef = useRef<HTMLDivElement>(null);
  const navbarVisible = useAutoHideNavbar(headerRef, { isMenuOpen: mobileMenuOpen });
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

  // Handle Registration Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    { src: conf.gallery1 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery1, caption: 'Main Trade Hall A - Opening Day Rush', tag: 'Expo Halls' },
    { src: conf.gallery2 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery2, caption: 'Precision Automation Booth Demonstrations', tag: 'Booths' },
    { src: conf.gallery3 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery3, caption: 'Executive B2B Buyer Matchmaking Lounge', tag: 'Networking' },
    { src: conf.gallery4 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery4, caption: 'Next-Gen Robotics Showcase on Display', tag: 'Products' },
    { src: conf.gallery5 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery5, caption: 'Plenary Keynote Session on Global Tariffs', tag: 'Expo Halls' },
    { src: conf.gallery6 || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery6, caption: 'Bilateral Supplier Contract Negotiations', tag: 'Networking' }
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-900 font-sans selection:bg-[#FF6B00] selection:text-white">
      {/* ========================================================= */}
      {/* 1. TOP BAR (Contact, Venue & Social Links)               */}
      {/* ========================================================= */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>{conf.displayDates}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span className="truncate max-w-[280px]">{conf.venue}</span>
            </span>
            <span className="hidden lg:flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>{conf.contactPhone}</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="hidden sm:inline text-slate-400">Hall Hours: 09:00 AM – 06:00 PM Daily</span>
            <span className="text-slate-600">|</span>
            <div className="flex items-center gap-2.5 text-slate-400">
              <a href="#" className="hover:text-[#FF6B00] transition">Twitter</a>
              <a href="#" className="hover:text-[#FF6B00] transition">LinkedIn</a>
              <a href="#" className="hover:text-[#FF6B00] transition">YouTube</a>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. NAVBAR (Logo, Navigation & Register Button)            */}
      {/* ========================================================= */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-transform duration-300 ease-in-out ${
          navbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt={conf.expoName} className="h-10 max-w-[140px] object-contain rounded-lg" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B00] to-[#ff8533] flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="font-black text-base sm:text-lg tracking-tight text-slate-900 leading-tight group-hover:text-[#FF6B00] transition-colors">
                {conf.expoName}
              </div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-slate-600">
                Trade &amp; Industry Show
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-7 text-xs font-bold uppercase tracking-wider text-slate-700">
            <button
              onClick={() => navigateTo('home')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'home' ? 'text-[#FF6B00]' : ''}`}
            >
              Home
            </button>
            <button
              onClick={() => navigateTo('about')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'about' ? 'text-[#FF6B00]' : ''}`}
            >
              About
            </button>
            <button
              onClick={() => navigateTo('exhibitors')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'exhibitors' ? 'text-[#FF6B00]' : ''}`}
            >
              Exhibitors
            </button>
            <button
              onClick={() => navigateTo('schedule')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'schedule' ? 'text-[#FF6B00]' : ''}`}
            >
              Schedule
            </button>
            <button
              onClick={() => navigateTo('floorplan')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'floorplan' ? 'text-[#FF6B00]' : ''}`}
            >
              Floor Plan
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'pricing' ? 'text-[#FF6B00]' : ''}`}
            >
              Tickets
            </button>
            <button
              onClick={() => navigateTo('contact')}
              className={`hover:text-[#FF6B00] transition-colors ${currentView === 'contact' ? 'text-[#FF6B00]' : ''}`}
            >
              Contact
            </button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-[#FF6B00] hover:opacity-80 transition-colors">
              Find My Ticket
            </Link>
          </nav>

          {/* CTA & Mobile Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => openRegistration('Visitor Trade Pass')}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#FF6B00] hover:bg-[#e05e00] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-orange-500/20 active:scale-95 transition-all"
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Register Now</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-6 py-5 space-y-3.5 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-xl">
            <button onClick={() => navigateTo('home')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Home</button>
            <button onClick={() => navigateTo('about')} className="block w-full text-left py-1 hover:text-[#FF6B00]">About</button>
            <button onClick={() => navigateTo('exhibitors')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Exhibitors Directory</button>
            <button onClick={() => navigateTo('schedule')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Event Schedule</button>
            <button onClick={() => navigateTo('floorplan')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Floor Plan</button>
            <button onClick={() => navigateTo('pricing')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Pricing &amp; Packages</button>
            <button onClick={() => navigateTo('sponsors')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Sponsors &amp; Partners</button>
            <button onClick={() => navigateTo('gallery')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Exhibition Gallery</button>
            <button onClick={() => navigateTo('faq')} className="block w-full text-left py-1 hover:text-[#FF6B00]">FAQ</button>
            <button onClick={() => navigateTo('contact')} className="block w-full text-left py-1 hover:text-[#FF6B00]">Contact Us</button>
            <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} onClick={() => setMobileMenuOpen(false)} className="block w-full text-left py-1 text-[#FF6B00] hover:opacity-80">Find My Ticket</Link>
            <div className="pt-2">
              <button
                onClick={() => { setMobileMenuOpen(false); openRegistration('Visitor Trade Pass'); }}
                className="w-full py-3 rounded-xl bg-[#FF6B00] text-white text-center font-bold uppercase tracking-wider shadow-md"
              >
                Register For Free Pass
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
          {/* 3. HERO SECTION */}
          <section className="relative min-h-[640px] lg:min-h-[720px] flex items-center justify-center bg-slate-950 overflow-hidden text-white">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
              style={{
                backgroundImage: `url(${conf.heroBg || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroBg})`,
                filter: 'brightness(0.38)'
              }}
            />
            {/* Elegant gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />

            {/* Orange flare glow */}
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#FF6B00]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-16 text-center space-y-7">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-orange-400 uppercase tracking-widest shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
                <span>{conf.heroBadge}</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white leading-[1.08] break-words">
                {conf.heroHeading.includes('&') ? (
                  <>
                    {conf.heroHeading.split('&')[0]} &amp; <span className="text-[#FF6B00]">{conf.heroHeading.split('&')[1]}</span>
                  </>
                ) : (
                  conf.heroHeading
                )}
              </h1>

              {/* Subtitle */}
              <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
                {conf.expoSubtitle}
              </p>

              {/* Event Metadata Cards */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-2 text-xs font-medium text-slate-300">
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                  <Calendar className="w-4 h-4 text-[#FF6B00]" />
                  <span>{conf.displayDates}</span>
                </span>
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                  <MapPin className="w-4 h-4 text-[#FF6B00]" />
                  <span>{conf.venue}</span>
                </span>
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
                  <Users className="w-4 h-4 text-[#FF6B00]" />
                  <span>45,000+ Trade Delegates</span>
                </span>
              </div>

              {/* Countdown Timer */}
              {timeLeft.status === 'LIVE' ? (
                <div className="pt-2 flex justify-center">
                  <div className="px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-emerald-400/40 text-emerald-300 font-black text-sm sm:text-base uppercase tracking-widest inline-flex items-center gap-2 shadow-lg">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Event Is Live</span>
                  </div>
                </div>
              ) : timeLeft.status === 'ENDED' ? (
                <div className="pt-2 flex justify-center">
                  <div className="px-6 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-slate-200 font-black text-sm sm:text-base uppercase tracking-widest shadow-lg">
                    Event Has Ended
                  </div>
                </div>
              ) : (
              <div className="pt-2 flex items-center justify-center gap-3 sm:gap-5 text-white">
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-black text-white">{timeLeft.days}</div>
                  <div className="text-[10px] text-orange-300 font-bold uppercase tracking-wider mt-0.5">Days</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-black text-white">{timeLeft.hours}</div>
                  <div className="text-[10px] text-orange-300 font-bold uppercase tracking-wider mt-0.5">Hours</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-black text-white">{timeLeft.minutes}</div>
                  <div className="text-[10px] text-orange-300 font-bold uppercase tracking-wider mt-0.5">Mins</div>
                </div>
                <div className="w-16 sm:w-20 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-center shadow-lg">
                  <div className="text-2xl sm:text-3xl font-black text-[#FF6B00]">{String(timeLeft.seconds).padStart(2, '0')}</div>
                  <div className="text-[10px] text-orange-300 font-bold uppercase tracking-wider mt-0.5">Secs</div>
                </div>
              </div>
              )}

              {/* CTAs */}
              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => openRegistration('Visitor Trade Pass')}
                  className="px-8 py-3.5 rounded-full bg-[#FF6B00] hover:bg-[#e05e00] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/30 active:scale-95 transition-all flex items-center gap-2"
                >
                  <Ticket className="w-4 h-4" />
                  <span>Register For Free Trade Pass</span>
                </button>
                <button
                  onClick={() => navigateTo('floorplan')}
                  className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
                >
                  <Grid className="w-4 h-4" />
                  <span>Explore Exhibition Floor Plan</span>
                </button>
              </div>
            </div>
          </section>

          {/* 4. ABOUT EXHIBITION SECTION */}
          <section id="about" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Images Collage */}
                <div className="lg:col-span-6 relative">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                    <img
                      src={conf.aboutExpo || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.aboutExpo}
                      alt="Exhibition Hall"
                      className="w-full h-[420px] object-cover"
                    />
                  </div>
                  {/* Floating Stat Card */}
                  <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white p-5 rounded-2xl shadow-xl border border-slate-100 max-w-[240px]">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-orange-50 text-[#FF6B00] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xl font-black text-slate-900">$1.4B+</div>
                        <div className="text-[11px] text-slate-500 font-medium leading-tight">Contracts Signed In 2025 Edition</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Text Content */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{conf.aboutBadge}</span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-tight">
                    {conf.aboutTitle}
                  </h2>

                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    {conf.aboutDescription}
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-orange-100 text-[#FF6B00] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">{conf.aboutCheck1}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-orange-100 text-[#FF6B00] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">{conf.aboutCheck2}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-orange-100 text-[#FF6B00] flex items-center justify-center mt-0.5 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">{conf.aboutCheck3}</span>
                    </div>
                  </div>

                  {/* 4 Statistics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/80">
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-[#FF6B00]">{conf.stat1Val}</div>
                      <div className="text-[11px] text-slate-500 font-medium uppercase mt-0.5">{conf.stat1Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900">{conf.stat2Val}</div>
                      <div className="text-[11px] text-slate-500 font-medium uppercase mt-0.5">{conf.stat2Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-[#FF6B00]">{conf.stat3Val}</div>
                      <div className="text-[11px] text-slate-500 font-medium uppercase mt-0.5">{conf.stat3Label}</div>
                    </div>
                    <div>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900">{conf.stat4Val}</div>
                      <div className="text-[11px] text-slate-500 font-medium uppercase mt-0.5">{conf.stat4Label}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. FEATURED EXHIBITIONS & SHOWCASE CATEGORIES */}
          <section className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>SPECIALIZED EXPO HALLS</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Featured Exhibition Sectors
                </h2>
                <p className="text-slate-600 text-sm">
                  Explore tailored halls curated by vertical expertise, featuring live machinery and enterprise demonstrations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(conf.categories || []).map((cat: any) => (
                  <div
                    key={cat.id}
                    onClick={() => { setExhibitorFilter(cat.tag); navigateTo('exhibitors'); }}
                    className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-orange-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-orange-50 group-hover:bg-[#FF6B00] text-[#FF6B00] group-hover:text-white flex items-center justify-center transition-colors shadow-sm mb-4">
                        <Box className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#FF6B00] transition-colors">
                        {cat.name}
                      </h3>
                      <div className="text-xs text-slate-500 mt-1 font-medium">{cat.count}</div>
                    </div>
                    <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#FF6B00]">
                      <span>Browse Exhibitors</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. WHY ATTEND SECTION */}
          <section className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>UNRIVALED BUSINESS VALUE</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Why Trade Decision-Makers Attend
                </h2>
                <p className="text-slate-600 text-sm">
                  Engineered specifically for high-volume commercial deal-making, supplier validation, and product discovery.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(conf.whyAttend || []).map((card: any) => (
                  <div
                    key={card.num}
                    className="p-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-lg transition-all space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#FF6B00] flex items-center justify-center font-black text-sm">
                        {card.num}
                      </div>
                      <Briefcase className="w-5 h-5 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. EXHIBITORS PREVIEW SECTION */}
          <section id="exhibitors" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                    <span>EXHIBITOR DIRECTORY</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                    Meet Global Industry Leaders
                  </h2>
                  <p className="text-slate-600 text-sm">
                    Connect directly with verified manufacturing giants, software developers, and international trading houses.
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => navigateTo('exhibitors')}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
                  >
                    <span>View All 850+ Exhibitors</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Exhibitor Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(liveExhibitors || []).slice(0, 6).map((ex: any) => (
                  <div
                    key={ex.id}
                    className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-100 text-[#ea580c]">
                          {ex.booth}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">{ex.country}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#FF6B00] transition-colors">
                        {ex.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {ex.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ex.products.map((p: string, i: number) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={ex.repAvatar} alt={ex.repName} className="w-7 h-7 rounded-full object-cover" />
                        <span className="text-[11px] font-bold text-slate-800">{ex.repName}</span>
                      </div>
                      <button
                        onClick={() => setSelectedExhibitor(ex)}
                        className="text-xs font-bold text-[#FF6B00] hover:text-[#d94e00] flex items-center gap-1"
                      >
                        <span>Profile &amp; Booth</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. EVENT SCHEDULE TABS */}
          <section id="schedule" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>EXPO PROGRAM &amp; STAGES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Multi-Day Event Schedule
                </h2>
                <p className="text-slate-600 text-sm">
                  Plan your visit across our 4 demonstration stages, bilateral meeting salons, and executive plenaries.
                </p>
              </div>

              {/* Day Tabs */}
              <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10">
                {scheduleDayTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveDay(tab.key)}
                    className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${resolvedDay === tab.key ? 'bg-[#FF6B00] text-white shadow-md shadow-orange-500/20' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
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
                    className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 md:max-w-xl">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                        <span className="font-bold text-[#FF6B00] bg-orange-50 px-2.5 py-0.5 rounded-full">
                          {session.time}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{session.room}</span>
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-900 leading-snug">
                        {session.title}
                      </h4>
                      <p className="text-xs text-slate-600 font-medium">
                        Presenter: <span className="text-slate-800">{session.speaker}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        {session.type}
                      </span>
                      <button
                        onClick={() => openRegistration('Business Delegate Pass')}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#FF6B00] text-white text-xs font-bold transition-colors"
                      >
                        Reserve Seat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 9. EXHIBITION FLOOR PLAN SECTION */}
          <section id="floorplan" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>EXHIBITION VENUE BLUEPRINT</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Interactive Booth Floor Plan
                </h2>
                <p className="text-slate-600 text-sm">
                  Click any booth below to view real-time occupancy, assigned exhibitor details, and square meter dimensions.
                </p>
              </div>

              {/* Floor Plan Zones Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {(conf.floorPlanZones || []).map((z: any, idx: number) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black uppercase text-slate-800">{z.zone}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{z.name}</div>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                      {z.booked}/{z.totalBooths} Booked
                    </span>
                  </div>
                ))}
              </div>

              {/* Visual Booth Grid Simulator */}
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 text-white shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between pb-6 border-b border-slate-800 text-xs">
                  <div className="flex items-center gap-4">
                    <span className="font-bold uppercase tracking-wider text-slate-300">Live Booth Map</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#FF6B00]" /> Featured</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500" /> Booked</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Available</span>
                  </div>
                  <span className="hidden sm:inline text-slate-400">McCormick Place Hall Layout</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 py-6">
                  {(conf.floorPlanBooths || []).map((booth: any) => {
                    const isSelected = selectedBooth?.id === booth.id;
                    return (
                      <div
                        key={booth.id}
                        onClick={() => setSelectedBooth(booth)}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'bg-orange-500/20 border-[#FF6B00] ring-2 ring-[#FF6B00]'
                            : booth.status === 'Featured'
                            ? 'bg-orange-950/40 border-orange-500/40 hover:border-[#FF6B00]'
                            : booth.status === 'Available'
                            ? 'bg-emerald-950/30 border-emerald-500/40 hover:border-emerald-400'
                            : 'bg-slate-800/60 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono font-bold">
                          <span className={booth.status === 'Featured' ? 'text-[#FF6B00]' : booth.status === 'Available' ? 'text-emerald-400' : 'text-blue-400'}>
                            {booth.id}
                          </span>
                          <span className="text-[9px] text-slate-400">{booth.sqMeters}m²</span>
                        </div>
                        <div className="text-xs font-bold text-white truncate mt-1">{booth.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{booth.rep}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Booth Inspector Banner */}
                {selectedBooth && (
                  <div className="mt-4 p-4 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-orange-400 font-bold uppercase">{selectedBooth.id} • {selectedBooth.zone}</div>
                      <div className="text-base font-bold text-white">{selectedBooth.name}</div>
                      <div className="text-xs text-slate-400 font-medium">Representative: {selectedBooth.rep} • Area: {selectedBooth.sqMeters} m² • Status: {selectedBooth.status}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const match = (conf.exhibitors || []).find((e: any) => e.name === selectedBooth.name);
                          if (match) setSelectedExhibitor(match);
                        }}
                        className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition"
                      >
                        View Exhibitor Details
                      </button>
                      <button
                        onClick={() => setSelectedBooth(null)}
                        className="p-2 rounded-lg text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 10. REGISTRATION & PRICING PACKAGES */}
          <section id="pricing" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>OFFICIAL CREDENTIALS &amp; PASSES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Registration Packages
                </h2>
                <p className="text-slate-600 text-sm">
                  Register for trade access credentials, executive delegate passes, and private bilateral matchmaking access.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
                {(conf.tickets || []).map((pkg: any) => (
                  <div
                    key={pkg.id}
                    className={`rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 relative ${
                      pkg.popular
                        ? 'bg-white border-2 border-[#FF6B00] shadow-2xl scale-105 z-10'
                        : 'bg-white border border-slate-200/90 shadow-lg hover:shadow-xl'
                    }`}
                  >
                    {pkg.popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#FF6B00] text-white text-[10px] font-black uppercase tracking-widest shadow-md">
                        {pkg.badge}
                      </div>
                    )}

                    <div className="space-y-5">
                      <div>
                        <h3 className="text-xl font-black text-slate-900">{pkg.name}</h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{pkg.description}</p>
                      </div>

                      <div className="py-2">
                        <div className="text-4xl sm:text-5xl font-black text-slate-900">{pkg.price}</div>
                        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">{pkg.period}</div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        {pkg.features.map((feat: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                            <Check className="w-4 h-4 text-[#FF6B00] mt-0.5 shrink-0 stroke-[2.5]" />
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
                            ? 'bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-orange-500/25'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {pkg.cta}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 11. SPONSORS & PARTNERS */}
          <section className="py-16 bg-white border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center space-y-8">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                {conf.sponsorsTagline}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
                {(conf.sponsors || []).map((sp: any, i: number) => (
                  <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors text-center">
                    <div className="font-mono font-black text-slate-700 text-sm tracking-wider">{sp.logoText}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mt-0.5">{sp.tier}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 12. EXHIBITION GALLERY */}
          <section id="gallery" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>PHOTO ARCHIVE</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Exhibition Hall Visuals
                </h2>
                <p className="text-slate-600 text-sm">
                  Glimpses of high-traffic booth pavilions, live automation launches, and bilateral deal sessions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {galleryItems.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLightboxIndex(idx)}
                    className="relative rounded-2xl overflow-hidden shadow-md group cursor-pointer bg-slate-900 h-64 border border-slate-200"
                  >
                    <img
                      src={item.src}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FF6B00] text-white">
                        {item.tag}
                      </span>
                      <p className="text-xs font-bold mt-1 text-slate-100">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 13. FAQ SECTION */}
          <section id="faq" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-12">
              <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                  <span>HELP &amp; INQUIRIES</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Frequently Asked Questions
                </h2>
                <p className="text-slate-600 text-sm">
                  Essential trade show guidelines for pre-registered delegates, exhibitors, and overseas guests.
                </p>
              </div>

              <div className="space-y-3">
                {(conf.faqs || []).map((faq: any, idx: number) => {
                  const isOpen = activeFaqIndex === idx;
                  return (
                    <div key={idx} className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
                      <button
                        onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 text-left font-bold text-slate-900 flex items-center justify-between text-sm sm:text-base hover:text-[#FF6B00] transition-colors"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-[#FF6B00]' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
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
          <section id="contact" className="py-20 lg:py-28 bg-[#fdfbf7] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                {/* Contact Info Column */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[11px] font-bold text-[#ea580c] uppercase tracking-wider">
                    <span>GET IN TOUCH</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                    {conf.contactHeading}
                  </h2>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {conf.contactSubheading}
                  </p>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200">
                      <MapPin className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Exhibition Venue Address</div>
                        <div className="text-xs text-slate-600">{conf.contactLocation || conf.venueAddress}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200">
                      <Mail className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Inquiry Dispatch Email</div>
                        <div className="text-xs text-slate-600">{conf.contactEmail}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200">
                      <Phone className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">Direct Telephone Desk</div>
                        <div className="text-xs text-slate-600">{conf.contactPhone}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Column */}
                <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xl space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Send Operations an Inquiry</h3>
                    <p className="text-xs text-slate-500 mt-1">We respond to accredited trade and exhibitor inquiries within 4 business hours.</p>
                  </div>

                  {contactStatus && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                      {contactStatus}
                    </div>
                  )}

                  <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">First Name *</label>
                        <input
                          type="text"
                          required
                          value={contactFirstName}
                          onChange={e => setContactFirstName(e.target.value)}
                          placeholder="First Name"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Last Name</label>
                        <input
                          type="text"
                          value={contactLastName}
                          onChange={e => setContactLastName(e.target.value)}
                          placeholder="Last Name"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={contactPhoneInput}
                          onChange={e => setContactPhoneInput(e.target.value)}
                          placeholder="+92 313 5399064"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={e => setContactEmail(e.target.value)}
                          placeholder="email@company.com"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Subject</label>
                      <input
                        type="text"
                        value={contactSubject}
                        onChange={e => setContactSubject(e.target.value)}
                        placeholder="e.g. Exhibitor Booth Space or Group Pass Inquiry"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Message</label>
                      <textarea
                        rows={4}
                        value={contactMessage}
                        onChange={e => setContactMessage(e.target.value)}
                        placeholder="Detail your inquiry regarding booth spaces, delegation passes, or schedule..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#FF6B00] outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="w-full py-3.5 rounded-full bg-[#FF6B00] hover:bg-[#e05e00] text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all active:scale-95 disabled:opacity-50"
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
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">About the Exhibition</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Empowering Industrial Transformation</h1>
            <p className="text-slate-600 text-base leading-relaxed">
              Founded in 1986, the Global Trade &amp; Industrial Expo is recognized as the Western Hemisphere's benchmark convention for industrial machinery, enterprise digital architecture, and international logistics partnerships.
            </p>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl h-[420px]">
            <img src={conf.aboutExpo || DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.aboutExpo} alt="About Hall" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-3xl font-black text-[#FF6B00]">85,000 m²</div>
              <div className="font-bold text-slate-900 text-sm">Exhibition Surface</div>
              <p className="text-xs text-slate-600">Across 3 continuous convention halls designed for heavy automation displays.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-3xl font-black text-[#FF6B00]">850+</div>
              <div className="font-bold text-slate-900 text-sm">Certified Exhibitors</div>
              <p className="text-xs text-slate-600">Vetted tier-1 global manufacturing firms, software enterprises, and logistics brokers.</p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-3xl font-black text-[#FF6B00]">60+</div>
              <div className="font-bold text-slate-900 text-sm">Nations Represented</div>
              <p className="text-xs text-slate-600">Official bilateral trade delegations, consular trade counselors, and global buying groups.</p>
            </div>
          </div>
        </div>
      )}

      {currentView === 'exhibitors' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-3">
              <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Directory</span>
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Exhibitor Directory &amp; Stands</h1>
              <p className="text-slate-600 text-sm max-w-2xl">Search all participating companies by sector, booth number, or keyword.</p>
            </div>
            <button
              onClick={() => setApplyModalOpen(true)}
              className="px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition shrink-0"
            >
              Apply for Booth Space
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search company, booth ID or product..."
                value={exhibitorSearch}
                onChange={e => setExhibitorSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:ring-2 focus:ring-[#FF6B00]"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
              {['All', 'Robotics', 'CleanTech', 'Enterprise AI', 'IoT', 'MedTech', 'SupplyChain'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setExhibitorFilter(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${exhibitorFilter === cat ? 'bg-[#FF6B00] text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}`}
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
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-orange-200 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-orange-100 text-[#ea580c]">{ex.booth}</span>
                    <span className="text-xs font-semibold text-slate-500">{ex.country}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{ex.name}</h3>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{ex.description}</p>
                </div>
                <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={ex.repAvatar} alt={ex.repName} className="w-7 h-7 rounded-full object-cover" />
                    <span className="text-[11px] font-bold text-slate-800">{ex.repName}</span>
                  </div>
                  <button
                    onClick={() => setSelectedExhibitor(ex)}
                    className="text-xs font-bold text-[#FF6B00] hover:text-[#d94e00] flex items-center gap-1"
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
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Conference &amp; Demo Timetable</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Event Schedule</h1>
            <p className="text-slate-600 text-sm">Full chronological agenda of stage demos, bilateral roundtables, and VIP receptions.</p>
          </div>
          {/* Day Tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {scheduleDayTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveDay(tab.key)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase ${resolvedDay === tab.key ? 'bg-[#FF6B00] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="space-y-4">
            {currentSchedule.map((s: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="text-xs font-bold text-[#FF6B00]">{s.time} • {s.room}</div>
                  <h4 className="text-base font-bold text-slate-900 mt-1">{s.title}</h4>
                  <div className="text-xs text-slate-500 mt-0.5">Presenter: {s.speaker}</div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 shrink-0">{s.type}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'floorplan' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Hall Architecture</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Exhibition Floor Plan</h1>
            <p className="text-slate-600 text-sm max-w-2xl">McCormick Place Hall A, B, and C layout with live booth occupancy map.</p>
          </div>
          {/* Re-render interactive floor plan */}
          <div className="p-8 rounded-3xl bg-slate-900 text-white shadow-2xl">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {(conf.floorPlanBooths || []).map((b: any) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBooth(b)}
                  className="p-3.5 rounded-xl border border-slate-700 bg-slate-800/80 cursor-pointer hover:border-[#FF6B00] transition"
                >
                  <div className="font-mono text-xs font-bold text-[#FF6B00]">{b.id}</div>
                  <div className="text-xs font-bold truncate mt-1 text-white">{b.name}</div>
                  <div className="text-[10px] text-slate-400">{b.sqMeters}m² • {b.status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentView === 'pricing' && (
        <div className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Admission Credentials</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Registration &amp; Pricing</h1>
            <p className="text-slate-600 text-sm">Select your admission credential package for the 2026 exhibition.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {(conf.tickets || []).map((pkg: any) => (
              <div key={pkg.id} className="p-8 rounded-3xl bg-white border border-slate-200 shadow-lg flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">{pkg.name}</h3>
                  <div className="text-4xl font-black text-slate-900">{pkg.price}</div>
                  <p className="text-xs text-slate-500">{pkg.description}</p>
                  <div className="space-y-2 pt-4 border-t border-slate-100">
                    {pkg.features.map((f: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                        <Check className="w-3.5 h-3.5 text-[#FF6B00] shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => openRegistration(pkg.name)}
                  className="w-full mt-6 py-3 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#e05e00] transition"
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
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Partnerships</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Sponsors &amp; Partners</h1>
            <p className="text-slate-600 text-sm max-w-xl mx-auto">International industrial leaders powering the 2026 expo.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6">
            {(conf.sponsors || []).map((sp: any, i: number) => (
              <div key={i} className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <div className="text-lg font-black font-mono text-slate-800">{sp.logoText}</div>
                <div className="text-xs font-bold text-[#FF6B00] uppercase">{sp.tier}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'gallery' && (
        <div className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Visual Highlights</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Exhibition Gallery</h1>
            <p className="text-slate-600 text-sm">Browse high-resolution photographs from previous editions.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxIndex(idx)}
                className="h-64 rounded-2xl overflow-hidden cursor-pointer shadow-md border border-slate-200 relative group"
              >
                <img src={item.src} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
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
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Frequently Asked Questions</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Exhibition FAQ</h1>
          </div>
          <div className="space-y-3">
            {(conf.faqs || []).map((faq: any, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
                <h3 className="font-bold text-slate-900 text-base">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentView === 'contact' && (
        <div className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-8 space-y-10">
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Contact Concierge</span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900">Connect with Exhibition Operations</h1>
            <p className="text-slate-600 text-sm">{conf.venueAddress} • {conf.contactPhone} • {conf.contactEmail}</p>
          </div>
          <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200">
            <form onSubmit={handleContactSubmit} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
                <input required type="text" className="w-full p-3 rounded-xl border border-slate-200 text-xs bg-white outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Corporate Email</label>
                <input required type="email" className="w-full p-3 rounded-xl border border-slate-200 text-xs bg-white outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Message</label>
                <textarea required rows={4} className="w-full p-3 rounded-xl border border-slate-200 text-xs bg-white outline-none" />
              </div>
              <button type="submit" className="px-8 py-3 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}

      {currentView === 'coming-soon' && (
        <div className="py-28 max-w-3xl mx-auto px-4 text-center space-y-6">
          <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-widest">Next Edition Notice</span>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-900">2027 Advance Booking Soon</h1>
          <p className="text-slate-600 text-sm">Priority floor plan bookings for the 2027 edition open immediately following the Day 4 closing plenary.</p>
          <button onClick={() => navigateTo('home')} className="px-6 py-2.5 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase">
            Return to Current Expo
          </button>
        </div>
      )}

      {currentView === '404' && (
        <div className="py-28 max-w-xl mx-auto px-4 text-center space-y-5">
          <div className="text-6xl font-black text-slate-900">404</div>
          <h2 className="text-2xl font-bold text-slate-800">Exhibition Page Not Found</h2>
          <p className="text-xs text-slate-500">The hall or directory page you requested could not be located.</p>
          <button onClick={() => navigateTo('home')} className="px-6 py-2.5 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase">
            Return Home
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 17. FOOTER                                                */}
      {/* ========================================================= */}
      <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Col 1: Brand */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                {theme.logoUrl ? (
                  <img src={theme.logoUrl} alt={conf.expoName} className="h-9 max-w-[140px] object-contain rounded-lg" />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-[#FF6B00] flex items-center justify-center text-white shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                )}
                <span className="font-black text-lg text-white tracking-tight">{conf.expoName}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                The Western Hemisphere benchmark trade show uniting manufacturers, global buyers, automation pioneers, and trade delegations for commercial procurement.
              </p>
              <div className="text-xs text-slate-400">
                <div>Venue: <span className="text-white">{conf.venue}</span></div>
                <div>Dates: <span className="text-white">{conf.displayDates}</span></div>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-white uppercase tracking-wider">Navigation</div>
              <ul className="space-y-2 text-slate-400">
                <li><button onClick={() => navigateTo('home')} className="hover:text-[#FF6B00]">Home</button></li>
                <li><button onClick={() => navigateTo('about')} className="hover:text-[#FF6B00]">About the Show</button></li>
                <li><button onClick={() => navigateTo('exhibitors')} className="hover:text-[#FF6B00]">Exhibitor Directory</button></li>
                <li><button onClick={() => navigateTo('schedule')} className="hover:text-[#FF6B00]">Event Schedule</button></li>
                <li><button onClick={() => navigateTo('floorplan')} className="hover:text-[#FF6B00]">Floor Plan</button></li>
              </ul>
            </div>

            {/* Col 3: Resources */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-white uppercase tracking-wider">Trade Resources</div>
              <ul className="space-y-2 text-slate-400">
                <li><button onClick={() => navigateTo('pricing')} className="hover:text-[#FF6B00]">Visitor Badges</button></li>
                <li><button onClick={() => navigateTo('sponsors')} className="hover:text-[#FF6B00]">Sponsors &amp; Partners</button></li>
                <li><button onClick={() => navigateTo('gallery')} className="hover:text-[#FF6B00]">Photo Gallery</button></li>
                <li><button onClick={() => navigateTo('faq')} className="hover:text-[#FF6B00]">FAQ Bureau</button></li>
                <li><button onClick={() => navigateTo('contact')} className="hover:text-[#FF6B00]">Venue &amp; Contact</button></li>
              </ul>
            </div>

            {/* Col 4: Newsletter */}
            <div className="space-y-3 text-xs">
              <div className="font-bold text-white uppercase tracking-wider">Exhibition Newsletter</div>
              <p className="text-[11px] text-slate-400">Receive verified exhibitor announcements and buyer invitations.</p>
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Corporate Email"
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none flex-1"
                />
                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className="px-3 py-2 rounded-lg bg-[#FF6B00] text-white font-bold hover:bg-[#e05e00] transition disabled:opacity-50"
                >
                  {newsletterLoading ? '...' : 'Join'}
                </button>
              </form>
              {newsletterStatus && <span className="text-[10px] text-emerald-400 block">{newsletterStatus}</span>}
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <div>&copy; 2026 Confera Inc. All rights reserved. Trade Show &amp; Exhibition Template.</div>
            <div className="flex gap-4">
              <a href="#" className="hover:text-[#FF6B00]">Privacy Policy</a>
              <a href="#" className="hover:text-[#FF6B00]">Terms of Admission</a>
              <a href="#" className="hover:text-[#FF6B00]">Exhibitor Regulations</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* MODAL: EXHIBITOR DETAILS & BOOTH LOCATION                  */}
      {/* ========================================================= */}
      {selectedExhibitor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedExhibitor(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-100 text-[#ea580c]">
                  {selectedExhibitor.booth}
                </span>
                <span className="text-xs font-bold text-slate-500">{selectedExhibitor.hall}</span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900">{selectedExhibitor.name}</h3>
                <div className="text-xs text-slate-500 font-medium mt-0.5">{selectedExhibitor.country} • {selectedExhibitor.category}</div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {selectedExhibitor.description}
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="text-xs font-bold uppercase text-slate-700">Featured Products on Stand</div>
                <div className="flex flex-wrap gap-2">
                  {selectedExhibitor.products?.map((p: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-800">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <img src={selectedExhibitor.repAvatar} alt={selectedExhibitor.repName} className="w-12 h-12 rounded-full object-cover border-2 border-orange-200" />
                <div>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm">{selectedExhibitor.repName}</div>
                  <div className="text-[11px] text-slate-500">{selectedExhibitor.repRole}</div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => {
                    setSelectedExhibitor(null);
                    openRegistration('Visitor Trade Pass');
                  }}
                  className="flex-1 py-3 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:bg-[#e05e00] transition"
                >
                  Book Stand Appointment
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => { setRegModalOpen(false); setTicketSuccess(null); }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {!ticketSuccess ? (
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-bold uppercase text-[#FF6B00] tracking-wider">TRADE CREDENTIAL REGISTRATION</div>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">{selectedTier}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Please provide your corporate details to generate an encrypted QR badge.</p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Delegate Name *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#FF6B00]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Corporate Email Address *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="e.g. a.vance@industrial.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#FF6B00]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Company / Organization</label>
                      <input
                        type="text"
                        value={regCompany}
                        onChange={e => setRegCompany(e.target.value)}
                        placeholder="e.g. Apex Industrial"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#FF6B00]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Job Title</label>
                      <input
                        type="text"
                        value={regJobTitle}
                        onChange={e => setRegJobTitle(e.target.value)}
                        placeholder="e.g. Procurement VP"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-[#FF6B00]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-4 py-3.5 rounded-full bg-[#FF6B00] hover:bg-[#e05e00] text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    {submitting ? 'Generating Official QR Badge...' : 'Confirm Registration & Issue Badge'}
                  </button>
                </form>
              </div>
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
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900">Trade Credential Confirmed</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Download, save, or print your official trade pass. Retrieve anytime at{' '}
                        <Link to={site?.slug ? `/sites/${site.slug}/find-my-ticket` : '/find-my-ticket'} className="text-[#FF6B00] font-bold hover:underline">
                          Find My Ticket
                        </Link>.
                      </p>
                    </div>
                    <TicketPassCard ref={ticketCardRef} ticket={passData} />
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <TicketActionButtons ticket={passData} cardRef={ticketCardRef} compact />
                      <button
                        onClick={() => { setRegModalOpen(false); setTicketSuccess(null); }}
                        className="px-5 py-2 rounded-full bg-[#FF6B00] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#e05e00]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto space-y-5">
            <button
              onClick={() => setApplyModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold text-[#FF6B00] uppercase tracking-wider">Exhibitor Registration</span>
              <h3 className="text-2xl font-black text-slate-900 mt-1">Apply for Booth Space</h3>
              <p className="text-xs text-slate-500 mt-1">
                Submit your company profile and stand preferences. Our Exhibition Director will review your application.
              </p>
            </div>

            {applySuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold text-center space-y-2">
                <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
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
                    <label className="block font-bold text-slate-700 mb-1">Industry Sector</label>
                    <select
                      value={applyCategory}
                      onChange={e => setApplyCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    >
                      <option value="Robotics">Robotics &amp; Automation</option>
                      <option value="CleanTech">CleanTech &amp; Energy</option>
                      <option value="Enterprise AI">Enterprise AI &amp; Cloud</option>
                      <option value="IoT">IoT &amp; Smart Factory</option>
                      <option value="MedTech">Healthcare &amp; MedTech</option>
                      <option value="SupplyChain">Supply Chain &amp; Logistics</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      placeholder="e.g. Germany, USA"
                      value={applyCountry}
                      onChange={e => setApplyCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Website URL</label>
                    <input
                      type="url"
                      placeholder="https://company.com"
                      value={applyWebsite}
                      onChange={e => setApplyWebsite(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Stand Preference</label>
                    <input
                      type="text"
                      placeholder="e.g. Corner Booth 6x6m"
                      value={applyBoothPref}
                      onChange={e => setApplyBoothPref(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Showcase Description</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe the products or innovations you plan to showcase..."
                    value={applyDescription}
                    onChange={e => setApplyDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-[#FF6B00] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={applyLoading}
                  className="w-full py-3.5 rounded-xl bg-[#FF6B00] hover:bg-[#e05e00] text-white font-bold uppercase tracking-wider shadow-md transition disabled:opacity-60"
                >
                  {applyLoading ? 'Submitting Application...' : 'Submit Exhibitor Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
