import mongoose from 'mongoose'

const symptomSearchSchema = new mongoose.Schema({
  query: {
    type: String,
    required: true
  },
  identifiedSymptoms: [{
    type: String
  }],
  severity: {
    type: String,
    enum: ['Low', 'Moderate', 'High', 'Critical'],
    default: 'Low'
  },
  severityExplanation: {
    type: String,
    default: ''
  },
  recommendedFacilities: [{
    name: String,
    specialties: [String],
    suitability: String,
    distance: Number,
    reason: String
  }],
  suggestedActions: [{
    type: String
  }],
  insights: {
    type: String,
    default: ''
  },
  entities: {
    bodyParts: [String],
    conditions: [String],
    medications: [String]
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

export default mongoose.model('SymptomSearch', symptomSearchSchema)

