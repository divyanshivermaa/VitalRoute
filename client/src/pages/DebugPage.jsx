import React from 'react';
import { useAuth } from '../hooks/useAuth';

const DebugPage = () => {
  const { user, isAuthenticated, loading } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-8">
        <h1 className="text-2xl font-bold mb-6">Debug - Auth State</h1>
        
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded">
            <h2 className="font-semibold text-blue-900">Loading State</h2>
            <pre className="mt-2 text-sm text-blue-800 bg-white p-2 rounded overflow-auto">
              {JSON.stringify({ loading }, null, 2)}
            </pre>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <h2 className="font-semibold text-green-900">Is Authenticated</h2>
            <pre className="mt-2 text-sm text-green-800 bg-white p-2 rounded overflow-auto">
              {JSON.stringify({ isAuthenticated }, null, 2)}
            </pre>
          </div>

          <div className="p-4 bg-purple-50 border border-purple-200 rounded">
            <h2 className="font-semibold text-purple-900">Current User</h2>
            <pre className="mt-2 text-sm text-purple-800 bg-white p-2 rounded overflow-auto">
              {JSON.stringify(user, null, 2)}
            </pre>
          </div>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
            <h2 className="font-semibold text-yellow-900">LocalStorage - user</h2>
            <pre className="mt-2 text-sm text-yellow-800 bg-white p-2 rounded overflow-auto">
              {JSON.stringify(JSON.parse(localStorage.getItem('user') || 'null'), null, 2)}
            </pre>
          </div>

          <div className="p-4 bg-red-50 border border-red-200 rounded">
            <h2 className="font-semibold text-red-900">LocalStorage - token</h2>
            <pre className="mt-2 text-sm text-red-800 bg-white p-2 rounded overflow-auto">
              {localStorage.getItem('token') ? 'Token exists' : 'No token'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugPage;
