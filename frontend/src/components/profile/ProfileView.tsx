// src/components/profile/ProfileView.tsx
import React from 'react';
import { UserDto } from '../../types/user.types';
import Card from '../ui/Card'; // Reuse Card

interface ProfileViewProps {
    user: UserDto | null;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user }) => {
    if (!user) {
        return <p>Loading profile...</p>; // Or a spinner
    }

    return (
        <Card title="My Profile" className='max-w-lg mx-auto'>
            <div className="space-y-3">
                <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Username:</span>
                    <p className="text-gray-800 dark:text-gray-100">{user.username}</p>
                </div>
                 <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Email:</span>
                    <p className="text-gray-800 dark:text-gray-100">{user.email}</p>
                </div>
                 <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Roles:</span>
                    <p className="text-gray-800 dark:text-gray-100">
                         {user.roles?.join(', ').replace(/ROLE_/g, '') || 'N/A'}
                    </p>
                </div>
                {/* Add other fields if available */}
            </div>
        </Card>
    );
};

export default ProfileView;