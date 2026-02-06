# VitalRoute - Development Guide

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 4.4+
- Python 3.8+ (for Python services)
- Git

### Setup Backend

```bash
# 1. Navigate to server directory
cd server

# 2. Install dependencies
npm install

# 3. Create .env file (copy from .env.example)
cp .env.example .env

# 4. Update .env with your configuration
# - MONGO_URI: MongoDB connection string
# - JWT_SECRET: Random secret key
# - SMTP_*: Email service credentials
# - TWILIO_*: SMS service credentials

# 5. Start development server
npm run dev

# Server runs on http://localhost:5001
```

### Setup Frontend

```bash
# 1. Navigate to client directory
cd client

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# Frontend runs on http://localhost:3000 (or specified port)
```

### Setup Python Service

```bash
# 1. Navigate to python service
cd python-service

# 2. Create virtual environment
python -m venv venv

# 3. Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Run service
python main.py
```

## Development Workflow

### 1. Creating a New API Endpoint

**Step 1: Create the route handler**

```javascript
// server/src/controllers/exampleController.js
import { asyncHandler, ValidationError } from '../utils/errorHandler.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { validateEmail } from '../utils/validation.js';

export const getExample = asyncHandler(async (req, res) => {
  const { email } = req.query;
  
  // Validate input
  validateEmail(email);
  
  // Your logic here
  const data = { example: 'data' };
  
  // Send response
  sendSuccess(res, data, 'Example retrieved');
});
```

**Step 2: Create the route**

```javascript
// server/src/routes/exampleRoutes.js
import express from 'express';
import { getExample } from '../controllers/exampleController.js';
import { auth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected route
router.get('/example', auth, getExample);

export default router;
```

**Step 3: Register the route in server.js**

```javascript
// server/src/server.js
import exampleRoutes from './routes/exampleRoutes.js';

app.use('/api/examples', exampleRoutes);
```

**Step 4: Create client service method**

```javascript
// client/src/services/api.js (add to exampleService)
export const exampleService = {
  getExample: (email) =>
    apiClient.get('/examples/example', { params: { email } })
      .then(handleApiResponse)
      .catch(handleApiError),
};
```

### 2. Adding a New Utility Function

**Step 1: Identify the category**

- Input validation → `utils/validation.js`
- Response formatting → `utils/response.js`
- Error handling → `utils/errorHandler.js`
- Medical logic → `utils/medicalUtils.js`
- New category → create `utils/newCategory.js`

**Step 2: Add the function with documentation**

```javascript
/**
 * Check if hospital has available beds
 * @param {Object} hospital - Hospital object
 * @param {number} requiredBeds - Number of beds needed
 * @returns {boolean} True if beds available
 */
export const hasAvailableBeds = (hospital, requiredBeds = 1) => {
  if (!hospital || !hospital.availableBeds) {
    return false;
  }
  return hospital.availableBeds >= requiredBeds;
};
```

**Step 3: Use in controllers**

```javascript
import { hasAvailableBeds } from '../utils/medicalUtils.js';

export const requestHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.body.hospitalId);
  
  if (!hasAvailableBeds(hospital)) {
    throw new ValidationError('No available beds');
  }
  
  // Continue...
});
```

### 3. Adding a New Constant

**Step 1: Add to `constants/appConstants.js`**

```javascript
export const NEW_FEATURE = {
  OPTION_A: 'option_a',
  OPTION_B: 'option_b',
  VALID_OPTIONS: ['option_a', 'option_b']
};
```

**Step 2: Use throughout the application**

```javascript
import { NEW_FEATURE } from '../constants/appConstants.js';

if (!NEW_FEATURE.VALID_OPTIONS.includes(userInput)) {
  throw new ValidationError('Invalid option');
}
```

### 4. Handling Errors

**Use appropriate error classes:**

```javascript
import { 
  ValidationError,
  AuthenticationError, 
  AuthorizationError,
  NotFoundError,
  ConflictError 
} from '../utils/errorHandler.js';

// Validation error
throw new ValidationError('Email is required');

// Authentication error
throw new AuthenticationError('Invalid token');

// Authorization error
throw new AuthorizationError('Access denied');

// Not found error
throw new NotFoundError('User not found');

// Conflict error
throw new ConflictError('Email already exists');
```

The global error handler will catch and format these automatically.

### 5. Working with Validations

**Validate single field:**

```javascript
import { validateEmail, validatePassword } from '../utils/validation.js';

try {
  validateEmail(userEmail);
  validatePassword(userPassword);
} catch (error) {
  throw new ValidationError(error.message);
}
```

**Validate multiple fields:**

```javascript
import { validateRequiredFields } from '../utils/validation.js';

const required = ['fullName', 'email', 'phone'];
validateRequiredFields(req.body, required);
```

## Code Style Guidelines

### Naming Conventions

```javascript
// ❌ Bad
const u = getUserData();
const userGetData = () => {};

// ✅ Good
const user = getUserData();
const getUserData = () => {};
```

### Comments and Documentation

```javascript
/**
 * Brief description of what the function does
 * @param {Type} paramName - Description of parameter
 * @param {Type} paramName2 - Description of parameter
 * @returns {Type} Description of return value
 * @throws {ErrorType} Description of error
 */
export const functionName = (paramName, paramName2) => {
  // Complex logic explanation if needed
  return result;
};
```

### Error Messages

```javascript
// ❌ Bad
throw new Error('error');

// ✅ Good - use constants
throw new ValidationError(ERROR_MESSAGES.INVALID_EMAIL);
```

### Constants

```javascript
// ❌ Bad - magic values scattered
const TIMEOUT = 5000;
const MAX_RETRIES = 3;

// ✅ Good - organized in constants
import { AUTH_CONSTANTS } from '../constants/appConstants.js';
const TIMEOUT = AUTH_CONSTANTS.OTP_TTL_MINUTES * 60 * 1000;
```

## Testing

### Testing Authentication

```bash
# 1. Start the server
cd server
npm run dev

# 2. Test signup
curl -X POST http://localhost:5001/api/auth/signup/initiate \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "user"
  }'

# 3. Test login (after OTP verification)
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'

# 4. Test protected route with token
curl -X GET http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

1. Import endpoints from API routes
2. Set up environment variables for tokens
3. Create test collection with pre-request scripts
4. Test authentication flow

## Debugging

### Backend Debugging

```javascript
// Add console logs
console.log('Variable:', variable);
console.error('Error:', error);

// Use Node debugger
node --inspect-brk src/server.js

// Or use VS Code debugger with .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Server",
      "program": "${workspaceFolder}/server/src/server.js",
      "restart": true,
      "console": "integratedTerminal"
    }
  ]
}
```

### Frontend Debugging

```javascript
// React DevTools in Chrome/Firefox
// Vue DevTools (if using Vue)
// Console.log for debugging
console.log('React state:', state);

// Debugger statement
debugger;
```

### Database Debugging

```bash
# Connect to MongoDB
mongo mongodb://localhost:27017/vitalroute

# List collections
show collections

# View documents
db.users.find().pretty()

# View specific user
db.users.findOne({ email: "user@example.com" })
```

## Common Issues & Solutions

### Issue: CORS Error
**Solution:**
```javascript
// server/src/server.js
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:3000',
  credentials: true,
};
```

### Issue: MongoDB Connection Failed
**Solution:**
```bash
# Check MongoDB is running
# macOS:
brew services start mongodb-community

# Windows:
# Start MongoDB service from Services

# Verify connection string in .env
MONGO_URI=mongodb://localhost:27017/vitalroute
```

### Issue: JWT Token Invalid
**Solution:**
```javascript
// Clear localStorage and login again
localStorage.removeItem('token');
localStorage.removeItem('user');

// Check JWT_SECRET matches between creation and verification
// Check token expiration time
```

### Issue: OTP Not Sending
**Solution:**
```bash
# Check SMTP credentials in .env
# Check Twilio credentials for SMS
# Verify email/phone in request
# Check NODE_ENV (production fails hard, development logs and continues)
```

## Performance Tips

1. **Use pagination** for large datasets
2. **Index frequently queried fields** in MongoDB
3. **Cache expensive operations** with Redis
4. **Lazy load components** in React
5. **Compress images** before uploading
6. **Use CDN** for static assets in production
7. **Implement rate limiting** on API endpoints

## Deployment Checklist

- [ ] Update all secrets in `.env`
- [ ] Set `NODE_ENV=production`
- [ ] Disable debug logging
- [ ] Implement HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure CORS for production domains
- [ ] Implement rate limiting
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Test all API endpoints
- [ ] Verify email/SMS services work
- [ ] Set up CI/CD pipeline
- [ ] Test on production-like environment

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [JWT Introduction](https://jwt.io/introduction)
- [REST API Best Practices](https://restfulapi.net/)
