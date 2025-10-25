// src/features/users/services/user.service.ts
import apiClient from '../../../lib/axios';
import { UserDto } from '../../../types/user.types';

// Define type for user update data (subset of UserDto, excluding id, roles, etc.)
export interface UserProfileUpdateRequest {
    username: string;
    email: string;
}


// Get current user's details
const getCurrentUserProfile = async (): Promise<UserDto> => {
    try {
        // GET /api/users/me (Assume this endpoint exists)
        const response = await apiClient.get<UserDto>('/users/me');
        return response.data;
    } catch (error: any) {
        console.error('Get Current User Profile API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to fetch your profile information.');
    }
};

// Update current user's profile
const updateCurrentUserProfile = async (profileData: UserProfileUpdateRequest): Promise<UserDto> => {
    try {
        // PUT /api/users/me (Assume this endpoint exists)
        const response = await apiClient.put<UserDto>('/users/me', profileData);
        return response.data; // Returns the updated UserDto
    } catch (error: any) {
        console.error('Update Current User Profile API error:', error.response?.data || error.message);
        // Handle validation errors (e.g., username/email already exists)
        throw error.response?.data || new Error('Failed to update your profile.');
    }
};

export const userService = {
    getCurrentUserProfile,
    updateCurrentUserProfile,
};