// src/layouts/MainLayout.tsx
import React, { ReactNode } from 'react';
import Header from '../components/shared/Header'; // Create Header next
import Footer from '../components/shared/Footer'; // Create Footer next

interface MainLayoutProps {
  children: ReactNode; // To render the page content
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        {/* Page content goes here */}
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;