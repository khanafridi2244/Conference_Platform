import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

const router = Router();

router.get('/health', async (req, res) => {
  let dbStatus = 'CONNECTED';
  let dbError = null;

  try {
    // Quick probe to verify database connectivity
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    dbStatus = 'DISCONNECTED';
    dbError = err.message;
  }

  const memoryUsage = process.memoryUsage();

  const healthData = {
    status: dbStatus === 'CONNECTED' ? 'HEALTHY' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      error: dbError,
    },
    system: {
      memoryUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      memoryTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      platform: process.platform,
      nodeVersion: process.version,
    },
  };

  const statusCode = dbStatus === 'CONNECTED' ? 200 : 503;
  return ApiResponse.success(res, 'Confera Platform Backend API is running smoothly', healthData, statusCode);
});

export default router;
