// src/features/admin/users/components/UserTable.tsx
import React, { useState } from 'react';
import { UserDto, Role } from '../../../../types/user.types';
import LoadingSpinner from '../../../../components/shared/LoadingSpinner';
import Button from '../../../../components/ui/Button';
import ConfirmModal from '../../../../components/shared/ConfirmModal';
import { userAdminService } from '../services/user.admin.service';
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../../../contexts/AuthContext'; // Import useAuth

interface UserTableProps {
    users: UserDto[];
    isLoading: boolean;
    error: string | null;
    reloadUsers: () => void; // Function to trigger reload from parent
    onError: (message: string) => void; // Pass errors up
    onEditRoles: (user: UserDto) => void; // Function to trigger edit roles modal in parent
}

const UserTable: React.FC<UserTableProps> = ({
    users,
    isLoading,
    error,
    reloadUsers,
    onError,
    onEditRoles
}) => {
    const [userToConfirmDelete, setUserToConfirmDelete] = useState<UserDto | null>(null);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const { user: currentUser } = useAuth(); // Get the currently logged-in user

    const openDeleteConfirm = (user: UserDto) => {
        if (user.id === currentUser?.id) {
             onError("You cannot delete your own account.");
             return;
        }
        setUserToConfirmDelete(user);
        onError(''); // Clear previous errors
    };

    const closeDeleteConfirm = () => {
        setUserToConfirmDelete(null);
        setIsConfirmingDelete(false);
    };

    const handleDeleteConfirm = async () => {
        if (!userToConfirmDelete) return;

        setIsConfirmingDelete(true);
        try {
            await userAdminService.deleteUser(userToConfirmDelete.id);
            reloadUsers(); // Reload list on success
            closeDeleteConfirm();
             // Optionally show success message
             console.log(`User "${userToConfirmDelete.username}" deleted successfully.`);
        } catch (err: any) {
            console.error("Delete User Error:", err);
             // Display specific backend message if available (e.g., user has bookings)
            onError(err?.message || `Failed to delete user "${userToConfirmDelete.username}".`);
             setIsConfirmingDelete(false); // Keep modal open on error
        }
    };

    if (isLoading && users.length === 0) {
        return (
            <div className="flex justify-center items-center py-10">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!isLoading && error && users.length === 0) {
        return (
            <div className="text-center py-10 px-4 text-red-600 dark:text-red-400">
                Error loading users: {error}
            </div>
        );
    }

     if (!isLoading && users.length === 0) {
         return <p className="text-center text-gray-500 dark:text-gray-400 py-10">No users found.</p>;
    }


    return (
        <>
            <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 sm:pl-6">ID</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Username</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Email</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Roles</th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-right text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-gray-100 sm:pl-6">{user.id}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600 dark:text-gray-300"><b>{user.username}</b></td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{user.email}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                     {user.roles?.map(role => (
                                        <span key={role} className={`mr-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                             role === Role.ADMIN
                                             ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                             : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                         }`}>
                                             {role.replace('ROLE_', '')} {/* Optionally shorten display */}
                                        </span>
                                     )) || 'No Roles'}
                                </td>
                                <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                    <div className="flex justify-end space-x-2">
                                        {/* Edit Roles Button */}
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => onEditRoles(user)}
                                            title="Edit User Roles"
                                             className="p-1"
                                            // Optionally disable editing self, although the modal has safeguards
                                             disabled={user.id === currentUser?.id}
                                        >
                                            <PencilSquareIcon className={`h-4 w-4 ${user.id === currentUser?.id ? 'text-gray-400 dark:text-gray-600' : '' }`} />
                                        </Button>

                                        {/* Delete User Button */}
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => openDeleteConfirm(user)}
                                            title="Delete User"
                                            // Disable deleting self
                                            disabled={user.id === currentUser?.id}
                                             className={`p-1 ${user.id === currentUser?.id ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'}`}
                                        >
                                             <TrashIcon className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Delete Confirmation Modal */}
            {userToConfirmDelete && (
                 <ConfirmModal
                    isOpen={!!userToConfirmDelete}
                    onClose={closeDeleteConfirm}
                    onConfirm={handleDeleteConfirm}
                    title="Delete User?"
                    message={`Are you sure you want to delete user "${userToConfirmDelete.username}" (ID: ${userToConfirmDelete.id})? This action cannot be undone. Note: User cannot be deleted if they have active table bookings.`}
                    confirmText="Delete User"
                    isLoading={isConfirmingDelete}
                    variant="danger"
                 />
            )}
        </>
    );
};

export default UserTable;