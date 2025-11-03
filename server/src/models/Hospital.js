import mongoose from 'mongoose'

const hospitalSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  latitude: {
    type: Number,
    required: true,
    min: -90,
    max: 90
  },
  longitude: {
    type: Number,
    required: true,
    min: -180,
    max: 180
  },
  specialties: [{
    type: String,
    trim: true
  }],
  icuBedsAvailable: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  isTraumaCenter: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: true
})

// Index for geospatial queries
hospitalSchema.index({ latitude: 1, longitude: 1 })

export default mongoose.model('Hospital', hospitalSchema)

