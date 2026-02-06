import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: false,  // Changed from required: true to allow empty addresses during registration
    default: ''
  },
  contact: {
    type: String,
    required: true
  },
  availableBeds: {
    type: Number,
    default: 0,
    min: 0
  },
  totalBeds: {
    type: Number,
    default: 0,
    min: 0
  },
  bedBreakdown: {
    generalWards: {
      type: Number,
      default: 0,
      min: 0
    },
    privateWards: {
      type: Number,
      default: 0,
      min: 0
    },
    icuBeds: {
      type: Number,
      default: 0,
      min: 0
    },
    icuAvailable: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  facilities: [{
    type: String,
    trim: true
  }],
  specialties: [{
    type: String,
    trim: true
  }],
  doctors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Keep the geolocation fields for backward compatibility
  latitude: {
    type: Number,
    min: -90,
    max: 90
  },
  longitude: {
    type: Number,
    min: -180,
    max: 180
  },
  // Keep the old fields for backward compatibility
  specialties: [{
    type: String,
    trim: true
  }],
  icuBedsAvailable: {
    type: Number,
    min: 0,
    default: 0
  },
  isTraumaCenter: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for geospatial queries if needed
hospitalSchema.index({ latitude: 1, longitude: 1 });

// Add a method to get the public profile
hospitalSchema.methods.toJSON = function() {
  const hospital = this.toObject();
  delete hospital.__v;
  delete hospital.createdAt;
  delete hospital.updatedAt;
  return hospital;
};

export default mongoose.model('Hospital', hospitalSchema);

