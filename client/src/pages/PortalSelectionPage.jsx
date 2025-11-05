import React from 'react';
import { Link } from 'react-router-dom';

const PortalSelectionPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-[#0A2540] mb-2">VitalRoute</h1>
        <p className="text-xl text-gray-600">Select Your Portal</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Public Dispatch Card */}
        <Link
          to="/dispatch"
          className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-transparent hover:border-[#0A2540] transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col"
        >
          <div className="bg-[#0A2540] p-4 text-white">
            <h2 className="text-2xl font-semibold">Emergency Dispatch</h2>
          </div>
          <div className="p-6 flex-grow flex flex-col">
            <p className="text-gray-600 mb-6">
              Access AI-optimized ambulance routing and NLP symptom search.
            </p>
            <div className="mt-auto">
              <button className="bg-[#0A2540] text-white px-6 py-2 rounded-lg hover:bg-opacity-90 transition-colors">
                Enter Dispatch Portal
              </button>
            </div>
          </div>
        </Link>

        {/* Hospital Admin Card */}
        <Link
          to="/hospital/login"
          className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-transparent hover:border-[#00C2A8] transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col"
        >
          <div className="bg-[#00C2A8] p-4 text-white">
            <h2 className="text-2xl font-semibold">Hospital Administration</h2>
          </div>
          <div className="p-6 flex-grow flex flex-col">
            <p className="text-gray-600 mb-6">
              Log in to manage bed availability, doctor rosters, and live data.
            </p>
            <div className="mt-auto">
              <button className="bg-[#00C2A8] text-white px-6 py-2 rounded-lg hover:bg-opacity-90 transition-colors">
                Hospital Login
              </button>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default PortalSelectionPage;
