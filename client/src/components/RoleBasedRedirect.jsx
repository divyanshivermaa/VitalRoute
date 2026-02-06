import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const RoleBasedRedirect = () => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        // Optionally show a loading indicator
        return null;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role === 'hospital') {
        return <Navigate to="/hospital/dashboard" replace />;
    }

    // Default to regular user dashboard
    return <Navigate to="/dashboard" replace />;
};

export default RoleBasedRedirect;
