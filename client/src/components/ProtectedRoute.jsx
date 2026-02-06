import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { user, isAuthenticated, loading, checkAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const verifyAuth = async () => {
      if (!loading) {
        const isAuth = await checkAuth(true);
        
        if (!isAuth) {
          // Not authenticated, redirect to login with return URL
          const redirect = encodeURIComponent(location.pathname + location.search);
          navigate(`/login?redirect=${redirect}`);
          return;
        }

        // Check if user has required role if specified
        if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
          navigate('/unauthorized');
          return;
        }
      }
    };

    verifyAuth();
  }, [isAuthenticated, loading, checkAuth, navigate, location, user, requiredRoles]);

  if (loading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Check role after loading is complete
  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return null; // Will be redirected by the useEffect
  }

  return children;
};

export default ProtectedRoute;
