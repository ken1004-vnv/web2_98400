// src/components/admin/AdminSidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom'; // Sử dụng NavLink để có trạng thái active
import { HomeIcon, UsersIcon, TableCellsIcon } from '@heroicons/react/24/outline';

const AdminSidebar: React.FC = () => {

  // Hàm để tạo className động cho NavLink
  const getNavLinkClass = ({ isActive }: { isActive: boolean }): string => {
    const baseClasses = "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ease-in-out";
    const activeClasses = "bg-gray-700 text-white";
    const inactiveClasses = "text-gray-300 hover:bg-gray-700 hover:text-white";
    return `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
  };

  return (
    <aside className="w-60 flex-shrink-0 bg-gray-800 text-gray-100 p-4 h-screen sticky top-0"> {/* Sidebar cố định */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">Admin Panel</h2>
      </div>
      <nav className="space-y-2">
        <NavLink to="/admin/dashboard" className={getNavLinkClass}>
          <HomeIcon className="h-5 w-5 mr-3" />
          Dashboard
        </NavLink>
        <NavLink to="/admin/cafe-tables" className={getNavLinkClass}>
           <TableCellsIcon className="h-5 w-5 mr-3" />
          Manage Tables
        </NavLink>
        <NavLink to="/admin/users" className={getNavLinkClass}>
           <UsersIcon className="h-5 w-5 mr-3" />
          Manage Users
        </NavLink>
        {/* Thêm các link admin khác nếu cần */}
      </nav>
       {/* Optional: Add a link back to the main site */}
       <div className="mt-auto pt-4 border-t border-gray-700">
            <NavLink
                to="/"
                className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-400 hover:bg-gray-700 hover:text-white transition-colors duration-150 ease-in-out"
            >
                Back to Main Site
            </NavLink>
       </div>
    </aside>
  );
};

export default AdminSidebar;