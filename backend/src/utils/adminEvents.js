const adminClients = new Set();

/**
 * Classifies a backend API path into a high-level Super Admin activity domain.
 */
export const classifyAdminEvent = (path = '') => {
  const clean = path.toLowerCase();
  if (clean.includes('/payments')) return 'payments';
  if (clean.includes('/registrations') || clean.includes('/register')) return 'registrations';
  if (clean.includes('/contact')) return 'contacts';
  if (clean.includes('/notifications')) return 'notifications';
  if (clean.includes('/templates')) return 'templates';
  if (clean.includes('/organizers') || clean.includes('/users')) return 'organizers';
  if (clean.includes('/auth')) return 'auth';
  if (clean.includes('/tenants') || clean.includes('/websites') || clean.includes('/builder')) return 'websites';
  if (clean.includes('/settings')) return 'settings';
  if (clean.includes('/exhibitors') || clean.includes('/speakers') || clean.includes('/sessions') || clean.includes('/sponsors') || clean.includes('/subscribers')) {
    return 'organizer_activity';
  }
  return 'platform';
};

/**
 * Broadcasts a real-time platform activity event to all connected Super Admin SSE clients.
 */
export const emitAdminEvent = (type, payload = {}) => {
  if (adminClients.size === 0) return;

  const message = JSON.stringify({
    type,
    timestamp: new Date().toISOString(),
    ...payload,
  });

  for (const client of adminClients) {
    try {
      client.write(`event: admin-update\ndata: ${message}\n\n`);
    } catch {
      adminClients.delete(client);
    }
  }
};

/**
 * Express handler for `GET /api/admin/events/stream` (Server-Sent Events).
 */
export const subscribeAdminClient = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`);
  adminClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': keep-alive\n\n');
    } catch {
      clearInterval(heartbeat);
      adminClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    adminClients.delete(res);
  });
};

/**
 * Global middleware that automatically notifies connected Super Admin dashboards
 * whenever any mutating platform request succeeds (2xx), ensuring all existing
 * and future features stay synchronized in real time.
 */
export const adminActivityBroadcastMiddleware = (req, res, next) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const isMutatingGet =
    req.method === 'GET' &&
    (req.originalUrl.includes('/auth/verify-email') || req.originalUrl.includes('/payments/verify'));

  if (!isMutation && !isMutatingGet) {
    return next();
  }

  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      const type = classifyAdminEvent(req.originalUrl);
      emitAdminEvent(type, {
        method: req.method,
        path: req.originalUrl.split('?')[0],
      });
    }
  });

  next();
};
