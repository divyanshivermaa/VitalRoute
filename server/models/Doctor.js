import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    specialty: {
      type: String,
      required: true,
      trim: true
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0
    },
    timings: {
      type: String,
      required: true,
      trim: true
    },
    isAcceptingPatients: {
      type: Boolean,
      default: true
    },
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Doctor = mongoose.model('Doctor', doctorSchema);

export default Doctor;
