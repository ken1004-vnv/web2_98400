// src/types/user.types.ts

// Matches backend RoleName enum (useful for checking roles)
export enum Role {
    USER = 'ROLE_USER',
    ADMIN = 'ROLE_ADMIN',
}

// Matches backend UserDto response
export interface UserDto {
    id: number; // Use number for Long in JS/TS
    username: string;
    email: string;
    roles: Role[]; // Use the Role enum
}

// Matches backend JwtResponse
export interface JwtResponse {
    token: string;
    type: string; // Usually "Bearer"
    id: number;
    username: string;
    email: string;
    roles: Role[];
}

// Type for the user object stored in AuthContext
export interface AuthUser extends UserDto {
}

// Matches backend LoginRequest
export interface LoginRequest {
    username: string;
    password?: string; // Password optional during type definition, but required at runtime
}

// Matches backend RegisterRequest
export interface RegisterRequest {
    username: string;
    email: string;
    password?: string; // Password optional during type definition, but required at runtime
}

// Matches backend UserCreateRequest (Admin)
export interface UserCreateRequest extends RegisterRequest {
   roles?: string[]; // Allow admin to set roles (optional)
}

// Matches backend UserRoleUpdateRequest (Admin)
export interface UserRoleUpdateRequest {
    roles: string[]; // Array of role names (e.g., ["ROLE_USER", "ROLE_ADMIN"])
}