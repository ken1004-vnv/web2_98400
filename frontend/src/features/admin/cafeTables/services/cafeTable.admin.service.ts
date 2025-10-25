// src/features/admin/cafeTables/services/cafeTable.admin.service.ts
import apiClient from '../../../../lib/axios';
import { CafeTableDto, CafeTableCreateRequest, CafeTableUpdateRequest } from '../../../../types/cafeTable.types';
import { ApiResponse } from '../../../../types/api.types';
const getAllTablesForAdmin = async (): Promise<CafeTableDto[]> => {
    try {
        // Assuming the admin might get slightly different data or uses a different endpoint in the future
        // For now, it targets the same public GET endpoint or could target /api/admin/cafe-tables if you added one
        const response = await apiClient.get<CafeTableDto[]>('/cafe-tables'); // Or /api/admin/cafe-tables if exists
        return response.data;
    } catch (error: any) {
        console.error('Get All Tables (Admin) API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to fetch cafe tables for admin.');
    }
};


// Admin: Add a new cafe table
const addTable = async (tableData: CafeTableCreateRequest): Promise<CafeTableDto> => {
    try {
        const response = await apiClient.post<CafeTableDto>('/admin/cafe-tables', tableData); // POST /api/admin/cafe-tables
        return response.data; // Returns the newly created CafeTableDto (201 Created)
    } catch (error: any) {
        console.error('Add Table API error:', error.response?.data || error.message);
        throw error.response?.data || new Error('Failed to add cafe table.');
    }
};

// Admin: Update cafe table details
const updateTable = async (id: number, tableData: CafeTableUpdateRequest): Promise<CafeTableDto> => {
    try {
        const response = await apiClient.put<CafeTableDto>(`/admin/cafe-tables/${id}`, tableData); // PUT /api/admin/cafe-tables/{id}
        return response.data;
    } catch (error: any) {
        console.error(`Update Table (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to update cafe table ${id}.`);
    }
};

// Admin: Delete a cafe table
const deleteTable = async (id: number): Promise<ApiResponse | void> => { // Backend returns ApiResponse or 204 No Content
    try {
        // DELETE /api/admin/cafe-tables/{id}
        const response = await apiClient.delete(`/admin/cafe-tables/${id}`);
        // Handle both 200 OK with ApiResponse and 204 No Content
        if (response.status === 204) {
            return; // No content to return
        }
        return response.data as ApiResponse; // Should be { success: true, message: '...' }
    } catch (error: any) {
        console.error(`Delete Table (${id}) API error:`, error.response?.data || error.message);
        // If backend returns 400 for booked table, error.response.data might contain the message
        throw error.response?.data || new Error(`Failed to delete cafe table ${id}.`);
    }
};

// Admin: Cancel any booking
const cancelAnyBooking = async (id: number): Promise<CafeTableDto> => {
    try {
        // POST /api/admin/cafe-tables/{id}/cancel-booking
        const response = await apiClient.post<CafeTableDto>(`/admin/cafe-tables/${id}/cancel-booking`);
        return response.data;
    } catch (error: any) {
        console.error(`Admin Cancel Booking (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to cancel booking for table ${id}.`);
    }
};

// Admin: Mark table as available
const makeTableAvailable = async (id: number): Promise<CafeTableDto> => {
    try {
        // POST /api/admin/cafe-tables/{id}/make-available
        const response = await apiClient.post<CafeTableDto>(`/admin/cafe-tables/${id}/make-available`);
        return response.data;
    } catch (error: any) {
        console.error(`Make Table Available (${id}) API error:`, error.response?.data || error.message);
        throw error.response?.data || new Error(`Failed to mark table ${id} as available.`);
    }
};

// Get tables booked by the current authenticated user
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

export const cafeTableAdminService = {
    getAllTablesForAdmin, // Use specific name if needed
    addTable,
    updateTable,
    deleteTable,
    cancelAnyBooking,
    makeTableAvailable,
    getMyBookings
};