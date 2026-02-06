import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new mongoose.Schema({
  fullName: { 
    type: String, 
    required: true, 
    trim: true, 
    minlength: 2, 
    maxlength: 120 
  },
  email: { 
    type: String, 
    trim: true, 
    lowercase: true, 
    index: true,
    sparse: true
  },
  phone: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  passwordHash: { 
    type: String, 
    required: true 
  },
  role: {
    type: String,
    enum: ['user', 'doctor', 'hospital', 'admin'],
    default: 'user'
  },
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  specialization: {
    type: String,
    trim: true
  },
  // OTP for verification and password reset
  otpCode: { 
    type: String 
  },
  otpPurpose: { 
    type: String, 
    enum: ['signup', 'reset', null], 
    default: null 
  },
  otpExpiresAt: { 
    type: Date 
  },
  // Additional fields for hospital users
  hospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital'
  },
  // Additional fields for doctors
  doctorProfile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor'
  }
}, { 
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.passwordHash;
      delete ret.otpCode;
      delete ret.otpPurpose;
      delete ret.otpExpiresAt;
      delete ret.__v;
      return ret;
    }
  }
});

// Add a method to check password
UserSchema.methods.checkPassword = async function(password) {
  return await bcrypt.compare(password, this.passwordHash);
};

// Add a method to check if user has a specific role
UserSchema.methods.hasRole = function(role) {
  return this.role === role;
};

// Add a method to check if user has any of the provided roles
UserSchema.methods.hasAnyRole = function(roles) {
  return roles.includes(this.role);
};

// Add a method to get user's public profile
UserSchema.methods.toPublicJSON = function() {
  const user = this.toObject();
  
  // Remove sensitive data
  delete user.passwordHash;
  delete user.otpCode;
  delete user.otpPurpose;
  delete user.otpExpiresAt;
  delete user.__v;
  
  return user;
};

// Add a method to get user's profile with role-specific data
UserSchema.methods.getProfile = async function() {
  const user = this.toPublicJSON();
  
  // Add role-specific data
  if (this.role === 'hospital' && this.hospital) {
    await this.populate('hospital');
    user.hospital = this.hospital;
  } else if (this.role === 'doctor' && this.doctorProfile) {
    await this.populate('doctorProfile');
    user.doctorProfile = this.doctorProfile;
  }
  
  return user;
};

const User = mongoose.model('User', UserSchema);
export default User;



