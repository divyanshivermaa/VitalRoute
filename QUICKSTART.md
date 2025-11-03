# VitalRoute - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies

**Frontend:**
```bash
cd client
npm install
```

**Backend:**
```bash
cd ../server
npm install
```

### Step 2: Run the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
✅ Server running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
✅ Frontend running on http://localhost:3000

### Step 3: Open Browser
Navigate to: **http://localhost:3000**

## 📋 What's Included

✅ **Dashboard** - Overview of platform features
✅ **AI-Optimized Ambulance Routing** - Route optimization with traffic analysis
✅ **NLP Symptom Search** - Natural language symptom analysis

## 🔌 API Testing

### Test Ambulance Routing
```bash
curl -X POST http://localhost:5000/api/ambulance-routing/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "origin": "123 Main St, City",
    "destination": "General Hospital, City",
    "priority": "high",
    "patientCondition": "Cardiac emergency"
  }'
```

### Test Symptom Search
```bash
curl -X POST http://localhost:5000/api/symptom-search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "I have been experiencing severe chest pain and shortness of breath"
  }'
```

## 📝 Notes

- MongoDB is optional - the app will run without it in development mode
- All external API integrations use placeholder functions
- Replace placeholder functions in `server/services/` with actual API integrations

## 🎨 Features

- **Responsive Design**: Mobile-first Tailwind CSS
- **Modern UI**: Professional healthcare logistics interface
- **Full Integration**: Frontend ↔ Backend fully wired
- **Error Handling**: Comprehensive error handling on both ends

## 🛠️ Troubleshooting

**Port Already in Use:**
- Change port in `client/vite.config.js` (frontend)
- Change PORT in `server/server.js` (backend)

**CORS Issues:**
- Check `server/server.js` has CORS middleware enabled

**API Not Connecting:**
- Verify backend is running on port 5000
- Check proxy settings in `client/vite.config.js`

