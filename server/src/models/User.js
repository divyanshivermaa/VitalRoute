import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  email: { type: String, trim: true, lowercase: true, index: true },
  phone: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  // OTP for verification and password reset
  otpCode: { type: String },
  otpPurpose: { type: String, enum: ['signup', 'reset', null], default: null },
  otpExpiresAt: { type: Date },
}, { timestamps: true })

UserSchema.methods.toPublicJSON = function () {
  return {
    id: this._id.toString(),
    fullName: this.fullName,
    email: this.email,
    phone: this.phone,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  }
}

const User = mongoose.model('User', UserSchema)
export default User



