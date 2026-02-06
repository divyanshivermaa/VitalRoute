// NOTE: This file has been deprecated and consolidated into server/src/middleware/authMiddleware.js
// Please use server/src/middleware/authMiddleware.js instead
import { auth, hospital } from '../src/middleware/authMiddleware.js';

// Re-export for backward compatibility during transition
const protect = auth;

export { protect, hospital };
