import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

// Initialize Supabase connection (falls back to mock store if credentials not set)
await connectDB();

const PORT = parseInt(process.env.PORT || '5000', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';

// Validate JWT_SECRET security rule: Must be strong in production (Requirement 8)
if (NODE_ENV === 'production') {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    console.error('FATAL: JWT_SECRET must be defined with at least 32 characters in production.');
    process.exit(1);
  }
}

// Start HTTP Server
const server = app.listen(PORT, () => {
  console.log(`🚀 InfoBullets Server listening on port ${PORT} [${NODE_ENV}]`);
  console.log(`📡 Health Check URL: http://localhost:${PORT}/api/health`);
});

// Graceful Shutdown Handlers
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => process.exit(0));
});

process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
});

process.on('uncaughtException', (err) => {
  console.error(`Uncaught Exception Error: ${err.message}`);
});
