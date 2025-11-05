import React from 'react';
import { Link } from 'react-router-dom';

const PortalSelectionPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A2540] via-[#1a3a5a] to-[#00C2A8] flex flex-col items-center justify-center p-4">
      <div className="text-center mb-16">
        <h1 className="text-6xl font-bold text-white mb-4">VitalRoute</h1>
        <p className="text-2xl text-gray-200">Welcome! Please select how you want to login</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* User Login Card */}
        <Link
          to="/login"
          className="bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-transparent hover:border-white transition-all duration-300 transform hover:scale-105 h-full flex flex-col"
        >
          <div className="bg-gradient-to-r from-[#0A2540] to-[#1a3a5a] p-8 text-white">
            <div className="flex items-center justify-center mb-4">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-center">User Login</h2>
          </div>
          <div className="p-8 flex-grow flex flex-col justify-center">
            <p className="text-gray-600 text-center text-lg mb-8">
              Access emergency services, ambulance routing, and symptom search
            </p>
            <div className="text-center">
              <button className="bg-[#0A2540] text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-opacity-90 transition-colors shadow-lg">
                Login as User
              </button>
            </div>
          </div>
        </Link>

        {/* Hospital Login Card */}
        <Link
          to="/hospital/login"
          className="bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-transparent hover:border-white transition-all duration-300 transform hover:scale-105 h-full flex flex-col"
        >
          <div className="bg-gradient-to-r from-[#00C2A8] to-[#00a893] p-8 text-white">
            <div className="flex items-center justify-center mb-4">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-center">Hospital Login</h2>
          </div>
          <div className="p-8 flex-grow flex flex-col justify-center">
            <p className="text-gray-600 text-center text-lg mb-8">
              Manage hospital beds, doctors, and real-time availability data
            </p>
            <div className="text-center">
              <button className="bg-[#00C2A8] text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-opacity-90 transition-colors shadow-lg">
                Login as Hospital
              </button>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default PortalSelectionPage;
