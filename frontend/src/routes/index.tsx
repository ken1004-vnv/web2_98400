// src/routes/index.tsx
import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import LoadingSpinner from '../components/shared/LoadingSpinner'; // Import spinner


// --- Eagerly load core pages ---
import HomePage from '../pages/HomePage';
import NotFoundPage from '../pages/NotFoundPage';


// --- Lazy load feature pages/components ---
// This helps with code splitting and initial load performance
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('../features/auth/pages/RegisterPage'));
const CafeTableListPage = lazy(() => import('../features/cafeTables/pages/CafeTableListPage'));
const AdminDashboardPage = lazy(() => import('../features/admin/pages/AdminDashboardPage'));
const AdminCafeTableManagementPage = lazy(() => import('../features/admin/cafeTables/pages/AdminCafeTableManagementPage'));
const UserListPage = lazy(() => import('../features/admin/users/pages/UserListPage'));

// --- Lazy Load User Pages ---
const MyBookingsPage = lazy(() => import('../pages/MyBookingsPage')); // <-- New Page
const ProfilePage = lazy(() => import('../pages/ProfilePage')); 

// Fallback UI for lazy loading
const SuspenseFallback = () => (
    <div className="flex justify-center items-center h-screen">
        <LoadingSpinner size="lg" />
    </div>
);

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<SuspenseFallback />}>
        <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/cafe-tables" element={<CafeTableListPage />} /> {/* Public view */}

            {/* Protected Routes (Require Login) */}
            <Route
                path="/my-bookings"
                element={
                    <ProtectedRoute>
                       <MyBookingsPage />
                    </ProtectedRoute>
                }
            />
             <Route
                path="/profile" 
                element={
                    <ProtectedRoute>
                       <ProfilePage />
                    </ProtectedRoute>
                }
            />
            {/* Admin Routes (Require Login + Admin Role) */}
            <Route
                path="/admin/dashboard"
                element={
                    <AdminRoute>
                        <AdminDashboardPage />
                    </AdminRoute>
                }
            />
            <Route
                path="/admin/cafe-tables"
                element={
                    <AdminRoute>
                        <AdminCafeTableManagementPage />
                    </AdminRoute>
                }
            />
             <Route
                path="/admin/users"
                element={
                    <AdminRoute>
                        <UserListPage />
                    </AdminRoute>
                }
            />
             {/* Add other admin routes here */}


            {/* Catch-all Not Found Route */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    </Suspense>
  );
};

export default AppRoutes;