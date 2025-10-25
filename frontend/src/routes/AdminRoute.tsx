// src/routes/AdminRoute.tsx
import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types/user.types'; // Import Role enum
import LoadingSpinner from '../components/shared/LoadingSpinner'; // Reuse loading spinner

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, hasRole, isLoading } = useAuth();
  const location = useLocation();

   if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <LoadingSpinner />
            </div>
        );
    }

  if (!isAuthenticated()) {
    // Not logged in, redirect to login
    console.log('AdminRoute: Not authenticated, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasRole(Role.ADMIN)) {
    // Logged in, but not an admin, redirect to home or an unauthorized page
    console.log('AdminRoute: Not an admin, redirecting to home');
    // You could redirect to a specific "Unauthorized" page if you create one
    return <Navigate to="/" replace />;
  }

  // User is authenticated and has the ADMIN role
  return <>{children}</>;
};

export default AdminRoute;