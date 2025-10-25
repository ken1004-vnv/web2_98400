// src/features/admin/users/components/UserEditRoleModal.tsx
import React, { useState, useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import CheckboxGroup from '../../../../components/ui/CheckboxGroup'; // Reuse CheckboxGroup
import { userAdminService } from '../services/user.admin.service'; // User admin service
import { UserDto, UserRoleUpdateRequest, Role } from '../../../../types/user.types';
import { useAuth } from '../../../../contexts/AuthContext'; // To prevent editing self potentially

interface UserEditRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserDto | null; // User to edit
  onUserUpdated: (updatedUser: UserDto) => void; // Callback after successful update
}

// Define available roles for selection
const availableRoles = [
    { value: Role.USER, label: 'User (Customer)' },
    { value: Role.ADMIN, label: 'Administrator' },
];


const UserEditRoleModal: React.FC<UserEditRoleModalProps> = ({ isOpen, onClose, userData, onUserUpdated }) => {
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user: currentUser } = useAuth(); // Get current logged-in admin

  useEffect(() => {
    // Reset state if modal is closed or userData changes
    if (isOpen && userData) {
        setSelectedRoles(userData.roles || []); // Initialize with current roles
        setIsLoading(false);
        setError(null);
    } else if (!isOpen) {
         // Clear state when modal closes
        setSelectedRoles([]);
        setIsLoading(false);
        setError(null);
    }
  }, [isOpen, userData]);

   const handleRoleChange = (newRoles: string[]) => {
        setSelectedRoles(newRoles);
         if(error) setError(null); // Clear error on change
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
     event.preventDefault();
     if (!userData) return;

     // Basic Validation: Ensure at least one role is selected
     if (selectedRoles.length === 0) {
         setError('At least one role must be selected.');
         return;
     }

     // Optional: Prevent admin from removing their own Admin role if they are the last one
     const isEditingSelf = currentUser?.id === userData.id;
     const wasAdmin = userData.roles.includes(Role.ADMIN);
     const isRemovingOwnAdmin = isEditingSelf && wasAdmin && !selectedRoles.includes(Role.ADMIN);

     if (isRemovingOwnAdmin) {
         // You might want a more robust check here (e.g., check total admin count via API)
         // For simplicity, just show a warning/error for now.
          const confirmSelfDemote = window.confirm("Warning: You are about to remove your own Administrator role. You may lose access to admin functions. Are you sure?");
         if (!confirmSelfDemote) {
            return; // Stop submission
         }
         // If proceeding, consider implications carefully.
     }


    setIsLoading(true);
    setError(null);

    const updateRequest: UserRoleUpdateRequest = { roles: selectedRoles };

    try {
      const updatedUser = await userAdminService.updateUserRole(userData.id, updateRequest);
      onUserUpdated(updatedUser); // Pass the updated user back
      onClose(); // Close modal on success
    } catch (err: any) {
        console.error("Update user role error:", err);
        setError(err?.message || 'Failed to update user roles. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!userData) return null; // Don't render modal content if no user data

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Roles: ${userData.username}`}>
       <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                {error}
            </div>
           )}

            <CheckboxGroup
                label="Assign Roles"
                options={availableRoles}
                selectedValues={selectedRoles}
                onChange={handleRoleChange}
                disabled={isLoading}
                groupClassName="mb-6"
            />

            <div className="flex justify-end space-x-3 mt-6">
                <Button
                type="button" // Important
                variant="secondary"
                onClick={onClose}
                disabled={isLoading}
                >
                Cancel
                </Button>
                <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                disabled={isLoading}
                >
                {isLoading ? 'Saving Roles...' : 'Save Roles'}
                </Button>
            </div>
       </form>
    </Modal>
  ); 
};

export default UserEditRoleModal;