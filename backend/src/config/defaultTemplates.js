/**
 * Single source of truth for Confera's built-in platform starter templates.
 * Used to synchronize both the public Homepage showcase and Super Admin Template Management.
 */
export const DEFAULT_PLATFORM_TEMPLATES = [
  {
    key: 'design-conference',
    name: 'Business',
    category: 'Conference',
    description: 'A clean and modern template for design, tech and creative events.',
    thumbnailUrl: '/images/photo-1758518731706-be5d5230e5a5.avif',
    previewUrl: '/templates/design-conference',
    features: JSON.stringify(['4-Day Schedule', 'Speaker Lineup', 'Ticket Tiers', 'Gallery']),
    isActive: true,
    order: 1,
  },
  {
    key: 'education-summit',
    name: 'Academic',
    category: 'Education',
    description: 'A professional website for educational conferences, academic seminars, workshops, and learning events.',
    thumbnailUrl: '/templates/education/images/hero/hero-bg.avif',
    previewUrl: '/templates/education-summit',
    features: JSON.stringify(['Research Tracks', 'Faculty Speakers', 'CME/CEU Credits', 'Venue & Desk']),
    isActive: true,
    order: 2,
  },
  {
    key: 'music-festival',
    name: 'Tech And Innovation',
    category: 'Tech And Innovation',
    description: 'A modern technology conference website for AI, cloud computing, cybersecurity, robotics, and startup innovation.',
    thumbnailUrl: '/templates/tech-and-innovation/hero/photo-1581091226825-a6a2a5aee158.avif',
    previewUrl: '/templates/tech-and-innovation',
    features: JSON.stringify(['Keynote Carousel', 'Track Agenda', 'Sponsors Grid', 'Pass Tiers']),
    isActive: true,
    order: 3,
  },
  {
    key: 'exhibition-trade-show',
    name: 'Health Care',
    category: 'Healthcare',
    description: 'A modern medical conference website for clinical symposia, MedTech showcases, CME workshops, and healthcare leadership.',
    thumbnailUrl: '/templates/healthcare/hero/photo-1616161561088-27b0e908db3d.avif',
    previewUrl: '/templates/health-care',
    features: JSON.stringify(['Clinical Speakers', 'CME Schedule', 'Delegate Passes', 'Secretariat Desk']),
    isActive: true,
    order: 4,
  },
];

let syncPromise = null;

/**
 * Ensures the database Template table contains all current platform default templates
 * and upgrades any legacy/outdated seed rows (such as old "Design Conference" / "Creative").
 */
export const syncDefaultTemplates = async (prisma) => {
  if (syncPromise) return syncPromise;

  syncPromise = (async () => {
    try {
      const existing = await prisma.template.findMany();
      const byKey = new Map(existing.map((t) => [t.key, t]));

      for (const tpl of DEFAULT_PLATFORM_TEMPLATES) {
        const current = byKey.get(tpl.key);
        if (!current) {
          await prisma.template.create({ data: tpl });
          continue;
        }

        // Upgrade legacy/outdated default seed data while preserving intentional admin edits
        const isOutdatedDesignConf =
          tpl.key === 'design-conference' &&
          (current.name === 'Design Conference' || current.category === 'Creative');

        if (isOutdatedDesignConf) {
          await prisma.template.update({
            where: { id: current.id },
            data: {
              name: tpl.name,
              category: tpl.category,
              description: tpl.description,
              thumbnailUrl: tpl.thumbnailUrl,
              previewUrl: tpl.previewUrl,
              features: tpl.features,
              order: tpl.order,
              isArchived: false,
            },
          });
        }
      }

      // Archive any other outdated legacy seed rows that are not part of current defaults
      const defaultKeys = new Set(DEFAULT_PLATFORM_TEMPLATES.map((t) => t.key));
      for (const row of existing) {
        if (
          !defaultKeys.has(row.key) &&
          (row.name === 'Design Conference' || row.category === 'Creative')
        ) {
          await prisma.template.update({
            where: { id: row.id },
            data: { isArchived: true, isActive: false },
          });
        }
      }
    } finally {
      syncPromise = null;
    }
  })();

  return syncPromise;
};
