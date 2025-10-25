// src/features/admin/users/services/user.admin.service.ts
import apiClient from '../../../../lib/axios';
import {
    UserDto,
    UserCreateRequest,
    UserRoleUpdateRequest
} from '../../../../types/user.types';
import { ApiResponse } from '../../../../types/api.types';

// Admin: Get all users
const getAllUsers = async (): Promise<UserDto[]> => {
    try {
        const response = await apiClient.get<UserDto[]>('/admin/users'); // GET /api/admin/users
        return response.data;
    } catch (error: any) {
        console.error('Get All Users API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to fetch users.');
    }
};

// Admin: Get user details by ID
const getUserById = async (id: number): Promise<UserDto> => {
    try {
        const response = await apiClient.get<UserDto>(`/admin/users/${id}`); // GET /api/admin/users/{id}
        return response.data;
    } catch (error: any) {
        console.error(`Get User By ID (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to fetch user ${id}.`);
    }
};

// Admin: Create a new user
const createUser = async (userData: UserCreateRequest): Promise<UserDto> => {
    try {
        // POST /api/admin/users
        const response = await apiClient.post<UserDto>('/admin/users', userData);
        return response.data; // Returns UserDto (201 Created)
    } catch (error: any) {
        console.error('Create User API error:', error.response?.data || error.message);
        // Handle validation errors (e.g., username/email exists)
        throw error.response?.data || new Error('Failed to create user.');
    }
};

// Admin: Update user roles
const updateUserRole = async (id: number, roleData: UserRoleUpdateRequest): Promise<UserDto> => {
    try {
        // PUT /api/admin/users/{id}/role
        const response = await apiClient.put<UserDto>(`/admin/users/${id}/role`, roleData);
        return response.data;
    } catch (error: any) {
        console.error(`Update User Role (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to update roles for user ${id}.`);
    }
};

// Admin: Delete a user
const deleteUser = async (id: number): Promise<ApiResponse | void> => {
    try {
        // DELETE /api/admin/users/{id}
        const response = await apiClient.delete(`/admin/users/${id}`);
         // Handle both 200 OK with ApiResponse and 204 No Content
         if (response.status === 204) {
            return; // No content to return
        }
        return response.data as ApiResponse;
    } catch (error: any) {
        console.error(`Delete User (${id}) API error:`, error.response?.data || error.message);
        // Handle errors like user has bookings
        throw error.response?.data || new Error(`Failed to delete user ${id}.`);
    }
};


export const userAdminService = {
    getAllUsers,
    getUserById,
    createUser,
    updateUserRole,
    deleteUser,
};