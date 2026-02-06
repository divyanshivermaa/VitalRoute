import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import session from 'express-session'
import cookieParser from 'cookie-parser'
import path from 'path'
import connectDB from '../config/db.js'
import ambulanceRoutingRoutes from '../routes/ambulanceRouting.js'
import symptomSearchRoutes from '../routes/symptomSearch.js'
import aiRoutes from './routes/aiRoutes.js'
import enhancedAIRoutes from './routes/enhancedAIRoutes.js'
import authRoutes from './routes/authRoutes.js'
import hospitalRoutes from './routes/hospitalRoutes.js'

const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });
console.log('[DEBUG] MONGO_URI:', process.env.MONGO_URI);
console.log('[DEBUG] NODE_ENV:', process.env.NODE_ENV);

const app = express()
const PORT = 5001

// Connect to MongoDB
connectDB()

// CORS Configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Allow any localhost origin in development
    if (process.env.NODE_ENV !== 'production' && origin.includes('localhost')) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.warn(`Blocked request from origin: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['set-cookie'],
  maxAge: 3600
};

// Apply CORS with the above options
app.use(cors(corsOptions));

// Handle preflight requests
app.options('*', cors(corsOptions));

// Log all incoming requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Body parsing middleware - MUST be before routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'dev-secret'));

// Trust first proxy if behind a reverse proxy (e.g., nginx)
app.set('trust proxy', 1);

// Session configuration
const sessionConfig = {
  name: 'vr.sid',
  secret: process.env.SESSION_SECRET || 'dev-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  }
};

// Add MongoDB store for production
if (process.env.NODE_ENV === 'production') {
  const MongoDBStore = require('connect-mongodb-session')(session);
  sessionConfig.store = new MongoDBStore({
    uri: process.env.MONGO_URI,
    collection: 'sessions',
    expires: 1000 * 60 * 60 * 24 * 7 // 7 days
  });
}

app.use(session(sessionConfig));

// Trust first proxy (important for secure cookies in production)
app.set('trust proxy', 1);

// Content Security Policy middleware
app.use((req, res, next) => {
  // CSP header to allow necessary resources
  // In development: permissive policy to allow hot-reload and eval
  // In production: stricter policy (needs to be configured)
  const isDev = process.env.NODE_ENV !== 'production';
  
  if (isDev) {
    // Development: Allow eval and all inline scripts/styles for hot-reload to work
    res.setHeader(
      'Content-Security-Policy-Report-Only',
      "default-src 'self' http://localhost:3000; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:3000; " +
      "style-src 'self' 'unsafe-inline' http://localhost:3000; " +
      "img-src 'self' data: https: http://localhost:3000; " +
      "font-src 'self' data: http://localhost:3000; " +
      "connect-src 'self' http://localhost:3000 http://localhost:5001 ws://localhost:5173 ws://localhost:3000; " +
      "frame-ancestors 'self';"
    );
  } else {
    // Production: Stricter policy (configure based on your production setup)
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "font-src 'self' data:; " +
      "connect-src 'self' https:; " +
      "frame-ancestors 'none';"
    );
  }
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VitalRoute API is running' })
})

// Routes
app.use('/api/ambulance-routing', ambulanceRoutingRoutes)
app.use('/api/symptom-search', symptomSearchRoutes)
app.use('/api', aiRoutes)
app.use('/api/enhanced-ai', enhancedAIRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/hospitals', hospitalRoutes)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please close the other application or use a different port.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});
