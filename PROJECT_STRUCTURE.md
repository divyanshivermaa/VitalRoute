# VitalRoute - Project Structure & Architecture

## Overview
VitalRoute is a full-stack healthcare application that connects patients with emergency ambulance services, hospitals, and medical professionals. It consists of a React frontend, Express.js backend, and Python medical services.

## Project Structure

```
Innotech-25/
├── client/                          # React frontend (Vite)
│   ├── src/
│   │   ├── components/             # Reusable React components
│   │   ├── pages/                  # Page components
│   │   ├── context/                # React Context API
│   │   ├── hooks/                  # Custom hooks
│   │   ├── services/               # API services
│   │   └── App.jsx                 # Main App component
│   └── package.json
├── server/                          # Express.js backend
│   ├── src/
│   │   ├── controllers/            # Business logic
│   │   ├── routes/                 # API routes
│   │   ├── models/                 # Mongoose schemas
│   │   ├── middleware/             # Express middleware
│   │   ├── services/               # Utility services
│   │   ├── utils/                  # Helper functions
│   │   ├── constants/              # Application constants
│   │   └── server.js               # Entry point
│   ├── config/                     # Database configuration
│   └── package.json
├── python-service/                 # Python ML services
│   ├── main.py
│   ├── logic.py
│   └── requirements.txt
└── README.md
```

## Key Technologies

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Context** - State management

### Backend
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email service
- **Twilio** - SMS service

### Python
- **FastAPI** - API framework (optional)
- **Pandas** - Data processing
- **Scikit-learn** - ML models

## Code Organization

### Constants (`server/src/constants/`)
Centralized configuration and constants used throughout the application:
- **appConstants.js** - Auth, validation, specialties, messages, HTTP status codes

**Usage:**
```javascript
import { AUTH_CONSTANTS, USER_ROLES, ERROR_MESSAGES } from '../constants/appConstants.js';
```

### Utilities (`server/src/utils/`)
Reusable utility functions and helpers:

#### **errorHandler.js**
Custom error classes and global error handling middleware
- `AppError` - Base error class
- `ValidationError` - Validation errors (400)
- `AuthenticationError` - Auth errors (401)
- `AuthorizationError` - Permission errors (403)
- `NotFoundError` - Resource not found (404)
- `ConflictError` - Conflict errors (409)
- `errorHandler` - Global middleware
- `asyncHandler` - Wrapper for async route handlers

**Usage:**
```javascript
import { asyncHandler, ValidationError } from '../utils/errorHandler.js';

export const myRoute = asyncHandler(async (req, res) => {
  throw new ValidationError('Invalid input');
});
```

#### **validation.js**
Input validation functions:
- `validateEmail()` - Email format
- `validatePhone()` - Phone format
- `validatePassword()` - Password strength
- `validateRole()` - User role validation
- `validateOTP()` - OTP format
- `validateFullName()` - Name validation
- `validateRequiredFields()` - Multiple fields

**Usage:**
```javascript
import { validateEmail, validatePassword } from '../utils/validation.js';

validateEmail('user@example.com');
validatePassword('SecurePass123!');
```

#### **response.js**
Standardized response formatting:
- `sendSuccess(res, data, message, statusCode)` - Success response
- `sendError(res, message, statusCode, error)` - Error response
- `sendPaginatedResponse(res, data, page, limit, total, message)` - Paginated data

**Usage:**
```javascript
import { sendSuccess, sendError } from '../utils/response.js';

sendSuccess(res, { user: userData }, 'User created', 201);
sendError(res, 'Not found', 404);
```

#### **medicalUtils.js**
Medical/clinical functions:
- `matchSpecialtyBySymptom()` - Match specialty based on symptoms
- `analyzeSymptomText()` - Comprehensive symptom analysis
- `getUrgencyLevel()` - Determine urgency
- `filterHospitalsBySpecialty()` - Filter hospitals
- `sortHospitalsByDistance()` - Calculate distance
- `calculateDistance()` - Haversine formula

**Usage:**
```javascript
import { matchSpecialtyBySymptom, analyzeSymptomText } from '../utils/medicalUtils.js';

const specialty = matchSpecialtyBySymptom('chest pain');
const analysis = analyzeSymptomText('severe chest pain and difficulty breathing');
```

### Controllers (`server/src/controllers/`)
Business logic for handling requests:

#### **authController.js**
User authentication and account management:
- `signupInitiate()` - Start signup process
- `verifyOtp()` - Complete signup
- `login()` - User login
- `me()` - Get current user
- `logout()` - Logout
- `forgotPasswordInitiate()` - Start password reset
- `forgotPasswordVerify()` - Complete password reset
- `setUserRole()` - Admin: set user role

### Middleware (`server/src/middleware/`)

#### **authMiddleware.js**
Authentication and authorization:
- `auth` - Verify JWT token
- `requireRole()` - Role-based access control
- `admin`, `hospital`, `doctor` - Role shortcuts
- `anyRole()` - Allow multiple roles
- `ownerOrAdmin()` - Ownership or admin check

**Usage:**
```javascript
import { auth, hospital } from '../middleware/authMiddleware.js';

router.post('/hospitals', auth, hospital, createHospital);
```

## Best Practices Implemented

### 1. **Centralized Constants**
All magic strings and numbers are in `appConstants.js`:
```javascript
// ❌ Bad
if (password.length < 10) { }
const roles = ['user', 'hospital'];

// ✅ Good
if (password.length < PASSWORD_VALIDATION.MIN_LENGTH) { }
if (!USER_ROLES.VALID_ROLES.includes(role)) { }
```

### 2. **Validation**
Input validation is centralized and reusable:
```javascript
// ❌ Bad - scattered validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) { ... }

// ✅ Good - reusable validator
import { validateEmail } from '../utils/validation.js';
validateEmail(email);
```

### 3. **Standardized Responses**
All responses follow a consistent format:
```javascript
// ✅ Success response
{
  success: true,
  message: "User created",
  data: { user: {...} },
  timestamp: "2024-02-05T10:30:00Z"
}

// ✅ Error response
{
  success: false,
  message: "Email already exists",
  error: null,
  timestamp: "2024-02-05T10:30:00Z"
}
```

### 4. **Error Handling**
Use custom error classes and global middleware:
```javascript
// ❌ Bad
return res.status(400).json({ message: 'error' });

// ✅ Good
throw new ValidationError('Invalid email format');
// Automatically caught by errorHandler middleware
```

### 5. **Async Handlers**
Wrap async functions to catch errors automatically:
```javascript
// ❌ Bad
export const myRoute = async (req, res) => {
  try { ... } 
  catch (error) { res.status(500).json(...) }
}

// ✅ Good
export const myRoute = asyncHandler(async (req, res) => {
  // Errors automatically caught and handled
});
```

## Authentication Flow

1. **Signup**
   - User submits email/phone, name, password
   - API hashes password, generates OTP, sends via email/SMS
   - User verifies OTP
   - Account created and verified

2. **Login**
   - User submits email/phone and password
   - API verifies credentials
   - JWT token generated and returned
   - Token stored in localStorage (frontend)

3. **Protected Routes**
   - JWT included in Authorization header
   - Middleware verifies token
   - User data attached to request
   - Role-based access control applied

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens expire in 30 days
- OTP expires in 10 minutes
- CORS configured for allowed origins
- Session cookies: httpOnly, secure (production), sameSite
- Content Security Policy headers
- Input validation on all routes

## Environment Variables

Create `.env` file in server directory:
```
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/vitalroute
JWT_SECRET=your-secret-key-change-in-production
SESSION_SECRET=your-session-secret-change-in-production
COOKIE_SECRET=your-cookie-secret-change-in-production

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password

# SMS
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890

# Frontend
VITE_API_URL=http://localhost:5001/api
```

## Running the Application

### Frontend
```bash
cd client
npm install
npm run dev      # Development server on http://localhost:3000
npm run build    # Production build
npm run preview  # Preview build
```

### Backend
```bash
cd server
npm install
npm run dev      # Development with hot reload
npm run start    # Production
npm run kill-port # Kill processes on ports 5000, 5001
```

### Python Service
```bash
cd python-service
pip install -r requirements.txt
python main.py
```

## API Documentation

### Authentication Routes
- `POST /api/auth/signup/initiate` - Start signup
- `POST /api/auth/signup/verify` - Verify OTP and complete signup
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - Logout
- `POST /api/auth/forgot/initiate` - Start password reset
- `POST /api/auth/forgot/verify` - Complete password reset

### Hospital Routes
- `GET /api/hospitals` - List hospitals
- `POST /api/hospitals` - Create hospital
- `GET /api/hospitals/:id` - Get hospital details
- `PUT /api/hospitals/:id` - Update hospital

### Symptom Search
- `POST /api/symptom-search` - Search symptoms and get recommendations
- `POST /api/match-specialty` - Match medical specialty

### Ambulance Routing
- `POST /api/ambulance-routing` - Request ambulance and get optimal route

## Removing Code Duplication

### What Was Fixed:
1. **Duplicate Auth Middleware** - Consolidated server/middleware and server/src/middleware
2. **Magic Numbers** - Moved to appConstants.js
3. **Scattered Validation** - Centralized in validation.js
4. **Inconsistent Error Handling** - Created custom error classes
5. **Response Format Inconsistency** - Created response.js helpers
6. **Repeated Auth Logic** - Reusable asyncHandler and validators

### Before vs After
```javascript
// ❌ BEFORE - scattered across many files
const OTP_TTL_MIN = 10;
const BCRYPT_ROUNDS = 12;
const validRoles = ['user', 'hospital', 'doctor'];
const passwordRegex = /[a-z]/i;

// ✅ AFTER - centralized
import { AUTH_CONSTANTS, USER_ROLES, PASSWORD_VALIDATION } from './constants/appConstants.js';
```

## Contributing

When adding new features:
1. Create reusable utilities in `utils/`
2. Add constants to `appConstants.js`
3. Use validation functions from `validation.js`
4. Use response helpers from `response.js`
5. Wrap controllers with `asyncHandler`
6. Use custom error classes instead of sending responses directly

## Next Steps for Improvement

1. **API Documentation** - Generate Swagger/OpenAPI docs
2. **Unit Tests** - Add Jest test suites
3. **Database Migrations** - Implement migration system
4. **Logging** - Add Winston or Pino for structured logging
5. **Rate Limiting** - Implement rate limiter middleware
6. **Caching** - Add Redis caching layer
7. **GraphQL** - Consider GraphQL alternative to REST
8. **Docker** - Add Docker configuration for deployment
