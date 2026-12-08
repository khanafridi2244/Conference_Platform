import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial conference platform data...');

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminRawPassword = process.env.ADMIN_PASSWORD;
  const organizerEmail = process.env.ORGANIZER_EMAIL?.trim().toLowerCase();
  const organizerRawPassword = process.env.ORGANIZER_PASSWORD;

  // 1. Create Super Admin (only when configured via environment variables)
  if (adminEmail && adminRawPassword && !adminRawPassword.startsWith('REPLACE_WITH_')) {
    const adminPassword = await bcrypt.hash(adminRawPassword, 10);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        name: 'Platform Super Admin',
        passwordHash: adminPassword,
        role: 'SUPER_ADMIN',
        status: 'ACTIVE'
      }
    });
  } else {
    console.warn('Skipping Super Admin seed: ADMIN_EMAIL or ADMIN_PASSWORD not configured in environment.');
  }

  // 2. Create Organizer (only when configured via environment variables)
  let organizer = null;
  if (organizerEmail && organizerRawPassword && !organizerRawPassword.startsWith('REPLACE_WITH_')) {
    const organizerPassword = await bcrypt.hash(organizerRawPassword, 10);
    organizer = await prisma.user.upsert({
      where: { email: organizerEmail },
      update: {},
      create: {
        email: organizerEmail,
        name: 'Sarah Jenkins',
        passwordHash: organizerPassword,
        role: 'ORGANIZER',
        status: 'ACTIVE'
      }
    });
  } else {
    console.warn('Skipping Organizer seed: ORGANIZER_EMAIL or ORGANIZER_PASSWORD not configured in environment.');
  }

  // 3. Create Sample Published Tech Conference Website
  const sampleSlug = 'tech-innovators-2026';
  const existingTenant = await prisma.tenant.findUnique({
    where: { slug: sampleSlug }
  });

  if (!existingTenant && organizer) {
    const tenant = await prisma.tenant.create({
      data: {
        ownerUserId: organizer.id,
        name: 'Tech Innovators Summit 2026',
        slug: sampleSlug,
        eventType: 'CONFERENCE',
        status: 'PUBLISHED',
        isPublished: true,
        publishedAt: new Date(),
        themeConfig: {
          create: {
            templateKey: 'tech-summit',
            primaryColor: '#2563eb',
            secondaryColor: '#0f172a',
            accentColor: '#38bdf8',
            backgroundColor: '#ffffff',
            textColor: '#0f172a',
            heroTitle: 'Global Tech Innovators Summit 2026',
            heroSubtitle: 'Shaping the Future of Cloud, AI & Distributed Systems',
            heroCtaText: 'Register Now'
          }
        }
      }
    });

    const event = await prisma.event.create({
      data: {
        tenantId: tenant.id,
        title: 'Global Tech Innovators Summit 2026',
        tagline: 'Shaping the Future of Cloud, AI & Distributed Systems',
        description: 'Join 1,000+ engineers, founders, and architects for 3 days of deep technical sessions and keynote talks.',
        type: 'CONFERENCE',
        startAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        endAt: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000),
        venueName: 'Silicon Convention Center',
        venueAddress: '500 Tech Boulevard, San Francisco, CA',
        capacity: 1200
      }
    });

    await prisma.speaker.createMany({
      data: [
        {
          tenantId: tenant.id,
          eventId: event.id,
          name: 'Dr. Elena Rostova',
          roleTitle: 'VP of AI Research',
          company: 'Neural Labs',
          bio: 'Leading researcher in large language model reasoning and autonomous agents.',
          order: 1,
          isFeatured: true
        },
        {
          tenantId: tenant.id,
          eventId: event.id,
          name: 'Marcus Chen',
          roleTitle: 'Chief Cloud Architect',
          company: 'HyperScale Cloud',
          bio: 'Pioneer of high-throughput microservices and Kubernetes cluster scaling.',
          order: 2,
          isFeatured: true
        }
      ]
    });

    await prisma.sponsor.createMany({
      data: [
        {
          tenantId: tenant.id,
          eventId: event.id,
          name: 'CloudTech Systems',
          tier: 'PLATINUM',
          websiteUrl: 'https://example.com'
        },
        {
          tenantId: tenant.id,
          eventId: event.id,
          name: 'Apex AI',
          tier: 'GOLD',
          websiteUrl: 'https://example.com'
        }
      ]
    });

    console.log('Sample conference website created with slug:', tenant.slug);
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
