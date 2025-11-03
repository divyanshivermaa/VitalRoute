# VitalRoute - AI-Powered Healthcare Logistics Platform

A fully integrated MVP of an AI-powered healthcare logistics platform built with the MERN stack. VitalRoute provides AI-optimized ambulance routing and NLP-powered symptom search capabilities.

## 🎯 Features

- **AI-Optimized Ambulance Routing**: Real-time route optimization considering traffic, distance, and hospital availability
- **NLP Symptom Search**: Natural language processing for intelligent symptom analysis and facility recommendations
- **Modern UI**: Professional, clean interface built with React, Vite, and Tailwind CSS
- **RESTful API**: Express.js backend with structured routes and controllers

## 🎨 Design

- **Theme**: Professional, Urgent, Reliable
- **Primary Color**: #0A2540 (Deep Navy Blue)
- **Accent Color**: #00C2A8 (Teal/Aqua)
- **Emergency Color**: #E74C3C (Urgent Red)

## 📁 Project Structure

```
VitalRoute/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── App.jsx         # Main app component
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── server/                 # Express backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── models/             # MongoDB models
│   ├── routes/             # Express routes
│   ├── services/           # Business logic services
│   ├── server.js           # Entry point
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (optional - runs without it in development mode)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd VitalRoute
   ```

2. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd ../server
   npm install
   ```

4. **Setup environment variables** (optional)
   ```bash
   cd server
   # Create a .env file with:
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/vitalroute
   NODE_ENV=development
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd server
   npm run dev
   ```
   The server will run on `http://localhost:5000`

2. **Start the frontend development server** (in a new terminal)
   ```bash
   cd client
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

3. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## 📡 API Endpoints

### Ambulance Routing

- **POST** `/api/ambulance-routing/optimize`
  - Request body:
    ```json
    {
      "origin": "123 Main St, City",
      "destination": "General Hospital, City",
      "priority": "high",
      "patientCondition": "Cardiac emergency"
    }
    ```
  - Response: Optimized route with time, distance, traffic status, and recommendations

### Symptom Search

- **POST** `/api/symptom-search`
  - Request body:
    ```json
    {
      "query": "I have been experiencing severe chest pain and shortness of breath"
    }
    ```
  - Response: Symptom analysis with identified symptoms, severity, recommended facilities, and suggested actions

### Health Check

- **GET** `/api/health`
  - Response: API status

## 🔧 Technologies Used

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- CORS
- dotenv

## 📝 Placeholder Functions

The following functions contain placeholder implementations and should be replaced with actual API integrations:

### Routing Service (`server/services/routingService.js`)
- `getRouteFromMappingAPI()` - Replace with Google Maps/Mapbox Directions API
- `analyzeTraffic()` - Replace with real-time traffic API
- `checkHospitalAvailability()` - Replace with hospital management system API
- `optimizeRouteWithAI()` - Replace with ML model inference

### NLP Service (`server/services/nlpService.js`)
- `analyzeSymptomsWithNLP()` - Replace with OpenAI API or healthcare NLP service
- `extractMedicalEntities()` - Replace with NER model
- `analyzeSentiment()` - Replace with sentiment analysis model
- `findMatchingFacilities()` - Replace with facility database query

## 🎯 Future Enhancements

- Real-time GPS tracking
- Integration with actual mapping APIs
- Machine learning models for route optimization
- Advanced NLP models for symptom analysis
- User authentication and profiles
- Ambulance fleet management
- Hospital capacity real-time updates
- Mobile app development

## 📄 License

This project is created for demonstration purposes.

## 👥 Contributing

This is an MVP project. Feel free to extend and improve it!

