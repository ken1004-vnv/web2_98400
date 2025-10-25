// src/features/admin/users/pages/UserListPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../../../layouts/AdminLayout';
import Button from '../../../../components/ui/Button';
import UserTable from '../components/UserTable'; // Import UserTable
import UserCreateModal from '../components/UserCreateModal'; // Import Create modal
import UserEditRoleModal from '../components/UserEditRoleModal'; // Import Edit modal
import { userAdminService } from '../services/user.admin.service'; // User admin service
import { UserDto } from '../../../../types/user.types';
import { PlusIcon } from '@heroicons/react/24/solid';

const UserListPage: React.FC = () => {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditRolesModalOpen, setIsEditRolesModalOpen] = useState(false);
  const [userToEditRoles, setUserToEditRoles] = useState<UserDto | null>(null);

  const loadUsers = useCallback(async () => { 
    setIsLoading(true);
    setError(null);
    try {
      const fetchedUsers = await userAdminService.getAllUsers();
      setUsers(fetchedUsers);
    } catch (err: any) {
      console.error("Failed to load users:", err);
      setError(err?.message || 'Could not fetch users. Please try again.');
      setUsers([]); // Ensure user list is empty on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // --- Modal Handling ---
  const openCreateModal = () => setIsCreateModalOpen(true);
  const closeCreateModal = () => setIsCreateModalOpen(false);

  const openEditRolesModal = (user: UserDto) => {
    setUserToEditRoles(user);
    setIsEditRolesModalOpen(true);
  };
  const closeEditRolesModal = () => {
    setUserToEditRoles(null);
    setIsEditRolesModalOpen(false);
  };

  // --- Callbacks for Modals/List ---
  const handleUserAdded = (newUser: UserDto) => {
    // Add to list and sort (optional)
    setUsers(currentUsers => [...currentUsers, newUser].sort((a, b) => a.id - b.id));
     // Optionally show success message
  };

  const handleUserUpdated = (updatedUser: UserDto) => {
    setUsers(currentUsers =>
      currentUsers.map(u => u.id === updatedUser.id ? updatedUser : u)
    );
     // Optionally show success message
  };

   // Handle errors bubbled up from list/confirm modals
   const handleListError = (errorMessage: string) => {
       setError(errorMessage);
   };

  return (
    <AdminLayout title="Manage Users">
      <div className="mb-6 flex justify-end">
        <Button variant="primary" onClick={openCreateModal}>
            <PlusIcon className="h-5 w-5 mr-2" />
           Create New User
        </Button>
      </div>

      {/* Display errors from fetch or confirmations */}
      {error && !isLoading && (
            <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded text-center">
                {error}
                 <button onClick={loadUsers} className='ml-4 text-sm underline'>Retry</button>
            </div>
       )}

      <UserTable
        users={users}
        isLoading={isLoading && users.length === 0} // Show loading only on initial load
        error={error} // Pass fetch error state
        reloadUsers={loadUsers} // Pass reload function
        onEditRoles={openEditRolesModal} // Pass function to open edit roles modal
        onError={handleListError} // Pass error handler
      />

      {/* Modals */}
      <UserCreateModal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onUserAdded={handleUserAdded}
      />

      {isEditRolesModalOpen && userToEditRoles && (
         <UserEditRoleModal
            isOpen={isEditRolesModalOpen}
            onClose={closeEditRolesModal}
            userData={userToEditRoles}
            onUserUpdated={handleUserUpdated}
         />
      )}

    </AdminLayout>
  );
};

export default UserListPage;