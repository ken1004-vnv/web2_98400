// src/components/shared/CafeTableCard.tsx
import React, { useState } from 'react';
import { CafeTableDto, TableStatus } from '../../types/cafeTable.types';
import { useAuth } from '../../contexts/AuthContext'; // To check auth status and user ID
import { cafeTableService } from '../../features/cafeTables/services/cafeTable.service'; // Service for booking/cancelling
import Card from '../ui/Card'; // Reusable Card component
import Button from '../ui/Button'; // Reusable Button component
import LoadingSpinner from './LoadingSpinner'; // Loading indicator

interface CafeTableCardProps {
  table: CafeTableDto;
  onTableUpdate: (updatedTable: CafeTableDto) => void; // Callback to update list state after booking/cancelling
  onError: (errorMessage: string) => void; // Callback to show errors
}

const CafeTableCard: React.FC<CafeTableCardProps> = ({ table, onTableUpdate, onError }) => {
  const { isAuthenticated, user } = useAuth(); // Get auth state and user info
  const [isLoading, setIsLoading] = useState(false);

  const isBookedByCurrentUser = isAuthenticated() && table.bookedByUserId === user?.id;

  const handleBook = async () => {
    if (!isAuthenticated()) {
      onError("Please log in to book a table.");
      // Consider redirecting to login: navigate('/login', { state: { from: location } });
      return;
    }
    if (table.status !== TableStatus.AVAILABLE) {
        onError(`Table ${table.name} is not available for booking.`);
        return;
    }

    setIsLoading(true);
    onError(""); // Clear previous errors
    try {
      const updatedTable = await cafeTableService.bookTable(table.id);
      onTableUpdate(updatedTable); // Update the state in the parent list component
    } catch (err: any) {
       console.error("Booking failed:", err);
       onError(err?.message || `Failed to book table ${table.name}. It might have been booked already.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!isAuthenticated() || !isBookedByCurrentUser) {
       onError("You can only cancel your own bookings.");
       return;
    }
     if (table.status !== TableStatus.BOOKED) {
        // This case shouldn't ideally happen if UI is correct, but good to check
        onError(`Table ${table.name} is not currently booked.`);
        return;
    }

    setIsLoading(true);
    onError(""); // Clear previous errors
    try {
      const updatedTable = await cafeTableService.cancelMyBooking(table.id);
      onTableUpdate(updatedTable); // Update the state in the parent list component
    } catch (err: any) {
        console.error("Cancellation failed:", err);
        onError(err?.message || `Failed to cancel booking for table ${table.name}.`);
    } finally {
      setIsLoading(false);
    }
  };

  const statusColor = table.status === TableStatus.AVAILABLE ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const statusBgColor = table.status === TableStatus.AVAILABLE ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900';

  return (
    <Card 
      className="flex flex-col h-full transform transition-all duration-300 hover:scale-[1.02]" 
      data-testid={`table-card-${table.id}`}
    >
      <div className="flex-grow relative p-6">
        {/* Status Badge */}
        <div className="absolute -top-3 right-6">
          <span className={`
            px-3 py-1.5 
            rounded-full 
            text-xs font-semibold 
            shadow-lg
            ${statusColor} ${statusBgColor}
            flex items-center gap-2
          `}>
            <span className={`
              h-2 w-2 rounded-full 
              ${table.status === TableStatus.AVAILABLE ? 'bg-green-500 animate-pulse' : 'bg-red-500'}
            `}></span>
            {table.status}
          </span>
        </div>

        {/* Table Icon and Name */}
        <div className="flex items-center mb-6">
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 mr-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{table.name}</h3>
        </div>

        {/* Table Details */}
        <div className="space-y-4">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Capacity: <span className="font-semibold">{table.capacity}</span>
            </span>
          </div>

          {table.status === TableStatus.BOOKED && (
            <div className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Booked by: <span className="font-semibold">{isBookedByCurrentUser ? 'You' : (table.bookedByUsername || 'Someone')}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-b-xl border-t border-gray-100 dark:border-gray-700">
        {isLoading ? (
          <div className="flex justify-center py-2">
            <LoadingSpinner size="sm" />
          </div>
        ) : (
          <>
            {table.status === TableStatus.AVAILABLE && (
              <Button
                variant={isAuthenticated() ? "primary" : "outline"}
                size="sm"
                className={`
                  w-full group relative overflow-hidden
                  transition-all duration-300
                `}
                onClick={handleBook}
                disabled={isLoading}
                title={!isAuthenticated() ? "Please log in to book" : undefined}
                data-testid={`book-button-${table.id}`}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                <div className="flex items-center justify-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{isAuthenticated() ? 'Book Now' : 'Login to Book'}</span>
                </div>
              </Button>
            )}

            {/* Show Cancel button only if booked by the current logged-in user */}
            {table.status === TableStatus.BOOKED && isBookedByCurrentUser && (
              <Button
                variant="danger"
                size="sm"
                className="w-full group relative overflow-hidden"
                onClick={handleCancel}
                disabled={isLoading}
                data-testid={`cancel-button-${table.id}`}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-red-600 to-pink-600 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                <div className="flex items-center justify-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span>Cancel Booking</span>
                </div>
              </Button>
            )}

            {/* Message for tables booked by others */}
            {table.status === TableStatus.BOOKED && !isBookedByCurrentUser && (
              <div className="flex items-center justify-center py-2 space-x-2 text-gray-500 dark:text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium">
                  {isAuthenticated() ? 'Booked by another user' : 'Currently Booked'}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
};

export default CafeTableCard;