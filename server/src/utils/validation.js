/**
 * Validation utilities
 * Centralized validation logic for common data types
 */

import { PASSWORD_VALIDATION, USER_ROLES } from '../constants/appConstants.js';
import { ValidationError } from './errorHandler.js';

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email format');
  }
  return true;
};

/**
 * Validate phone number (basic check)
 */
export const validatePhone = (phone) => {
  const phoneRegex = /^[\d\s\-\+\(\)]{8,20}$/;
  if (!phoneRegex.test(phone)) {
    throw new ValidationError('Invalid phone number format');
  }
  return true;
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
  if (typeof password !== 'string') {
    throw new ValidationError('Password must be a string');
  }
  
  if (password.length < PASSWORD_VALIDATION.MIN_LENGTH) {
    throw new ValidationError(
      `Password must be at least ${PASSWORD_VALIDATION.MIN_LENGTH} characters`
    );
  }
  
  if (!/[a-z]/.test(password)) {
    throw new ValidationError('Password must contain a lowercase letter');
  }
  
  if (!/[A-Z]/.test(password)) {
    throw new ValidationError('Password must contain an uppercase letter');
  }
  
  if (!/\d/.test(password)) {
    throw new ValidationError('Password must contain a number');
  }
  
  if (!/[^A-Za-z0-9]/.test(password)) {
    throw new ValidationError('Password must contain a special character');
  }
  
  return true;
};

/**
 * Validate user role
 */
export const validateRole = (role) => {
  if (!USER_ROLES.VALID_ROLES.includes(role)) {
    throw new ValidationError(
      `Invalid role. Allowed roles: ${USER_ROLES.VALID_ROLES.join(', ')}`
    );
  }
  return true;
};

/**
 * Validate OTP format
 */
export const validateOTP = (otp) => {
  if (!otp || typeof otp !== 'string') {
    throw new ValidationError('OTP must be a string');
  }
  
  if (otp.length < 4 || otp.length > 8) {
    throw new ValidationError('OTP must be between 4 and 8 characters');
  }
  
  if (!/^\d+$/.test(otp)) {
    throw new ValidationError('OTP must contain only digits');
  }
  
  return true;
};

/**
 * Validate required fields
 */
export const validateRequiredFields = (data, requiredFields) => {
  const missing = requiredFields.filter(field => !data[field]);
  
  if (missing.length > 0) {
    throw new ValidationError(`Missing required fields: ${missing.join(', ')}`);
  }
  
  return true;
};

/**
 * Validate full name
 */
export const validateFullName = (name) => {
  if (!name || typeof name !== 'string') {
    throw new ValidationError('Full name must be a string');
  }
  
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 120) {
    throw new ValidationError('Full name must be between 2 and 120 characters');
  }
  
  return true;
};

/**
 * Sanitize user input (basic)
 */
export const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.trim();
  }
  return input;
};

export default {
  validateEmail,
  validatePhone,
  validatePassword,
  validateRole,
  validateOTP,
  validateRequiredFields,
  validateFullName,
  sanitizeInput
};
