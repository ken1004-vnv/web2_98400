// src/features/auth/pages/LoginPage.tsx
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom'; // useSearchParams to check for flags
import LoginForm from '../components/LoginForm';
import MainLayout from '../../../layouts/MainLayout'; // Use MainLayout for consistency

const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const registered = searchParams.get('registered') === 'true'; // Check if registration was successful
  const sessionExpired = searchParams.get('sessionExpired') === 'true'; // Check if session expired

  return (
    <MainLayout>
       <div className="container mx-auto px-4 py-12 flex flex-col items-center">
          {registered && (
            <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-200 rounded text-center max-w-md w-full">
              Registration successful! Please log in.
            </div>
          )}
           {sessionExpired && (
            <div className="mb-6 p-4 bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 text-yellow-700 dark:text-yellow-200 rounded text-center max-w-md w-full">
               Your session has expired. Please log in again.
            </div>
          )}
          <LoginForm />
          <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
             Don't have an account?{' '}
            <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              Register here
            </Link>
          </p>
      </div>
    </MainLayout>
  );
};

export default LoginPage;