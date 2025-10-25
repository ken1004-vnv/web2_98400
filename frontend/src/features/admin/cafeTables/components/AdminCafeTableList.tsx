// src/features/admin/cafeTables/components/AdminCafeTableList.tsx
import React, { useState } from 'react';
import { cafeTableAdminService } from '../services/cafeTable.admin.service'; // Use admin service
import { CafeTableDto, TableStatus } from '../../../../types/cafeTable.types';
import LoadingSpinner from '../../../../components/shared/LoadingSpinner';
import Button from '../../../../components/ui/Button';
import ConfirmModal from '../../../../components/shared/ConfirmModal'; // Import confirm modal
import { PencilSquareIcon, TrashIcon, XCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline'; // Icons

interface AdminCafeTableListProps {
    tables: CafeTableDto[];
    isLoading: boolean;
    error: string | null;
    reloadTables: () => void; // Function to trigger reload from parent
    onError: (message: string) => void; // Pass errors up
    onEdit: (table: CafeTableDto) => void; // Function to trigger edit modal in parent
}

const AdminCafeTableList: React.FC<AdminCafeTableListProps> = ({
    tables,
    isLoading,
    error,
    reloadTables,
    onError,
    onEdit
}) => {
    const [tableToConfirm, setTableToConfirm] = useState<CafeTableDto | null>(null);
    const [confirmAction, setConfirmAction] = useState<'delete' | 'cancelBooking' | 'makeAvailable' | null>(null);
    const [isConfirming, setIsConfirming] = useState(false); // Loading state for confirm actions

    const openConfirmModal = (table: CafeTableDto, action: 'delete' | 'cancelBooking' | 'makeAvailable') => {
        setTableToConfirm(table);
        setConfirmAction(action);
        onError(''); // Clear previous errors when opening modal
    };

    const closeConfirmModal = () => {
        setTableToConfirm(null);
        setConfirmAction(null);
        setIsConfirming(false); // Reset loading state
    };

    const handleConfirm = async () => {
        if (!tableToConfirm || !confirmAction) return;

        setIsConfirming(true);
        try {
            let message = '';
            switch (confirmAction) {
                case 'delete':
                    await cafeTableAdminService.deleteTable(tableToConfirm.id);
                    message = `Table "${tableToConfirm.name}" deleted successfully.`;
                    break;
                case 'cancelBooking':
                    await cafeTableAdminService.cancelAnyBooking(tableToConfirm.id);
                     message = `Booking for table "${tableToConfirm.name}" cancelled successfully.`;
                    break;
                case 'makeAvailable':
                    await cafeTableAdminService.makeTableAvailable(tableToConfirm.id);
                     message = `Table "${tableToConfirm.name}" marked as available successfully.`;
                    break;
            }
            reloadTables(); // Reload the list after successful action
             // Optionally show success message (could be passed up via prop)
             console.log(message);
             // showToast(message, 'success'); // Example using a toast notification library
             closeConfirmModal();

        } catch (err: any) {
             console.error(`Confirm Action (${confirmAction}) Error:`, err);
            onError(err?.message || `Failed to ${confirmAction.replace(/([A-Z])/g, ' $1').toLowerCase()} table "${tableToConfirm.name}".`);
             setIsConfirming(false); // Stop loading on error, keep modal open
        }
    };

    if (isLoading && tables.length === 0) { // Show spinner only on initial load
        return (
            <div className="flex justify-center items-center py-10">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!isLoading && error && tables.length === 0) { // Show fetch error only if list is empty
        return (
            <div className="text-center py-10 px-4 text-red-600 dark:text-red-400">
                Error loading tables: {error}
            </div>
        );
    }

    if (!isLoading && tables.length === 0) {
         return <p className="text-center text-gray-500 dark:text-gray-400 py-10">No tables have been added yet.</p>;
    }

    const getConfirmModalContent = () => {
        if (!tableToConfirm || !confirmAction) return { title: '', message: '', confirmText: '' };
        switch (confirmAction) {
            case 'delete':
                return {
                    title: 'Delete Table?',
                    message: `Are you sure you want to delete table "${tableToConfirm.name}"? This action cannot be undone. Note: Table cannot be deleted if currently booked.`,
                    confirmText: 'Delete'
                };
            case 'cancelBooking':
                return {
                    title: 'Cancel Booking?',
                    message: `Are you sure you want to cancel the current booking for table "${tableToConfirm.name}"? The table will become available.`,
                    confirmText: 'Cancel Booking'
                };
            case 'makeAvailable':
                 return {
                    title: 'Mark as Available?',
                    message: `Are you sure you want to mark table "${tableToConfirm.name}" as available? Any existing booking information will be cleared.`,
                    confirmText: 'Mark Available'
                };
            default: return { title: '', message: '', confirmText: '' };
        }
    };
    const confirmModalContent = getConfirmModalContent();


    return (
        <>
            <div className="overflow-x-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 sm:pl-6">Name</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Capacity</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Status</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-100">Booked By</th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6 text-right text-sm font-semibold text-gray-900 dark:text-gray-100">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
                        {tables.map((table) => (
                            <tr key={table.id}>
                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-gray-100 sm:pl-6">{table.name}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{table.capacity}</td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm">
                                     <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                         table.status === TableStatus.AVAILABLE
                                         ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                         : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                     }`}>
                                         {table.status}
                                     </span>
                                </td>
                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                    {table.status === TableStatus.BOOKED ? (table.bookedByUsername || `User ID: ${table.bookedByUserId}`) : 'N/A'}
                                </td>
                                <td className="whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                    <div className="flex justify-end space-x-2">
                                        {/* Edit Button */}
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => onEdit(table)}
                                            title="Edit Table Details"
                                            className="p-1" // Make icon buttons smaller
                                        >
                                            <PencilSquareIcon className="h-4 w-4" />
                                        </Button>

                                        {/* Cancel Booking Button (only if booked) */}
                                        {table.status === TableStatus.BOOKED && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => openConfirmModal(table, 'cancelBooking')}
                                                title="Cancel This Booking"
                                                 className="p-1 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300"
                                            >
                                                <XCircleIcon className="h-4 w-4" />
                                            </Button>
                                        )}

                                        {/* Make Available Button (only if booked, conceptually similar to cancel) */}
                                        {/* You might only need one of cancel/makeAvailable depending on desired workflow */}
                                         {table.status === TableStatus.BOOKED && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => openConfirmModal(table, 'makeAvailable')}
                                                title="Mark as Available"
                                                className="p-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                                            >
                                                 <CheckCircleIcon className="h-4 w-4" />
                                            </Button>
                                         )}

                                        {/* Delete Button */}
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => openConfirmModal(table, 'delete')}
                                            title="Delete Table"
                                            disabled={table.status === TableStatus.BOOKED} // Disable delete if booked
                                            className={`p-1 ${table.status === TableStatus.BOOKED ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300'}`}
                                        >
                                             <TrashIcon className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

             {/* Confirmation Modal */}
            {tableToConfirm && confirmAction && (
                 <ConfirmModal
                    isOpen={!!tableToConfirm}
                    onClose={closeConfirmModal}
                    onConfirm={handleConfirm}
                    title={confirmModalContent.title}
                    message={confirmModalContent.message}
                    confirmText={confirmModalContent.confirmText}
                    isLoading={isConfirming}
                    variant={confirmAction === 'delete' ? 'danger' : 'info'} // Style confirm button based on action
                 />
            )}

        </>
    );
};

export default AdminCafeTableList;