// src/features/cafeTables/pages/CafeTableListPage.tsx
import React from 'react';
import MainLayout from '../../../layouts/MainLayout';
import CafeTableList from '../components/CafeTableList'; // Import the list component

const CafeTableListPage: React.FC = () => {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">
        Available Cafe Tables
      </h1>
      <p className="mb-6 text-gray-600 dark:text-gray-400">
        View table details and book your spot. Log in to manage your bookings.
      </p>
      <CafeTableList />
    </MainLayout>
  );
};

export default CafeTableListPage;