// src/types/api.types.ts

// Matches the backend ApiResponse DTO
export interface ApiResponse {
    success: boolean;
    message: string;
  }
  
  export interface ValidationErrorResponse {
      [field: string]: string;
  }