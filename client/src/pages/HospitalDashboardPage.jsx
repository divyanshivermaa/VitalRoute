import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const HospitalDashboardPage = () => {
  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bedCount, setBedCount] = useState(0);
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialty: '',
    experienceYears: '',
    timings: '',
    isAcceptingPatients: true
  });
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch hospital profile using session-based auth
        const [profileRes, doctorsRes] = await Promise.all([
          axios.get('/api/hospital/profile'),
          axios.get('/api/hospital/doctors')
        ]);

        setHospital(profileRes.data);
        setBedCount(profileRes.data.icuBedsAvailable || 0);
        setDoctors(doctorsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (error.response?.status === 401) {
          navigate('/hospital/login');
          return;
        }
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout');
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/');
    }
  };

  const handleUpdateBeds = async () => {
    try {
      await axios.put('/api/hospital/beds', { bedCount });
      toast.success('Bed count updated successfully');
    } catch (error) {
      console.error('Error updating bed count:', error);
      toast.error('Failed to update bed count');
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/hospital/doctors', newDoctor);
      
      setDoctors([...doctors, response.data]);
      setNewDoctor({
        name: '',
        specialty: '',
        experienceYears: '',
        timings: '',
        isAcceptingPatients: true
      });
      
      toast.success('Doctor added successfully');
    } catch (error) {
      console.error('Error adding doctor:', error);
      toast.error('Failed to add doctor');
    }
  };

  const handleRemoveDoctor = async (doctorId) => {
    if (window.confirm('Are you sure you want to remove this doctor?')) {
      try {
        await axios.delete(`/api/hospital/doctors/${doctorId}`);
        
        setDoctors(doctors.filter(doctor => doctor._id !== doctorId));
        toast.success('Doctor removed successfully');
      } catch (error) {
        console.error('Error removing doctor:', error);
        toast.error('Failed to remove doctor');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00C2A8]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[#0A2540]">
            {hospital?.fullName || 'Hospital Dashboard'}
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              {hospital?.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0A2540] rounded-md hover:bg-opacity-90 focus:outline-none"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">
                Available ICU Beds
              </dt>
              <div className="mt-1 flex items-baseline">
                <div className="flex-1 flex items-baseline">
                  <span className="text-2xl font-semibold text-[#0A2540]">
                    {bedCount}
                  </span>
                  <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                    <span className="sr-only">
                      {bedCount > 0 ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
                <div className="flex">
                  <input
                    type="number"
                    min="0"
                    value={bedCount}
                    onChange={(e) => setBedCount(parseInt(e.target.value) || 0)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded-md text-sm"
                  />
                  <button
                    onClick={handleUpdateBeds}
                    className="ml-2 px-3 py-1 bg-[#00C2A8] text-white text-sm rounded-md hover:bg-opacity-90"
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">
                Total Doctors
              </dt>
              <dd className="mt-1 text-3xl font-semibold text-[#0A2540]">
                {doctors.length}
              </dd>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">
                Specialties
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {hospital?.specialties?.join(', ') || 'None'}
              </dd>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Doctor Form */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  Add New Doctor
                </h3>
              </div>
              <div className="px-4 py-5 sm:p-6">
                <form onSubmit={handleAddDoctor} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newDoctor.name}
                      onChange={(e) =>
                        setNewDoctor({ ...newDoctor, name: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Specialty
                    </label>
                    <input
                      type="text"
                      value={newDoctor.specialty}
                      onChange={(e) =>
                        setNewDoctor({ ...newDoctor, specialty: e.target.value })
                      }
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Experience (Years)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newDoctor.experienceYears}
                        onChange={(e) =>
                          setNewDoctor({
                            ...newDoctor,
                            experienceYears: e.target.value,
                          })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Timings
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Mon-Fri 9am-5pm"
                        value={newDoctor.timings}
                        onChange={(e) =>
                          setNewDoctor({ ...newDoctor, timings: e.target.value })
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#00C2A8] focus:ring focus:ring-[#00C2A8] focus:ring-opacity-50"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      id="accepting-patients"
                      type="checkbox"
                      checked={newDoctor.isAcceptingPatients}
                      onChange={(e) =>
                        setNewDoctor({
                          ...newDoctor,
                          isAcceptingPatients: e.target.checked,
                        })
                      }
                      className="h-4 w-4 text-[#00C2A8] focus:ring-[#00C2A8] border-gray-300 rounded"
                    />
                    <label
                      htmlFor="accepting-patients"
                      className="ml-2 block text-sm text-gray-700"
                    >
                      Accepting new patients
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00C2A8] hover:bg-[#00a893] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00C2A8]"
                    >
                      Add Doctor
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Doctors List */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  Doctors
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  List of doctors at your hospital
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Specialty
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Experience
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th scope="col" className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {doctors.length > 0 ? (
                      doctors.map((doctor) => (
                        <tr key={doctor._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {doctor.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {doctor.timings}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {doctor.specialty}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {doctor.experienceYears} years
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                doctor.isAcceptingPatients
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {doctor.isAcceptingPatients
                                ? 'Accepting Patients'
                                : 'Not Accepting'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleRemoveDoctor(doctor._id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center"
                        >
                          No doctors found. Add your first doctor using the form.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HospitalDashboardPage;
