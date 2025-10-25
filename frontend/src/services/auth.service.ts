// src/features/auth/services/auth.service.ts
import apiClient from '../lib/axios'; // Our configured axios instance
import {
    LoginRequest,
    RegisterRequest,
    JwtResponse,
    UserDto
} from '../types/user.types'; // Import needed types
import { ApiResponse, ValidationErrorResponse } from '../types/api.types'; // Import API response types

// Login User
const login = async (credentials: LoginRequest): Promise<JwtResponse> => {
    try {
        const response = await apiClient.post<JwtResponse>('/auth/login', credentials);
        return response.data;
    } catch (error: any) {
        console.error('Login API error:', error.response?.data || error.message);
        // Re-throw the error enriched with response data if possible
        throw error.response?.data || new Error('An unknown error occurred during login.');
    }
};

// Register User
const register = async (userData: RegisterRequest): Promise<UserDto> => {
    // Axios automatically checks for 2xx status. For 201, it's success.
    // For errors (like 400 Bad Request), it throws.
    try {
        const response = await apiClient.post<UserDto>('/auth/register', userData);
        return response.data; // Contains UserDto on success (201 Created)
    } catch (error: any) {
        console.error('Register API error:', error.response?.data || error.message);

        // Check if it's a validation error (usually 400 Bad Request)
        if (error.response && error.response.status === 400) {
            // Backend might return specific validation messages or a generic BadRequestException message
            const errorData: ApiResponse | ValidationErrorResponse = error.response.data;
            // Re-throw the specific error structure or message
            throw errorData;
        }
        // Re-throw a generic error if it's not a handled type
        throw new Error('An unknown error occurred during registration.');
    }
};

export const authService = {
    login,
    register,
};