// src/pages/ProfilePage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import MainLayout from '../layouts/MainLayout';
import ProfileView from '../components/profile/ProfileView';
import ProfileEditForm from '../components/profile/ProfileEditForm';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import { userService, UserProfileUpdateRequest } from '../features/users/services/user.service'; // Import service
import { useAuth } from '../contexts/AuthContext'; // To get/update user in context
import { UserDto } from '../types/user.types';
import { ValidationErrorResponse } from '../types/api.types';
import { PencilIcon, XMarkIcon } from '@heroicons/react/24/solid'; // Icons

const ProfilePage: React.FC = () => {
    const { user: authUser, updateAuthUser } = useAuth();
    const [profileData, setProfileData] = useState<UserDto | null>(authUser); // Initialize with context data
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(!authUser); // Start loading if no authUser initially
    const [isSaving, setIsSaving] = useState(false); // Loading state for save operation
    const [error, setError] = useState<string | ValidationErrorResponse | null>(null);

    // Fetch profile data if not available in context or for refresh
    const loadProfile = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await userService.getCurrentUserProfile();
            setProfileData(data);
            // Ensure context is also up-to-date (optional, depends if context might be stale)
             if (!authUser || authUser.id !== data.id) {
                updateAuthUser(data);
             }
        } catch (err: any) {
            console.error("Failed to load profile:", err);
            setError(err?.message || 'Could not load your profile information.');
            setProfileData(null); // Clear data on error
        } finally {
            setIsLoading(false);
        }
    }, [authUser, updateAuthUser]); // Add dependencies

    useEffect(() => {
        // Load profile if not initially set from context, or maybe always load for fresh data
         if(!profileData) {
            loadProfile();
         } else {
             setIsLoading(false); // Already have data from context
         }
    }, [loadProfile, profileData]);


    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        setError(null); // Clear errors when toggling mode
    };

    const handleProfileUpdate = async (updateData: UserProfileUpdateRequest) => {
        setIsSaving(true);
        setError(null);
        try {
            const updatedUser = await userService.updateCurrentUserProfile(updateData);
            setProfileData(updatedUser); // Update local page state
            updateAuthUser(updatedUser); // Update global auth context state & localStorage
            setIsEditing(false); // Exit edit mode on success
             // Optionally show success message
            console.log("Profile updated successfully");
        } catch (err: any) {
            console.error("Profile update failed:", err);
            setError(err || 'Failed to update profile. Please check your input.');
             // Error will be passed down to the form
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
             <MainLayout>
                <div className="flex justify-center items-center py-20">
                    <LoadingSpinner size="lg" />
                </div>
             </MainLayout>
        );
    }

     if (error && !profileData) { // Show fetch error only if profile couldn't load
        return (
             <MainLayout>
                <div className="text-center py-10 px-4 text-red-600 dark:text-red-400">
                     Error: {typeof error === 'string' ? error : 'Could not load profile.'}
                     <button onClick={loadProfile} className='ml-4 text-sm underline'>Retry</button>
                </div>
             </MainLayout>
        );
     }

    if (!profileData) {
         return <MainLayout><p>Could not load profile.</p></MainLayout>; // Should be caught by error state mostly
    }


    return (
        <MainLayout>
            <div className='flex justify-between items-center mb-6'>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
                   {isEditing ? 'Edit Profile' : 'My Profile'}
                </h1>
                <Button
                    variant='secondary'
                    onClick={handleEditToggle}
                    size='sm'
                    disabled={isSaving} // Disable toggle while saving
                >
                    {isEditing ? (
                         <><XMarkIcon className="h-5 w-5 mr-1" /> Cancel</>
                    ) : (
                         <><PencilIcon className="h-4 w-4 mr-1" /> Edit Profile</>
                    )}
                </Button>
            </div>


            {isEditing ? (
                <ProfileEditForm
                    initialData={profileData}
                    onSubmit={handleProfileUpdate}
                    onCancel={handleEditToggle}
                    isLoading={isSaving}
                    error={error}
                />
            ) : (
                <ProfileView user={profileData} />
            )}
        </MainLayout>
    );
};

export default ProfilePage;