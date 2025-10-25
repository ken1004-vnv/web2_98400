// src/features/admin/users/components/UserForm.tsx
import React, { useState, useEffect } from 'react';
import { UserCreateRequest, Role } from '../../../../types/user.types';
import Input from '../../../../components/ui/Input';
import Button from '../../../../components/ui/Button';
import CheckboxGroup from '../../../../components/ui/CheckboxGroup'; // Import CheckboxGroup
import { ValidationErrorResponse } from '../../../../types/api.types';

interface UserFormProps {
  onSubmit: (data: UserCreateRequest) => Promise<void>; // Async submit handler
  onCancel: () => void;
  isLoading: boolean;
  error?: string | ValidationErrorResponse | null; // Can be string or validation object
}

type FormErrors = Partial<Record<keyof UserCreateRequest | 'general' | 'roles', string>>;

// Define available roles for selection
const availableRoles = [
    { value: Role.USER, label: 'User (Customer)' },
    { value: Role.ADMIN, label: 'Administrator' },
];


const UserForm: React.FC<UserFormProps> = ({
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [formData, setFormData] = useState<UserCreateRequest>({
    username: '',
    email: '',
    password: '',
    roles: [Role.USER], // Default to ROLE_USER
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});

   // Update form errors based on the error prop
   useEffect(() => {
        if (error && typeof error === 'object') {
            // Map validation errors (ValidationErrorResponse)
            setFormErrors(error as FormErrors);
        } else if (error && typeof error === 'string') {
            // Set general error
            setFormErrors({ general: error });
        } else {
            setFormErrors({}); // Clear errors if prop becomes null
        }
    }, [error]);


  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear the specific error for this field when user types
     if (formErrors[name as keyof UserCreateRequest]) {
        setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
     if (formErrors.general) {
        setFormErrors(prev => ({...prev, general: undefined}));
    }
  };

  const handleRoleChange = (selectedRoles: string[]) => {
     setFormData(prev => ({ ...prev, roles: selectedRoles }));
      if (formErrors.roles) {
        setFormErrors(prev => ({ ...prev, roles: undefined }));
    }
     if (formErrors.general) {
        setFormErrors(prev => ({...prev, general: undefined}));
    }
  };

   const validateForm = (): boolean => {
      const errors: FormErrors = {};
      let isValid = true;

      if (!formData.username.trim()) {
          errors.username = 'Username is required.';
          isValid = false;
      }
      if (!formData.email.trim()) {
            errors.email = 'Email is required.';
            isValid = false;
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) { // Basic email format check
           errors.email = 'Please enter a valid email address.';
           isValid = false;
      }
      if (!formData.password || formData.password.length < 6) {
           errors.password = 'Password must be at least 6 characters long.';
           isValid = false;
      }
       if (!formData.roles || formData.roles.length === 0) {
            errors.roles = 'At least one role must be selected.';
            isValid = false;
       }

      setFormErrors(errors); // Set frontend validation errors
      return isValid;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) {
        return;
    }
    // Call the async onSubmit passed from the modal
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
       {formErrors.general && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                {formErrors.general}
            </div>
        )}
        {/* Use name attribute matching the state keys */}
      <Input
        id="username"
        name="username"
        label="Username"
        type="text"
        value={formData.username}
        onChange={handleChange}
        error={formErrors.username}
        required
        disabled={isLoading}
        className="mb-4"
      />
      <Input
        id="email"
        name="email"
        label="Email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={formErrors.email}
        required
        disabled={isLoading}
        className="mb-4"
      />
      <Input
        id="password"
        name="password"
        label="Password"
        type="password"
        value={formData.password}
        onChange={handleChange}
        error={formErrors.password}
        required
        minLength={6}
        disabled={isLoading}
        className="mb-4"
      />

        {/* Role Selection */}
      <CheckboxGroup
            label="Roles"
            options={availableRoles}
            selectedValues={formData.roles || []}
            onChange={handleRoleChange}
            error={formErrors.roles}
            disabled={isLoading}
            groupClassName="mb-6" // More margin before buttons
        />


      <div className="flex justify-end space-x-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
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
          {isLoading ? 'Creating User...' : 'Create User'}
        </Button>
      </div>
    </form>
  );
};

export default UserForm;