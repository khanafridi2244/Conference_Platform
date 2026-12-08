# Confera — Conference, Event & Webinar Management Platform

Confera is a multi-tenant SaaS website-builder platform where organizers independently create, customize, publish, and manage professional websites for conferences, events, and webinars. Attendees access each event through its own public website.

---

## 🏗️ Architecture Overview

- **Backend**: Node.js, Express.js (ES Modules), Prisma ORM, PostgreSQL.
- **Frontend**: Vite, React 18, TypeScript, Tailwind CSS, React Router v6, Axios, Lucide Icons.
- **Multi-Tenancy**: Tenant-level isolation via URL slug/subdomain resolver middleware.
- **Authentication**: JWT authentication with role-based access control (`SUPER_ADMIN`, `ORGANIZER`, `ATTENDEE`).

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
Run from the root directory:
```bash
npm run install:all
```
*(Dependencies are already installed and database is seeded)*

### 2. Run Both Frontend and Backend Concurrently
From the root directory:
```bash
npm run dev
```
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **Frontend App**: [http://localhost:3000](http://localhost:3000) *(port 3000 used to prevent conflict with local PostgreSQL on 5173)*

Alternatively, run individually:
- Backend: `npm run dev:backend` (or `cd backend && npm run dev`)
- Frontend: `npm run dev:frontend` (or `cd frontend && npm run dev`)

---

## 🔑 Environment-Based Initial Accounts

Initial Super Admin and Organizer accounts are provisioned via environment variables in `backend/.env` (never committed to source control):

| Role | Environment Variables | Access |
|---|---|---|
| **Organizer** | `ORGANIZER_EMAIL`, `ORGANIZER_PASSWORD` | Organizer Dashboard, Website Builder, Management |
| **Super Admin** | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Central Platform Oversight |

---

## 🌐 Sample Pre-seeded Event Website

A full demo conference website is seeded and ready to view:
- **Public URL**: [http://localhost:5173/sites/tech-innovators-2026](http://localhost:5173/sites/tech-innovators-2026)
- Features: Event countdown, keynote speakers, venue details, sponsor tiers, and direct attendee registration with ticket codes.

---

## 📁 Project Structure

```
Conference Platform/
├── package.json             # Root monorepo scripts (concurrent dev)
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Multi-tenant data models (User, Tenant, Event, Theme, Speakers, etc.)
│   │   ├── dev.db           # Local SQLite database (switch to PostgreSQL for prod)
│   │   └── seed.js          # Database seeder
│   ├── src/
│   │   ├── config/          # Prisma & environment variables
│   │   ├── controllers/     # Auth, Tenant, Public controllers
│   │   ├── middlewares/     # JWT auth, Tenant isolation & validation middlewares
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # JWT, hashing, API response helpers
│   │   ├── app.js           # Express app setup & CORS/security
│   │   └── server.js        # Server entrypoint (Port 5000)
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Navigation and reusable UI elements
    │   ├── pages/           # HomePage, DashboardPage, LoginPage, RegisterPage, PublicSitePage
    │   ├── services/        # Axios API client with auth interceptor
    │   ├── App.tsx          # Client routing
    │   └── main.tsx
    ├── tailwind.config.js
    ├── vite.config.ts
    └── package.json
```
