import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Custom error class for authentication errors
class AuthenticationError extends Error {
  constructor(message, statusCode = 401) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AuthenticationError';
  }
}

// Middleware to protect routes that require authentication
export const auth = asyncHandler(async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Get token from header
      token = authHeader.split(' ')[1];

      if (!token) {
        console.error('Auth Middleware: No token found after Bearer');
        throw new AuthenticationError('No authentication token provided');
      }

      try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-change-in-production');

        if (!decoded || !decoded.id) {
          console.error('Auth Middleware: Invalid token structure', decoded);
          throw new AuthenticationError('Invalid token');
        }

        // Get user from the token
        const user = await User.findById(decoded.id).select('-password -otpCode -otpExpiresAt');

        if (!user) {
          console.error('Auth Middleware: User not found for ID', decoded.id);
          throw new AuthenticationError('User not found');
        }

        if (!user.isVerified) {
          console.error('Auth Middleware: User not verified', user._id);
          throw new AuthenticationError('Please verify your account', 403);
        }

        req.user = user;
        next();
      } catch (err) {
        console.error('Auth Middleware: Token verification failed', err.message);
        throw err;
      }
    } else {
      console.error('Auth Middleware: No Authorization header or missing Bearer prefix');
      throw new AuthenticationError('No authentication token provided');
    }
  } catch (error) {
    console.error('Authentication error:', error.message);

    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
        message: 'Please log in again'
      });
    }

    const statusCode = error.statusCode || 401;
    const message = error.message || 'Not authorized';

    res.status(statusCode).json({
      success: false,
      error: 'Authentication failed',
      message
    });
  }
});

// Higher-order function to create role-based middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }

    if (Array.isArray(roles) ? !roles.includes(req.user.role) : req.user.role !== roles) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: `This resource requires ${Array.isArray(roles) ? roles.join(' or ') : roles} role`
      });
    }

    next();
  };
};

// Role-based middleware
export const admin = requireRole('admin');
export const hospital = requireRole('hospital');
export const doctor = requireRole('doctor');

export const anyRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: `This resource requires one of the following roles: ${roles.join(', ')}`
      });
    }

    next();
  };
};

// Middleware to check if user is the owner of the resource or an admin
export const ownerOrAdmin = (model, idField = 'id') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required',
          message: 'Please log in to access this resource'
        });
      }

      // Allow admins to access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      // Get the resource ID from the request
      const resourceId = req.params[idField] || req.body[idField];

      if (!resourceId) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request',
          message: 'Resource ID is required'
        });
      }

      // Find the resource and check ownership
      const resource = await model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Not found',
          message: 'Resource not found'
        });
      }

      // Check if the user is the owner of the resource
      const isOwner = resource.user && resource.user.toString() === req.user._id.toString();

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          error: 'Access denied',
          message: 'You do not have permission to access this resource'
        });
      }

      // Attach the resource to the request object for later use
      req.resource = resource;
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({
        success: false,
        error: 'Server error',
        message: 'An error occurred while processing your request'
      });
    }
  };
};
