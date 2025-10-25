// src/components/profile/ProfileEditForm.tsx
import React, { useState, useEffect } from 'react';
import { UserDto } from '../../types/user.types';
import { UserProfileUpdateRequest } from '../../features/users/services/user.service'; // Import update type
import Input from '../ui/Input';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { ValidationErrorResponse } from '../../types/api.types';

interface ProfileEditFormProps {
    initialData: UserDto;
    onSubmit: (data: UserProfileUpdateRequest) => Promise<void>;
    onCancel: () => void;
    isLoading: boolean;
    error?: string | ValidationErrorResponse | null;
}

type FormErrors = Partial<Record<keyof UserProfileUpdateRequest | 'general', string>>;

const ProfileEditForm: React.FC<ProfileEditFormProps> = ({
    initialData,
    onSubmit,
    onCancel,
    isLoading,
    error
}) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    useEffect(() => {
        setUsername(initialData.username);
        setEmail(initialData.email);
    }, [initialData]);

    // Update form errors based on the error prop
    useEffect(() => {
        if (error && typeof error === 'object') {
            setFormErrors(error as FormErrors);
        } else if (error && typeof error === 'string') {
            setFormErrors({ general: error });
        } else {
            setFormErrors({});
        }
    }, [error]);


    const validate = (): boolean => {
         const errors: FormErrors = {};
         let isValid = true;
         if (!username.trim()) {
            errors.username = 'Username is required.';
            isValid = false;
         }
         if (!email.trim()) {
            errors.email = 'Email is required.';
            isValid = false;
         } else if (!/\S+@\S+\.\S+/.test(email)) {
             errors.email = 'Please enter a valid email address.';
             isValid = false;
         }
         setFormErrors(errors);
         return isValid;
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validate()) return;

        const updatedData: UserProfileUpdateRequest = { username, email };
        onSubmit(updatedData);
    };

    return (
        <Card title="Edit Profile" className='max-w-lg mx-auto'>
            <form onSubmit={handleSubmit} noValidate>
                 {formErrors.general && (
                    <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                        {formErrors.general}
                    </div>
                 )}
                <Input
                    id="profileUsername"
                    label="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    error={formErrors.username}
                    required
                    disabled={isLoading}
                    className="mb-4"
                />
                <Input
                    id="profileEmail"
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={formErrors.email}
                    required
                    disabled={isLoading}
                    className="mb-6"
                />
                {/* Add password change fields here if implementing */}

                <div className="flex justify-end space-x-3">
                    <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" isLoading={isLoading} disabled={isLoading}>
                       {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </form>
        </Card>
    );
};

export default ProfileEditForm;