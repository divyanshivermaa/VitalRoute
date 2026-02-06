# VitalRoute Quick Reference Card

## 📌 Key Files & Imports

### Constants
```javascript
import { 
  AUTH_CONSTANTS,           // JWT, OTP, Bcrypt settings
  USER_ROLES,              // user, hospital, doctor, admin
  PASSWORD_VALIDATION,     // Min length, regex, requirements
  SPECIALTIES,             // Cardiology, Neurology, etc.
  SYMPTOM_SPECIALTY_MAPPING, // Symptoms to specialty mapping
  ERROR_MESSAGES,          // Predefined error messages
  SUCCESS_MESSAGES         // Predefined success messages
} from '../constants/appConstants.js';
```

### Error Handling
```javascript
import {
  ValidationError,         // 400 Bad Request
  AuthenticationError,     // 401 Unauthorized
  AuthorizationError,      // 403 Forbidden
  NotFoundError,           // 404 Not Found
  ConflictError,           // 409 Conflict
  AppError,                // Base error class
  asyncHandler,            // Wrap async routes
  errorHandler            // Global error middleware
} from '../utils/errorHandler.js';
```

### Validation
```javascript
import {
  validateEmail,           // Check email format
  validatePhone,           // Check phone format
  validatePassword,        // Check password strength
  validateRole,            // Check valid user role
  validateOTP,             // Check OTP format
  validateFullName,        // Check name format
  validateRequiredFields,  // Check multiple fields
  sanitizeInput           // Trim and clean input
} from '../utils/validation.js';
```

### Responses
```javascript
import {
  sendSuccess,             // Send success response
  sendError,               // Send error response
  sendPaginatedResponse   // Send paginated data
} from '../utils/response.js';
```

### Medical Utilities
```javascript
import {
  matchSpecialtyBySymptom,  // Match medical specialty
  analyzeSymptomText,       // Get full symptom analysis
  getUrgencyLevel,          // Determine urgency level
  filterHospitalsBySpecialty, // Filter by specialty
  sortHospitalsByDistance,  // Sort by distance
  calculateDistance         // Haversine distance
} from '../utils/medicalUtils.js';
```

## 🔧 Common Code Patterns

### Create a Route Handler
```javascript
export const myHandler = asyncHandler(async (req, res) => {
  // Validate input
  validateEmail(req.body.email);
  
  // Your logic
  const result = await someOperation();
  
  // Send response
  sendSuccess(res, result, 'Operation successful');
});
```

### Throw Validation Error
```javascript
if (!email) {
  throw new ValidationError(ERROR_MESSAGES.INVALID_EMAIL);
}
```

### Check Authorization
```javascript
if (!req.user) {
  throw new AuthenticationError(ERROR_MESSAGES.AUTHENTICATION_REQUIRED);
}

if (req.user.role !== USER_ROLES.ADMIN) {
  throw new AuthorizationError(ERROR_MESSAGES.UNAUTHORIZED_ACCESS);
}
```

### Match Medical Specialty
```javascript
const specialty = matchSpecialtyBySymptom(symptomText);
const analysis = analyzeSymptomText(symptomText);
const hospitals = filterHospitalsBySpecialty(allHospitals, specialty);
```

### Use Constants
```javascript
// ❌ Avoid
if (password.length < 10) { }

// ✅ Do
if (password.length < PASSWORD_VALIDATION.MIN_LENGTH) { }
```

### Standard Success Response
```javascript
sendSuccess(res, { user: userData }, 'User created', 201);
// Response format:
// {
//   success: true,
//   message: "User created",
//   data: { user: {...} },
//   timestamp: "2024-02-05T10:30:00Z"
// }
```

### Standard Error Response
```javascript
sendError(res, 'Invalid email', 400);
// Response format:
// {
//   success: false,
//   message: "Invalid email",
//   error: null,
//   timestamp: "2024-02-05T10:30:00Z"
// }
```

## 📋 Authentication Flow

### Signup
1. POST `/api/auth/signup/initiate` → User provides email/phone, name, password
2. OTP sent via email/SMS
3. POST `/api/auth/signup/verify` → User provides OTP
4. Account created and verified, JWT token returned

### Login
1. POST `/api/auth/login` → User provides email/phone and password
2. JWT token returned
3. Store token in localStorage: `localStorage.setItem('token', token)`

### Protected Requests
1. Add token to header: `Authorization: Bearer {token}`
2. API middleware verifies token
3. User data attached to request

### Logout
1. Remove token from localStorage: `localStorage.removeItem('token')`
2. Clear user data: `localStorage.removeItem('user')`

## 🏥 Hospital Operations

### Search Hospitals
```javascript
// By specialty
const hospitals = filterHospitalsBySpecialty(hospitals, 'Cardiology');

// By distance
const nearby = sortHospitalsByDistance(hospitals, userLocation);

// By availability
const available = hospitals.filter(h => hasAvailableBeds(h));
```

### Get Hospital Details
```javascript
GET /api/hospitals/:id
```

### Create Hospital
```javascript
POST /api/hospitals
Body: { name, address, contact, specialties, totalBeds }
```

## 🆘 Emergency Response

### Request Ambulance
```javascript
POST /api/ambulance-routing/request
Body: { location, destination, patientDetails, urgency }
```

### Track Ambulance
```javascript
GET /api/ambulance-routing/:requestId/track
```

### Optimize Route
```javascript
POST /api/ambulance-routing/optimize
Body: { origin, destination }
```

## 🔍 Symptom Analysis

### Analyze Symptoms
```javascript
const analysis = analyzeSymptomText('chest pain and shortness of breath');
// Returns: {
//   primarySymptom: 'Chest Pain',
//   recommendedSpecialty: 'Cardiology',
//   matchConfidence: 'high',
//   urgencyLevel: 'critical',
//   recommendation: '⚠️ CRITICAL: Seek immediate emergency care...'
// }
```

### Match Specialty Only
```javascript
const specialty = matchSpecialtyBySymptom('severe headache');
// Returns: 'Neurology'
```

### Get Urgency Level
```javascript
const urgency = getUrgencyLevel('difficulty breathing');
// Returns: 'critical' | 'urgent' | 'medium'
```

## 🛣️ Routing & URLs

### API Base URL
- Development: `http://localhost:5001/api`
- Production: `${VITE_API_URL}` from environment

### Main Routes
```
Auth:             /api/auth/*
Hospitals:        /api/hospitals/*
Symptoms:         /api/symptom-search/*
Ambulance:        /api/ambulance-routing/*
AI Services:      /api/enhanced-ai/*
```

## 🔐 User Roles

```javascript
USER_ROLES.USER      // Regular patient
USER_ROLES.HOSPITAL  // Hospital administrator
USER_ROLES.DOCTOR    // Doctor/medical professional
USER_ROLES.ADMIN     // System administrator
```

## 💾 Environment Variables

Essential `.env` variables:
```
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/vitalroute
JWT_SECRET=your-secret-key
SESSION_SECRET=your-session-secret
COOKIE_SECRET=your-cookie-secret
VITE_API_URL=http://localhost:5001/api
```

## 📱 Frontend Services

```javascript
import {
  authService,           // Login, signup, password reset
  hospitalService,       // Hospital operations
  symptomSearchService,  // Symptom analysis
  ambulanceService,      // Ambulance requests
  aiService,             // AI-powered recommendations
  profileService        // User profile operations
} from '../services/api.js';

// Usage
const result = await authService.login({ email, password });
const hospitals = await hospitalService.getAll();
const analysis = await symptomSearchService.search(symptoms);
```

## 🐛 Debug Tips

### Check Auth Status
```javascript
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user') || '{}'));
```

### Monitor API Calls
```javascript
// Browser DevTools → Network tab
// Filter by /api to see all API calls
```

### Check Server Logs
```bash
# Terminal running npm run dev
# Shows all incoming requests
```

### Database Inspection
```bash
mongo
use vitalroute
db.users.findOne()
```

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| DOCUMENTATION_INDEX.md | Navigation guide (START HERE) |
| RESTRUCTURING_SUMMARY.md | Overview of improvements |
| PROJECT_STRUCTURE.md | Architecture & organization |
| DEVELOPMENT_GUIDE.md | How to develop & code standards |
| REFACTORING_CHECKLIST.md | Best practices & examples |
| .env.example | Environment variables template |

## ⚡ Quick Commands

### Backend
```bash
cd server
npm install              # Install dependencies
npm run dev              # Start development server
npm run start            # Start production server
npm run kill-port        # Kill processes on ports 5000, 5001
```

### Frontend
```bash
cd client
npm install              # Install dependencies
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview build
```

### Database
```bash
mongo mongodb://localhost:27017/vitalroute
show collections
db.users.find()
db.hospitals.find()
```

## 🎯 Common Workflows

### Add New Feature
1. Create controller with asyncHandler
2. Add validators for input
3. Use response helpers for output
4. Create route and register in server.js
5. Add service method in client
6. Test with Postman/curl

### Debug API Error
1. Check server logs for error details
2. Verify request body in Postman
3. Check MongoDB for data existence
4. Verify token is being sent
5. Check user permissions/roles

### Deploy to Production
1. Update .env with production values
2. Set NODE_ENV=production
3. Verify database backups
4. Update CORS origins
5. Run tests
6. Deploy code
7. Monitor logs

---

**For detailed information, see [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)**
