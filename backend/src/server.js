import app from './app.js';
import { ENV } from './config/env.js';
import { prisma } from './config/prisma.js';

const startServer = async () => {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('Database connected successfully');

    app.listen(ENV.PORT, () => {
      console.log(`Backend Server is running on http://localhost:${ENV.PORT}`);
      console.log(`Environment: ${ENV.NODE_ENV}`);
      console.log(`Health check: http://localhost:${ENV.PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
