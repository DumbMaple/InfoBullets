import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import healthRoutes from './routes/healthRoutes.js';
import newsRoutes from './routes/newsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import voteRoutes from './routes/voteRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Security Headers via Helmet
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS Configuration aligned with Vite dev port (5173) and configurable production origin
const devOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const configuredClientUrl = process.env.CLIENT_URL;
const allowedOrigins = configuredClientUrl && !devOrigins.includes(configuredClientUrl)
  ? [...devOrigins, configuredClientUrl]
  : devOrigins;

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (Postman, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy does not allow access from origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

// Global Rate Limiter: 100 requests per 15 minutes window
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP address, please try again shortly.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use(globalLimiter);

// HTTP Logging in non-test mode
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body Parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Root Gateway Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'InfoBullets API Gateway',
    version: '1.0.0',
    milestone: 'Milestone 1 - Scaffolding',
    health: '/api/health',
    status: 'online'
  });
});

// Mount Routes
app.use('/api/health', healthRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/intelligence', intelligenceRoutes);

// Catch 404 & Centralized Error Handler
app.use(notFound);
app.use(errorHandler);

export default app;
