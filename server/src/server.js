import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from '../config/db.js'
import ambulanceRoutingRoutes from '../routes/ambulanceRouting.js'
import symptomSearchRoutes from '../routes/symptomSearch.js'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VitalRoute API is running' })
})

// Routes
app.use('/api/ambulance-routing', ambulanceRoutingRoutes)
app.use('/api/symptom-search', symptomSearchRoutes)
app.use('/api', aiRoutes)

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

