import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { hospitalService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import HospitalProfileForm from '../components/HospitalProfileForm';
import BedManagement from '../components/BedManagement';
import DoctorManagement from '../components/DoctorManagement';

const HospitalDashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Make API requests with credentials
      const [profileRes, statsRes] = await Promise.all([
        hospitalService.getProfile().catch(err => {
          console.error('Error fetching profile:', err);
          if (err.response?.status === 401) {
            throw new Error('Session expired. Please log in again.');
          }
          throw new Error(`Failed to load hospital profile: ${err.message}`);
        }),
        hospitalService.getStats().catch(err => {
          console.error('Error fetching stats:', err);
          // Don't throw here, we can still show the dashboard without stats
          return { data: {} };
        })
      ]);

      if (profileRes && profileRes.data) {
        setProfile(profileRes.data);
      }

      if (statsRes && statsRes.data) {
        setStats(statsRes.data);
      }
        
    } catch (error) {
      console.error('Error in fetchDashboardData:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load dashboard data';
      setError(`Error: ${errorMessage}`);
      toast.error(`Dashboard error: ${errorMessage}`);
      
      // If it's an authentication error, redirect to hospital login
      if (error.response?.status === 401 || error.message.includes('expired')) {
        navigate('/hospital/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const handleProfileUpdate = async (data) => {
    try {
      await hospitalService.updateProfile(data);
      toast.success('Profile updated successfully');
      setProfile(prev => ({ ...prev, ...data }));
      return { success: true };
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
      return { success: false };
    }
  };

  const handleBedUpdate = async (bedData) => {
    try {
      await hospitalService.updateBedCount(bedData);
      toast.success('Bed count updated successfully');
      setProfile(prev => ({ ...prev, ...bedData }));
      // Refresh stats
      const statsRes = await hospitalService.getStats();
      if (statsRes && statsRes.data) {
        setStats(statsRes.data);
      }
      return { success: true };
    } catch (error) {
      console.error('Error updating bed count:', error);
      toast.error(error.response?.data?.message || 'Failed to update bed count');
      return { success: false };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00C2A8]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full text-center">
          <h2 className="text-xl font-semibold text-red-600 mb-4">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#00C2A8] text-white rounded hover:bg-teal-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hospital Dashboard</h1>
            {profile && <p className="text-sm text-gray-600 mt-1">{profile.name}</p>}
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Tab Navigation */}
        <div className="bg-white shadow rounded-lg mb-6 overflow-hidden">
          <div className="border-b border-gray-200 flex">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 px-6 py-4 text-sm font-medium text-center ${
                activeTab === 'profile'
                  ? 'border-b-2 border-[#00C2A8] text-[#00C2A8] bg-teal-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Hospital Profile
            </button>
            <button
              onClick={() => setActiveTab('beds')}
              className={`flex-1 px-6 py-4 text-sm font-medium text-center ${
                activeTab === 'beds'
                  ? 'border-b-2 border-[#00C2A8] text-[#00C2A8] bg-teal-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Bed Management
            </button>
            <button
              onClick={() => setActiveTab('doctors')}
              className={`flex-1 px-6 py-4 text-sm font-medium text-center ${
                activeTab === 'doctors'
                  ? 'border-b-2 border-[#00C2A8] text-[#00C2A8] bg-teal-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Doctor Management
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 px-6 py-4 text-sm font-medium text-center ${
                activeTab === 'analytics'
                  ? 'border-b-2 border-[#00C2A8] text-[#00C2A8] bg-teal-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>

        {/* Hospital Profile Tab */}
        {activeTab === 'profile' && profile && (
          <HospitalProfileForm 
            initialData={profile} 
            onUpdate={handleProfileUpdate}
          />
        )}

        {/* Bed Management Tab */}
        {activeTab === 'beds' && profile && (
          <BedManagement 
            bedData={profile}
            onUpdate={handleBedUpdate}
          />
        )}

        {/* Doctor Management Tab */}
        {activeTab === 'doctors' && (
          <DoctorManagement onRefresh={fetchDashboardData} />
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && stats && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-6">Hospital Analytics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Beds */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
                <h3 className="text-sm font-medium text-blue-900 mb-2">Total Beds</h3>
                <p className="text-3xl font-bold text-blue-700">{stats.totalBeds || 0}</p>
              </div>

              {/* Available Beds */}
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
                <h3 className="text-sm font-medium text-green-900 mb-2">Available Beds</h3>
                <p className="text-3xl font-bold text-green-700">{stats.availableBeds || 0}</p>
              </div>

              {/* Occupied Beds */}
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6 border border-yellow-200">
                <h3 className="text-sm font-medium text-yellow-900 mb-2">Occupied Beds</h3>
                <p className="text-3xl font-bold text-yellow-700">{stats.occupiedBeds || 0}</p>
              </div>

              {/* Occupancy Rate */}
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
                <h3 className="text-sm font-medium text-purple-900 mb-2">Occupancy Rate</h3>
                <p className="text-3xl font-bold text-purple-700">{stats.occupancyPercentage || 0}%</p>
              </div>

              {/* Doctor Count */}
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-6 border border-indigo-200">
                <h3 className="text-sm font-medium text-indigo-900 mb-2">Total Doctors</h3>
                <p className="text-3xl font-bold text-indigo-700">{stats.doctorCount || 0}</p>
              </div>

              {/* Emergency Beds */}
              {stats.bedBreakdown && (
                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 border border-red-200">
                  <h3 className="text-sm font-medium text-red-900 mb-2">ICU Beds</h3>
                  <p className="text-3xl font-bold text-red-700">{stats.bedBreakdown.icuBeds || 0}</p>
                </div>
              )}
            </div>

            {/* Bed Breakdown Details */}
            {stats.bedBreakdown && (
              <div className="mt-8 border-t pt-8">
                <h3 className="text-xl font-semibold mb-4">Bed Breakdown</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-700 mb-2">General Wards</h4>
                    <p className="text-2xl font-bold text-gray-800">{stats.bedBreakdown.generalWards || 0}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-700 mb-2">Private Wards</h4>
                    <p className="text-2xl font-bold text-gray-800">{stats.bedBreakdown.privateWards || 0}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-700 mb-2">ICU Available</h4>
                    <p className="text-2xl font-bold text-gray-800">{stats.bedBreakdown.icuAvailable || 0}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default HospitalDashboardPage;
