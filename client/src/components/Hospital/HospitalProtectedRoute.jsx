import { Navigate, Outlet } from 'react-router-dom';

const HospitalProtectedRoute = () => {
  const token = localStorage.getItem('hospitalToken');
  
  if (!token) {
    // Redirect to login if no token is present
    return <Navigate to="/hospital/login" replace />;
  }

  // If authenticated, render the child routes
  return <Outlet />;
};

export default HospitalProtectedRoute;
