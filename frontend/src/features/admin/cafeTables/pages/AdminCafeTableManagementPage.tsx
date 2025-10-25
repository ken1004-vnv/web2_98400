// src/features/admin/cafeTables/pages/AdminCafeTableManagementPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../../../layouts/AdminLayout'; // Use AdminLayout
import Button from '../../../../components/ui/Button';
import AdminCafeTableList from '../components/AdminCafeTableList';
import AddCafeTableModal from '../components/AddCafeTableModal';
import EditCafeTableModal from '../components/EditCafeTableModal';
import { cafeTableAdminService } from '../services/cafeTable.admin.service'; // Admin service
import { CafeTableDto } from '../../../../types/cafeTable.types';
import { PlusIcon } from '@heroicons/react/24/solid'; // Icon for add button

const AdminCafeTableManagementPage: React.FC = () => {
  const [tables, setTables] = useState<CafeTableDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [tableToEdit, setTableToEdit] = useState<CafeTableDto | null>(null);

  const loadTables = useCallback(async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors before fetching
    try {
      // Use the admin-specific fetch or the public one if identical
      const fetchedTables = await cafeTableAdminService.getAllTablesForAdmin();
      setTables(fetchedTables);
    } catch (err: any) {
      console.error("Failed to load tables for admin:", err);
      setError(err?.message || 'Could not fetch tables. Please try again.');
       setTables([]); // Ensure table list is empty on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  // --- Modal Handling ---
  const openAddModal = () => setIsAddModalOpen(true);
  const closeAddModal = () => setIsAddModalOpen(false);

  const openEditModal = (table: CafeTableDto) => {
    setTableToEdit(table);
    setIsEditModalOpen(true);
  };
  const closeEditModal = () => {
    setTableToEdit(null);
    setIsEditModalOpen(false);
  };

  // --- Callbacks for Modals/List ---
  const handleTableAdded = (newTable: CafeTableDto) => {
    setTables(currentTables => [...currentTables, newTable].sort((a, b) => a.id - b.id)); // Add and sort
    // Optionally show success message
  };

  const handleTableUpdated = (updatedTable: CafeTableDto) => {
    setTables(currentTables =>
      currentTables.map(t => t.id === updatedTable.id ? updatedTable : t)
    );
     // Optionally show success message
  };

   // Handle errors bubbled up from list/confirm modals
   const handleListError = (errorMessage: string) => {
       setError(errorMessage);
       // Optional: auto-clear after some time
       // setTimeout(() => setError(null), 5000);
   };

  return (
    <AdminLayout title="Manage Cafe Tables">
      <div className="mb-6 flex justify-end">
        <Button variant="primary" onClick={openAddModal}>
           <PlusIcon className="h-5 w-5 mr-2" />
          Add New Table
        </Button>
      </div>

       {/* Display errors from fetch or confirmations */}
       {error && !isLoading && ( // Show error only if not loading
            <div className="mb-4 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded text-center">
                {error}
                 <button onClick={loadTables} className='ml-4 text-sm underline'>Retry</button>
            </div>
       )}


      <AdminCafeTableList
         tables={tables}
         isLoading={isLoading && tables.length === 0} // Pass loading state
         error={error} // Pass fetch error state
         reloadTables={loadTables} // Pass reload function
         onEdit={openEditModal} // Pass function to open edit modal
         onError={handleListError} // Pass error handler
       />

      {/* Modals */}
      <AddCafeTableModal
        isOpen={isAddModalOpen}
        onClose={closeAddModal}
        onTableAdded={handleTableAdded}
      />

      {/* Render Edit modal only when needed */}
      {isEditModalOpen && tableToEdit && (
        <EditCafeTableModal
          isOpen={isEditModalOpen}
          onClose={closeEditModal}
          tableData={tableToEdit}
          onTableUpdated={handleTableUpdated}
        />
      )}
    </AdminLayout>
  );
};

export default AdminCafeTableManagementPage;