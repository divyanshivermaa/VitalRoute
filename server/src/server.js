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
import authRoutes from './routes/authRoutes.js'
import hospitalRoutes from './routes/hospitalRoutes.js'

const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });
console.log('[DEBUG] MONGO_URI:', process.env.MONGO_URI);
console.log('[DEBUG] NODE_ENV:', process.env.NODE_ENV);

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Middleware
app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser(process.env.COOKIE_SECRET || 'dev-secret'))
app.use(session({
  name: 'vr.sid',
  secret: process.env.SESSION_SECRET || 'dev-session',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VitalRoute API is running' })
})

// Routes
app.use('/api/ambulance-routing', ambulanceRoutingRoutes)
app.use('/api/symptom-search', symptomSearchRoutes)
app.use('/api', aiRoutes)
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

app.listen(PORT, () => {
  console.log(`🚀 VitalRoute API server running on port ${PORT}`)
})
