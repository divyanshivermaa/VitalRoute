import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const HospitalProtectedRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00C2A8]"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login with the current location to redirect back after login
    return <Navigate to={`/hospital/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Check if user has hospital role
  if (user?.role !== 'hospital') {
    // If logged in but not a hospital, redirect to main dashboard or show unauthorized
    return <Navigate to="/dashboard" replace />;
  }

  // If authenticated and is hospital, render the children
  return children;
};

export default HospitalProtectedRoute;
