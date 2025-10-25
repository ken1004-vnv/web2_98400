// src/features/cafeTables/services/cafeTable.service.ts
import apiClient from '../../../lib/axios';
import { CafeTableDto } from '../../../types/cafeTable.types'; // Import table type

// Fetch all cafe tables (Public/Authenticated)
const getAllTables = async (): Promise<CafeTableDto[]> => {
    try {
        const response = await apiClient.get<CafeTableDto[]>('/cafe-tables'); // GET /api/cafe-tables
        return response.data;
    } catch (error: any) {
        console.error('Get All Tables API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to fetch cafe tables.');
    }
};

// Fetch a single cafe table by ID (Public/Authenticated)
const getTableById = async (id: number): Promise<CafeTableDto> => {
    try {
        const response = await apiClient.get<CafeTableDto>(`/cafe-tables/${id}`); // GET /api/cafe-tables/{id}
        return response.data;
    } catch (error: any) {
        console.error(`Get Table By ID (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to fetch cafe table ${id}.`);
    }
};

// Book a cafe table (Authenticated User)
const bookTable = async (id: number): Promise<CafeTableDto> => {
    try {
        // No request body needed as per API spec
        const response = await apiClient.post<CafeTableDto>(`/cafe-tables/${id}/book`); // POST /api/cafe-tables/{id}/book
        return response.data;
    } catch (error: any) {
        console.error(`Book Table (${id}) API error:`, error.response?.data || error.message);
        // Re-throw the specific error from backend (e.g., already booked, not found, unauthorized)
        throw error.response?.data || new Error(`Failed to book table ${id}.`);
    }
};

// Cancel user's booking for a cafe table (Authenticated User)
const cancelMyBooking = async (id: number): Promise<CafeTableDto> => {
    try {
        // No request body needed
        const response = await apiClient.post<CafeTableDto>(`/cafe-tables/${id}/cancel`); // POST /api/cafe-tables/{id}/cancel
        return response.data;
    } catch (error: any) {
        console.error(`Cancel My Booking (${id}) API error:`, error.response?.data || error.message);
         // Re-throw the specific error from backend (e.g., not booked by you, not found, unauthorized)
        throw error.response?.data || new Error(`Failed to cancel booking for table ${id}.`);
    }
};
const getMyBookings = async (): Promise<CafeTableDto[]> => {
    try {
        // GET /api/cafe-tables/my-bookings (Assume this endpoint exists)
        const response = await apiClient.get<CafeTableDto[]>('/cafe-tables/my-bookings');
        return response.data;
    } catch (error: any) {
        console.error('Get My Bookings API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to fetch your booked tables.');
    }
};

export const cafeTableService = {
    getAllTables,
    getTableById,
    bookTable,
    cancelMyBooking,
    getMyBookings, // <--- Add new function
};