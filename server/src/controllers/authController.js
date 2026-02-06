/**
 * Authentication Controller
 * Handles user authentication, signup, login, password reset, and role management
 */

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Hospital from '../models/Hospital.js';
import { sendOtp, generateOtp } from '../services/otpService.js';
import { AUTH_CONSTANTS, USER_ROLES, SUCCESS_MESSAGES, ERROR_MESSAGES } from '../constants/appConstants.js';
import { 
  validatePassword, 
  validateRole, 
  validateEmail, 
  validatePhone, 
  validateFullName, 
  validateOTP 
} from '../utils/validation.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { asyncHandler, ValidationError } from '../utils/errorHandler.js';

/**
 * Generate JWT token for user
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },
    AUTH_CONSTANTS.JWT_SECRET,
    { expiresIn: AUTH_CONSTANTS.TOKEN_EXPIRY }
  );
};

/**
 * POST /api/auth/signup/initiate
 * Initiate user signup process
 */
export const signupInitiate = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, role = USER_ROLES.USER } = req.body;

  // Validate inputs
  validateFullName(fullName);
  if (!email && !phone) {
    throw new ValidationError('Email or phone is required');
  }
  if (email) validateEmail(email);
  if (phone) validatePhone(phone);
  validatePassword(password);
  validateRole(role);

  // Check if user exists
  const query = email ? { email } : { phone };
  const existing = await User.findOne(query);
  
  if (existing && existing.isVerified) {
    return sendError(res, ERROR_MESSAGES.ACCOUNT_EXISTS, 409);
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, AUTH_CONSTANTS.BCRYPT_ROUNDS);
  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + AUTH_CONSTANTS.OTP_TTL_MINUTES * 60 * 1000);

  // Create or update user
  const user = existing 
    ? Object.assign(existing, { fullName, email, phone, passwordHash, role, otpCode: otp, otpPurpose: 'signup', otpExpiresAt })
    : new User({ fullName, email, phone, passwordHash, role, isVerified: false, otpCode: otp, otpPurpose: 'signup', otpExpiresAt });
  
  await user.save();

  // Send OTP
  const otpSent = await sendOtp(phone, email, otp);
  if (!otpSent && process.env.NODE_ENV === 'production') {
    return sendError(res, ERROR_MESSAGES.OTP_SEND_FAILED, 500);
  }

  const message = email ? SUCCESS_MESSAGES.OTP_SENT_EMAIL : SUCCESS_MESSAGES.OTP_SENT_SMS;
  sendSuccess(res, null, message);
});

/**
 * POST /api/auth/signup/verify
 * Verify OTP and complete signup
 */
export const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, email, otp } = req.body;

  // Validate OTP
  if (!email && !phone) {
    throw new ValidationError('Email or phone is required');
  }
  validateOTP(otp);

  // Find user
  const query = email ? { email } : { phone };
  const user = await User.findOne(query);

  if (!user || !user.otpCode || user.otpPurpose !== 'signup') {
    return sendError(res, ERROR_MESSAGES.NO_OTP_PENDING, 400);
  }

  if (user.otpCode !== otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    return sendError(res, ERROR_MESSAGES.OTP_INVALID, 400);
  }

  // Mark as verified
  user.isVerified = true;
  user.otpCode = null;
  user.otpPurpose = null;
  user.otpExpiresAt = null;
  await user.save();

  // Create Hospital record if user is a hospital
  if (user.role === USER_ROLES.HOSPITAL) {
    const existingHospital = await Hospital.findOne({ user: user._id });
    if (!existingHospital) {
      await Hospital.create({
        user: user._id,
        name: user.fullName,
        address: '',
        contact: user.phone,
        availableBeds: 0,
        totalBeds: 0
      });
    }
  }

  const token = generateToken(user._id);
  sendSuccess(res, { user: user.toPublicJSON(), token }, SUCCESS_MESSAGES.VERIFICATION_SUCCESS);
});

/**
 * POST /api/auth/login
 * User login with email or phone
 */
export const login = asyncHandler(async (req, res) => {
  const { email, phone, password } = req.body;

  // Validate inputs
  if (!email && !phone) {
    throw new ValidationError('Email or phone is required');
  }
  if (email) validateEmail(email);
  if (phone) validatePhone(phone);
  validatePassword(password);

  // Find user
  const query = email ? { email } : { phone };
  const user = await User.findOne(query);

  if (!user || !user.isVerified) {
    return sendError(res, ERROR_MESSAGES.INVALID_CREDENTIALS, 400);
  }

  // Verify password
  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    return sendError(res, ERROR_MESSAGES.INVALID_CREDENTIALS, 400);
  }

  // Generate token
  const token = generateToken(user._id);
  sendSuccess(res, { user: user.toPublicJSON(), token }, SUCCESS_MESSAGES.LOGIN_SUCCESS);
});

/**
 * GET /api/auth/me
 * Get current user profile
 */
export const me = asyncHandler(async (req, res) => {
  if (!req.user) {
    return sendError(res, ERROR_MESSAGES.AUTHENTICATION_REQUIRED, 401);
  }
  sendSuccess(res, { user: req.user.toPublicJSON() });
});

/**
 * POST /api/auth/logout
 * Logout (JWT is handled client-side)
 */
export const logout = (req, res) => {
  sendSuccess(res, null, SUCCESS_MESSAGES.LOGOUT_SUCCESS);
};

/**
 * POST /api/auth/forgot/initiate
 * Initiate password reset
 */
export const forgotPasswordInitiate = asyncHandler(async (req, res) => {
  const { phone } = req.body;

  validatePhone(phone);

  const user = await User.findOne({ phone });
  // Don't leak whether user exists
  if (!user) {
    return sendSuccess(res, null, 'If account exists, OTP will be sent');
  }

  const otp = generateOtp();
  user.otpCode = otp;
  user.otpPurpose = 'reset';
  user.otpExpiresAt = new Date(Date.now() + AUTH_CONSTANTS.OTP_TTL_MINUTES * 60 * 1000);
  await user.save();

  // Send OTP via SMS
  const otpSent = await sendOtp(phone, null, otp);
  if (!otpSent && process.env.NODE_ENV === 'production') {
    return sendError(res, ERROR_MESSAGES.OTP_SEND_FAILED, 500);
  }

  sendSuccess(res, null, SUCCESS_MESSAGES.OTP_SENT_SMS);
});

/**
 * POST /api/auth/forgot/verify
 * Verify OTP and reset password
 */
export const forgotPasswordVerify = asyncHandler(async (req, res) => {
  const { phone, otp, newPassword } = req.body;

  validatePhone(phone);
  validateOTP(otp);
  validatePassword(newPassword);

  const user = await User.findOne({ phone });
  
  if (!user || user.otpPurpose !== 'reset' || user.otpCode !== otp) {
    return sendError(res, ERROR_MESSAGES.OTP_INVALID, 400);
  }

  if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
    return sendError(res, ERROR_MESSAGES.OTP_INVALID, 400);
  }

  // Update password
  user.passwordHash = await bcrypt.hash(newPassword, AUTH_CONSTANTS.BCRYPT_ROUNDS);
  user.otpCode = null;
  user.otpPurpose = null;
  user.otpExpiresAt = null;
  await user.save();

  sendSuccess(res, null, SUCCESS_MESSAGES.PASSWORD_RESET_SUCCESS);
});

/**
 * POST /api/auth/set-role
 * Admin endpoint to set user role
 */
export const setUserRole = asyncHandler(async (req, res) => {
  const { email, role } = req.body;

  validateEmail(email);
  validateRole(role);

  const user = await User.findOne({ email });
  if (!user) {
    return sendError(res, ERROR_MESSAGES.RESOURCE_NOT_FOUND, 404);
  }

  user.role = role;
  await user.save();

  // If changing to hospital role, create Hospital profile
  if (role === USER_ROLES.HOSPITAL && user.isVerified) {
    const existingHospital = await Hospital.findOne({ user: user._id });
    if (!existingHospital) {
      await Hospital.create({
        user: user._id,
        name: user.fullName,
        address: '',
        contact: user.phone,
        availableBeds: 0,
        totalBeds: 0
      });
    }
  }

  sendSuccess(res, { user: user.toPublicJSON() }, `User role updated to ${role}`);
});
