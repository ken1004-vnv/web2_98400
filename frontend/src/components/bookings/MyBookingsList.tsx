// src/components/bookings/MyBookingsList.tsx
import React, { useState } from 'react';
import { CafeTableDto } from '../../types/cafeTable.types';
import { cafeTableService } from '../../features/cafeTables/services/cafeTable.service';
import LoadingSpinner from '../shared/LoadingSpinner';
import Button from '../ui/Button';
import ConfirmModal from '../shared/ConfirmModal';
import { XCircleIcon } from '@heroicons/react/24/outline';

interface MyBookingsListProps {
    bookings: CafeTableDto[];
    isLoading: boolean;
    error: string | null;
    reloadBookings: () => void;
    onError: (message: string) => void;
}

const MyBookingsList: React.FC<MyBookingsListProps> = ({
    bookings,
    isLoading,
    error,
    reloadBookings,
    onError
}) => {
    const [bookingToCancel, setBookingToCancel] = useState<CafeTableDto | null>(null);
    const [isCancelling, setIsCancelling] = useState(false);

    const openCancelConfirm = (booking: CafeTableDto) => {
        setBookingToCancel(booking);
        onError(''); // Clear previous errors
    };

    const closeCancelConfirm = () => {
        setBookingToCancel(null);
        setIsCancelling(false);
    };

    const handleCancelConfirm = async () => {
        if (!bookingToCancel) return;

        setIsCancelling(true);
        try {
            // Use the existing user-specific cancel service function
            await cafeTableService.cancelMyBooking(bookingToCancel.id);
            reloadBookings(); // Reload the list on success
            closeCancelConfirm();
             // Optionally show success message
             console.log(`Booking for table "${bookingToCancel.name}" cancelled.`);
        } catch (err: any) {
            console.error("Cancel Booking Error:", err);
            onError(err?.message || `Failed to cancel booking for table "${bookingToCancel.name}".`);
            setIsCancelling(false); // Keep modal open on error
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-10">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-10 px-4 text-red-600 dark:text-red-400">
                Error loading your bookings: {error}
            </div>
        );
    }

    if (bookings.length === 0) {
        return <p className="text-center text-gray-500 dark:text-gray-400 py-10">You have no active bookings.</p>;
    }

    return (
        <>
            <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 sm:pl-6">Table Name</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Capacity</th>
                            {/* Add other relevant columns if needed, e.g., booking date/time if available */}
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-right text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
                        {bookings.map((booking) => (
                            <tr key={booking.id}>
                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-gray-100 sm:pl-6">{booking.name}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{booking.capacity}</td>
                                <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        onClick={() => openCancelConfirm(booking)}
                                        title="Cancel This Booking"
                                        className="p-1"
                                        isLoading={isCancelling && bookingToCancel?.id === booking.id}
                                    >
                                        <XCircleIcon className="h-5 w-5 mr-1" />
                                        Cancel
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Cancel Confirmation Modal */}
            {bookingToCancel && (
                <ConfirmModal
                    isOpen={!!bookingToCancel}
                    onClose={closeCancelConfirm}
                    onConfirm={handleCancelConfirm}
                    title="Cancel Booking?"
                    message={`Are you sure you want to cancel your booking for table "${bookingToCancel.name}"?`}
                    confirmText="Yes, Cancel Booking"
                    isLoading={isCancelling}
                    variant="danger"
                />
            )}
        </>
    );
};

export default MyBookingsList;