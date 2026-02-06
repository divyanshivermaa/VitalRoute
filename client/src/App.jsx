import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import PortalSelectionPage from './pages/PortalSelectionPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import HospitalLoginPage from './pages/HospitalLoginPage';
import HospitalDashboardPage from './pages/HospitalDashboardPage';
import Dashboard from './pages/Dashboard';
import AmbulanceRouting from './pages/AmbulanceRouting';
import SymptomSearch from './pages/SymptomSearch';
import Profile from './pages/Profile';
import BookingReview from './pages/BookingReview';
import BookingConfirmation from './pages/BookingConfirmation';
import BookingSuccessScreen from './pages/BookingSuccessScreen';
import HomePage from './pages/HomePage';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HospitalProtectedRoute from './components/Hospital/HospitalProtectedRoute';
import RoleBasedRedirect from './components/RoleBasedRedirect';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PortalSelectionPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        {/* Hospital Public Routes */}
        <Route path="/hospital/login" element={<HospitalLoginPage />} />
        {/* Hospital Protected Routes */}
        <Route
          path="/hospital/dashboard"
          element={
            <HospitalProtectedRoute>
              <HospitalDashboardPage />
            </HospitalProtectedRoute>
          }
        />
        {/* User Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Navbar />
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/routing"
          element={
            <ProtectedRoute>
              <Navbar />
              <AmbulanceRouting />
            </ProtectedRoute>
          }
        />
        <Route
          path="/symptom-search"
          element={
            <ProtectedRoute>
              <Navbar />
              <SymptomSearch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Navbar />
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/review"
          element={
            <ProtectedRoute>
              <Navbar />
              <BookingReview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/confirmation"
          element={
            <ProtectedRoute>
              <Navbar />
              <BookingConfirmation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/success"
          element={
            <ProtectedRoute>
              <Navbar />
              <BookingSuccessScreen />
            </ProtectedRoute>
          }
        />
        <Route path="/user" element={<HomePage />} />
        {/* Catch-all route */}
        <Route path="*" element={<RoleBasedRedirect />} />
      </Routes>
    </>
  );
}

export default App;
