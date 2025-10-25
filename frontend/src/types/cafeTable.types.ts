
export enum TableStatus {
    AVAILABLE = 'AVAILABLE',
    BOOKED = 'BOOKED',
}

export interface CafeTableDto {
    id: number; 
    name: string;
    capacity: number;
    status: TableStatus;
    bookedByUserId: number | null; 
    bookedByUsername: string | null; 
}

export interface CafeTableCreateRequest {
    name: string;
    capacity: number;
}

export interface CafeTableUpdateRequest {
    name: string;
    capacity: number;
}