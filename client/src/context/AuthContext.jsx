import { useEffect, useState, useCallback } from 'react';
import { authService } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from './AuthContextType';

// Export the context for use with the useAuth hook
export { AuthContext };

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if user is authenticated
  const checkAuth = useCallback(async (suppressRedirect = false) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }

      const response = await authService.me();
      if (response.data?.user) {
        const user = response.data.user;
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));

        // Don't redirect if suppressRedirect is true
        if (suppressRedirect) {
          return true;
        }

        // If we were redirected to login, redirect back to the original URL
        const searchParams = new URLSearchParams(location.search);
        const redirectTo = searchParams.get('redirect');

        // Handle redirection based on user role
        if (redirectTo) {
          navigate(redirectTo);
        } else if (location.pathname === '/login' || location.pathname === '/hospital/login') {
          // Redirect to appropriate dashboard based on user role
          if (user.role === 'hospital') {
            navigate('/hospital/dashboard');
          } else {
            navigate('/dashboard');
          }
        }

        return true;
      }
      throw new Error('No user data');
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');

      if (!suppressRedirect && !location.pathname.includes('/login')) {
        const redirect = encodeURIComponent(location.pathname + location.search);
        navigate(`/login?redirect=${redirect}`);
      }
      return false;
    } finally {
      if (!initialCheckDone) {
        setInitialCheckDone(true);
      }
      setLoading(false);
    }
  }, [initialCheckDone, navigate, location]);

  // Initial auth check
  useEffect(() => {
    // Try to get user from localStorage first for faster initial render
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (storedUser && token) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setLoading(false);
        setInitialCheckDone(true);
        
        // Redirect based on role if on a login page
        if (location.pathname === '/login' || location.pathname === '/hospital/login') {
          if (parsedUser.role === 'hospital') {
            navigate('/hospital/dashboard', { replace: true });
          } else {
            navigate('/dashboard', { replace: true });
          }
        }
      } catch (e) {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setLoading(false);
        setInitialCheckDone(true);
      }
    } else if (token) {
      // If we have a token but no user, fetch user data
      checkAuth(true);
    } else {
      setLoading(false);
      setInitialCheckDone(true);
    }
  }, [checkAuth, navigate, location]);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      if (response.data?.token) {
        localStorage.setItem('token', response.data.token);
        // Store user data from login response if available
        if (response.data.user) {
          const userData = response.data.user;
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          
          // Manually navigate based on role
          if (userData.role === 'hospital') {
            navigate('/hospital/dashboard', { replace: true });
          } else {
            navigate('/dashboard', { replace: true });
          }
        } else {
          // If no user in response, let checkAuth fetch it
          await checkAuth(false);
        }
      }
      return response;
    } catch (error) {
      console.error('Login failed:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all auth-related data
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Force a hard redirect to clear any sensitive data from memory
      window.location.href = '/login';
      setLoading(false);
    }
  };

  const value = {
    user,
    loading: loading || !initialCheckDone,
    login,
    logout,
    checkAuth,
    isAuthenticated: !!user,
    setUser // Allow manual user update if needed
  };

  return (
    <AuthContext.Provider value={value}>
      {initialCheckDone && children}
    </AuthContext.Provider>
  );
};

// useAuth hook has been moved to a separate file
