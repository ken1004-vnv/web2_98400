// src/pages/MyBookingsPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import MainLayout from '../layouts/MainLayout';
import MyBookingsList from '../components/bookings/MyBookingsList';
import { cafeTableService } from '../features/cafeTables/services/cafeTable.service';
import { CafeTableDto } from '../types/cafeTable.types';

const MyBookingsPage: React.FC = () => {
    const [bookings, setBookings] = useState<CafeTableDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadMyBookings = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fetchedBookings = await cafeTableService.getMyBookings();
            setBookings(fetchedBookings);
        } catch (err: any) {
            console.error("Failed to load bookings:", err);
            setError(err?.message || 'Could not fetch your bookings.');
            setBookings([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMyBookings();
    }, [loadMyBookings]);

     const handleListError = (errorMessage: string) => {
        setError(errorMessage);
         // Optional: auto-clear after some time
         // setTimeout(() => setError(null), 5000);
    };

    return (
        <MainLayout>
            <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">
                My Bookings
            </h1>
             {/* Display errors from fetch or confirmations */}
            {error && !isLoading && (
                    <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded text-center">
                        {error}
                        <button onClick={loadMyBookings} className='ml-4 text-sm underline'>Retry</button>
                    </div>
            )}
            <MyBookingsList
                bookings={bookings}
                isLoading={isLoading}
                error={error} // Pass fetch error for initial display
                reloadBookings={loadMyBookings}
                onError={handleListError}
             />
        </MainLayout>
    );
};

export default MyBookingsPage;