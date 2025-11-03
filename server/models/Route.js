import mongoose from 'mongoose'

const routeSchema = new mongoose.Schema({
  origin: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  patientCondition: {
    type: String,
    default: ''
  },
  estimatedTime: {
    type: Number,
    required: true
  },
  distance: {
    type: Number,
    required: true
  },
  trafficStatus: {
    type: String,
    enum: ['Clear', 'Moderate', 'Heavy', 'Severe'],
    default: 'Moderate'
  },
  routeSteps: [{
    type: String
  }],
  alternativeRoutes: [{
    description: String,
    time: Number,
    reason: String
  }],
  recommendations: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

export default mongoose.model('Route', routeSchema)

