import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { api, uploadTenantImage, deleteTenantImageByPublicId } from '../services/api';
import { OrganizerPaymentsTab } from '../components/OrganizerPaymentsTab';
import {
  Calendar,
  Image as ImageIcon,
  Palette,
  Layout,
  Info,
  Layers,
  Tag,
  Users,
  Award,
  UserCheck,
  Globe,
  Monitor,
  Tablet,
  Smartphone,
  Save,
  CheckCircle,
  ExternalLink,
  Plus,
  Trash2,
  Download,
  Search,
  ArrowLeft,
  Sparkles,
  Ticket,
  Clock,
  MapPin,
  Check,
  CheckCircle2,
  Sliders,
  DollarSign,
  CreditCard,
  Upload,
  Copy,
  Eye,
  SlidersHorizontal,
  Type,
  Navigation,
  Edit3,
  Camera,
  Loader2,
  RotateCcw,
  Mail,
  Send,
  MessageSquare,
  Store
} from 'lucide-react';
import { Conference, DEFAULT_CONFERENCE_IMAGES } from '../templates/conference/Conference';
import { MusicFestival, DEFAULT_MUSIC_FESTIVAL_IMAGES, DEFAULT_MUSIC_FESTIVAL_CONFIG } from '../templates/music-festival/MusicFestival';
import { EducationSummit, DEFAULT_EDUCATION_SUMMIT_IMAGES, DEFAULT_EDUCATION_SUMMIT_CONFIG } from '../templates/education-summit/EducationSummit';
import { ExhibitionTradeShow, DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES, DEFAULT_EXHIBITION_TRADE_SHOW_CONFIG } from '../templates/exhibition-trade-show/ExhibitionTradeShow';

export const BuilderPage: React.FC = () => {
  const { tenantId } = useParams<{ tenantId: string }>();
  const [searchParams] = useSearchParams();

  // Tabs covering all organizer requirements
  const [activeTab, setActiveTab] = useState<
    'details' | 'logo' | 'templates' | 'images' | 'style' | 'hero' | 'about' | 'features' | 'tickets' | 'speakers' | 'agenda' | 'sponsors' | 'exhibitors' | 'attendees' | 'inquiries' | 'subscribers' | 'payments'
  >((searchParams.get('tab') as any) || 'details');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['details', 'logo', 'templates', 'images', 'style', 'hero', 'about', 'features', 'tickets', 'speakers', 'agenda', 'sponsors', 'exhibitors', 'attendees', 'inquiries', 'subscribers', 'payments'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  // Sub-category state for Images tab
  const [activeImageCategory, setActiveImageCategory] = useState<'hero' | 'features' | 'speakers' | 'sponsors' | 'other'>('hero');
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'preview'>('editor');

  // Centralized organizer template images state
  const [templateImages, setTemplateImages] = useState<any>({
    heroBg: DEFAULT_CONFERENCE_IMAGES.heroBg,
    heroSecondary: DEFAULT_CONFERENCE_IMAGES.heroSecondary,
    ctaBanner: DEFAULT_CONFERENCE_IMAGES.heroSecondary,
    introImg: DEFAULT_CONFERENCE_IMAGES.introImg,
    feature1: DEFAULT_CONFERENCE_IMAGES.features[0],
    feature2: DEFAULT_CONFERENCE_IMAGES.features[1],
    feature3: DEFAULT_CONFERENCE_IMAGES.features[2],
    feature4: DEFAULT_CONFERENCE_IMAGES.features[3],
    gallery1: DEFAULT_CONFERENCE_IMAGES.gallery[0],
    gallery2: DEFAULT_CONFERENCE_IMAGES.gallery[1],
    gallery3: DEFAULT_CONFERENCE_IMAGES.gallery[2],
    gallery4: DEFAULT_CONFERENCE_IMAGES.gallery[3],
    gallery5: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery5,
    gallery6: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery6,
  });

  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [imagePublicIds, setImagePublicIds] = useState<Record<string, string>>({});
  const [uploadingImageKey, setUploadingImageKey] = useState<string | null>(null);
  const [uploadFeedback, setUploadFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tenant / Event state
  const [tenant, setTenant] = useState<any>(null);
  const [eventDetails, setEventDetails] = useState<any>({
    name: '',
    slug: '',
    eventType: 'CONFERENCE',
    title: '',
    description: '',
    startDate: '2026-11-25',
    startTime: '09:00',
    endDate: '2026-11-28',
    endTime: '18:00',
    timezone: 'PST',
    venueName: 'Moscone Convention Center',
    venueAddress: '747 Howard St, San Francisco, CA',
    isOnline: false,
    streamUrl: '',
    capacity: 1200
  });

  // Complete Theme & Visual Customization State
  const [themeConfig, setThemeConfig] = useState<any>({
    templateKey: 'design-conference',
    primaryColor: '#f97316',
    secondaryColor: '#0f172a',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
    fontHeading: 'Plus Jakarta Sans',
    fontBody: 'Inter',
    buttonRadius: 'rounded-xl', // rounded-md, rounded-xl, rounded-full
    logoUrl: '',
    heroTitle: 'Where Visionaries Meet the Future',
    heroSubtitle: 'At the intersection of artificial intelligence, biotechnology, and deep tech innovation.',
    heroCtaText: 'Get Tickets',
    secondaryCtaText: 'Watch Teaser',
    heroBadge: '25-28 November • San Francisco',
    heroBannerUrl: '/images/conference-hero-bg.jpg',
    // About & Stats
    aboutTitle: 'Empowering Next-Gen Leaders & Pioneers',
    aboutDescription: 'Over 3 full days of intensive keynotes, hands-on masterclasses, and executive matchmaking designed to accelerate breakthrough technology deployment.',
    stat1Val: '35+', stat1Label: 'Keynote Speakers',
    stat2Val: '1,200', stat2Label: 'Global Delegates',
    stat3Val: '18', stat3Label: 'Masterclasses',
    stat4Val: '4', stat4Label: 'Parallel Tracks',
    // Value Gain Pillars
    feat1Title: 'Deep-dive Keynotes', feat1Desc: 'Direct insights from foundational research pioneers and unicorn founders.',
    feat2Title: 'Hands-on Workshops', feat2Desc: 'Practical live labs covering scalable systems, AI pipelines, and enterprise security.',
    feat3Title: 'Executive Matchmaking', feat3Desc: 'Curated 1-on-1 networking roundtables with venture partners and technology directors.',
    feat4Title: 'Find Your Tribe', feat4Desc: 'Curated breakfasts, evening mixers, and community roundtables built for lifelong professional alliances.',
    feat5Title: 'Meet Music Lovers', feat5Desc: 'Join a vibrant, welcoming family of music obsessives and festival explorers.',
    feat6Title: 'VIP Sound Arenas', feat6Desc: 'Exclusive backstage viewing terraces with priority craft bar service and artist talks.',
    // About Section (Design Conference wired fields)
    aboutHeading: 'The Premier Gathering for Creative Minds & Design Leaders',
    aboutQuote: '\u201cDesign creates culture. Culture shapes values. Values determine the future of human technology.\u201d',
    aboutQuoteAuthor: '\u2014 Curators, Design Conference 2026',
    // Schedule & Display
    displayDates: 'Jul 19 \u2013 22, 2026',
    day1Date: 'Jul 19, 2026',
    day2Date: 'Jul 20, 2026',
    day3Date: 'Jul 21, 2026',
    day4Date: 'Jul 22, 2026',
    // Sponsors & Contact
    sponsorsTagline: 'Trusted by over 150 organizations in more than 50 countries',
    contactEmail: 'support@confera.io',
    contactPhone: '+1 (800) 555-CONF',
    contactHeading: '',
    contactSubheading: '',
    contactLocation: '',
    // Ticket Pricing Packages
    tier1Name: 'Standard Pass', tier1Price: '$149', tier1Perks: 'General keynote access, Exhibition hall pass, Coffee breaks, Event app access',
    tier2Name: 'VIP Delegate', tier2Price: '$249', tier2Perks: 'All keynotes, Reserved front-row seating, VIP networking dinner, Recorded sessions archive',
    tier3Name: 'All-Access Executive', tier3Price: '$399', tier3Perks: 'Full VIP privileges, Private speakers lounge, 1-on-1 advisor sessions, 5-star gala invite',
    // Section Visibility Toggles
    showHero: true,
    showSponsors: true,
    showAbout: true,
    showFeatures: true,
    showSpeakers: true,
    showAgenda: true,
    showTickets: true,
    showRegistration: true
  });

  // Nested Collections
  const [speakers, setSpeakers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [sponsors, setSponsors] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [regStats, setRegStats] = useState<any>({ total: 0, checkedIn: 0 });
  const [searchAttendee, setSearchAttendee] = useState('');

  // Contact Inquiries State
  const [contactMessages, setContactMessages] = useState<any[]>([]);
  const [unreadContactsCount, setUnreadContactsCount] = useState(0);
  const [inquiryFilter, setInquiryFilter] = useState<'ALL' | 'UNREAD' | 'READ' | 'RESOLVED' | 'ARCHIVED'>('ALL');
  const [searchInquiry, setSearchInquiry] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);

  // Newsletter Subscribers State
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [subscriberFilter, setSubscriberFilter] = useState<'ALL' | 'SUBSCRIBED' | 'UNSUBSCRIBED'>('ALL');
  const [searchSubscriber, setSearchSubscriber] = useState('');
  const [subscriberCounts, setSubscriberCounts] = useState<{ total: number; subscribed: number; unsubscribed: number }>({ total: 0, subscribed: 0, unsubscribed: 0 });

  // Exhibitor Management State
  const [exhibitors, setExhibitors] = useState<any[]>([]);
  const [exhibitorCounts, setExhibitorCounts] = useState<{ total: number; pending: number; approved: number; rejected: number }>({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [searchExhibitor, setSearchExhibitor] = useState('');
  const [exhibitorStatusFilter, setExhibitorStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [exhibitorCategoryFilter, setExhibitorCategoryFilter] = useState('ALL');
  const [showAddExhibitor, setShowAddExhibitor] = useState(false);
  const [editingExhibitor, setEditingExhibitor] = useState<any | null>(null);
  const [selectedExhibitorDetails, setSelectedExhibitorDetails] = useState<any | null>(null);
  const [newExhibitor, setNewExhibitor] = useState({
    companyName: '',
    name: '',
    email: '',
    phone: '',
    description: '',
    boothNumber: '',
    hall: '',
    category: 'Robotics',
    country: 'United States',
    websiteUrl: '',
    logoUrl: '',
    products: '',
    status: 'APPROVED',
  });

  // Modals & Speaker Editing
  const [showAddSpeaker, setShowAddSpeaker] = useState(false);
  const [editingSpeaker, setEditingSpeaker] = useState<any | null>(null);
  const [speakerUploadLoading, setSpeakerUploadLoading] = useState<string | null>(null);
  const [newSpeaker, setNewSpeaker] = useState({
    name: '',
    roleTitle: '',
    company: '',
    bio: '',
    avatarUrl: '/images/sarah-jenkins.jpg',
  });

  const [showAddSession, setShowAddSession] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);
  const [newSession, setNewSession] = useState({
    title: '',
    track: 'Day 1',
    room: 'Main Keynote Hall',
    startAt: '2026-11-25T09:00',
    endAt: '2026-11-25T10:15',
    description: '',
    speakerIds: '',
  });

  const [showAddSponsor, setShowAddSponsor] = useState(false);
  const [newSponsor, setNewSponsor] = useState({
    name: '',
    tier: 'PLATINUM',
    websiteUrl: 'https://example.com',
    logoUrl: '',
    logoPublicId: '',
  });

  // Color preset options
  const colorPresets = [
    { label: 'Neon Lime (Picture 1)', color: '#84cc16' },
    { label: 'Crimson Red (Picture 2)', color: '#dc2626' },
    { label: 'Hyper Blue (Tech Summit)', color: '#2563eb' },
    { label: 'Emerald Mint (Academic)', color: '#047857' },
    { label: 'Cyber Violet (Stream)', color: '#7c3aed' },
    { label: 'Sunset Amber', color: '#d97706' },
  ];

  // Font options
  const fontOptions = [
    { label: 'Plus Jakarta Sans (Modern Clean)', value: 'Plus Jakarta Sans' },
    { label: 'Inter (High Tech Neutral)', value: 'Inter' },
    { label: 'Space Grotesk (Futuristic Geometric)', value: 'Space Grotesk' },
    { label: 'Merriweather (Scholarly Serif)', value: 'Merriweather' },
    { label: 'Poppins (Bold Display)', value: 'Poppins' },
  ];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tRes, thRes, spRes, seRes, sponRes, regRes, contRes, subRes, exhRes] = await Promise.all([
        api.get(`/tenants/${tenantId}`),
        api.get(`/tenants/${tenantId}/builder`),
        api.get(`/tenants/${tenantId}/speakers`),
        api.get(`/tenants/${tenantId}/sessions`),
        api.get(`/tenants/${tenantId}/sponsors`),
        api.get(`/tenants/${tenantId}/registrations`),
        api.get(`/tenants/${tenantId}/contacts`),
        api.get(`/tenants/${tenantId}/subscribers`),
        api.get(`/tenants/${tenantId}/exhibitors`),
      ]);

      const tData = tRes.data.data;
      setTenant(tData);

      if (tData) {
        const ev = tData.event || {};
        const sDate = ev.startAt ? new Date(ev.startAt) : new Date();
        const eDate = ev.endAt ? new Date(ev.endAt) : new Date(Date.now() + 3 * 86400000);

        const toLocalDateStr = (d: Date) => {
          const pad = (n: number) => String(n).padStart(2, '0');
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        };

        setEventDetails({
          name: tData.name || '',
          slug: tData.slug || '',
          eventType: tData.eventType || ev.type || 'CONFERENCE',
          title: ev.title || tData.name || '',
          description: ev.description || '',
          startDate: toLocalDateStr(sDate),
          startTime: sDate.toTimeString().substring(0, 5),
          endDate: toLocalDateStr(eDate),
          endTime: eDate.toTimeString().substring(0, 5),
          timezone: ev.timezone || 'PST',
          venueName: ev.venueName || 'Convention Hall A',
          venueAddress: ev.venueAddress || '',
          isOnline: Boolean(ev.isOnline),
          streamUrl: ev.streamUrl || '',
          capacity: ev.capacity || 1200
        });
      }

      if (thRes.data.data) {
        const remote = thRes.data.data;
        let parsedSections: any = {};
        try {
          if (remote.sectionsConfig) {
            parsedSections = typeof remote.sectionsConfig === 'string' ? JSON.parse(remote.sectionsConfig) : remote.sectionsConfig;
          }
        } catch (e) { }

        let resolvedTemplateKey = remote.templateKey;
        if (!resolvedTemplateKey || resolvedTemplateKey === 'default') {
          resolvedTemplateKey = (tData && tData.templateKey && tData.templateKey !== 'default') ? tData.templateKey : 'design-conference';
        }

        const resolvedEventName = tData?.name || (tData?.event && tData.event.title) || parsedSections?.eventName || '';

        setThemeConfig((prev: any) => ({
          ...prev,
          ...remote,
          templateKey: resolvedTemplateKey,
          ...(parsedSections && typeof parsedSections === 'object' && !Array.isArray(parsedSections) ? parsedSections : {}),
          heroTitle: remote.heroTitle || parsedSections?.heroTitle || prev.heroTitle,
          eventName: resolvedEventName || parsedSections?.eventName || prev.eventName,
        }));

        if (parsedSections && typeof parsedSections === 'object' && (parsedSections as any).images) {
          setTemplateImages((prev: any) => ({
            ...prev,
            ...(parsedSections as any).images
          }));
        }
        if (parsedSections && typeof parsedSections === 'object' && (parsedSections as any).imagePublicIds) {
          setImagePublicIds((parsedSections as any).imagePublicIds);
        }
      }

      setSpeakers(spRes.data.data || []);
      setSessions(seRes.data.data || []);
      setSponsors(sponRes.data.data || []);
      setRegistrations(regRes.data.data?.registrations || []);
      setRegStats(regRes.data.data?.stats || { total: 0, checkedIn: 0 });

      if (contRes.data) {
        const cData = contRes.data.data;
        setContactMessages(Array.isArray(cData) ? cData : (cData?.messages || []));
        setUnreadContactsCount(cData?.unreadCount ?? contRes.data.unreadCount ?? 0);
      }
      if (subRes.data) {
        const sData = subRes.data.data;
        setSubscribers(Array.isArray(sData) ? sData : (sData?.subscribers || []));
        if (sData && typeof sData === 'object' && !Array.isArray(sData)) {
          setSubscriberCounts({
            total: sData.total || 0,
            subscribed: sData.activeCount || 0,
            unsubscribed: sData.unsubscribedCount || 0
          });
        } else if (subRes.data.counts) {
          setSubscriberCounts(subRes.data.counts);
        }
      }

      if (exhRes.data?.data) {
        setExhibitors(exhRes.data.data.exhibitors || []);
        if (exhRes.data.data.counts) {
          setExhibitorCounts(exhRes.data.data.counts);
        }
      }
    } catch (err) {
      console.error('Failed to load builder data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tenantId) {
      fetchData();
    }
  }, [tenantId]);

  // Handle Logo Upload from Local Computer via Cloudinary
  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
    setUploadingImageKey('logo');
    setUploadFeedback(null);
    try {
      const uploaded = await uploadTenantImage(tenantId, file, {
        context: 'LOGO',
        oldPublicId: themeConfig.logoPublicId,
      });
      setThemeConfig((prev: any) => ({
        ...prev,
        logoUrl: uploaded.url,
        logoPublicId: uploaded.publicId,
      }));
      setUploadFeedback({ type: 'success', message: 'Logo uploaded to Cloudinary! Click Save All Changes to publish.' });
      setTimeout(() => setUploadFeedback(null), 4000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to upload logo';
      setUploadFeedback({ type: 'error', message: msg });
      alert(msg);
    } finally {
      setUploadingImageKey(null);
      e.target.value = '';
    }
  };

  // Handle General Image File Upload via Cloudinary
  const handleImageUpload = async (key: string, file: File) => {
    if (!file || !tenantId) return;
    const context = key.startsWith('hero') || key === 'ctaBanner'
      ? 'HERO'
      : key.startsWith('gallery')
        ? 'GALLERY'
        : 'GENERAL';
    setUploadingImageKey(key);
    setUploadFeedback(null);
    try {
      const uploaded = await uploadTenantImage(tenantId, file, {
        context,
        oldPublicId: imagePublicIds[key],
      });
      setTemplateImages((prev: any) => ({
        ...prev,
        [key]: uploaded.url,
      }));
      setImagePublicIds((prev) => ({
        ...prev,
        [key]: uploaded.publicId,
      }));
      if (key === 'heroBg') {
        setThemeConfig((prev: any) => ({
          ...prev,
          heroBannerUrl: uploaded.url,
          heroBannerPublicId: uploaded.publicId,
        }));
      }
      setUploadFeedback({ type: 'success', message: 'Image uploaded to Cloudinary!' });
      setTimeout(() => setUploadFeedback(null), 3500);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to upload image';
      setUploadFeedback({ type: 'error', message: msg });
      alert(msg);
    } finally {
      setUploadingImageKey(null);
    }
  };

  const handleResetImage = (key: string, defaultUrl: string) => {
    setTemplateImages((prev: any) => ({
      ...prev,
      [key]: defaultUrl
    }));
  };

  const handleRemoveImage = async (key: string) => {
    const publicId = imagePublicIds[key];
    if (publicId && tenantId) {
      await deleteTenantImageByPublicId(tenantId, publicId).catch(() => {});
    }
    setTemplateImages((prev: any) => ({
      ...prev,
      [key]: ''
    }));
    setImagePublicIds((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Generate Suggested Logos dynamically based on Event Name
  const eventInitials = (eventDetails.name || 'CP')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w: string) => w[0].toUpperCase())
    .join('');

  const suggestedLogos = [
    {
      id: 'crest',
      name: 'Modern Gradient Crest',
      svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2384cc16"/><stop offset="100%" stop-color="%2322c55e"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(%23g1)"/><text x="32" y="42" font-family="sans-serif" font-weight="900" font-size="24" fill="%23000" text-anchor="middle">${eventInitials || 'EV'}</text></svg>`
    },
    {
      id: 'hexagon',
      name: 'Cyber Hex Shield',
      svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><polygon points="32,4 58,18 58,46 32,60 6,46 6,18" fill="%230f172a" stroke="%2338bdf8" stroke-width="4"/><text x="32" y="41" font-family="sans-serif" font-weight="800" font-size="20" fill="%2338bdf8" text-anchor="middle">${eventInitials || 'TC'}</text></svg>`
    },
    {
      id: 'crimson',
      name: 'Crimson Corporate Emblem',
      svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="%23dc2626"/><circle cx="32" cy="32" r="24" fill="%230b0f17"/><text x="32" y="41" font-family="sans-serif" font-weight="900" font-size="20" fill="%23fff" text-anchor="middle">${eventInitials || 'BC'}</text></svg>`
    },
    {
      id: 'orbital',
      name: 'Orbital Innovation Ring',
      svg: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="%2384cc16" stroke-width="3" stroke-dasharray="8 4"/><circle cx="32" cy="32" r="20" fill="%23050505"/><text x="32" y="40" font-family="sans-serif" font-weight="800" font-size="18" fill="%2384cc16" text-anchor="middle">${eventInitials || 'VX'}</text></svg>`
    }
  ];

  // Save All Changes (Event Details + Theme + Custom Components)
  const handleSaveAll = async (targetPublishState?: boolean) => {
    setSaving(true);
    setSaveSuccess(false);

    try {
      const currentEventName = eventDetails.name || eventDetails.title || tenant?.name || 'Confera Event';

      // 1. Build ISO date strings from date + time
      const startAt = new Date(`${eventDetails.startDate}T${eventDetails.startTime}:00`).toISOString();
      const endAt = new Date(`${eventDetails.endDate}T${eventDetails.endTime}:00`).toISOString();

      // 2. Update Tenant & Event in database
      const tenantPayload: any = {
        name: currentEventName,
        slug: eventDetails.slug,
        eventType: eventDetails.eventType,
        title: currentEventName,
        description: eventDetails.description,
        startAt,
        endAt,
        timezone: eventDetails.timezone,
        venueName: eventDetails.venueName,
        venueAddress: eventDetails.venueAddress,
        isOnline: eventDetails.isOnline,
        streamUrl: eventDetails.streamUrl,
        capacity: eventDetails.capacity
      };

      const tRes = await api.put(`/tenants/${tenantId}`, tenantPayload);
      setTenant(tRes.data.data);

      // 3. Package all custom template components inside sectionsConfig JSON for database persistence
      const activeTemplate = (themeConfig.templateKey && themeConfig.templateKey !== 'default') ? themeConfig.templateKey : 'design-conference';
      const builderPayload = {
        templateKey: activeTemplate,
        primaryColor: themeConfig.primaryColor,
        secondaryColor: themeConfig.secondaryColor,
        backgroundColor: themeConfig.backgroundColor,
        textColor: themeConfig.textColor,
        fontHeading: themeConfig.fontHeading,
        fontBody: themeConfig.fontBody,
        logoUrl: themeConfig.logoUrl,
        logoPublicId: themeConfig.logoPublicId || null,
        heroTitle: themeConfig.heroTitle,
        heroSubtitle: themeConfig.heroSubtitle,
        heroCtaText: themeConfig.heroCtaText,
        heroBannerUrl: themeConfig.heroBannerUrl,
        heroBannerPublicId: themeConfig.heroBannerPublicId || null,
        sectionsConfig: JSON.stringify({
          eventName: currentEventName,
          heroBadge: themeConfig.heroBadge,
          secondaryCtaText: themeConfig.secondaryCtaText,
          buttonRadius: themeConfig.buttonRadius,
          aboutTitle: themeConfig.aboutTitle,
          aboutDescription: themeConfig.aboutDescription,
          stat1Val: themeConfig.stat1Val, stat1Label: themeConfig.stat1Label,
          stat2Val: themeConfig.stat2Val, stat2Label: themeConfig.stat2Label,
          stat3Val: themeConfig.stat3Val, stat3Label: themeConfig.stat3Label,
          stat4Val: themeConfig.stat4Val, stat4Label: themeConfig.stat4Label,
          feat1Title: themeConfig.feat1Title, feat1Desc: themeConfig.feat1Desc,
          feat2Title: themeConfig.feat2Title, feat2Desc: themeConfig.feat2Desc,
          feat3Title: themeConfig.feat3Title, feat3Desc: themeConfig.feat3Desc,
          feat4Title: themeConfig.feat4Title, feat4Desc: themeConfig.feat4Desc,
          feat5Title: themeConfig.feat5Title, feat5Desc: themeConfig.feat5Desc,
          feat6Title: themeConfig.feat6Title, feat6Desc: themeConfig.feat6Desc,
          aboutHeading: themeConfig.aboutHeading,
          aboutQuote: themeConfig.aboutQuote,
          aboutQuoteAuthor: themeConfig.aboutQuoteAuthor,
          displayDates: themeConfig.displayDates,
          day1Date: themeConfig.day1Date,
          day2Date: themeConfig.day2Date,
          day3Date: themeConfig.day3Date,
          day4Date: themeConfig.day4Date,
          sponsorsTagline: themeConfig.sponsorsTagline,
          contactEmail: themeConfig.contactEmail,
          contactPhone: themeConfig.contactPhone,
          contactHeading: themeConfig.contactHeading,
          contactSubheading: themeConfig.contactSubheading,
          contactLocation: themeConfig.contactLocation,
          tier1Name: themeConfig.tier1Name, tier1Price: themeConfig.tier1Price, tier1Perks: themeConfig.tier1Perks,
          tier2Name: themeConfig.tier2Name, tier2Price: themeConfig.tier2Price, tier2Perks: themeConfig.tier2Perks,
          tier3Name: themeConfig.tier3Name, tier3Price: themeConfig.tier3Price, tier3Perks: themeConfig.tier3Perks,
          showHero: themeConfig.showHero,
          showSponsors: themeConfig.showSponsors,
          showAbout: themeConfig.showAbout,
          showFeatures: themeConfig.showFeatures,
          showSpeakers: themeConfig.showSpeakers,
          showAgenda: themeConfig.showAgenda,
          showTickets: themeConfig.showTickets,
          showRegistration: themeConfig.showRegistration,
          images: templateImages,
          imagePublicIds
        })
      };

      const bRes = await api.put(`/tenants/${tenantId}/builder`, builderPayload);
      if (bRes.data?.data) {
        setTenant((prev: any) => (prev ? { ...prev, themeConfig: bRes.data.data } : prev));
        setThemeConfig((prev: any) => ({
          ...prev,
          templateKey: bRes.data.data.templateKey || activeTemplate,
        }));
      }

      // 4. Optionally toggle publish state
      if (targetPublishState !== undefined) {
        const pubRes = await api.patch(`/tenants/${tenantId}/publish`, { publish: targetPublishState });
        setTenant(pubRes.data.data);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save all changes');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = () => {
    if (!tenant) return;
    const fullUrl = `${window.location.origin}/sites/${tenant.slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  // Speakers, Sessions, Sponsors Handlers

  // Upload speaker avatar from computer to Cloudinary
  const handleSpeakerPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEditing: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file || !tenantId) return;
    setUploadingImageKey('speaker-modal');
    try {
      const oldPublicId = isEditing && editingSpeaker ? editingSpeaker.avatarPublicId : (newSpeaker as any).avatarPublicId;
      const uploaded = await uploadTenantImage(tenantId, file, {
        context: 'SPEAKER',
        oldPublicId,
      });
      if (isEditing && editingSpeaker) {
        setEditingSpeaker({ ...editingSpeaker, avatarUrl: uploaded.url, avatarPublicId: uploaded.publicId });
      } else {
        setNewSpeaker((prev: any) => ({ ...prev, avatarUrl: uploaded.url, avatarPublicId: uploaded.publicId }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to upload speaker photo');
    } finally {
      setUploadingImageKey(null);
      e.target.value = '';
    }
  };

  // Update existing speaker avatar on backend
  const handleUpdateSpeakerPhoto = async (speakerId: string, avatarUrl: string, avatarPublicId?: string) => {
    setSpeakerUploadLoading(speakerId);
    try {
      await api.put(`/tenants/${tenantId}/speakers/${speakerId}`, { avatarUrl, ...(avatarPublicId && { avatarPublicId }) });
      setSpeakers(speakers.map((s: any) => s.id === speakerId ? { ...s, avatarUrl, ...(avatarPublicId && { avatarPublicId }) } : s));
    } catch (err) {
      alert('Failed to update speaker photo');
    } finally {
      setSpeakerUploadLoading(null);
    }
  };

  const handleCreateSpeaker = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/tenants/${tenantId}/speakers`, newSpeaker);
      setShowAddSpeaker(false);
      setNewSpeaker({ name: '', roleTitle: '', company: '', bio: '', avatarUrl: '/images/sarah-jenkins.jpg' });
      const res = await api.get(`/tenants/${tenantId}/speakers`);
      setSpeakers(res.data.data || []);
    } catch (err) { alert('Failed to add speaker'); }
  };

  const handleUpdateSpeaker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSpeaker) return;
    try {
      await api.put(`/tenants/${tenantId}/speakers/${editingSpeaker.id}`, editingSpeaker);
      setEditingSpeaker(null);
      const res = await api.get(`/tenants/${tenantId}/speakers`);
      setSpeakers(res.data.data || []);
    } catch (err) { alert('Failed to update speaker'); }
  };

  const handleDeleteSpeaker = async (id: string) => {
    if (!confirm('Remove this speaker?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/speakers/${id}`);
      setSpeakers(speakers.filter((s) => s.id !== id));
    } catch (err) { alert('Failed to delete speaker'); }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newSession,
        startAt: new Date(newSession.startAt).toISOString(),
        endAt: new Date(newSession.endAt).toISOString(),
      };
      await api.post(`/tenants/${tenantId}/sessions`, payload);
      setShowAddSession(false);
      setNewSession({ title: '', track: 'Day 1', room: 'Main Keynote Hall', startAt: '2026-11-25T09:00', endAt: '2026-11-25T10:15', description: '', speakerIds: '' });
      const res = await api.get(`/tenants/${tenantId}/sessions`);
      setSessions(res.data.data || []);
    } catch (err) { alert('Failed to add session'); }
  };

  const handleUpdateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;
    try {
      const payload = {
        title: editingSession.title,
        track: editingSession.track,
        room: editingSession.room,
        startAt: new Date(editingSession.startAt).toISOString(),
        endAt: new Date(editingSession.endAt).toISOString(),
        description: editingSession.description || '',
        speakerIds: editingSession.speakerIds || '',
      };
      await api.put(`/tenants/${tenantId}/sessions/${editingSession.id}`, payload);
      setEditingSession(null);
      const res = await api.get(`/tenants/${tenantId}/sessions`);
      setSessions(res.data.data || []);
    } catch (err) { alert('Failed to update session'); }
  };

  const handleDeleteSession = async (id: string) => {
    if (!confirm('Remove this session?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/sessions/${id}`);
      setSessions(sessions.filter((s) => s.id !== id));
    } catch (err) { alert('Failed to delete session'); }
  };

  const handleCreateSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/tenants/${tenantId}/sponsors`, newSponsor);
      setShowAddSponsor(false);
      setNewSponsor({ name: '', tier: 'PLATINUM', websiteUrl: 'https://example.com', logoUrl: '', logoPublicId: '' });
      const res = await api.get(`/tenants/${tenantId}/sponsors`);
      setSponsors(res.data.data || []);
    } catch (err) { alert('Failed to add sponsor'); }
  };

  const handleDeleteSponsor = async (id: string) => {
    if (!confirm('Remove this sponsor?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/sponsors/${id}`);
      setSponsors(sponsors.filter((s) => s.id !== id));
    } catch (err) { alert('Failed to delete sponsor'); }
  };

  const handleToggleCheckIn = async (regId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/tenants/${tenantId}/registrations/${regId}/check-in`, { checkedIn: !currentStatus });
      const res = await api.get(`/tenants/${tenantId}/registrations`);
      setRegistrations(res.data.data?.registrations || []);
      setRegStats(res.data.data?.stats || { total: 0, checkedIn: 0 });
    } catch (err) { alert('Check-in status update failed'); }
  };

  const handleExportCsv = () => {
    window.open(`/api/tenants/${tenantId}/registrations/export`, '_blank');
  };

  // Contact Inquiries Handlers
  const handleUpdateContactStatus = async (contactId: string, status: string) => {
    try {
      const res = await api.put(`/tenants/${tenantId}/contacts/${contactId}/status`, { status });
      if (res.data?.success) {
        setContactMessages((prev) =>
          prev.map((c) => (c.id === contactId ? { ...c, status } : c))
        );
        if (selectedMessage && selectedMessage.id === contactId) {
          setSelectedMessage((prev: any) => ({ ...prev, status }));
        }
        const refreshed = await api.get(`/tenants/${tenantId}/contacts`);
        if (refreshed.data?.data) {
          const cData = refreshed.data.data;
          setContactMessages(Array.isArray(cData) ? cData : (cData?.messages || []));
          setUnreadContactsCount(cData?.unreadCount ?? refreshed.data.unreadCount ?? 0);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update message status');
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this inquiry message?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/contacts/${contactId}`);
      setContactMessages((prev) => prev.filter((c) => c.id !== contactId));
      if (selectedMessage && selectedMessage.id === contactId) {
        setSelectedMessage(null);
      }
      const refreshed = await api.get(`/tenants/${tenantId}/contacts`);
      if (refreshed.data?.data) {
        const cData = refreshed.data.data;
        setUnreadContactsCount(cData?.unreadCount ?? refreshed.data.unreadCount ?? 0);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete inquiry');
    }
  };

  // Newsletter Handlers
  const handleToggleSubscriberStatus = async (subscriberId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'SUBSCRIBED' ? 'UNSUBSCRIBED' : 'SUBSCRIBED';
    try {
      const res = await api.put(`/tenants/${tenantId}/subscribers/${subscriberId}/status`, { status: newStatus });
      if (res.data?.success) {
        const refreshed = await api.get(`/tenants/${tenantId}/subscribers`);
        if (refreshed.data?.data) {
          const sData = refreshed.data.data;
          setSubscribers(Array.isArray(sData) ? sData : (sData?.subscribers || []));
          if (sData && typeof sData === 'object' && !Array.isArray(sData)) {
            setSubscriberCounts({
              total: sData.total || 0,
              subscribed: sData.activeCount || 0,
              unsubscribed: sData.unsubscribedCount || 0
            });
          } else if (refreshed.data.counts) {
            setSubscriberCounts(refreshed.data.counts);
          }
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update subscriber status');
    }
  };

  const handleDeleteSubscriber = async (subscriberId: string) => {
    if (!confirm('Are you sure you want to remove this subscriber?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/subscribers/${subscriberId}`);
      setSubscribers((prev) => prev.filter((s) => s.id !== subscriberId));
      const refreshed = await api.get(`/tenants/${tenantId}/subscribers`);
      if (refreshed.data?.data) {
        const sData = refreshed.data.data;
        if (sData && typeof sData === 'object' && !Array.isArray(sData)) {
          setSubscriberCounts({
            total: sData.total || 0,
            subscribed: sData.activeCount || 0,
            unsubscribed: sData.unsubscribedCount || 0
          });
        } else if (refreshed.data.counts) {
          setSubscriberCounts(refreshed.data.counts);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove subscriber');
    }
  };

  const handleExportSubscribersCsv = () => {
    window.open(`/api/tenants/${tenantId}/subscribers/export/csv`, '_blank');
  };

  // Exhibitor Handlers
  const handleCreateExhibitor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post(`/tenants/${tenantId}/exhibitors`, newExhibitor);
      if (res.data?.success) {
        setShowAddExhibitor(false);
        setNewExhibitor({
          companyName: '',
          name: '',
          email: '',
          phone: '',
          description: '',
          boothNumber: '',
          hall: '',
          category: 'Robotics',
          country: 'United States',
          websiteUrl: '',
          logoUrl: '',
          products: '',
          status: 'APPROVED',
        });
        const refreshed = await api.get(`/tenants/${tenantId}/exhibitors`);
        if (refreshed.data?.data) {
          setExhibitors(refreshed.data.data.exhibitors || []);
          if (refreshed.data.data.counts) setExhibitorCounts(refreshed.data.data.counts);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add exhibitor');
    }
  };

  const handleUpdateExhibitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExhibitor) return;
    try {
      const res = await api.put(`/tenants/${tenantId}/exhibitors/${editingExhibitor.id}`, editingExhibitor);
      if (res.data?.success) {
        setEditingExhibitor(null);
        const refreshed = await api.get(`/tenants/${tenantId}/exhibitors`);
        if (refreshed.data?.data) {
          setExhibitors(refreshed.data.data.exhibitors || []);
          if (refreshed.data.data.counts) setExhibitorCounts(refreshed.data.data.counts);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update exhibitor');
    }
  };

  const handleUpdateExhibitorStatus = async (exhibitorId: string, status: string, rejectionReason?: string) => {
    try {
      const res = await api.patch(`/tenants/${tenantId}/exhibitors/${exhibitorId}/status`, { status, rejectionReason });
      if (res.data?.success) {
        if (selectedExhibitorDetails && selectedExhibitorDetails.id === exhibitorId) {
          setSelectedExhibitorDetails((prev: any) => ({ ...prev, status }));
        }
        const refreshed = await api.get(`/tenants/${tenantId}/exhibitors`);
        if (refreshed.data?.data) {
          setExhibitors(refreshed.data.data.exhibitors || []);
          if (refreshed.data.data.counts) setExhibitorCounts(refreshed.data.data.counts);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteExhibitor = async (exhibitorId: string) => {
    if (!confirm('Are you sure you want to remove this exhibitor?')) return;
    try {
      await api.delete(`/tenants/${tenantId}/exhibitors/${exhibitorId}`);
      setExhibitors((prev) => prev.filter((ex) => ex.id !== exhibitorId));
      if (selectedExhibitorDetails && selectedExhibitorDetails.id === exhibitorId) {
        setSelectedExhibitorDetails(null);
      }
      const refreshed = await api.get(`/tenants/${tenantId}/exhibitors`);
      if (refreshed.data?.data?.counts) {
        setExhibitorCounts(refreshed.data.data.counts);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove exhibitor');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-[#9497a9]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-lime-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Opening Website Customizer...</p>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="p-8 text-center text-[#9497a9] bg-white min-h-screen">
        <h2 className="text-lg font-bold">Tenant not found</h2>
        <Link to="/dashboard" className="text-lime-400 mt-2 inline-block">Return to Dashboard</Link>
      </div>
    );
  }

  const isVisionary = themeConfig.templateKey === 'visionary-future';
  const isCrimson = themeConfig.templateKey === 'crimson-enterprise';

  const filteredRegistrations = registrations.filter(
    (r) =>
      r.attendeeName.toLowerCase().includes(searchAttendee.toLowerCase()) ||
      r.attendeeEmail.toLowerCase().includes(searchAttendee.toLowerCase()) ||
      r.ticketCode.toLowerCase().includes(searchAttendee.toLowerCase())
  );

  const filteredContacts = contactMessages.filter((c) => {
    const matchesFilter = inquiryFilter === 'ALL' || c.status === inquiryFilter;
    const matchesSearch = !searchInquiry ||
      c.name?.toLowerCase().includes(searchInquiry.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchInquiry.toLowerCase()) ||
      c.subject?.toLowerCase().includes(searchInquiry.toLowerCase()) ||
      c.message?.toLowerCase().includes(searchInquiry.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredSubscribers = subscribers.filter((s) => {
    const matchesFilter = subscriberFilter === 'ALL' || s.status === subscriberFilter;
    const matchesSearch = !searchSubscriber || s.email?.toLowerCase().includes(searchSubscriber.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredExhibitorsList = exhibitors.filter((ex) => {
    const matchesStatus = exhibitorStatusFilter === 'ALL' || ex.status === exhibitorStatusFilter;
    const matchesCategory = exhibitorCategoryFilter === 'ALL' || ex.category === exhibitorCategoryFilter;
    const matchesSearch = !searchExhibitor ||
      ex.companyName?.toLowerCase().includes(searchExhibitor.toLowerCase()) ||
      ex.name?.toLowerCase().includes(searchExhibitor.toLowerCase()) ||
      ex.email?.toLowerCase().includes(searchExhibitor.toLowerCase()) ||
      ex.boothNumber?.toLowerCase().includes(searchExhibitor.toLowerCase()) ||
      ex.category?.toLowerCase().includes(searchExhibitor.toLowerCase());
    return matchesStatus && matchesCategory && matchesSearch;
  });

  const buildPreviewSite = (activeTemplateKey: string) => {
    const currentEventName = eventDetails.name || tenant?.name || 'Confera Event';
    return {
      id: tenantId,
      name: currentEventName,
      slug: eventDetails.slug || tenant?.slug || 'event',
      eventType: eventDetails.eventType || 'CONFERENCE',
      isPublished: tenant?.isPublished || false,
      themeConfig: {
        ...themeConfig,
        templateKey: activeTemplateKey,
        eventName: currentEventName,
        heroTitle: themeConfig.heroTitle,
        sectionsConfig: JSON.stringify({
          ...themeConfig,
          eventName: currentEventName,
          heroTitle: themeConfig.heroTitle,
          images: templateImages
        })
      },
      event: {
        id: tenant?.event?.id || 'preview-event',
        title: currentEventName,
        tagline: eventDetails.description || themeConfig.heroSubtitle,
        description: eventDetails.description,
        type: eventDetails.eventType || 'CONFERENCE',
        startAt: new Date(`${eventDetails.startDate}T${eventDetails.startTime}:00`).toISOString(),
        endAt: new Date(`${eventDetails.endDate}T${eventDetails.endTime}:00`).toISOString(),
        venueName: eventDetails.venueName || (
          activeTemplateKey === 'music-festival'
            ? 'Riverside Park Amphitheater, Austin TX'
            : activeTemplateKey === 'education-summit'
            ? 'Harvard Science Center, Cambridge MA'
            : activeTemplateKey === 'exhibition-trade-show'
            ? 'McCormick Place Convention & Exhibition Center'
            : 'San Diego Convention Center, CA'
        ),
        venueAddress: eventDetails.venueAddress || '',
        capacity: eventDetails.capacity || 1000,
        isOnline: eventDetails.isOnline || false,
        streamUrl: eventDetails.streamUrl || ''
      },
      speakers: speakers || [],
      sponsors: sponsors || [],
      sessions: sessions || [],
      exhibitors: exhibitors || []
    };
  };

  return (
    <div className="h-dvh overflow-hidden flex flex-col bg-white text-[#101114] font-sans">
      {/* ========================================================= */}
      {/* TOP STUDIO NAVIGATION & PUBLISH CONTROLS                  */}
      {/* ========================================================= */}
      <header className="min-h-16 shrink-0 py-2 md:py-0 border-b border-[#dedee5] bg-white/95 backdrop-blur-md px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2 z-40">
        <div className="flex items-center space-x-2 sm:space-x-4 min-w-0">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl hover:bg-[#f0f0f5] text-[#9497a9] hover:text-[#101114] transition shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-[#101114] text-sm truncate max-w-[140px] sm:max-w-xs">{eventDetails.name || tenant.name}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tenant.isPublished
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
              >
                {tenant.isPublished ? 'PUBLISHED' : 'DRAFT'}
              </span>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#9497a9] font-mono">
              <span className="truncate max-w-[120px] sm:max-w-[200px]">/sites/{tenant.slug}</span>
              <button
                onClick={handleCopyUrl}
                className="text-[#9497a9] hover:text-[#101114] flex items-center space-x-0.5 transition"
                title="Copy live site URL"
              >
                <Copy className="w-3 h-3" />
                <span className="text-[10px] font-sans">{copiedUrl ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Device Viewport switchers */}
        <div className="hidden lg:flex items-center bg-[#f0f0f5]/80 rounded-xl p-1 border border-[#dedee5]/60">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded-lg text-xs flex items-center space-x-1.5 transition ${viewport === 'desktop' ? 'bg-[#7132f5] text-white font-medium shadow' : 'text-[#9497a9] hover:text-[#101114]'
              }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded-lg text-xs flex items-center space-x-1.5 transition ${viewport === 'tablet' ? 'bg-[#7132f5] text-white font-medium shadow' : 'text-[#9497a9] hover:text-[#101114]'
              }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet (768px)</span>
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded-lg text-xs flex items-center space-x-1.5 transition ${viewport === 'mobile' ? 'bg-[#7132f5] text-white font-medium shadow' : 'text-[#9497a9] hover:text-[#101114]'
              }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile (375px)</span>
          </button>
        </div>

        {/* Action Buttons: Save Draft, Publish, Visit */}
        <div className="w-full sm:w-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2.5">
          <button
            onClick={() => handleSaveAll(false)}
            disabled={saving}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#dedee5] bg-[#f0f0f5] text-[#686b82] hover:bg-[#e8e8f0] transition"
          >
            Save Draft
          </button>

          <button
            onClick={() => handleSaveAll(!tenant.isPublished)}
            disabled={saving}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${tenant.isPublished
              ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
              : 'border-emerald-500/80 bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
              }`}
          >
            {tenant.isPublished ? 'Unpublish to Draft' : 'Publish Live'}
          </button>

          <Link
            to={`/sites/${tenant.slug}`}
            target="_blank"
            className="inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f0f0f5] text-[#101114] hover:bg-[#e8e8f0] hover:text-[#101114] transition"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Preview Live</span>
          </Link>

          <button
            onClick={() => handleSaveAll()}
            disabled={saving}
            className="inline-flex items-center space-x-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold bg-[#7132f5] hover:bg-[#6020e0] text-white shadow-md shadow-[#7132f5]/25 transition disabled:opacity-50"
          >
            {saveSuccess ? (
              <>
                <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span className="sm:hidden">{saving ? 'Saving...' : 'Save'}</span>
                <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save All Changes'}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Panel Switcher (Editor vs Live Preview) */}
      <div className="md:hidden flex border-b border-[#dedee5] bg-[#fafafc] px-3 py-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setMobilePanel('editor')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            mobilePanel === 'editor'
              ? 'bg-[#7132f5] text-white shadow-sm'
              : 'bg-white border border-[#dedee5] text-[#686b82]'
          }`}
        >
          Editor Controls
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('preview')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            mobilePanel === 'preview'
              ? 'bg-[#7132f5] text-white shadow-sm'
              : 'bg-white border border-[#dedee5] text-[#686b82]'
          }`}
        >
          Live Preview
        </button>
      </div>

      {/* ========================================================= */}
      {/* MAIN BUILDER WORKSPACE                                    */}
      {/* ========================================================= */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        {/* Left Side: All Editable Components */}
        <div className={`${mobilePanel === 'editor' ? 'flex' : 'hidden md:flex'} w-full md:w-[360px] lg:w-[440px] xl:w-[520px] h-full min-h-0 bg-[#fafafc] border-r border-[#dedee5] flex-col shrink-0 overflow-hidden`}>
          {/* Scrollable Tabs */}
          <div className="flex border-b border-[#dedee5] px-3 pt-2 overflow-x-auto scrollbar-none bg-[#fafafc]/90 gap-1 shrink-0">
            {[
              { id: 'details', label: 'Event Details', icon: <Calendar className="w-3.5 h-3.5" /> },
              { id: 'logo', label: 'Logo Selection', icon: <ImageIcon className="w-3.5 h-3.5" /> },
              { id: 'templates', label: 'Templates', icon: <Layout className="w-3.5 h-3.5" /> },
              { id: 'images', label: 'Images', icon: <Camera className="w-3.5 h-3.5" /> },
              { id: 'style', label: 'Style & Fonts', icon: <Palette className="w-3.5 h-3.5" /> },
              { id: 'hero', label: 'Hero Banner', icon: <Sliders className="w-3.5 h-3.5" /> },
              { id: 'about', label: 'About & Stats', icon: <Info className="w-3.5 h-3.5" /> },
              { id: 'features', label: 'Value Gain', icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'tickets', label: 'Pass Tiers', icon: <DollarSign className="w-3.5 h-3.5" /> },
              { id: 'speakers', label: `Speakers (${speakers.length})`, icon: <Users className="w-3.5 h-3.5" /> },
              { id: 'agenda', label: `Agenda (${sessions.length})`, icon: <Clock className="w-3.5 h-3.5" /> },
              { id: 'sponsors', label: `Sponsors (${sponsors.length})`, icon: <Award className="w-3.5 h-3.5" /> },
              { id: 'exhibitors', label: `Exhibitors (${exhibitorCounts.pending > 0 ? `${exhibitorCounts.pending} new` : exhibitors.length})`, icon: <Store className="w-3.5 h-3.5" /> },
              { id: 'attendees', label: `Roster (${regStats.total})`, icon: <UserCheck className="w-3.5 h-3.5" /> },
              { id: 'inquiries', label: `Inquiries (${unreadContactsCount > 0 ? `${unreadContactsCount} new` : contactMessages.length})`, icon: <Mail className="w-3.5 h-3.5" /> },
              { id: 'subscribers', label: `Subscribers (${subscribers.length})`, icon: <Send className="w-3.5 h-3.5" /> },
              { id: 'payments', label: 'Payments', icon: <CreditCard className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-1.5 py-2.5 px-3 border-b-2 text-xs font-semibold whitespace-nowrap transition ${activeTab === tab.id
                  ? 'border-[#7132f5] text-[#7132f5] bg-[#f5f0ff]/50'
                  : 'border-transparent text-[#9497a9] hover:text-[#101114]'
                  }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Form Content */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-6">
            {/* 1. EVENT DETAILS TAB */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-[#101114] mb-1">Event Details</h3>
                  <p className="text-xs text-[#9497a9]">
                    Configure your event name, format type, dates, schedule times, and location
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Website Name</label>
                  <input
                    type="text"
                    value={eventDetails.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setEventDetails((prev: any) => ({ ...prev, name, title: name }));
                      setThemeConfig((prev: any) => ({ ...prev, eventName: name }));
                    }}
                    placeholder="e.g. Visionary Tech Conference 2026"
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#7132f5]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Unique Website URL Slug</label>
                  <div className="flex items-center">
                    <span className="text-xs text-[#686b82] font-mono mr-1.5">/sites/</span>
                    <input
                      type="text"
                      value={eventDetails.slug}
                      onChange={(e) => setEventDetails({ ...eventDetails, slug: e.target.value })}
                      placeholder="visionary-tech-conf"
                      className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs font-mono text-[#7132f5] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#686b82] mb-1">Event Type</label>
                    <select
                      value={eventDetails.eventType}
                      onChange={(e) => setEventDetails({ ...eventDetails, eventType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                    >
                      <option value="CONFERENCE">Conference</option>
                      <option value="WEBINAR">Virtual Webinar</option>
                      <option value="EXPO">Expo / Summit</option>
                      <option value="SYMPOSIUM">Academic Symposium</option>
                      <option value="MEETUP">Community Meetup</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#686b82] mb-1">Expected Capacity</label>
                    <input
                      type="number"
                      value={eventDetails.capacity}
                      onChange={(e) => setEventDetails({ ...eventDetails, capacity: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Event Description</label>
                  <textarea
                    rows={3}
                    value={eventDetails.description}
                    onChange={(e) => setEventDetails({ ...eventDetails, description: e.target.value })}
                    placeholder="Provide a comprehensive summary of the event scope, key themes, and learning outcomes..."
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] leading-relaxed"
                  />
                </div>

                {/* Date & Time Grid */}
                <div className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5] space-y-3">
                  <div className="text-xs font-bold text-[#101114]">Date & Timing</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#9497a9]">Start Date</label>
                      <input
                        type="date"
                        value={eventDetails.startDate}
                        onChange={(e) => setEventDetails({ ...eventDetails, startDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#9497a9]">Start Time</label>
                      <input
                        type="time"
                        value={eventDetails.startTime}
                        onChange={(e) => setEventDetails({ ...eventDetails, startTime: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#9497a9]">End Date</label>
                      <input
                        type="date"
                        value={eventDetails.endDate}
                        onChange={(e) => setEventDetails({ ...eventDetails, endDate: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#9497a9]">End Time</label>
                      <input
                        type="time"
                        value={eventDetails.endTime}
                        onChange={(e) => setEventDetails({ ...eventDetails, endTime: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                  </div>
                </div>

                {/* Location & Venue */}
                <div className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#101114]">Event Location</span>
                    <label className="flex items-center space-x-2 text-xs text-[#686b82] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={eventDetails.isOnline}
                        onChange={(e) => setEventDetails({ ...eventDetails, isOnline: e.target.checked })}
                        className="rounded border-[#dedee5] text-blue-600 focus:ring-0"
                      />
                      <span>Online / Virtual Broadcast</span>
                    </label>
                  </div>

                  {!eventDetails.isOnline ? (
                    <>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#9497a9] mb-0.5">Venue Name</label>
                        <input
                          type="text"
                          value={eventDetails.venueName}
                          onChange={(e) => setEventDetails({ ...eventDetails, venueName: e.target.value })}
                          placeholder="e.g. Moscone Convention Center"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#9497a9] mb-0.5">Physical Address</label>
                        <input
                          type="text"
                          value={eventDetails.venueAddress}
                          onChange={(e) => setEventDetails({ ...eventDetails, venueAddress: e.target.value })}
                          placeholder="747 Howard St, San Francisco, CA"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#9497a9] mb-0.5">Virtual Stream URL</label>
                      <input
                        type="url"
                        value={eventDetails.streamUrl}
                        onChange={(e) => setEventDetails({ ...eventDetails, streamUrl: e.target.value })}
                        placeholder="https://stream.yourconference.io/live"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. LOGO SELECTION TAB */}
            {activeTab === 'logo' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-[#101114] mb-1">Logo Selection & Upload</h3>
                  <p className="text-xs text-[#9497a9]">
                    Pick a suggested professional logo generated from your event name, or upload your own image file.
                  </p>
                </div>

                {/* Upload from Computer Box */}
                <div className="p-4 rounded-2xl border-2 border-dashed border-[#dedee5] bg-[#f0f0f5]/40 text-center hover:border-[#dedee5] transition">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleLogoFileUpload}
                    className="hidden"
                  />

                  {themeConfig.logoUrl ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={themeConfig.logoUrl}
                        alt="Current Logo"
                        className="w-16 h-16 object-contain rounded-xl bg-black/40 p-1 border border-[#dedee5] mb-3"
                      />
                      <span className="text-xs text-lime-400 font-semibold mb-2">Active Logo Loaded</span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[#101114] text-xs font-semibold"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Different File</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-8 h-8 text-[#9497a9] mx-auto mb-2" />
                      <div className="text-xs font-bold text-[#101114]">Upload Logo from Computer</div>
                      <p className="text-[11px] text-[#9497a9] mt-1 mb-3">Supports PNG, JPG, SVG, WebP</p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-[#101114] text-xs font-bold shadow-md"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Choose Image File</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Suggested Logos Generated from Event Name */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#101114]">
                      Suggested Logos for "{eventDetails.name || 'Your Event'}"
                    </span>
                    <span className="text-[10px] text-lime-400 font-mono">1-Click Apply</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {suggestedLogos.map((sug) => (
                      <div
                        key={sug.id}
                        className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-between ${themeConfig.logoUrl === sug.svg
                          ? 'border-lime-500 bg-lime-950/30 ring-1 ring-lime-500'
                          : 'border-[#dedee5] bg-[#f0f0f5]/50 hover:border-[#dedee5]'
                          }`}
                      >
                        <img src={sug.svg} alt={sug.name} className="w-12 h-12 mb-2" />
                        <div className="text-[11px] font-semibold text-[#101114] mb-2">{sug.name}</div>
                        <button
                          type="button"
                          onClick={() => setThemeConfig({ ...themeConfig, logoUrl: sug.svg })}
                          className={`w-full py-1 rounded-lg text-[10px] font-bold transition ${themeConfig.logoUrl === sug.svg
                            ? 'bg-lime-400 text-black'
                            : 'bg-[#e8e8f0] text-[#101114] hover:bg-slate-600'
                            }`}
                        >
                          {themeConfig.logoUrl === sug.svg ? 'Active Logo' : 'Apply Logo'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Direct Logo Image URL</label>
                  <input
                    type="text"
                    value={themeConfig.logoUrl || ''}
                    onChange={(e) => setThemeConfig({ ...themeConfig, logoUrl: e.target.value })}
                    placeholder="https://example.com/logo.png"
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] font-mono"
                  />
                </div>
              </div>
            )}

            {/* 3. TEMPLATES TAB */}
            {activeTab === 'templates' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-[#101114] mb-1">Website Templates</h3>
                  <p className="text-xs text-[#9497a9]">
                    Select a production template system for your conference. Switch templates instantly without losing your event data.
                  </p>
                </div>

                {/* 1. Design Conference (First Complete Confera Template) */}
                <div
                  className={`p-4 rounded-2xl border transition-all ${
                    themeConfig.templateKey === 'design-conference'
                      ? 'border-[#7132f5] bg-[#f5f0ff]/40 ring-2 ring-[#7132f5]/20 shadow-md'
                      : 'border-[#dedee5] bg-white hover:border-[#7132f5]/60'
                  }`}
                >
                  <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 mb-3 border border-slate-200">
                    <img
                      src="/templates/conference/images/gallery/design-conf-preview.jpg"
                      alt="Design Conference Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#7132f5] text-white shadow-sm">
                        {themeConfig.templateKey === 'design-conference' ? 'Active Template' : 'Recommended'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#101114]">Design Conference</h4>
                      <p className="text-[11px] text-[#686b82] mt-0.5 leading-relaxed">
                        Grand design-conference layout featuring 4-day interactive agenda tabs, visionary speakers grid, early-bird passes, and responsive sponsor showcase.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 my-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                      4-Day Schedule
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                      Visionary Speakers
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                      Digital Pass Barcode
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#dedee5] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#9497a9]">key: design-conference</span>
                    <button
                      type="button"
                      onClick={() => {
                        setThemeConfig({
                          ...themeConfig,
                          templateKey: 'design-conference',
                          primaryColor: '#7132f5',
                          secondaryColor: '#101114'
                        });
                        setTemplateImages({
                          heroBg: DEFAULT_CONFERENCE_IMAGES.heroBg,
                          heroSecondary: DEFAULT_CONFERENCE_IMAGES.heroSecondary,
                          ctaBanner: DEFAULT_CONFERENCE_IMAGES.heroSecondary,
                          introImg: DEFAULT_CONFERENCE_IMAGES.introImg,
                          feature1: DEFAULT_CONFERENCE_IMAGES.features[0],
                          feature2: DEFAULT_CONFERENCE_IMAGES.features[1],
                          feature3: DEFAULT_CONFERENCE_IMAGES.features[2],
                          feature4: DEFAULT_CONFERENCE_IMAGES.features[3],
                          gallery1: DEFAULT_CONFERENCE_IMAGES.gallery[0],
                          gallery2: DEFAULT_CONFERENCE_IMAGES.gallery[1],
                          gallery3: DEFAULT_CONFERENCE_IMAGES.gallery[2],
                          gallery4: DEFAULT_CONFERENCE_IMAGES.gallery[3],
                          gallery5: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery5,
                          gallery6: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery6,
                        });
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                        themeConfig.templateKey === 'design-conference'
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#7132f5] hover:bg-[#6020e0] text-white shadow-sm'
                      }`}
                    >
                      {themeConfig.templateKey === 'design-conference' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <span>Apply Template</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 2. Music Festival Template */}
                <div
                  className={`p-4 rounded-2xl border transition-all ${
                    themeConfig.templateKey === 'music-festival'
                      ? 'border-[#c026d3] bg-[#fdf4ff] ring-2 ring-[#c026d3]/20 shadow-md'
                      : 'border-[#dedee5] bg-white hover:border-[#c026d3]/60'
                  }`}
                >
                  <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 mb-3 border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80"
                      alt="Music Festival Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#c026d3] text-white shadow-sm">
                        {themeConfig.templateKey === 'music-festival' ? 'Active Template' : 'Music & Concerts'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#101114]">Music Festival</h4>
                      <p className="text-[11px] text-[#686b82] mt-0.5 leading-relaxed">
                        High-energy concert and festival layout with artist lineups, multi-stage performance schedules, ticket packages, fan reviews, and gallery lightbox.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 my-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-fuchsia-50 text-fuchsia-700">
                      Artist Lineup
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-fuchsia-50 text-fuchsia-700">
                      Multi-Stage Agenda
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-fuchsia-50 text-fuchsia-700">
                      Festival Gallery
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#dedee5] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#9497a9]">key: music-festival</span>
                    <button
                      type="button"
                      onClick={() => {
                        setThemeConfig({
                          ...themeConfig,
                          templateKey: 'music-festival',
                          primaryColor: '#c026d3',
                          secondaryColor: '#ea580c'
                        });
                        setTemplateImages({
                          heroBg: DEFAULT_MUSIC_FESTIVAL_IMAGES.heroBg,
                          heroSecondary: DEFAULT_MUSIC_FESTIVAL_IMAGES.heroSecondary,
                          ctaBanner: DEFAULT_MUSIC_FESTIVAL_IMAGES.ctaBanner,
                          introImg: DEFAULT_MUSIC_FESTIVAL_IMAGES.introImg,
                          feature1: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1,
                          feature2: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature2,
                          feature3: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature3,
                          feature4: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature4,
                          gallery1: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery1,
                          gallery2: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery2,
                          gallery3: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery3,
                          gallery4: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery4,
                          gallery5: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery5,
                          gallery6: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery6,
                        });
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                        themeConfig.templateKey === 'music-festival'
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#c026d3] hover:bg-[#a21caf] text-white shadow-sm'
                      }`}
                    >
                      {themeConfig.templateKey === 'music-festival' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <span>Apply Template</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 3. Education Summit (Production Template) */}
                <div className={`p-4 rounded-2xl border transition-all ${themeConfig.templateKey === 'education-summit' ? 'border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/20' : 'border-[#dedee5] bg-white'}`}>
                  <div className="relative h-32 rounded-xl overflow-hidden bg-slate-100 mb-3 border border-slate-200">
                    <img
                      src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80"
                      alt="Education Summit Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-700 text-white">
                        Light Theme
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#101114]">Education Summit</h4>
                      <p className="text-[11px] text-[#686b82] mt-0.5 leading-relaxed">
                        Academic and educational conference theme with learning labs, faculty directory, interactive curriculum schedule, accredited CEU badges, and registration packages.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 my-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                      Curriculum Tracks
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                      Faculty Directory
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                      Education Gallery
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">
                      CEU Credits
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#dedee5] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#9497a9]">key: education-summit</span>
                    <button
                      type="button"
                      onClick={() => {
                        setThemeConfig({
                          ...themeConfig,
                          templateKey: 'education-summit',
                          primaryColor: '#1d4ed8',
                          secondaryColor: '#0f172a'
                        });
                        setTemplateImages({
                          heroBg: DEFAULT_EDUCATION_SUMMIT_IMAGES.heroBg,
                          heroSecondary: DEFAULT_EDUCATION_SUMMIT_IMAGES.heroSecondary,
                          ctaBanner: DEFAULT_EDUCATION_SUMMIT_IMAGES.ctaBanner,
                          introImg: DEFAULT_EDUCATION_SUMMIT_IMAGES.introImg,
                          feature1: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature1,
                          feature2: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature2,
                          feature3: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature3,
                          feature4: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature4,
                          gallery1: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery1,
                          gallery2: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery2,
                          gallery3: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery3,
                          gallery4: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery4,
                          gallery5: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery5,
                          gallery6: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery6,
                        });
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                        themeConfig.templateKey === 'education-summit'
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm'
                      }`}
                    >
                      {themeConfig.templateKey === 'education-summit' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <span>Apply Template</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 4. Exhibition & Trade Show (Production Starter Layout) */}
                <div className={`p-4 rounded-2xl border transition-all ${themeConfig.templateKey === 'exhibition-trade-show' ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/20 bg-orange-50/20' : 'border-[#dedee5] bg-white'}`}>
                  <div className="relative h-32 rounded-xl overflow-hidden bg-slate-900 mb-3 border border-slate-200">
                    <img
                      src="/templates/exhibition/images/hero-hall.jpg"
                      alt="Exhibition & Trade Show Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FF6B00] text-white shadow-sm">
                        {themeConfig.templateKey === 'exhibition-trade-show' ? 'Active Template' : 'Trade Show & Expo'}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-[#101114]">Exhibition & Trade Show</h4>
                  <p className="text-[11px] text-[#686b82] mt-0.5">
                    Light modern expo layout inspired by Evevit: interactive booth map, exhibitor directory, session streams, and multi-tier badges.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1 mb-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 text-[#FF6B00]">
                      Interactive Floor Plan
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 text-[#FF6B00]">
                      Exhibitors Directory
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-orange-50 text-[#FF6B00]">
                      Booth Inspector
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#dedee5] flex items-center justify-between">
                    <span className="text-[11px] font-mono text-[#9497a9]">key: exhibition-trade-show</span>
                    <button
                      type="button"
                      onClick={() => {
                        setThemeConfig({
                          ...themeConfig,
                          templateKey: 'exhibition-trade-show',
                          primaryColor: '#FF6B00',
                          secondaryColor: '#0A1128'
                        });
                        setTemplateImages({
                          heroBg: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroBg,
                          heroSecondary: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroSecondary,
                          ctaBanner: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.ctaBanner,
                          introImg: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.introImg,
                          feature1: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature1,
                          feature2: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature2,
                          feature3: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature3,
                          feature4: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature4,
                          gallery1: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery1,
                          gallery2: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery2,
                          gallery3: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery3,
                          gallery4: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery4,
                          gallery5: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery5,
                          gallery6: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery6,
                        });
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                        themeConfig.templateKey === 'exhibition-trade-show'
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-sm'
                      }`}
                    >
                      {themeConfig.templateKey === 'exhibition-trade-show' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <span>Apply Template</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 3.5. IMAGES MANAGEMENT TAB */}
            {activeTab === 'images' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-[#101114] mb-1">Images Management</h3>
                  <p className="text-xs text-[#9497a9]">
                    Customize imagery across hero, feature pillars, keynote speakers, sponsors, and gallery sections.
                  </p>
                </div>

                {/* Category Sub-tabs */}
                <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#f0f0f5] border border-[#dedee5]">
                  {[
                    { id: 'hero', label: 'Hero Images' },
                    { id: 'features', label: 'Feature Images' },
                    { id: 'speakers', label: `Speakers (${speakers.length})` },
                    { id: 'sponsors', label: `Sponsors (${sponsors.length})` },
                    { id: 'other', label: 'Other Images' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveImageCategory(cat.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        activeImageCategory === cat.id
                          ? 'bg-[#7132f5] text-white shadow-sm'
                          : 'text-[#686b82] hover:text-[#101114]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Formats Note */}
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] flex flex-wrap items-center justify-between gap-2">
                  <span>Supports JPG, PNG, WebP up to 5MB. Updates reflect immediately in live preview.</span>
                  <span className="font-mono text-[10px] uppercase font-bold text-blue-700">Per-Tenant Isolated</span>
                </div>

                {/* CATEGORY 1: HERO IMAGES */}
                {activeImageCategory === 'hero' && (
                  <div className="space-y-4">
                    {/* Hero Background Image */}
                    <div className="p-4 rounded-xl border border-[#dedee5] bg-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-[#101114]">Hero Background Image</h4>
                          <p className="text-[11px] text-[#9497a9]">Full-width banner image behind conference title</p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">1920 x 1080</span>
                      </div>

                      <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                        {templateImages.heroBg ? (
                          <img
                            src={templateImages.heroBg}
                            alt="Hero Background Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-white/50">
                            No image set (using default fallback)
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#7132f5] hover:bg-[#6020e0] text-white text-xs font-bold cursor-pointer shadow-sm transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload / Replace</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleImageUpload('heroBg', f);
                            }}
                          />
                        </label>

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleResetImage('heroBg', themeConfig.templateKey === 'music-festival' ? DEFAULT_MUSIC_FESTIVAL_IMAGES.heroBg : themeConfig.templateKey === 'education-summit' ? DEFAULT_EDUCATION_SUMMIT_IMAGES.heroBg : themeConfig.templateKey === 'exhibition-trade-show' ? DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroBg : DEFAULT_CONFERENCE_IMAGES.heroBg)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-[#dedee5] text-xs font-semibold text-[#686b82] hover:bg-slate-100 transition"
                            title="Reset to default image"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage('heroBg')}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                            title="Remove image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Hero Secondary / Overlay Image */}
                    <div className="p-4 rounded-xl border border-[#dedee5] bg-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-[#101114]">
                            {themeConfig.templateKey === 'music-festival'
                              ? 'Full-Width Promo CTA Banner'
                              : themeConfig.templateKey === 'education-summit'
                              ? 'Hands-on Learning Lab / Secondary Image'
                              : themeConfig.templateKey === 'exhibition-trade-show'
                              ? 'Exhibition Hall Floor / Showcase Display'
                              : 'Hero Secondary / Graphic Image'}
                          </h4>
                          <p className="text-[11px] text-[#9497a9]">
                            {themeConfig.templateKey === 'music-festival'
                              ? 'Concert sunset stage visual behind secondary ticket CTA banner'
                              : themeConfig.templateKey === 'education-summit'
                              ? 'Students engaged in collaborative research lab or classroom workshop'
                              : themeConfig.templateKey === 'exhibition-trade-show'
                              ? 'Interactive exhibition hall booths, networking floor, or presentation visual'
                              : 'Featured stage auditorium / keynote visual'}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">1200 x 800</span>
                      </div>

                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
                        {(templateImages.ctaBanner || templateImages.heroSecondary) ? (
                          <img
                            src={themeConfig.templateKey === 'music-festival' ? (templateImages.ctaBanner || templateImages.heroSecondary) : templateImages.heroSecondary}
                            alt="Hero Secondary Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-white/50">
                            No secondary image
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#7132f5] hover:bg-[#6020e0] text-white text-xs font-bold cursor-pointer shadow-sm transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload / Replace</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                handleImageUpload(themeConfig.templateKey === 'music-festival' ? 'ctaBanner' : 'heroSecondary', f);
                                if (themeConfig.templateKey === 'music-festival') handleImageUpload('heroSecondary', f);
                              }
                            }}
                          />
                        </label>

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (themeConfig.templateKey === 'music-festival') {
                                handleResetImage('ctaBanner', DEFAULT_MUSIC_FESTIVAL_IMAGES.ctaBanner);
                                handleResetImage('heroSecondary', DEFAULT_MUSIC_FESTIVAL_IMAGES.heroSecondary);
                              } else if (themeConfig.templateKey === 'education-summit') {
                                handleResetImage('heroSecondary', DEFAULT_EDUCATION_SUMMIT_IMAGES.heroSecondary);
                                handleResetImage('ctaBanner', DEFAULT_EDUCATION_SUMMIT_IMAGES.ctaBanner);
                              } else if (themeConfig.templateKey === 'exhibition-trade-show') {
                                handleResetImage('heroSecondary', DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.heroSecondary);
                                handleResetImage('ctaBanner', DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.ctaBanner);
                              } else {
                                handleResetImage('heroSecondary', DEFAULT_CONFERENCE_IMAGES.heroSecondary);
                              }
                            }}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-[#dedee5] text-xs font-semibold text-[#686b82] hover:bg-slate-100 transition"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleRemoveImage('heroSecondary');
                              handleRemoveImage('ctaBanner');
                            }}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* CATEGORY 2: FEATURE IMAGES */}
                {activeImageCategory === 'features' && (
                  <div className="space-y-4">
                    {(themeConfig.templateKey === 'music-festival' ? [
                      { key: 'feature1', title: 'Feature 1: World-Class Artists', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1 },
                      { key: 'feature2', title: 'Feature 2: Live Music Experiences', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature2 },
                      { key: 'feature3', title: 'Feature 3: Multiple Music Stages', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature3 },
                      { key: 'feature4', title: 'Feature 4: Food and Entertainment', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.feature4 },
                    ] : themeConfig.templateKey === 'education-summit' ? [
                      { key: 'feature1', title: 'Feature 1: Interactive Learning Labs', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature1 },
                      { key: 'feature2', title: 'Feature 2: Global Academic Networking', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature2 },
                      { key: 'feature3', title: 'Feature 3: Expert Guidance & Mentorship', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature3 },
                      { key: 'feature4', title: 'Feature 4: Emerging EdTech & AI Masterclasses', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.feature4 },
                    ] : themeConfig.templateKey === 'exhibition-trade-show' ? [
                      { key: 'feature1', title: 'Pillar 1: Massive Networking Reach', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature1 },
                      { key: 'feature2', title: 'Pillar 2: Global Sourcing & Discovery', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature2 },
                      { key: 'feature3', title: 'Pillar 3: Live Tech Demonstrations', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature3 },
                      { key: 'feature4', title: 'Pillar 4: B2B Matchmaking & Deals', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.feature4 },
                    ] : [
                      { key: 'feature1', title: 'Feature 1: Visionary Speakers', defaultUrl: DEFAULT_CONFERENCE_IMAGES.features[0] },
                      { key: 'feature2', title: 'Feature 2: Worldwide Events', defaultUrl: DEFAULT_CONFERENCE_IMAGES.features[1] },
                      { key: 'feature3', title: 'Feature 3: Level Up Your Skills', defaultUrl: DEFAULT_CONFERENCE_IMAGES.features[2] },
                      { key: 'feature4', title: 'Feature 4: Find Your Tribe', defaultUrl: DEFAULT_CONFERENCE_IMAGES.features[3] },
                    ]).map((feat, idx) => (
                      <div key={feat.key} className="p-3.5 rounded-xl border border-[#dedee5] bg-white flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0 overflow-hidden">
                          {templateImages[feat.key] ? (
                            <img src={templateImages[feat.key]} alt={feat.title} className="w-full h-full object-contain" />
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold">#{idx + 1}</span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-[#101114] truncate">{feat.title}</h4>
                          <p className="text-[10px] text-[#9497a9] mt-0.5 truncate">{templateImages[feat.key] || 'Using default icon'}</p>

                          <div className="flex items-center space-x-2 mt-2">
                            <label className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#7132f5] hover:bg-[#6020e0] text-white text-[11px] font-bold cursor-pointer transition">
                              <Upload className="w-3 h-3" />
                              <span>Replace</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleImageUpload(feat.key, f);
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => handleResetImage(feat.key, feat.defaultUrl)}
                              className="px-2 py-1 rounded-lg border border-[#dedee5] text-[11px] font-semibold text-[#686b82] hover:bg-slate-100 transition"
                            >
                              Reset
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(feat.key)}
                              className="p-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* CATEGORY 3: SPEAKER IMAGES */}
                {activeImageCategory === 'speakers' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-[#101114]">Keynote Speakers Avatars</span>
                      <button
                        type="button"
                        onClick={() => setShowAddSpeaker(true)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#7132f5] text-white text-[11px] font-bold"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Speaker</span>
                      </button>
                    </div>

                    {speakers.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#9497a9] border border-dashed border-[#dedee5] rounded-xl">
                        No speakers found. Add a speaker to manage their avatar.
                      </div>
                    ) : (
                      speakers.map((sp, idx) => (
                        <div key={sp.id || idx} className="p-3 rounded-xl border border-[#dedee5] bg-white flex items-center justify-between gap-3">
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <img
                                src={sp.avatarUrl || DEFAULT_CONFERENCE_IMAGES.speakers[idx % DEFAULT_CONFERENCE_IMAGES.speakers.length]}
                                alt={sp.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#101114] truncate">{sp.name}</h4>
                              <p className="text-[11px] text-[#9497a9] truncate">{sp.roleTitle || sp.company || 'Keynote Speaker'}</p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            <label className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#f0f0f5] hover:bg-[#e0e0ea] text-[#101114] text-[11px] font-bold cursor-pointer transition">
                              <Upload className="w-3 h-3" />
                              <span>Replace</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    const reader = new FileReader();
                                    reader.onload = (ev) => {
                                      if (ev.target?.result) {
                                        const newUrl = ev.target!.result as string;
                                        setSpeakers((prev) =>
                                          prev.map((s, i) => (i === idx ? { ...s, avatarUrl: newUrl } : s))
                                        );
                                      }
                                    };
                                    reader.readAsDataURL(f);
                                  }
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => {
                                const defUrl = themeConfig.templateKey === 'music-festival'
                                  ? (DEFAULT_MUSIC_FESTIVAL_CONFIG.artists[idx % DEFAULT_MUSIC_FESTIVAL_CONFIG.artists.length]?.image || DEFAULT_MUSIC_FESTIVAL_IMAGES.feature1)
                                  : themeConfig.templateKey === 'education-summit'
                                  ? (DEFAULT_EDUCATION_SUMMIT_CONFIG.speakers[idx % DEFAULT_EDUCATION_SUMMIT_CONFIG.speakers.length]?.avatarUrl || DEFAULT_EDUCATION_SUMMIT_IMAGES.feature1)
                                  : DEFAULT_CONFERENCE_IMAGES.speakers[idx % DEFAULT_CONFERENCE_IMAGES.speakers.length];
                                setSpeakers((prev) =>
                                  prev.map((s, i) => (i === idx ? { ...s, avatarUrl: defUrl } : s))
                                );
                              }}
                              className="px-2 py-1 rounded-lg border border-[#dedee5] text-[11px] font-semibold text-[#686b82] hover:bg-slate-100"
                              title="Reset to default speaker photo"
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* CATEGORY 5: OTHER IMAGES (INTRODUCTION & GALLERY) */}
                {activeImageCategory === 'other' && (
                  <div className="space-y-4">
                    {/* Introduction Section Image */}
                    <div className="p-4 rounded-xl border border-[#dedee5] bg-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-[#101114]">
                            {themeConfig.templateKey === 'music-festival' ? 'Festival Atmosphere / About Photo' : 'Introduction Section Photo'}
                          </h4>
                          <p className="text-[11px] text-[#9497a9]">
                            {themeConfig.templateKey === 'music-festival' ? 'Featured guitarist live performance photo in About section' : 'Featured stage photo in the About / Intro section'}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">800 x 600</span>
                      </div>

                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                        {templateImages.introImg ? (
                          <img
                            src={templateImages.introImg}
                            alt="Introduction Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                            Using default intro image
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#7132f5] hover:bg-[#6020e0] text-white text-xs font-bold cursor-pointer shadow-sm transition">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload / Replace</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleImageUpload('introImg', f);
                            }}
                          />
                        </label>

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleResetImage('introImg', themeConfig.templateKey === 'music-festival' ? DEFAULT_MUSIC_FESTIVAL_IMAGES.introImg : themeConfig.templateKey === 'education-summit' ? DEFAULT_EDUCATION_SUMMIT_IMAGES.introImg : themeConfig.templateKey === 'exhibition-trade-show' ? DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.introImg : DEFAULT_CONFERENCE_IMAGES.introImg)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-[#dedee5] text-xs font-semibold text-[#686b82] hover:bg-slate-100"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage('introImg')}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Gallery Highlights */}
                    <div>
                      <h4 className="text-xs font-bold text-[#101114] mb-2">
                        {themeConfig.templateKey === 'music-festival'
                          ? 'Festival Moments Gallery (6 Photos)'
                          : themeConfig.templateKey === 'education-summit'
                          ? 'Campus & Academic Sessions Gallery (6 Photos)'
                          : themeConfig.templateKey === 'exhibition-trade-show'
                          ? 'Exhibition & Trade Show Highlights Gallery (6 Photos)'
                          : 'Event Highlights Gallery Photos (4 Photos)'}
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {(themeConfig.templateKey === 'music-festival' ? [
                          { key: 'gallery1', title: 'Highlight 1: Main Arena Crowd', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery1 },
                          { key: 'gallery2', title: 'Highlight 2: Sunset Stage Acoustics', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery2 },
                          { key: 'gallery3', title: 'Highlight 3: VIP Lounge Vibe', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery3 },
                          { key: 'gallery4', title: 'Highlight 4: Laser Audio Array', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery4 },
                          { key: 'gallery5', title: 'Highlight 5: Electronic Beats Tent', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery5 },
                          { key: 'gallery6', title: 'Highlight 6: Craft Food Village', defaultUrl: DEFAULT_MUSIC_FESTIVAL_IMAGES.gallery6 },
                        ] : themeConfig.templateKey === 'education-summit' ? [
                          { key: 'gallery1', title: 'Highlight 1: Harvard Science Center', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery1 },
                          { key: 'gallery2', title: 'Highlight 2: Faculty Learning Lab', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery2 },
                          { key: 'gallery3', title: 'Highlight 3: Distinguished Keynote', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery3 },
                          { key: 'gallery4', title: 'Highlight 4: STEM Research Lab', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery4 },
                          { key: 'gallery5', title: 'Highlight 5: Convocation Ceremony', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery5 },
                          { key: 'gallery6', title: 'Highlight 6: University Archives', defaultUrl: DEFAULT_EDUCATION_SUMMIT_IMAGES.gallery6 },
                        ] : themeConfig.templateKey === 'exhibition-trade-show' ? [
                          { key: 'gallery1', title: 'Highlight 1: Grand Exhibition Pavilion', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery1 },
                          { key: 'gallery2', title: 'Highlight 2: Interactive Product Demonstrations', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery2 },
                          { key: 'gallery3', title: 'Highlight 3: High-Value Executive Dealmaking', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery3 },
                          { key: 'gallery4', title: 'Highlight 4: Mainstage Industry Keynotes', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery4 },
                          { key: 'gallery5', title: 'Highlight 5: Robotics & Automation Hall', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery5 },
                          { key: 'gallery6', title: 'Highlight 6: Global VIP Buyer Delegation', defaultUrl: DEFAULT_EXHIBITION_TRADE_SHOW_IMAGES.gallery6 },
                        ] : [
                          { key: 'gallery1', title: 'Highlight 1', defaultUrl: DEFAULT_CONFERENCE_IMAGES.gallery[0] },
                          { key: 'gallery2', title: 'Highlight 2', defaultUrl: DEFAULT_CONFERENCE_IMAGES.gallery[1] },
                          { key: 'gallery3', title: 'Highlight 3', defaultUrl: DEFAULT_CONFERENCE_IMAGES.gallery[2] },
                          { key: 'gallery4', title: 'Highlight 4', defaultUrl: DEFAULT_CONFERENCE_IMAGES.gallery[3] },
                        ]).map((gal) => (
                          <div key={gal.key} className="p-2.5 rounded-xl border border-[#dedee5] bg-white space-y-2">
                            <div className="h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                              <img
                                src={templateImages[gal.key] || gal.defaultUrl}
                                alt={gal.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-[#101114]">{gal.title}</span>
                              <div className="flex items-center space-x-1">
                                <label className="p-1 rounded bg-[#f0f0f5] hover:bg-[#e0e0ea] cursor-pointer text-[#7132f5]" title="Replace">
                                  <Upload className="w-3 h-3" />
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleImageUpload(gal.key, f);
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleResetImage(gal.key, gal.defaultUrl)}
                                  className="p-1 rounded bg-[#f0f0f5] hover:bg-[#e0e0ea] text-[#686b82]"
                                  title="Reset"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

                {/* 4. STYLE & FONTS & BUTTONS TAB */}
                {activeTab === 'style' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-bold text-[#101114] mb-1">Color Palette, Fonts & Button Styling</h3>
                      <p className="text-xs text-[#9497a9]">Complete visual system customization</p>
                    </div>

                    {/* Colors */}
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-2">Primary Accent Color</label>
                      <div className="grid grid-cols-2 gap-2">
                        {colorPresets.map((preset) => (
                          <button
                            key={preset.color}
                            onClick={() => setThemeConfig({ ...themeConfig, primaryColor: preset.color })}
                            className={`flex items-center space-x-2 p-2 rounded-xl border text-xs transition ${themeConfig.primaryColor === preset.color
                              ? 'border-blue-400 bg-[#f0f0f5] font-semibold'
                              : 'border-[#dedee5] hover:border-[#dedee5] text-[#9497a9]'
                              }`}
                          >
                            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: preset.color }} />
                            <span className="text-[11px] text-[#101114] truncate">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center space-x-3">
                        <input
                          type="color"
                          value={themeConfig.primaryColor}
                          onChange={(e) => setThemeConfig({ ...themeConfig, primaryColor: e.target.value })}
                          className="w-8 h-8 rounded border border-[#dedee5] bg-transparent cursor-pointer"
                        />
                        <input
                          type="text"
                          value={themeConfig.primaryColor}
                          onChange={(e) => setThemeConfig({ ...themeConfig, primaryColor: e.target.value })}
                          className="flex-1 min-w-0 max-w-[160px] px-2.5 py-1.5 rounded-lg bg-[#f0f0f5] border border-[#dedee5] font-mono text-xs text-[#101114]"
                        />
                      </div>
                    </div>

                    {/* Typography */}
                    <div className="border-t border-[#dedee5] pt-5">
                      <label className="block text-xs font-semibold text-[#686b82] mb-2">Heading Typography Font</label>
                      <select
                        value={themeConfig.fontHeading}
                        onChange={(e) => setThemeConfig({ ...themeConfig, fontHeading: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] font-medium"
                      >
                        {fontOptions.map((f) => (
                          <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Button Style */}
                    <div className="border-t border-[#dedee5] pt-5">
                      <label className="block text-xs font-semibold text-[#686b82] mb-2">Button Shape & Corners</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[
                          { label: 'Pill Round', val: 'rounded-full' },
                          { label: 'Modern Smooth', val: 'rounded-xl' },
                          { label: 'Classic Box', val: 'rounded-md' },
                        ].map((b) => (
                          <button
                            key={b.val}
                            onClick={() => setThemeConfig({ ...themeConfig, buttonRadius: b.val })}
                            className={`p-2.5 border text-xs text-center transition ${themeConfig.buttonRadius === b.val
                              ? 'border-blue-500 bg-blue-950/40 text-blue-300 font-bold'
                              : 'border-[#dedee5] bg-[#f0f0f5]/40 text-[#9497a9]'
                              } ${b.val}`}
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Section Visibility Controls */}
                    <div className="border-t border-[#dedee5] pt-5 space-y-2.5">
                      <label className="block text-xs font-semibold text-[#686b82]">Section Visibility Toggles</label>
                      {[
                        { key: 'showHero', label: 'Hero Banner Section' },
                        { key: 'showSponsors', label: 'Sponsors & Partners Strip' },
                        { key: 'showAbout', label: 'About & Metrics Section' },
                        { key: 'showFeatures', label: 'The Experience You\'ll Gain' },
                        { key: 'showSpeakers', label: 'Keynote Speakers Grid' },
                        { key: 'showAgenda', label: 'Schedule Agenda Timetable' },
                        { key: 'showTickets', label: 'Choose Your Ticket Pricing' },
                        { key: 'showRegistration', label: 'Registration Pass Intake' },
                      ].map((s) => (
                        <label key={s.key} className="flex items-center justify-between p-2 rounded-lg bg-[#f0f0f5]/50 text-xs text-[#686b82] cursor-pointer">
                          <span>{s.label}</span>
                          <input
                            type="checkbox"
                            checked={themeConfig[s.key] !== false}
                            onChange={(e) => setThemeConfig({ ...themeConfig, [s.key]: e.target.checked })}
                            className="rounded border-[#dedee5] text-blue-600 focus:ring-0"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. HERO SECTION EDITOR */}
                {activeTab === 'hero' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#101114] mb-1">Hero Banner Component</h3>
                      <p className="text-xs text-[#9497a9]">Headlines, dates, backdrop photo, and call-to-actions</p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Date & Location Badge</label>
                      <input
                        type="text"
                        value={themeConfig.heroBadge || ''}
                        placeholder="25-28 November • San Francisco"
                        onChange={(e) => setThemeConfig({ ...themeConfig, heroBadge: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Hero Section Heading</label>
                      <input
                        type="text"
                        value={themeConfig.heroTitle || ''}
                        placeholder="Where Visionaries Meet the Future"
                        onChange={(e) => setThemeConfig({ ...themeConfig, heroTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Hero Subtitle</label>
                      <textarea
                        rows={2}
                        value={themeConfig.heroSubtitle || ''}
                        placeholder="At the intersection of artificial intelligence, biotechnology, and deep tech innovation."
                        onChange={(e) => setThemeConfig({ ...themeConfig, heroSubtitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#686b82] mb-1">Primary CTA Button</label>
                        <input
                          type="text"
                          value={themeConfig.heroCtaText || 'Get Tickets'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, heroCtaText: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#686b82] mb-1">Secondary CTA Button</label>
                        <input
                          type="text"
                          value={themeConfig.secondaryCtaText || 'Watch Teaser'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, secondaryCtaText: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Hero Backdrop Photography</label>
                      <select
                        value={themeConfig.heroBannerUrl || '/images/conference-hero-bg.jpg'}
                        onChange={(e) => setThemeConfig({ ...themeConfig, heroBannerUrl: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      >
                        <option value="/images/conference-hero-bg.jpg">Keynote Auditorium & Stage (Picture 1)</option>
                        <option value="/images/solutions-organizer.jpg">Corporate Convention Floor (Picture 2)</option>
                        <option value="/images/sarah-jenkins.jpg">Research Symposium Lead</option>
                        <option value="/images/elena-rostova.jpg">Masterclass Broadcaster</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* 6. ABOUT & STATS EDITOR */}
                {activeTab === 'about' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#101114] mb-1">About & 4 Key Metric Counters</h3>
                      <p className="text-xs text-[#9497a9]">Conference introduction, quote, stats, schedule dates, and contact details</p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">About Section Heading (H2)</label>
                      <input
                        type="text"
                        value={themeConfig.aboutHeading || ''}
                        placeholder="The Premier Gathering for Creative Minds & Design Leaders"
                        onChange={(e) => setThemeConfig({ ...themeConfig, aboutHeading: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">About Section Headline</label>
                      <input
                        type="text"
                        value={themeConfig.aboutTitle || ''}
                        placeholder="Empowering Next-Gen Leaders & Pioneers"
                        onChange={(e) => setThemeConfig({ ...themeConfig, aboutTitle: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">About Narrative Overview</label>
                      <textarea
                        rows={3}
                        value={themeConfig.aboutDescription || ''}
                        onChange={(e) => setThemeConfig({ ...themeConfig, aboutDescription: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Featured Quote</label>
                      <textarea
                        rows={2}
                        value={themeConfig.aboutQuote || ''}
                        placeholder='"Design creates culture. Culture shapes values..."'
                        onChange={(e) => setThemeConfig({ ...themeConfig, aboutQuote: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#686b82] mb-1">Quote Author / Attribution</label>
                      <input
                        type="text"
                        value={themeConfig.aboutQuoteAuthor || ''}
                        placeholder="— Curators, Design Conference 2026"
                        onChange={(e) => setThemeConfig({ ...themeConfig, aboutQuoteAuthor: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                      />
                    </div>

                    {/* Schedule Date Labels */}
                    <div className="pt-2 border-t border-[#dedee5]">
                      <label className="block text-xs font-bold text-[#686b82] mb-2 uppercase tracking-wide">Schedule Display Dates</label>
                      <div className="mb-2">
                        <label className="block text-[10px] text-[#9497a9] mb-1">Conference Date Range (shown in Hero)</label>
                        <input
                          type="text"
                          value={themeConfig.displayDates || ''}
                          placeholder="Jul 19 – 22, 2026"
                          onChange={(e) => setThemeConfig({ ...themeConfig, displayDates: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          { key: 'day1Date', label: 'Day 1 Date', placeholder: 'Jul 19, 2026' },
                          { key: 'day2Date', label: 'Day 2 Date', placeholder: 'Jul 20, 2026' },
                          { key: 'day3Date', label: 'Day 3 Date', placeholder: 'Jul 21, 2026' },
                          { key: 'day4Date', label: 'Day 4 Date', placeholder: 'Jul 22, 2026' },
                        ].map((d) => (
                          <div key={d.key} className="p-2 rounded-lg bg-[#f0f0f5]/60 border border-[#dedee5]">
                            <label className="block text-[10px] text-[#9497a9] mb-1">{d.label}</label>
                            <input
                              type="text"
                              value={themeConfig[d.key] || ''}
                              placeholder={d.placeholder}
                              onChange={(e) => setThemeConfig({ ...themeConfig, [d.key]: e.target.value })}
                              className="w-full px-2 py-1 rounded bg-white border border-[#dedee5] text-[11px] text-[#101114]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sponsors & Contact */}
                    <div className="pt-2 border-t border-[#dedee5]">
                      <label className="block text-xs font-bold text-[#686b82] mb-2 uppercase tracking-wide">Sponsors & Contact</label>
                      <div className="mb-2">
                        <label className="block text-[10px] text-[#9497a9] mb-1">Sponsors Section Tagline</label>
                        <input
                          type="text"
                          value={themeConfig.sponsorsTagline || ''}
                          placeholder="Trusted by over 150 organizations in more than 50 countries"
                          onChange={(e) => setThemeConfig({ ...themeConfig, sponsorsTagline: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div className="mb-2">
                        <label className="block text-[10px] text-[#9497a9] mb-1">Contact Section Heading</label>
                        <input
                          type="text"
                          value={themeConfig.contactHeading || ''}
                          placeholder="Contact Us"
                          onChange={(e) => setThemeConfig({ ...themeConfig, contactHeading: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div className="mb-2">
                        <label className="block text-[10px] text-[#9497a9] mb-1">Contact Section Subheading</label>
                        <input
                          type="text"
                          value={themeConfig.contactSubheading || ''}
                          placeholder="We'd love to hear from you"
                          onChange={(e) => setThemeConfig({ ...themeConfig, contactSubheading: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-[#9497a9] mb-1">Contact Email</label>
                          <input
                            type="text"
                            value={themeConfig.contactEmail || ''}
                            placeholder="support@confera.io"
                            onChange={(e) => setThemeConfig({ ...themeConfig, contactEmail: e.target.value })}
                            className="w-full px-2 py-1 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-[11px] text-[#101114]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#9497a9] mb-1">Contact Phone</label>
                          <input
                            type="text"
                            value={themeConfig.contactPhone || ''}
                            placeholder="+1 (800) 555-CONF"
                            onChange={(e) => setThemeConfig({ ...themeConfig, contactPhone: e.target.value })}
                            className="w-full px-2 py-1 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-[11px] text-[#101114]"
                          />
                        </div>
                      </div>
                      <div className="mt-2">
                        <label className="block text-[10px] text-[#9497a9] mb-1">Contact Location / Address</label>
                        <input
                          type="text"
                          value={themeConfig.contactLocation || ''}
                          placeholder="123 Convention Ave, San Diego, CA"
                          onChange={(e) => setThemeConfig({ ...themeConfig, contactLocation: e.target.value })}
                          className="w-full px-2 py-1 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-[11px] text-[#101114]"
                        />
                      </div>
                    </div>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#dedee5]">
                      <label className="col-span-2 block text-xs font-bold text-[#686b82] uppercase tracking-wide">Conference Stats</label>
                      <div className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]">
                        <label className="block text-[10px] font-bold text-[#9497a9] uppercase">Stat 01</label>
                        <input
                          type="text"
                          value={themeConfig.stat1Val || '35+'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat1Val: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114]"
                        />
                        <input
                          type="text"
                          value={themeConfig.stat1Label || 'Keynote Speakers'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat1Label: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-[10px] text-[#686b82]"
                        />
                      </div>
                      <div className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]">
                        <label className="block text-[10px] font-bold text-[#9497a9] uppercase">Stat 02</label>
                        <input
                          type="text"
                          value={themeConfig.stat2Val || '1,200'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat2Val: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114]"
                        />
                        <input
                          type="text"
                          value={themeConfig.stat2Label || 'Global Delegates'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat2Label: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-[10px] text-[#686b82]"
                        />
                      </div>
                      <div className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]">
                        <label className="block text-[10px] font-bold text-[#9497a9] uppercase">Stat 03</label>
                        <input
                          type="text"
                          value={themeConfig.stat3Val || '18'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat3Val: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114]"
                        />
                        <input
                          type="text"
                          value={themeConfig.stat3Label || 'Masterclasses'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat3Label: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-[10px] text-[#686b82]"
                        />
                      </div>
                      <div className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]">
                        <label className="block text-[10px] font-bold text-[#9497a9] uppercase">Stat 04</label>
                        <input
                          type="text"
                          value={themeConfig.stat4Val || '4'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat4Val: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114]"
                        />
                        <input
                          type="text"
                          value={themeConfig.stat4Label || 'Parallel Tracks'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, stat4Label: e.target.value })}
                          className="w-full px-2 py-1 mt-1 rounded bg-[#fafafc] border border-[#dedee5] text-[10px] text-[#686b82]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. VALUE GAIN PILLARS */}
                {activeTab === 'features' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#101114] mb-1">
                        {themeConfig.templateKey === 'music-festival'
                          ? 'Festival Highlights (6 Feature Cards)'
                          : themeConfig.templateKey === 'education-summit'
                          ? 'Why Attend Educational Pillars (6 Feature Cards)'
                          : themeConfig.templateKey === 'exhibition-trade-show'
                          ? 'Why Attend Expo Pillars (6 Feature Cards)'
                          : 'What You Will Get (4 Feature Cards)'}
                      </h3>
                      <p className="text-xs text-[#9497a9]">
                        {themeConfig.templateKey === 'music-festival'
                          ? '6 festival experience pillars (01-06) displayed on the Music Festival homepage — all editable live.'
                          : themeConfig.templateKey === 'education-summit'
                          ? '6 educational value cards (01-06) displayed on the Education Summit homepage — all editable live.'
                          : themeConfig.templateKey === 'exhibition-trade-show'
                          ? '6 exhibition value cards (01-06) displayed on the Exhibition & Trade Show homepage — all editable live.'
                          : '4 feature cards shown in the Design Conference template — all fully editable.'}
                      </p>
                    </div>
                    {(themeConfig.templateKey === 'music-festival' ? [
                      { num: '01', titleKey: 'feat1Title', descKey: 'feat1Desc', titleDef: 'World-Class Artists' },
                      { num: '02', titleKey: 'feat2Title', descKey: 'feat2Desc', titleDef: 'Live Music Experiences' },
                      { num: '03', titleKey: 'feat3Title', descKey: 'feat3Desc', titleDef: 'Multiple Music Stages' },
                      { num: '04', titleKey: 'feat4Title', descKey: 'feat4Desc', titleDef: 'Food and Entertainment' },
                      { num: '05', titleKey: 'feat5Title', descKey: 'feat5Desc', titleDef: 'Meet Music Lovers' },
                      { num: '06', titleKey: 'feat6Title', descKey: 'feat6Desc', titleDef: 'VIP Sound Arenas' },
                    ] : themeConfig.templateKey === 'education-summit' ? [
                      { num: '01', titleKey: 'feat1Title', descKey: 'feat1Desc', titleDef: 'Interactive Learning Labs' },
                      { num: '02', titleKey: 'feat2Title', descKey: 'feat2Desc', titleDef: 'Global Academic Networking' },
                      { num: '03', titleKey: 'feat3Title', descKey: 'feat3Desc', titleDef: 'Expert Guidance & Mentorship' },
                      { num: '04', titleKey: 'feat4Title', descKey: 'feat4Desc', titleDef: 'Emerging EdTech & AI Masterclasses' },
                      { num: '05', titleKey: 'feat5Title', descKey: 'feat5Desc', titleDef: 'Accredited Certifications' },
                      { num: '06', titleKey: 'feat6Title', descKey: 'feat6Desc', titleDef: 'Career Development & Placement' },
                    ] : themeConfig.templateKey === 'exhibition-trade-show' ? [
                      { num: '01', titleKey: 'feat1Title', descKey: 'feat1Desc', titleDef: 'High-Impact Networking' },
                      { num: '02', titleKey: 'feat2Title', descKey: 'feat2Desc', titleDef: 'Global Market Sourcing' },
                      { num: '03', titleKey: 'feat3Title', descKey: 'feat3Desc', titleDef: 'Live Product Launches' },
                      { num: '04', titleKey: 'feat4Title', descKey: 'feat4Desc', titleDef: 'Executive Keynotes' },
                      { num: '05', titleKey: 'feat5Title', descKey: 'feat5Desc', titleDef: 'B2B Matchmaking Deals' },
                      { num: '06', titleKey: 'feat6Title', descKey: 'feat6Desc', titleDef: 'Investor Demo Day' },
                    ] : [
                      { num: '01', titleKey: 'feat1Title', descKey: 'feat1Desc', titleDef: 'Visionary Speakers' },
                      { num: '02', titleKey: 'feat2Title', descKey: 'feat2Desc', titleDef: 'Worldwide Events' },
                      { num: '03', titleKey: 'feat3Title', descKey: 'feat3Desc', titleDef: 'Level-up Your Skills' },
                      { num: '04', titleKey: 'feat4Title', descKey: 'feat4Desc', titleDef: 'Find Your Tribe' },
                    ]).map((f) => (
                      <div key={f.num} className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5] space-y-2">
                        <div className="font-bold text-xs text-lime-400">Card {f.num}</div>
                        <input
                          type="text"
                          value={themeConfig[f.titleKey] || ''}
                          placeholder={f.titleDef}
                          onChange={(e) => setThemeConfig({ ...themeConfig, [f.titleKey]: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                        />
                        <textarea
                          rows={2}
                          value={themeConfig[f.descKey] || ''}
                          onChange={(e) => setThemeConfig({ ...themeConfig, [f.descKey]: e.target.value })}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-[11px] text-[#686b82]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* 8. TICKET PACKAGES */}
                {activeTab === 'tickets' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#101114] mb-1">Ticket Tiers & Pricing</h3>
                      <p className="text-xs text-[#9497a9]">Configure pass tiers, pricing, and perks. Enter perks as a comma-separated list (e.g. "All 4 days, VIP lounge, Dinner invite")</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5] space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-[#686b82]">Tier 1 (Standard Pass)</span>
                        <input
                          type="text"
                          value={themeConfig.tier1Price || '$149'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, tier1Price: e.target.value })}
                          className="w-20 px-2 py-0.5 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114] text-right"
                        />
                      </div>
                      <input
                        type="text"
                        value={themeConfig.tier1Name || 'Standard Pass'}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier1Name: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                      <input
                        type="text"
                        value={themeConfig.tier1Perks || ''}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier1Perks: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-[11px] text-[#686b82]"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-lime-950/30 border border-lime-700/60 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-lime-400">Tier 2 (Featured VIP)</span>
                        <input
                          type="text"
                          value={themeConfig.tier2Price || '$249'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, tier2Price: e.target.value })}
                          className="w-20 px-2 py-0.5 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-lime-400 text-right"
                        />
                      </div>
                      <input
                        type="text"
                        value={themeConfig.tier2Name || 'VIP Delegate'}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier2Name: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114] font-semibold"
                      />
                      <input
                        type="text"
                        value={themeConfig.tier2Perks || ''}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier2Perks: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-[11px] text-[#686b82]"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5] space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-[#686b82]">Tier 3 (All-Access Executive)</span>
                        <input
                          type="text"
                          value={themeConfig.tier3Price || '$399'}
                          onChange={(e) => setThemeConfig({ ...themeConfig, tier3Price: e.target.value })}
                          className="w-20 px-2 py-0.5 rounded bg-[#fafafc] border border-[#dedee5] text-xs font-bold text-[#101114] text-right"
                        />
                      </div>
                      <input
                        type="text"
                        value={themeConfig.tier3Name || 'All-Access Executive'}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier3Name: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-xs text-[#101114]"
                      />
                      <input
                        type="text"
                        value={themeConfig.tier3Perks || ''}
                        onChange={(e) => setThemeConfig({ ...themeConfig, tier3Perks: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#fafafc] border border-[#dedee5] text-[11px] text-[#686b82]"
                      />
                    </div>
                  </div>
                )}

                {/* 9. SPEAKERS */}
                {activeTab === 'speakers' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Keynote Speakers</h3>
                        <p className="text-xs text-[#9497a9]">Manage speaker directory, bios, and portraits</p>
                      </div>
                      <button
                        onClick={() => setShowAddSpeaker(true)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[#101114] text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Speaker</span>
                      </button>
                    </div>

                    {speakers.length === 0 ? (
                      <div className="py-12 text-center text-[#686b82] text-xs">No speakers added yet.</div>
                    ) : (
                      <div className="space-y-3">
                        {speakers.map((sp: any) => (
                          <div
                            key={sp.id}
                            className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]/60"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {/* Avatar with clickable upload overlay */}
                                <div className="relative group/avatar flex-shrink-0">
                                  <img
                                    src={sp.avatarUrl || '/images/sarah-jenkins.jpg'}
                                    alt={sp.name}
                                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[#dedee5] group-hover/avatar:ring-blue-500 transition"
                                  />
                                  {/* Upload overlay on avatar hover */}
                                  <label
                                    htmlFor={`avatar-upload-${sp.id}`}
                                    className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center cursor-pointer opacity-0 group-hover/avatar:opacity-100 transition"
                                    title="Click to change photo"
                                  >
                                    {speakerUploadLoading === sp.id ? (
                                      <Loader2 className="w-4 h-4 text-[#101114] animate-spin" />
                                    ) : (
                                      <Camera className="w-4 h-4 text-[#101114]" />
                                    )}
                                  </label>
                                  <input
                                    id={`avatar-upload-${sp.id}`}
                                    type="file"
                                    accept="image/png,image/jpg,image/jpeg,image/webp,image/gif"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (!file || !tenantId) return;
                                      setSpeakerUploadLoading(sp.id);
                                      try {
                                        const uploaded = await uploadTenantImage(tenantId, file, {
                                          context: 'SPEAKER',
                                          oldPublicId: sp.avatarPublicId,
                                        });
                                        await handleUpdateSpeakerPhoto(sp.id, uploaded.url, uploaded.publicId);
                                      } catch (err: any) {
                                        alert(err.response?.data?.message || err.message || 'Failed to upload speaker photo');
                                      } finally {
                                        setSpeakerUploadLoading(null);
                                        e.target.value = '';
                                      }
                                    }}
                                  />
                                </div>
                                <div>
                                  <div className="font-bold text-[#101114] text-xs">{sp.name}</div>
                                  <div className="text-[11px] text-blue-400">{sp.roleTitle}</div>
                                  <div className="text-[10px] text-[#9497a9]">{sp.company}</div>
                                  <div className="text-[10px] text-[#686b82] mt-0.5 italic">Hover avatar to change photo</div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() => setEditingSpeaker({ ...sp })}
                                  className="p-1.5 text-[#9497a9] hover:text-blue-400 rounded-lg hover:bg-[#e8e8f0]/50"
                                  title="Edit speaker details"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSpeaker(sp.id)}
                                  className="p-1.5 text-[#9497a9] hover:text-red-400 rounded-lg hover:bg-[#e8e8f0]/50"
                                  title="Remove speaker"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 10. AGENDA */}
                {activeTab === 'agenda' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Timetable & Schedule Agenda</h3>
                        <p className="text-xs text-[#9497a9]">Track numbered sessions (01, 02, 03...)</p>
                      </div>
                      <button
                        onClick={() => setShowAddSession(true)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[#101114] text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Session</span>
                      </button>
                    </div>

                    {sessions.length === 0 ? (
                      <div className="py-12 text-center text-[#686b82] text-xs">No sessions programmed yet.</div>
                    ) : (
                      <div className="space-y-2.5">
                        {sessions.map((se, idx) => (
                          <div
                            key={se.id}
                            className="p-3.5 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]/60 flex items-start justify-between"
                          >
                            <div className="flex items-start space-x-3">
                              <span className="w-6 h-6 rounded bg-lime-400 text-black font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                                {idx < 9 ? `0${idx + 1}` : idx + 1}
                              </span>
                              <div>
                                <div className="font-bold text-[#101114] text-xs">{se.title}</div>
                                <div className="text-[11px] text-[#9497a9] mt-0.5 flex items-center space-x-2">
                                  <span className="text-lime-400 font-mono">{se.track || 'Day 01'}</span>
                                  <span>&bull;</span>
                                  <span>{se.room || 'Main Hall'}</span>
                                  <span>&bull;</span>
                                  <span>{new Date(se.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 shrink-0">
                              <button
                                onClick={() => {
                                  const toLocal = (iso?: string) => {
                                    if (!iso) return '2026-11-25T09:00';
                                    const d = new Date(iso);
                                    if (Number.isNaN(d.getTime())) return '2026-11-25T09:00';
                                    const pad = (n: number) => String(n).padStart(2, '0');
                                    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                                  };
                                  setEditingSession({
                                    ...se,
                                    startAt: toLocal(se.startAt),
                                    endAt: toLocal(se.endAt),
                                  });
                                }}
                                className="p-1.5 text-[#9497a9] hover:text-blue-500 rounded-lg hover:bg-[#e8e8f0]/50"
                                title="Edit session"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSession(se.id)}
                                className="p-1.5 text-[#9497a9] hover:text-red-400 rounded-lg hover:bg-[#e8e8f0]/50"
                                title="Delete session"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 11. SPONSORS */}
                {activeTab === 'sponsors' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Powered by Our Sponsors</h3>
                        <p className="text-xs text-[#9497a9]">Add corporate brand partners</p>
                      </div>
                      <button
                        onClick={() => setShowAddSponsor(true)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-[#101114] text-xs font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Sponsor</span>
                      </button>
                    </div>

                    {sponsors.length === 0 ? (
                      <div className="py-12 text-center text-[#686b82] text-xs">No sponsors listed yet.</div>
                    ) : (
                      <div className="space-y-2.5">
                        {sponsors.map((sp) => (
                          <div
                            key={sp.id}
                            className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]/60 flex items-center justify-between"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-lg bg-[#e8e8f0] flex items-center justify-center font-bold text-xs text-[#101114]">
                                {sp.name[0]}
                              </div>
                              <div>
                                <div className="font-bold text-[#101114] text-xs">{sp.name}</div>
                                <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
                                  {sp.tier} Tier
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDeleteSponsor(sp.id)}
                              className="p-1.5 text-[#9497a9] hover:text-red-400 rounded-lg hover:bg-[#e8e8f0]/50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 11.5. EXHIBITORS & TRADE BOOTHS TAB */}
                {activeTab === 'exhibitors' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Exhibitor Directory & Stands</h3>
                        <p className="text-xs text-[#9497a9]">
                          Manage trade show booths, pavilion partners, and review incoming booth applications
                        </p>
                      </div>
                      <button
                        onClick={() => setShowAddExhibitor(true)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#e05e00] text-white text-xs font-semibold shadow-sm transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Exhibitor</span>
                      </button>
                    </div>

                    {/* Stats Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="block font-bold text-slate-900 text-sm">{exhibitorCounts.total || exhibitors.length}</span>
                        <span className="text-[10px] text-slate-500 font-semibold uppercase">Total</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                        <span className="block font-bold text-emerald-900 text-sm">
                          {exhibitorCounts.approved || exhibitors.filter(e => e.status === 'APPROVED').length}
                        </span>
                        <span className="text-[10px] font-semibold uppercase">Approved</span>
                      </div>
                      <div className={`p-2.5 rounded-xl border text-xs ${exhibitorCounts.pending > 0
                        ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}>
                        <span className="block font-bold text-sm">
                          {exhibitorCounts.pending || exhibitors.filter(e => e.status === 'PENDING').length}
                        </span>
                        <span className="text-[10px] font-semibold uppercase">Pending</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="block font-bold text-slate-800 text-sm">
                          {exhibitorCounts.rejected || exhibitors.filter(e => e.status === 'REJECTED').length}
                        </span>
                        <span className="text-[10px] font-semibold uppercase">Rejected</span>
                      </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9497a9]" />
                        <input
                          type="text"
                          value={searchExhibitor}
                          onChange={(e) => setSearchExhibitor(e.target.value)}
                          placeholder="Search exhibitors by company, booth, category, rep name..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] placeholder-[#9497a9] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 text-[11px]">
                        <div className="flex items-center space-x-1">
                          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((st) => (
                            <button
                              key={st}
                              onClick={() => setExhibitorStatusFilter(st)}
                              className={`px-2.5 py-1 rounded-lg font-semibold transition whitespace-nowrap ${exhibitorStatusFilter === st
                                ? 'bg-[#FF6B00] text-white shadow-sm'
                                : 'bg-[#f0f0f5] text-[#686b82] hover:bg-[#e8e8f0]'
                                }`}
                            >
                              {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
                              {st === 'PENDING' && exhibitorCounts.pending > 0 && ` (${exhibitorCounts.pending})`}
                            </button>
                          ))}
                        </div>

                        <select
                          value={exhibitorCategoryFilter}
                          onChange={(e) => setExhibitorCategoryFilter(e.target.value)}
                          className="px-2.5 py-1 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-[11px] font-semibold text-slate-700 focus:outline-none shrink-0"
                        >
                          <option value="ALL">All Sectors</option>
                          <option value="Robotics">Robotics & Automation</option>
                          <option value="CleanTech">CleanTech & Energy</option>
                          <option value="Enterprise AI">Enterprise AI & Cloud</option>
                          <option value="IoT">IoT & Manufacturing</option>
                          <option value="MedTech">Healthcare & MedTech</option>
                          <option value="SupplyChain">Supply Chain & Logistics</option>
                          <option value="GENERAL">General Trade</option>
                        </select>
                      </div>
                    </div>

                    {/* Exhibitor Cards List */}
                    {filteredExhibitorsList.length === 0 ? (
                      <div className="text-center py-12 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl p-6">
                        <Store className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-semibold text-slate-700">No exhibitors match your criteria</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Click "Add Exhibitor" above or approve incoming booth applications.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredExhibitorsList.map((ex) => {
                          const isPending = ex.status === 'PENDING';
                          const isApproved = ex.status === 'APPROVED';
                          return (
                            <div
                              key={ex.id}
                              className={`p-3.5 rounded-xl border transition text-xs ${isPending
                                ? 'bg-amber-50/40 border-amber-200/90 shadow-sm'
                                : isApproved
                                  ? 'bg-white border-slate-200'
                                  : 'bg-red-50/30 border-red-200/60'
                                }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex items-start space-x-3">
                                  <div className="w-10 h-10 rounded-xl bg-orange-100/80 border border-orange-200/60 flex items-center justify-center font-bold text-sm text-[#FF6B00] shrink-0 overflow-hidden">
                                    {ex.logoUrl ? (
                                      <img src={ex.logoUrl} alt={ex.companyName} className="w-full h-full object-cover" />
                                    ) : (
                                      ex.companyName?.substring(0, 2).toUpperCase() || 'EX'
                                    )}
                                  </div>
                                  <div>
                                    <div className="flex items-center space-x-2">
                                      <span className="font-bold text-[#101114] text-xs">{ex.companyName}</span>
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                        {ex.category || 'General'}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-[#686b82] mt-0.5">
                                      Rep: <span className="font-medium text-slate-900">{ex.name}</span> &bull; {ex.email}
                                    </div>
                                    {(ex.boothNumber || ex.hall) && (
                                      <div className="text-[10px] font-mono text-orange-600 mt-0.5">
                                        📍 {ex.boothNumber || 'Booth Pending'} {ex.hall ? `(${ex.hall})` : ''}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase tracking-wide ${isPending
                                      ? 'bg-amber-100 text-amber-800 animate-pulse'
                                      : isApproved
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-red-100 text-red-800'
                                      }`}
                                  >
                                    {ex.status}
                                  </span>
                                  <div className="text-[10px] text-[#9497a9] mt-0.5">
                                    {ex.createdAt ? new Date(ex.createdAt).toLocaleDateString() : ''}
                                  </div>
                                </div>
                              </div>

                              {ex.description && (
                                <p className="text-slate-600 text-[11px] line-clamp-2 leading-relaxed mb-2.5">
                                  {ex.description}
                                </p>
                              )}

                              {/* Card Action Toolbar */}
                              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => setSelectedExhibitorDetails(ex)}
                                    className="font-semibold text-[#FF6B00] hover:underline inline-flex items-center space-x-1"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>Details</span>
                                  </button>
                                  <button
                                    onClick={() => setEditingExhibitor({ ...ex })}
                                    className="font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center space-x-1"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>
                                </div>

                                <div className="flex items-center space-x-1.5">
                                  {isPending && (
                                    <>
                                      <button
                                        onClick={() => handleUpdateExhibitorStatus(ex.id, 'APPROVED')}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[10px] shadow-sm transition"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        onClick={() => handleUpdateExhibitorStatus(ex.id, 'REJECTED')}
                                        className="px-2 py-1 rounded-lg bg-slate-200 hover:bg-red-100 text-slate-700 hover:text-red-700 font-semibold text-[10px] transition"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}
                                  {!isPending && (
                                    <select
                                      value={ex.status}
                                      onChange={(e) => handleUpdateExhibitorStatus(ex.id, e.target.value)}
                                      className="px-2 py-1 bg-[#f0f0f5] border border-slate-200 rounded-lg text-[10px] font-semibold text-slate-700 focus:outline-none"
                                    >
                                      <option value="APPROVED">Approved</option>
                                      <option value="PENDING">Pending</option>
                                      <option value="REJECTED">Rejected</option>
                                    </select>
                                  )}
                                  <button
                                    onClick={() => handleDeleteExhibitor(ex.id)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                                    title="Remove Exhibitor"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 12. ATTENDEES ROSTER */}
                {activeTab === 'attendees' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Attendee Roster & Passes</h3>
                        <p className="text-xs text-[#9497a9]">
                          {regStats.checkedIn} of {regStats.total} checked in
                        </p>
                      </div>
                      <button
                        onClick={handleExportCsv}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#f0f0f5] hover:bg-[#e8e8f0] text-[#101114] text-xs font-semibold border border-[#dedee5]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 text-[#9497a9] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={searchAttendee}
                        onChange={(e) => setSearchAttendee(e.target.value)}
                        placeholder="Search attendee, ticket code, or email..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] placeholder-slate-400 focus:outline-none"
                      />
                    </div>

                    {filteredRegistrations.length === 0 ? (
                      <div className="py-12 text-center text-[#686b82] text-xs">No registrations found.</div>
                    ) : (
                      <div className="space-y-2">
                        {filteredRegistrations.map((reg) => (
                          <div
                            key={reg.id}
                            className="p-3 rounded-xl bg-[#f0f0f5]/60 border border-[#dedee5]/60 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-bold text-[#101114]">{reg.attendeeName}</div>
                              <div className="text-[11px] text-[#9497a9]">{reg.attendeeEmail}</div>
                              <div className="text-[10px] font-mono text-lime-400 mt-0.5">{reg.ticketCode}</div>
                            </div>
                            <button
                              onClick={() => handleToggleCheckIn(reg.id, reg.checkedIn)}
                              className={`px-3 py-1.5 rounded-lg font-semibold text-[11px] transition ${reg.checkedIn
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-[#e8e8f0] text-[#686b82] hover:bg-blue-600 hover:text-white'
                                }`}
                            >
                              {reg.checkedIn ? 'Checked In' : 'Check In'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 14. CONTACT INQUIRIES TAB */}
                {activeTab === 'inquiries' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Website Inquiries</h3>
                        <p className="text-xs text-[#9497a9]">
                          Manage messages submitted through your website's contact form
                        </p>
                      </div>
                      <div className="flex items-center space-x-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          Total: {contactMessages.length}
                        </span>
                        {unreadContactsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold animate-pulse">
                            {unreadContactsCount} Unread
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Search & Status Filters */}
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9497a9]" />
                        <input
                          type="text"
                          value={searchInquiry}
                          onChange={(e) => setSearchInquiry(e.target.value)}
                          placeholder="Search inquiries by name, email, subject..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] placeholder-[#9497a9] focus:outline-none focus:ring-2 focus:ring-[#7132f5]"
                        />
                      </div>

                      <div className="flex items-center space-x-1 overflow-x-auto pb-1 text-[11px]">
                        {(['ALL', 'UNREAD', 'READ', 'RESOLVED', 'ARCHIVED'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => setInquiryFilter(st)}
                            className={`px-2.5 py-1 rounded-lg font-semibold transition whitespace-nowrap ${inquiryFilter === st
                              ? 'bg-[#7132f5] text-white shadow-sm'
                              : 'bg-[#f0f0f5] text-[#686b82] hover:bg-[#e8e8f0]'
                              }`}
                          >
                            {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
                            {st === 'UNREAD' && unreadContactsCount > 0 && ` (${unreadContactsCount})`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Inquiry Message List */}
                    {filteredContacts.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl p-6">
                        <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-semibold text-slate-700">No inquiry messages found</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Inquiries submitted from your website templates will appear here in real time.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredContacts.map((msg) => {
                          const isUnread = msg.status === 'UNREAD';
                          const isResolved = msg.status === 'RESOLVED';
                          return (
                            <div
                              key={msg.id}
                              className={`p-3.5 rounded-xl border transition text-xs ${isUnread
                                ? 'bg-amber-50/40 border-amber-200/80 shadow-sm'
                                : isResolved
                                  ? 'bg-emerald-50/30 border-emerald-200/60'
                                  : 'bg-white border-slate-200'
                                }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className="font-bold text-[#101114] text-xs">{msg.name}</span>
                                    {isUnread && (
                                      <span className="inline-block w-2 h-2 rounded-full bg-amber-500" title="Unread" />
                                    )}
                                  </div>
                                  <div className="text-[11px] text-[#686b82]">{msg.email}</div>
                                  {msg.phone && (
                                    <div className="text-[10px] text-[#9497a9]">{msg.phone}</div>
                                  )}
                                </div>
                                <div className="text-right shrink-0">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase tracking-wide ${msg.status === 'UNREAD'
                                      ? 'bg-amber-100 text-amber-800'
                                      : msg.status === 'READ'
                                        ? 'bg-blue-100 text-blue-800'
                                        : msg.status === 'RESOLVED'
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-slate-100 text-slate-600'
                                      }`}
                                  >
                                    {msg.status}
                                  </span>
                                  <div className="text-[10px] text-[#9497a9] mt-0.5">
                                    {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ''}
                                  </div>
                                </div>
                              </div>

                              {msg.subject && (
                                <div className="font-semibold text-slate-800 text-[11px] mb-1 line-clamp-1">
                                  {msg.subject}
                                </div>
                              )}

                              <p className="text-slate-600 text-[11px] line-clamp-2 leading-relaxed mb-2.5">
                                {msg.message}
                              </p>

                              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                                <button
                                  onClick={() => setSelectedMessage(msg)}
                                  className="font-semibold text-[#7132f5] hover:underline inline-flex items-center space-x-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View Message</span>
                                </button>

                                <div className="flex items-center space-x-1.5">
                                  <select
                                    value={msg.status}
                                    onChange={(e) => handleUpdateContactStatus(msg.id, e.target.value)}
                                    className="px-2 py-1 bg-[#f0f0f5] border border-slate-200 rounded-lg text-[10px] font-semibold text-slate-700 focus:outline-none"
                                  >
                                    <option value="UNREAD">Unread</option>
                                    <option value="READ">Read</option>
                                    <option value="RESOLVED">Resolved</option>
                                    <option value="ARCHIVED">Archived</option>
                                  </select>
                                  <button
                                    onClick={() => handleDeleteContact(msg.id)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                                    title="Delete Message"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 15. NEWSLETTER SUBSCRIBERS TAB */}
                {activeTab === 'subscribers' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#101114]">Newsletter Subscribers</h3>
                        <p className="text-xs text-[#9497a9]">
                          Manage email leads collected from all template newsletter forms
                        </p>
                      </div>
                      <button
                        onClick={handleExportSubscribersCsv}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#f0f0f5] text-[#101114] hover:bg-[#e8e8f0] transition"
                        title="Download CSV of all subscribers"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-600" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    {/* Stats strip */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="block font-bold text-slate-900 text-sm">{subscriberCounts.total || subscribers.length}</span>
                        <span className="text-[10px] text-slate-500 font-semibold uppercase">Total</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                        <span className="block font-bold text-emerald-900 text-sm">
                          {subscriberCounts.subscribed || subscribers.filter(s => s.status === 'SUBSCRIBED').length}
                        </span>
                        <span className="text-[10px] font-semibold uppercase">Active</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <span className="block font-bold text-slate-800 text-sm">
                          {subscriberCounts.unsubscribed || subscribers.filter(s => s.status === 'UNSUBSCRIBED').length}
                        </span>
                        <span className="text-[10px] font-semibold uppercase">Opted Out</span>
                      </div>
                    </div>

                    {/* Search & Filter */}
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9497a9]" />
                        <input
                          type="text"
                          value={searchSubscriber}
                          onChange={(e) => setSearchSubscriber(e.target.value)}
                          placeholder="Search subscribers by email..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] placeholder-[#9497a9] focus:outline-none focus:ring-2 focus:ring-[#7132f5]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {(['ALL', 'SUBSCRIBED', 'UNSUBSCRIBED'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => setSubscriberFilter(st)}
                            className={`px-2.5 py-1 rounded-lg font-semibold transition ${subscriberFilter === st
                              ? 'bg-[#7132f5] text-white shadow-sm'
                              : 'bg-[#f0f0f5] text-[#686b82] hover:bg-[#e8e8f0]'
                              }`}
                          >
                            {st === 'ALL' ? 'All' : st === 'SUBSCRIBED' ? 'Active Subscribed' : 'Unsubscribed'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Subscribers List */}
                    {filteredSubscribers.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl p-6">
                        <Send className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-semibold text-slate-700">No subscribers found</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Visitors who enter their email into the newsletter form will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredSubscribers.map((sub) => {
                          const isActive = sub.status === 'SUBSCRIBED';
                          return (
                            <div
                              key={sub.id}
                              className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs"
                            >
                              <div className="truncate mr-2">
                                <div className="font-bold text-slate-900 truncate">{sub.email}</div>
                                <div className="text-[10px] text-slate-400">
                                  Joined: {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleDateString() : 'N/A'}
                                </div>
                              </div>
                              <div className="flex items-center space-x-2 shrink-0">
                                <button
                                  onClick={() => handleToggleSubscriberStatus(sub.id, sub.status)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition ${isActive
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                                    }`}
                                  title={isActive ? 'Click to mark as unsubscribed' : 'Click to re-activate'}
                                >
                                  {isActive ? 'Subscribed' : 'Unsubscribed'}
                                </button>
                                <button
                                  onClick={() => handleDeleteSubscriber(sub.id)}
                                  className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                                  title="Delete Subscriber"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 17. PAYMENTS & TICKET TIERS */}
                {activeTab === 'payments' && tenantId && (
                  <OrganizerPaymentsTab tenantId={tenantId} />
                )}
              </div>
            </div>

            {/* ========================================================= */}
            {/* RIGHT SIDE: INSTANT LIVE PREVIEW WITH VIEWPORT TOGGLE     */}
            {/* ========================================================= */}
            <div className={`${mobilePanel === 'preview' ? 'flex' : 'hidden md:flex'} flex-1 h-full min-h-0 min-w-0 bg-white p-2 sm:p-4 lg:p-6 items-center justify-center overflow-hidden`}>
              <div
                className={`transition-all duration-300 rounded-2xl shadow-2xl border border-[#dedee5] overflow-hidden flex flex-col bg-white text-slate-900 max-w-full min-h-0 ${
                  viewport === 'desktop'
                    ? 'w-full h-full'
                    : viewport === 'tablet'
                      ? 'w-[768px] max-w-full h-full max-h-[820px]'
                      : 'w-[375px] max-w-full h-full max-h-[720px]'
                }`}
              >
                {/* Viewport Top Bezel / Address Bar */}
                <div className="h-9 px-3 sm:px-4 flex items-center justify-between shrink-0 border-b bg-slate-100 border-slate-200 gap-2">
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] sm:text-[11px] font-mono text-[#9497a9] truncate min-w-0 flex-1 max-w-xs">
                    https://conference.io/sites/{eventDetails.slug || tenant?.slug || 'preview'}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#f97316] shrink-0 whitespace-nowrap">
                    Live Preview
                  </div>
                </div>

                {/* LIVE RENDERED PREVIEW */}
                {(() => {
                  const key = themeConfig.templateKey;
                  if (key === 'music-festival') {
                    return (
                      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-[#070710]">
                        <MusicFestival site={buildPreviewSite('music-festival')} isLivePreview={true} />
                      </div>
                    );
                  }
                  if (key === 'education-summit') {
                    return (
                      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-white">
                        <EducationSummit site={buildPreviewSite('education-summit')} isLivePreview={true} />
                      </div>
                    );
                  }
                  if (key === 'exhibition-trade-show') {
                    return (
                      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-white">
                        <ExhibitionTradeShow site={buildPreviewSite('exhibition-trade-show')} isLivePreview={true} />
                      </div>
                    );
                  }
                  // Default starter layout: Design Conference
                  return (
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-white">
                      <Conference site={buildPreviewSite('design-conference')} isLivePreview={true} />
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

                                                        {/* MODAL: ADD SPEAKER */}
                                                        {showAddSpeaker && (
                                                          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                                                            <div className="bg-[#fafafc] border border-[#dedee5] rounded-2xl max-w-lg w-full p-6 text-[#101114] shadow-2xl max-h-[90vh] overflow-y-auto">
                                                              <h3 className="text-base font-bold mb-1">Add Keynote Speaker</h3>
                                                              <p className="text-xs text-[#9497a9] mb-4">Fill in speaker details and upload their professional photo from your computer</p>
                                                              <form onSubmit={handleCreateSpeaker} className="space-y-3">

                                                                {/* Photo Upload Section */}
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-2">Speaker Photo</label>
                                                                  <div className="flex items-center space-x-4">
                                                                    {/* Preview */}
                                                                    <div className="relative group/newavatar flex-shrink-0">
                                                                      <img
                                                                        src={newSpeaker.avatarUrl}
                                                                        alt="Speaker preview"
                                                                        className="w-16 h-16 rounded-full object-cover ring-2 ring-[#dedee5] group-hover/newavatar:ring-blue-500 transition"
                                                                      />
                                                                      <label
                                                                        htmlFor="new-speaker-photo"
                                                                        className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center cursor-pointer opacity-0 group-hover/newavatar:opacity-100 transition"
                                                                      >
                                                                        <Camera className="w-5 h-5 text-[#101114]" />
                                                                      </label>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                      <label
                                                                        htmlFor="new-speaker-photo"
                                                                        className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg border border-dashed border-[#dedee5] bg-[#f0f0f5] hover:border-blue-500 hover:bg-[#e8e8f0] cursor-pointer transition text-xs text-[#686b82]"
                                                                      >
                                                                        <Upload className="w-3.5 h-3.5" />
                                                                        <span>Upload from Computer</span>
                                                                      </label>
                                                                      <input
                                                                        id="new-speaker-photo"
                                                                        type="file"
                                                                        accept="image/png,image/jpg,image/jpeg,image/webp,image/gif"
                                                                        className="hidden"
                                                                        onChange={(e) => handleSpeakerPhotoUpload(e, false)}
                                                                      />
                                                                      <p className="text-[10px] text-[#686b82] mt-1.5">PNG, JPG, WEBP up to 5MB. Or choose a preset:</p>
                                                                      <div className="flex items-center space-x-2 mt-2">
                                                                        {[
                                                                          { src: '/images/sarah-jenkins.jpg', label: 'Sarah' },
                                                                          { src: '/images/aris-thorne.jpg', label: 'Aris' },
                                                                          { src: '/images/elena-rostova.jpg', label: 'Elena' },
                                                                          { src: '/images/marcus-chen.jpg', label: 'Marcus' },
                                                                        ].map((preset) => (
                                                                          <button
                                                                            key={preset.src}
                                                                            type="button"
                                                                            onClick={() => setNewSpeaker({ ...newSpeaker, avatarUrl: preset.src })}
                                                                            className={`w-8 h-8 rounded-full overflow-hidden ring-2 transition ${newSpeaker.avatarUrl === preset.src ? 'ring-blue-500' : 'ring-[#dedee5] hover:ring-slate-500'}`}
                                                                            title={preset.label}
                                                                          >
                                                                            <img src={preset.src} alt={preset.label} className="w-full h-full object-cover" />
                                                                          </button>
                                                                        ))}
                                                                      </div>
                                                                    </div>
                                                                  </div>
                                                                </div>

                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Speaker Full Name</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="e.g. Dr. Jane Smith"
                                                                    value={newSpeaker.name}
                                                                    onChange={(e) => setNewSpeaker({ ...newSpeaker, name: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Role / Title</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="Chief AI Scientist"
                                                                    value={newSpeaker.roleTitle}
                                                                    onChange={(e) => setNewSpeaker({ ...newSpeaker, roleTitle: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Company / Institution</label>
                                                                  <input
                                                                    type="text"
                                                                    placeholder="DeepMind Labs"
                                                                    value={newSpeaker.company}
                                                                    onChange={(e) => setNewSpeaker({ ...newSpeaker, company: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Short Bio (optional)</label>
                                                                  <textarea
                                                                    rows={2}
                                                                    placeholder="Brief professional background (1–2 sentences)..."
                                                                    value={newSpeaker.bio}
                                                                    onChange={(e) => setNewSpeaker({ ...newSpeaker, bio: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5] resize-none"
                                                                  />
                                                                </div>
                                                                <div className="flex justify-end space-x-2 pt-3 border-t border-[#dedee5]">
                                                                  <button
                                                                    type="button"
                                                                    onClick={() => { setShowAddSpeaker(false); setNewSpeaker({ name: '', roleTitle: '', company: '', bio: '', avatarUrl: '/images/sarah-jenkins.jpg' }); }}
                                                                    className="px-3 py-1.5 text-xs text-[#9497a9] hover:text-[#101114]"
                                                                  >
                                                                    Cancel
                                                                  </button>
                                                                  <button
                                                                    type="submit"
                                                                    className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-[#101114]"
                                                                  >
                                                                    Save Speaker
                                                                  </button>
                                                                </div>
                                                              </form>
                                                            </div>
                                                          </div>
                                                        )}

                                                        {/* MODAL: EDIT SPEAKER */}
                                                        {editingSpeaker && (
                                                          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                                                            <div className="bg-[#fafafc] border border-[#dedee5] rounded-2xl max-w-lg w-full p-6 text-[#101114] shadow-2xl max-h-[90vh] overflow-y-auto">
                                                              <h3 className="text-base font-bold mb-1">Edit Speaker</h3>
                                                              <p className="text-xs text-[#9497a9] mb-4">Update speaker details or change their photo</p>
                                                              <form onSubmit={handleUpdateSpeaker} className="space-y-3">

                                                                {/* Photo Upload Section */}
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-2">Speaker Photo</label>
                                                                  <div className="flex items-center space-x-4">
                                                                    <div className="relative group/editavatar flex-shrink-0">
                                                                      <img
                                                                        src={editingSpeaker.avatarUrl || '/images/sarah-jenkins.jpg'}
                                                                        alt="Speaker preview"
                                                                        className="w-16 h-16 rounded-full object-cover ring-2 ring-[#dedee5] group-hover/editavatar:ring-blue-500 transition"
                                                                      />
                                                                      <label
                                                                        htmlFor="edit-speaker-photo"
                                                                        className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center cursor-pointer opacity-0 group-hover/editavatar:opacity-100 transition"
                                                                      >
                                                                        <Camera className="w-5 h-5 text-[#101114]" />
                                                                      </label>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                      <label
                                                                        htmlFor="edit-speaker-photo"
                                                                        className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg border border-dashed border-[#dedee5] bg-[#f0f0f5] hover:border-blue-500 hover:bg-[#e8e8f0] cursor-pointer transition text-xs text-[#686b82]"
                                                                      >
                                                                        <Upload className="w-3.5 h-3.5" />
                                                                        <span>Upload from Computer</span>
                                                                      </label>
                                                                      <input
                                                                        id="edit-speaker-photo"
                                                                        type="file"
                                                                        accept="image/png,image/jpg,image/jpeg,image/webp,image/gif"
                                                                        className="hidden"
                                                                        onChange={(e) => handleSpeakerPhotoUpload(e, true)}
                                                                      />
                                                                      <p className="text-[10px] text-[#686b82] mt-1.5">Or choose a preset:</p>
                                                                      <div className="flex items-center space-x-2 mt-2">
                                                                        {[
                                                                          { src: '/images/sarah-jenkins.jpg', label: 'Sarah' },
                                                                          { src: '/images/aris-thorne.jpg', label: 'Aris' },
                                                                          { src: '/images/elena-rostova.jpg', label: 'Elena' },
                                                                          { src: '/images/marcus-chen.jpg', label: 'Marcus' },
                                                                        ].map((preset) => (
                                                                          <button
                                                                            key={preset.src}
                                                                            type="button"
                                                                            onClick={() => setEditingSpeaker({ ...editingSpeaker, avatarUrl: preset.src })}
                                                                            className={`w-8 h-8 rounded-full overflow-hidden ring-2 transition ${editingSpeaker.avatarUrl === preset.src ? 'ring-blue-500' : 'ring-[#dedee5] hover:ring-slate-500'}`}
                                                                            title={preset.label}
                                                                          >
                                                                            <img src={preset.src} alt={preset.label} className="w-full h-full object-cover" />
                                                                          </button>
                                                                        ))}
                                                                      </div>
                                                                    </div>
                                                                  </div>
                                                                </div>

                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Speaker Full Name</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    value={editingSpeaker.name}
                                                                    onChange={(e) => setEditingSpeaker({ ...editingSpeaker, name: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Role / Title</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    value={editingSpeaker.roleTitle}
                                                                    onChange={(e) => setEditingSpeaker({ ...editingSpeaker, roleTitle: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Company / Institution</label>
                                                                  <input
                                                                    type="text"
                                                                    value={editingSpeaker.company || ''}
                                                                    onChange={(e) => setEditingSpeaker({ ...editingSpeaker, company: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Short Bio (optional)</label>
                                                                  <textarea
                                                                    rows={2}
                                                                    value={editingSpeaker.bio || ''}
                                                                    onChange={(e) => setEditingSpeaker({ ...editingSpeaker, bio: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:border-[#7132f5] resize-none"
                                                                  />
                                                                </div>
                                                                <div className="flex justify-end space-x-2 pt-3 border-t border-[#dedee5]">
                                                                  <button
                                                                    type="button"
                                                                    onClick={() => setEditingSpeaker(null)}
                                                                    className="px-3 py-1.5 text-xs text-[#9497a9] hover:text-[#101114]"
                                                                  >
                                                                    Cancel
                                                                  </button>
                                                                  <button
                                                                    type="submit"
                                                                    className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-[#101114]"
                                                                  >
                                                                    Update Speaker
                                                                  </button>
                                                                </div>
                                                              </form>
                                                            </div>
                                                          </div>
                                                        )}

                                                        {/* MODAL: ADD / EDIT SESSION */}
                                                        {(showAddSession || editingSession) && (() => {
                                                          const isEdit = Boolean(editingSession);
                                                          const sForm = isEdit ? editingSession : newSession;
                                                          const setSForm = (updater: any) =>
                                                            isEdit ? setEditingSession(updater) : setNewSession(updater);
                                                          return (
                                                          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                                                            <div className="bg-[#fafafc] border border-[#dedee5] rounded-2xl max-w-md w-full p-6 text-[#101114] shadow-2xl max-h-[90vh] overflow-y-auto">
                                                              <h3 className="text-base font-bold mb-1">{isEdit ? 'Edit Agenda Session' : 'Add Agenda Session'}</h3>
                                                              <p className="text-xs text-[#9497a9] mb-4">Set day, time, speaker, location, and session details</p>
                                                              <form onSubmit={isEdit ? handleUpdateSession : handleCreateSession} className="space-y-3">
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Session Title *</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="Keynote: The Future of Autonomous Intelligence"
                                                                    value={sForm.title}
                                                                    onChange={(e) => setSForm({ ...sForm, title: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                  />
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-2">
                                                                  <div>
                                                                    <label className="block text-xs font-semibold text-[#686b82] mb-1">Day / Track (e.g. Day 1, Day 2)</label>
                                                                    <input
                                                                      type="text"
                                                                      placeholder="Day 1"
                                                                      value={sForm.track || ''}
                                                                      onChange={(e) => setSForm({ ...sForm, track: e.target.value })}
                                                                      className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                    />
                                                                  </div>
                                                                  <div>
                                                                    <label className="block text-xs font-semibold text-[#686b82] mb-1">Room / Location</label>
                                                                    <input
                                                                      type="text"
                                                                      placeholder="Main Keynote Hall"
                                                                      value={sForm.room || ''}
                                                                      onChange={(e) => setSForm({ ...sForm, room: e.target.value })}
                                                                      className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                    />
                                                                  </div>
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Speaker Name</label>
                                                                  <input
                                                                    type="text"
                                                                    placeholder="e.g. Dr. Sarah Jenkins"
                                                                    value={sForm.speakerIds || ''}
                                                                    onChange={(e) => setSForm({ ...sForm, speakerIds: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                  />
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-2">
                                                                  <div>
                                                                    <label className="block text-xs font-semibold text-[#686b82] mb-1">Start Time *</label>
                                                                    <input
                                                                      type="datetime-local"
                                                                      required
                                                                      value={sForm.startAt}
                                                                      onChange={(e) => setSForm({ ...sForm, startAt: e.target.value })}
                                                                      className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                    />
                                                                  </div>
                                                                  <div>
                                                                    <label className="block text-xs font-semibold text-[#686b82] mb-1">End Time *</label>
                                                                    <input
                                                                      type="datetime-local"
                                                                      required
                                                                      value={sForm.endAt}
                                                                      onChange={(e) => setSForm({ ...sForm, endAt: e.target.value })}
                                                                      className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                    />
                                                                  </div>
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Description</label>
                                                                  <textarea
                                                                    rows={2}
                                                                    placeholder="Brief summary of session topics..."
                                                                    value={sForm.description || ''}
                                                                    onChange={(e) => setSForm({ ...sForm, description: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] resize-none"
                                                                  />
                                                                </div>
                                                                <div className="flex justify-end space-x-2 pt-3 border-t border-[#dedee5]">
                                                                  <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                      setShowAddSession(false);
                                                                      setEditingSession(null);
                                                                    }}
                                                                    className="px-3 py-1.5 text-xs text-[#9497a9] hover:text-[#101114]"
                                                                  >
                                                                    Cancel
                                                                  </button>
                                                                  <button
                                                                    type="submit"
                                                                    className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
                                                                  >
                                                                    {isEdit ? 'Update Session' : 'Save Session'}
                                                                  </button>
                                                                </div>
                                                              </form>
                                                            </div>
                                                          </div>
                                                          );
                                                        })()}

                                                        {/* MODAL: ADD SPONSOR */}
                                                        {showAddSponsor && (
                                                          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                                                            <div className="bg-[#fafafc] border border-[#dedee5] rounded-2xl max-w-md w-full p-6 text-[#101114] shadow-2xl">
                                                              <h3 className="text-base font-bold mb-1">Add Sponsor / Partner</h3>
                                                              <p className="text-xs text-[#9497a9] mb-4">Set partner brand and tier</p>
                                                              <form onSubmit={handleCreateSponsor} className="space-y-3">
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Company Name</label>
                                                                  <input
                                                                    type="text"
                                                                    required
                                                                    placeholder="e.g. OpenAI Cloud"
                                                                    value={newSponsor.name}
                                                                    onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                  />
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Sponsorship Tier</label>
                                                                  <select
                                                                    value={newSponsor.tier}
                                                                    onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value })}
                                                                    className="w-full px-3 py-2 rounded-lg bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114]"
                                                                  >
                                                                    <option value="PLATINUM">Platinum Tier</option>
                                                                    <option value="GOLD">Gold Tier</option>
                                                                    <option value="SILVER">Silver Tier</option>
                                                                    <option value="COMMUNITY">Community Partner</option>
                                                                  </select>
                                                                </div>
                                                                <div>
                                                                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Sponsor Logo (Cloudinary Upload)</label>
                                                                  <div className="flex items-center space-x-3">
                                                                    <div className="w-12 h-12 rounded-xl bg-[#f0f0f5] border border-[#dedee5] flex items-center justify-center overflow-hidden shrink-0">
                                                                      {newSponsor.logoUrl ? (
                                                                        <img src={newSponsor.logoUrl} alt="Sponsor logo" className="w-full h-full object-contain p-1" />
                                                                      ) : (
                                                                        <ImageIcon className="w-5 h-5 text-slate-400" />
                                                                      )}
                                                                    </div>
                                                                    <label className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#f0f0f5] hover:bg-[#e8e8f0] border border-[#dedee5] text-xs font-semibold cursor-pointer transition">
                                                                      {uploadingImageKey === 'sponsor-logo' ? (
                                                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7132f5]" />
                                                                      ) : (
                                                                        <Upload className="w-3.5 h-3.5 text-[#7132f5]" />
                                                                      )}
                                                                      <span>{uploadingImageKey === 'sponsor-logo' ? 'Uploading...' : 'Upload Logo'}</span>
                                                                      <input
                                                                        type="file"
                                                                        accept="image/png,image/jpeg,image/webp"
                                                                        className="hidden"
                                                                        onChange={async (e) => {
                                                                          const file = e.target.files?.[0];
                                                                          if (!file || !tenantId) return;
                                                                          setUploadingImageKey('sponsor-logo');
                                                                          try {
                                                                            const uploaded = await uploadTenantImage(tenantId, file, {
                                                                              context: 'SPONSOR',
                                                                              oldPublicId: newSponsor.logoPublicId,
                                                                            });
                                                                            setNewSponsor((prev) => ({ ...prev, logoUrl: uploaded.url, logoPublicId: uploaded.publicId }));
                                                                          } catch (err: any) {
                                                                            alert(err.response?.data?.message || err.message || 'Failed to upload sponsor logo');
                                                                          } finally {
                                                                            setUploadingImageKey(null);
                                                                            e.target.value = '';
                                                                          }
                                                                        }}
                                                                      />
                                                                    </label>
                                                                    {newSponsor.logoUrl && (
                                                                      <button
                                                                        type="button"
                                                                        onClick={async () => {
                                                                          if (newSponsor.logoPublicId && tenantId) {
                                                                            await deleteTenantImageByPublicId(tenantId, newSponsor.logoPublicId).catch(() => {});
                                                                          }
                                                                          setNewSponsor((prev) => ({ ...prev, logoUrl: '', logoPublicId: '' }));
                                                                        }}
                                                                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                                                                        title="Remove logo"
                                                                      >
                                                                        <Trash2 className="w-3.5 h-3.5" />
                                                                      </button>
                                                                    )}
                                                                  </div>
                                                                </div>
                                                                <div className="flex justify-end space-x-2 pt-3 border-t border-[#dedee5]">
                                                                  <button
                                                                    type="button"
                                                                    onClick={() => setShowAddSponsor(false)}
                                                                    className="px-3 py-1.5 text-xs text-[#9497a9] hover:text-[#101114]"
                                                                  >
                                                                    Cancel
                                                                  </button>
                                                                  <button
                                                                    type="submit"
                                                                    className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-[#101114]"
                                                                  >
                                                                    Save Sponsor
                                                                  </button>
                                                                </div>
                                                              </form>
                                                            </div>
                                                          </div>
                                                        )}

      {/* MODAL: VIEW INQUIRY MESSAGE */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-[#7132f5]" />
                <h3 className="text-base font-bold text-slate-900">Inquiry Message Details</h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Sender Name</span>
                  <span className="font-semibold text-slate-800 text-xs">{selectedMessage.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Email Address</span>
                  <a
                    href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject || 'Event Inquiry')}`}
                    className="font-semibold text-[#7132f5] hover:underline truncate block"
                  >
                    {selectedMessage.email}
                  </a>
                </div>
                {selectedMessage.phone && (
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Phone Number</span>
                    <span className="text-slate-700">{selectedMessage.phone}</span>
                  </div>
                )}
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Received On</span>
                  <span className="text-slate-600">
                    {selectedMessage.createdAt ? new Date(selectedMessage.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>

              {selectedMessage.subject && (
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Subject</span>
                  <div className="p-2.5 bg-slate-50 rounded-lg font-semibold text-slate-800 border border-slate-100">
                    {selectedMessage.subject}
                  </div>
                </div>
              )}

              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Message Body</span>
                <div className="p-3 bg-slate-50 rounded-xl text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-100 max-h-48 overflow-y-auto">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-600">Status:</span>
                  <select
                    value={selectedMessage.status}
                    onChange={(e) => handleUpdateContactStatus(selectedMessage.id, e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value="UNREAD">Unread</option>
                    <option value="READ">Read</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <button
                  onClick={() => handleDeleteContact(selectedMessage.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition"
                >
                  Delete Message
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <a
                href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject || 'Your Event Inquiry')}`}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#7132f5] hover:bg-[#6020e0] text-white shadow-sm transition"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Reply via Email</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD OR EDIT EXHIBITOR */}
      {(showAddExhibitor || editingExhibitor) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#fafafc] border border-[#dedee5] rounded-2xl max-w-lg w-full p-4 sm:p-6 text-[#101114] shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#dedee5]">
              <div className="flex items-center space-x-2">
                <Store className="w-5 h-5 text-[#FF6B00]" />
                <h3 className="text-base font-bold text-[#101114]">
                  {editingExhibitor ? 'Edit Exhibitor Record' : 'Register New Exhibitor'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddExhibitor(false);
                  setEditingExhibitor(null);
                }}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={editingExhibitor ? handleUpdateExhibitor : handleCreateExhibitor}
              className="space-y-3.5 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Company / Brand Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Robotics Automation"
                    value={editingExhibitor ? editingExhibitor.companyName : newExhibitor.companyName}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, companyName: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, companyName: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Representative Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Heinrich Becker"
                    value={editingExhibitor ? editingExhibitor.name : newExhibitor.name}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, name: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, name: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Contact Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="rep@company.com"
                    value={editingExhibitor ? editingExhibitor.email : newExhibitor.email}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, email: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, email: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 019-2834"
                    value={editingExhibitor ? editingExhibitor.phone || '' : newExhibitor.phone}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, phone: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, phone: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Industry Sector / Category</label>
                  <select
                    value={editingExhibitor ? editingExhibitor.category : newExhibitor.category}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, category: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, category: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  >
                    <option value="Robotics">Robotics & Automation</option>
                    <option value="CleanTech">CleanTech & Energy</option>
                    <option value="Enterprise AI">Enterprise AI & Cloud</option>
                    <option value="IoT">IoT & Smart Factory</option>
                    <option value="MedTech">Healthcare & MedTech</option>
                    <option value="SupplyChain">Global Supply Chain</option>
                    <option value="GENERAL">General Trade Exhibition</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Country / HQ</label>
                  <input
                    type="text"
                    placeholder="e.g. Germany, USA, Japan"
                    value={editingExhibitor ? editingExhibitor.country || '' : newExhibitor.country}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, country: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, country: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Allocated Stand / Booth</label>
                  <input
                    type="text"
                    placeholder="e.g. Booth A-102"
                    value={editingExhibitor ? editingExhibitor.boothNumber || '' : newExhibitor.boothNumber}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, boothNumber: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, boothNumber: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Hall / Pavilion</label>
                  <input
                    type="text"
                    placeholder="e.g. Hall A - Heavy Tech"
                    value={editingExhibitor ? editingExhibitor.hall || '' : newExhibitor.hall}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, hall: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, hall: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Website URL</label>
                  <input
                    type="url"
                    placeholder="https://company.example.com"
                    value={editingExhibitor ? editingExhibitor.websiteUrl || '' : newExhibitor.websiteUrl}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, websiteUrl: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, websiteUrl: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#686b82] mb-1">Approval Status</label>
                  <select
                    value={editingExhibitor ? editingExhibitor.status : newExhibitor.status}
                    onChange={(e) => {
                      if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, status: e.target.value });
                      else setNewExhibitor({ ...newExhibitor, status: e.target.value });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                  >
                    <option value="APPROVED">Approved (Verified Exhibitor)</option>
                    <option value="PENDING">Pending Review</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#686b82] mb-1">Exhibitor / Company Logo</label>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-[#f0f0f5] border border-[#dedee5] flex items-center justify-center overflow-hidden shrink-0">
                    {(editingExhibitor ? editingExhibitor.logoUrl : newExhibitor.logoUrl) ? (
                      <img
                        src={editingExhibitor ? editingExhibitor.logoUrl : newExhibitor.logoUrl}
                        alt="Exhibitor logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Store className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <label className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#f0f0f5] hover:bg-[#e8e8f0] border border-[#dedee5] text-xs font-semibold cursor-pointer transition">
                    {uploadingImageKey === 'exhibitor-logo' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B00]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#FF6B00]" />
                    )}
                    <span>{uploadingImageKey === 'exhibitor-logo' ? 'Uploading...' : 'Upload / Replace Logo'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !tenantId) return;
                        setUploadingImageKey('exhibitor-logo');
                        try {
                          const oldPublicId = editingExhibitor ? editingExhibitor.logoPublicId : (newExhibitor as any).logoPublicId;
                          const uploaded = await uploadTenantImage(tenantId, file, {
                            context: 'EXHIBITOR',
                            oldPublicId,
                          });
                          if (editingExhibitor) {
                            setEditingExhibitor({ ...editingExhibitor, logoUrl: uploaded.url, logoPublicId: uploaded.publicId });
                          } else {
                            setNewExhibitor((prev: any) => ({ ...prev, logoUrl: uploaded.url, logoPublicId: uploaded.publicId }));
                          }
                        } catch (err: any) {
                          alert(err.response?.data?.message || err.message || 'Failed to upload exhibitor logo');
                        } finally {
                          setUploadingImageKey(null);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                  {(editingExhibitor ? editingExhibitor.logoUrl : newExhibitor.logoUrl) && (
                    <button
                      type="button"
                      onClick={async () => {
                        const oldPid = editingExhibitor ? editingExhibitor.logoPublicId : (newExhibitor as any).logoPublicId;
                        if (oldPid && tenantId) {
                          await deleteTenantImageByPublicId(tenantId, oldPid).catch(() => {});
                        }
                        if (editingExhibitor) {
                          setEditingExhibitor({ ...editingExhibitor, logoUrl: '', logoPublicId: '' });
                        } else {
                          setNewExhibitor((prev: any) => ({ ...prev, logoUrl: '', logoPublicId: '' }));
                        }
                      }}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                      title="Remove logo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#686b82] mb-1">Company & Showcase Description</label>
                <textarea
                  rows={2}
                  placeholder="Summary of products, commercial innovations, or industrial solutions on display..."
                  value={editingExhibitor ? editingExhibitor.description || '' : newExhibitor.description}
                  onChange={(e) => {
                    if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, description: e.target.value });
                    else setNewExhibitor({ ...newExhibitor, description: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#686b82] mb-1">Featured Products (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Cobot Arm X1, High-Speed Vision Sensor, AGV Fleet"
                  value={editingExhibitor ? (typeof editingExhibitor.products === 'string' ? editingExhibitor.products : JSON.stringify(editingExhibitor.products || '')) : newExhibitor.products}
                  onChange={(e) => {
                    if (editingExhibitor) setEditingExhibitor({ ...editingExhibitor, products: e.target.value });
                    else setNewExhibitor({ ...newExhibitor, products: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#f0f0f5] border border-[#dedee5] text-xs text-[#101114] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-[#dedee5]">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddExhibitor(false);
                    setEditingExhibitor(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-sm transition"
                >
                  {editingExhibitor ? 'Update Exhibitor' : 'Save Exhibitor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW EXHIBITOR DETAILS */}
      {selectedExhibitorDetails && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 text-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Store className="w-5 h-5 text-[#FF6B00]" />
                <h3 className="text-base font-bold text-slate-900">Exhibitor Dossier</h3>
              </div>
              <button
                onClick={() => setSelectedExhibitorDetails(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{selectedExhibitorDetails.companyName}</h4>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    {selectedExhibitorDetails.country || 'Global'} &bull; {selectedExhibitorDetails.category}
                  </div>
                  {selectedExhibitorDetails.websiteUrl && (
                    <a
                      href={selectedExhibitorDetails.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#FF6B00] text-[11px] font-semibold hover:underline inline-flex items-center space-x-1 mt-1"
                    >
                      <span>Visit Website</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-md font-bold text-[10px] uppercase tracking-wide ${selectedExhibitorDetails.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedExhibitorDetails.status === 'PENDING'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-red-100 text-red-800'
                      }`}
                  >
                    {selectedExhibitorDetails.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Representative</span>
                  <span className="font-semibold text-slate-800 text-xs">{selectedExhibitorDetails.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Email Address</span>
                  <a
                    href={`mailto:${selectedExhibitorDetails.email}`}
                    className="font-semibold text-[#FF6B00] hover:underline truncate block"
                  >
                    {selectedExhibitorDetails.email}
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Phone</span>
                  <span className="text-slate-700">{selectedExhibitorDetails.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Stand Location</span>
                  <span className="font-bold text-orange-600">
                    {selectedExhibitorDetails.boothNumber || 'Unassigned'} {selectedExhibitorDetails.hall ? `(${selectedExhibitorDetails.hall})` : ''}
                  </span>
                </div>
              </div>

              {selectedExhibitorDetails.description && (
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Overview</span>
                  <div className="p-3 bg-slate-50 rounded-xl text-slate-700 leading-relaxed border border-slate-100 max-h-36 overflow-y-auto">
                    {selectedExhibitorDetails.description}
                  </div>
                </div>
              )}

              {selectedExhibitorDetails.products && (
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 mb-0.5">Products on Display</span>
                  <div className="p-2.5 bg-slate-50 rounded-xl text-slate-800 font-semibold border border-slate-100">
                    {selectedExhibitorDetails.products}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-600">Change Status:</span>
                  <select
                    value={selectedExhibitorDetails.status}
                    onChange={(e) => handleUpdateExhibitorStatus(selectedExhibitorDetails.id, e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value="APPROVED">Approved</option>
                    <option value="PENDING">Pending Review</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <button
                  onClick={() => handleDeleteExhibitor(selectedExhibitorDetails.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 transition"
                >
                  Delete Exhibitor
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setEditingExhibitor(selectedExhibitorDetails);
                  setSelectedExhibitorDetails(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => setSelectedExhibitorDetails(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#e05e00] text-white shadow-sm transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
                                                      </div>
                                                    );
};


