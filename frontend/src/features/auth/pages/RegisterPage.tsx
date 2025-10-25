// src/features/auth/pages/RegisterPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import MainLayout from '../../../layouts/MainLayout'; // Use MainLayout

const RegisterPage: React.FC = () => {
  return (
    <MainLayout>
       <div className="container mx-auto px-4 py-12 flex flex-col items-center">
          <RegisterForm />
           <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
             Already have an account?{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              Login here
            </Link>
          </p>
       </div>
    </MainLayout>
  );
};

export default RegisterPage;