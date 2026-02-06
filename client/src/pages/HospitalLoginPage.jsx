import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { authService } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const HospitalLoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
    name: '',
    pincode: '',
    latitude: '',
    longitude: '',
  });
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/hospital/dashboard';
  const navigate = useNavigate();
  const { login } = useAuth();

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await authService.me();
        if (response.data?.user) {
          const user = response.data.user;
          if (user.role === 'hospital') {
            navigate(redirectTo, { replace: true });
          } else {
            // If logged in as non-hospital user, redirect to regular dashboard
            navigate('/dashboard', { replace: true });
          }
        }
      } catch (error) {
        // Clear invalid auth data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    };

    checkAuth();
  }, [navigate, redirectTo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Handle login with credentials using AuthContext
          await login({
          email: formData.email,
          password: formData.password
        });

          toast.success('Login successful!');
          // Navigation is handled by AuthContext.login()
      } else {
        // Handle registration - initiate OTP with hospital role
        const response = await axios.post('/api/auth/signup/initiate', {
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: 'hospital'
        });

        setPendingEmail(formData.email);
        setShowOtpVerification(true);
        toast.success('Registration initiated! OTP sent to email.');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'An error occurred';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerification = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/auth/signup/verify', {
        email: pendingEmail,
        otp: otp
      });

      toast.success('Registration successful! Please log in.');
      setShowOtpVerification(false);
      setIsLogin(true);
      setOtp('');
      setPendingEmail('');
    } catch (error) {
      const message = error.response?.data?.message || 'OTP verification failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#0A2540]">
            {showOtpVerification ? 'Verify OTP' : (isLogin ? 'Hospital Login' : 'Hospital Registration')}
          </h1>
          <p className="text-gray-600 mt-2">
            {showOtpVerification ? 'Enter the OTP sent to your email address' :
              (isLogin ? 'Sign in to manage your hospital' : 'Create a new hospital account')}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8">
          {showOtpVerification ? (
            <form onSubmit={handleOtpVerification} className="space-y-6">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                  OTP Code
                </label>
                <input
                  type="text"
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00C2A8] hover:bg-[#00a893] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00C2A8] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowOtpVerification(false)}
                  className="text-sm font-medium text-[#0A2540] hover:text-[#00C2A8] focus:outline-none"
                >
                  ← Back to Registration
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <>
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Hospital Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                      required={!isLogin}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="latitude" className="block text-sm font-medium text-gray-700">
                        Latitude
                      </label>
                      <input
                        type="number"
                        id="latitude"
                        name="latitude"
                        step="any"
                        value={formData.latitude}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                        required={!isLogin}
                      />
                    </div>
                    <div>
                      <label htmlFor="longitude" className="block text-sm font-medium text-gray-700">
                        Longitude
                      </label>
                      <input
                        type="number"
                        id="longitude"
                        name="longitude"
                        step="any"
                        value={formData.longitude}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                        required={!isLogin}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pincode" className="block text-sm font-medium text-gray-700">
                      Pincode
                    </label>
                    <input
                      type="text"
                      id="pincode"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                      required={!isLogin}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                  required
                  minLength={10}
                  title="Password must be at least 10 characters long and contain letters, numbers, and special characters"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00C2A8] hover:bg-[#00a893] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00C2A8] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    'Processing...'
                  ) : isLogin ? (
                    'Sign In'
                  ) : (
                    'Register'
                  )}
                </button>
              </div>
            </form>
          )}

          {!showOtpVerification && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm font-medium text-[#0A2540] hover:text-[#00C2A8] focus:outline-none"
              >
                {isLogin
                  ? "Don't have an account? Register"
                  : 'Already have an account? Sign in'}
              </button>
            </div>
          )}

          {!showOtpVerification && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">
                    <Link to="/" className="text-[#0A2540] hover:text-[#00C2A8]">
                      ← Back to Portal Selection
                    </Link>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalLoginPage;
