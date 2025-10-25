// src/components/shared/Header.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Role } from '../../types/user.types';
import { UserCircleIcon, BookmarkIcon } from '@heroicons/react/24/outline';

const Header: React.FC = () => {
  const { user, logout, isAuthenticated, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* 🌟 Thanh chuyển động trên cùng */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-2 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap text-center font-semibold text-sm">
          ✨ Hân hạnh quý khách đã ghé thăm KATINAT Coffee ✨ Cảm ơn quý khách ạ ☕
        </div>
      </div>

      <header className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b border-gray-100 dark:border-gray-700">
        <nav className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 text-transparent bg-clip-text">
                KATINAT Coffee
              </span>
            </Link>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/cafe-tables" className="nav-link">View Tables</Link>

              {isAuthenticated() && (
                <>
                  <Link to="/my-bookings" className="nav-link inline-flex items-center" title="My Bookings">
                    <BookmarkIcon className="h-5 w-5 mr-2" /> My Bookings
                  </Link>
                  <Link to="/profile" className="nav-link inline-flex items-center" title="My Profile">
                    <UserCircleIcon className="h-5 w-5 mr-2" /> Profile
                  </Link>
                </>
              )}

              {hasRole(Role.ADMIN) && (
                <Link
                  to="/admin/dashboard"
                  className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all duration-200 font-medium text-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Admin Dashboard
                </Link>
              )}

              <div className="flex items-center space-x-4">
                {isAuthenticated() ? (
                  <>
                    <span className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium">
                      {user?.username}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 transition-all duration-200 font-medium text-sm"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 transition-all duration-200 font-medium text-sm"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transition-all duration-200 font-medium text-sm"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        <style jsx>{`
          .nav-link {
            @apply text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400
            relative font-medium text-sm
            after:absolute after:left-0 after:bottom-0 after:h-0.5 
            after:w-full after:origin-left after:scale-x-0
            after:bg-indigo-600 dark:after:bg-indigo-400
            after:transition-transform after:duration-200
            hover:after:scale-x-100;
          }

          /* Hiệu ứng chuyển động của thanh chào mừng */
          @keyframes marquee {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
          .animate-marquee {
            display: inline-block;
            animation: marquee 10s linear infinite;
          }
        `}</style>
      </header>
    </>
  );
};

export default Header;
