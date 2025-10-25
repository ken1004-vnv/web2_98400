// src/features/admin/pages/AdminDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout';
import Card from '../../../components/ui/Card';
import { UsersIcon, TableCellsIcon } from '@heroicons/react/24/outline'; // Example icons
import { userAdminService } from '../users/services/user.admin.service';
import { cafeTableAdminService } from '../cafeTables/services/cafeTable.admin.service';

const AdminDashboardPage: React.FC = () => {
  // In a real app, you might fetch dashboard stats here (e.g., user count, booked tables)

  const [userCount, setUserCount] = useState<number | null>(null);
  const [tableCount, setTableCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserCount = async () => {
      try {
        const users = await userAdminService.getAllUsers();
        const tables = await cafeTableAdminService.getAllTablesForAdmin();
        setUserCount(users.length);
        setTableCount(tables.length);
      } catch (error) {
        console.error("Failed to fetch user count", error);
        setUserCount(null);
        setTableCount(null);
      }
    };
    fetchUserCount();
  }, []);
  
  return (
    <AdminLayout title="Admin Dashboard">
      <p className="mb-6 text-gray-600 dark:text-gray-400">
        Welcome to the admin area. Manage users and cafe tables from here.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Link to User Management */}
        <Link to="/admin/users">
            <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                <div className="flex items-center">
                    <UsersIcon className="h-10 w-10 text-indigo-500 dark:text-indigo-400 mr-4"/>
                    <div>
                        <h2 className="text-xl font-semibold">Manage Users</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">View, create, edit roles, and delete users.</p>
                        <h1 className='pt-2'><b>Total Users:</b> {userCount !== null ? userCount : 0}</h1>
                    </div>
                </div>
            </Card>
        </Link>

        {/* Link to Table Management */}
         <Link to="/admin/cafe-tables">
            <Card className="hover:shadow-lg transition-shadow duration-200 cursor-pointer">
                 <div className="flex items-center">
                     <TableCellsIcon className="h-10 w-10 text-teal-500 dark:text-teal-400 mr-4"/>
                     <div>
                        <h2 className="text-xl font-semibold">Manage Cafe Tables</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Add, edit, delete tables, and manage bookings.</p>
                        <h1 className='pt-2'><b>Total Tables:</b> {tableCount !== null ? tableCount : 0}</h1>
                     </div>
                 </div>
            </Card>
         </Link>

         {/* Add more dashboard cards/widgets as needed */}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;