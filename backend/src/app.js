import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { ENV } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import tenantRoutes from './routes/tenant.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import attendeeRoutes from './routes/attendee.routes.js';
import { handlePaystackWebhook } from './controllers/payment.controller.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { adminActivityBroadcastMiddleware } from './utils/adminEvents.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust Vercel / reverse-proxy headers for accurate client IP & rate limiting
app.set('trust proxy', 1);

// Security and utility middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS configuration for frontend (Vercel production + local development)
const parseOrigins = (val) =>
  (val || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...parseOrigins(ENV.CORS_ORIGIN),
    ...parseOrigins(ENV.CLIENT_URL),
    'https://conferencefrontend.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:5173',
  ])
);

const corsOptions = {
  origin: (origin, callback) => {
    const cleanOrigin = origin ? origin.replace(/\/+$/, '') : '';
    // Allow requests with no Origin header (curl, server-to-server, mobile apps)
    if (!cleanOrigin || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }
    if (ENV.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${cleanOrigin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(morgan(ENV.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(adminActivityBroadcastMiddleware);

// ─── IMPORTANT: Paystack webhook needs the raw body for signature verification ───
// Mount webhook BEFORE express.json() so we can capture the raw payload.
app.post(
  '/api/payments/webhook/paystack',
  express.raw({ type: 'application/json' }),
  (req, _res, next) => {
    // Store raw body string on req so the controller can verify HMAC-SHA512
    req.rawBody = req.body.toString('utf8');
    // Re-parse as JSON for convenience
    try { req.body = JSON.parse(req.rawBody); } catch { req.body = {}; }
    next();
  },
  handlePaystackWebhook
);

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(cookieParser());

// Serve uploaded media files if using local fallback storage
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// Rate Limiting for security
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', generalLimiter);

// Mount API routes
app.use('/api', healthRoutes);
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/attendee', attendeeRoutes);

// Root & health check endpoints
app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Confera Backend API is running',
    health: '/api/health',
  });
});
app.get('/favicon.ico', (_req, res) => res.status(204).end());
app.get('/health', (req, res) => res.redirect('/api/health'));

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
