/**
 * Application-wide Constants
 * Centralized configuration for commonly used values
 */

// Authentication & Security
export const AUTH_CONSTANTS = {
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  COOKIE_SECRET: process.env.COOKIE_SECRET || 'dev-secret',
  SESSION_SECRET: process.env.SESSION_SECRET || 'dev-secret-key-change-in-production',
  TOKEN_EXPIRY: '30d',
  OTP_TTL_MINUTES: 10,
  BCRYPT_ROUNDS: 12,
  SESSION_EXPIRY_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// Password validation
export const PASSWORD_VALIDATION = {
  MIN_LENGTH: 10,
  REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/,
  REQUIRES: {
    length: 'at least 10 characters',
    lowercase: 'lowercase letter',
    uppercase: 'uppercase letter',
    number: 'number',
    special: 'special character'
  }
};

// User roles
export const USER_ROLES = {
  USER: 'user',
  HOSPITAL: 'hospital',
  DOCTOR: 'doctor',
  ADMIN: 'admin',
  VALID_ROLES: ['user', 'hospital', 'doctor', 'admin']
};

// Medical specialties
export const SPECIALTIES = {
  CARDIOLOGY: 'Cardiology',
  NEUROLOGY: 'Neurology',
  PULMONOLOGY: 'Pulmonology',
  TRAUMA: 'Trauma',
  ORTHOPEDICS: 'Orthopedics',
  EMERGENCY: 'Emergency Medicine',
  GENERAL: 'General',
  PEDIATRICS: 'Pediatrics',
  OBSTETRICS: 'Obstetrics',
  PSYCHIATRY: 'Psychiatry'
};

// Symptom keywords mapping for specialty matching
export const SYMPTOM_SPECIALTY_MAPPING = {
  cardiology: [
    'chest pain', 'chest', 'heart', 'cardiac', 'heartbeat', 'palpitation',
    'shortness of breath', 'breathing difficulty', 'chest pressure',
    'heart attack', 'myocardial', 'angina'
  ],
  neurology: [
    'numbness', 'headache', 'migraine', 'seizure', 'convulsion',
    'dizziness', 'vertigo', 'confusion', 'memory loss', 'stroke',
    'paralysis', 'tremor', 'weakness', 'facial droop', 'speech difficulty',
    'numb', 'tingling', 'neuralgia'
  ],
  pulmonology: [
    'breathing', 'cough', 'wheezing', 'asthma', 'pneumonia',
    'respiratory', 'shortness of breath', 'difficulty breathing',
    'lung', 'chest tightness', 'sputum'
  ],
  trauma: [
    'injury', 'accident', 'trauma', 'fracture', 'broken', 'cut',
    'wound', 'bleeding', 'laceration', 'dislocation', 'sprain'
  ],
  orthopedics: [
    'joint pain', 'bone', 'fracture', 'sprain', 'dislocation',
    'back pain', 'knee pain', 'shoulder pain', 'hip pain'
  ]
};

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500
};

// Error messages
export const ERROR_MESSAGES = {
  INVALID_INPUT: 'Invalid input provided',
  AUTHENTICATION_REQUIRED: 'Authentication required',
  UNAUTHORIZED_ACCESS: 'Not authorized to access this resource',
  RESOURCE_NOT_FOUND: 'Resource not found',
  ACCOUNT_EXISTS: 'Account already exists',
  INVALID_CREDENTIALS: 'Invalid credentials',
  VERIFICATION_REQUIRED: 'Please verify your account',
  OTP_INVALID: 'Invalid or expired OTP',
  OTP_SEND_FAILED: 'Failed to send OTP',
  NO_OTP_PENDING: 'No OTP pending for this account',
  INTERNAL_SERVER_ERROR: 'Internal server error'
};

// Success messages
export const SUCCESS_MESSAGES = {
  OTP_SENT_EMAIL: 'OTP sent to email',
  OTP_SENT_SMS: 'OTP sent to phone',
  VERIFICATION_SUCCESS: 'Account verified successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PASSWORD_RESET_SUCCESS: 'Password reset successful'
};

export default {
  AUTH_CONSTANTS,
  PASSWORD_VALIDATION,
  USER_ROLES,
  SPECIALTIES,
  SYMPTOM_SPECIALTY_MAPPING,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES
};
