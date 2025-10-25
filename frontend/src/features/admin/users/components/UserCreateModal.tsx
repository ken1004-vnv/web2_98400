// src/features/admin/users/components/UserCreateModal.tsx
import React, { useState, useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';
import UserForm from './UserForm'; // Import UserForm
import { userAdminService } from '../services/user.admin.service';
import { UserDto, UserCreateRequest } from '../../../../types/user.types';
import { ValidationErrorResponse } from '../../../../types/api.types';

interface UserCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserAdded: (newUser: UserDto) => void;
}

const UserCreateModal: React.FC<UserCreateModalProps> = ({ isOpen, onClose, onUserAdded }) => {
  const [isLoading, setIsLoading] = useState(false);
   // Error state can hold string or validation object
   const [error, setError] = useState<string | ValidationErrorResponse | null>(null);

  // Reset state when modal closes/opens
  useEffect(() => {
    if (!isOpen) {
      setIsLoading(false);
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (data: UserCreateRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const newUser = await userAdminService.createUser(data);
      onUserAdded(newUser); // Pass the new user back to the list component
      onClose(); // Close modal on success
    } catch (err: any) {
      console.error("Create user error:", err);
       setError(err || 'Failed to create user. Please check the details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New User">
      <UserForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        isLoading={isLoading}
        error={error}
      />
    </Modal>
  );
};

export default UserCreateModal;