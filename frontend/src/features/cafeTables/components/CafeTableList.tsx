// src/features/cafeTables/components/CafeTableList.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { cafeTableService } from '../services/cafeTable.service';
import { CafeTableDto } from '../../../types/cafeTable.types';
import CafeTableCard from '../../../components/shared/CafeTableCard'; // Import the card component
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

const CafeTableList: React.FC = () => {
  const [tables, setTables] = useState<CafeTableDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTables = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await cafeTableService.getAllTables();
      setTables(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load tables. Please try refreshing the page.');
       setTables([]); // Clear tables on error
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]); // Depend on the memoized fetchTables function

  // Callback function for CafeTableCard to update the state of a single table
  const handleTableUpdate = (updatedTable: CafeTableDto) => {
    setTables(currentTables =>
      currentTables.map(table =>
        table.id === updatedTable.id ? updatedTable : table
      )
    );
     // Optionally clear any previous general error messages after a successful update
     setError(null);
  };

   // Callback function for CafeTableCard to show an error message
   const handleError = (errorMessage: string) => {
     setError(errorMessage);
   };


  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-10">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
       {/* Display general errors from list fetching or card actions */}
       {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded text-center">
                {error}
            </div>
        )}
        {tables.length === 0 && !isLoading ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-10">No tables found.</p>
         ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {tables.map((table) => (
                <CafeTableCard
                key={table.id}
                table={table}
                onTableUpdate={handleTableUpdate} // Pass the callback
                onError={handleError} // Pass error handler
                />
            ))}
            </div>
         )}
    </div>

  );
};

export default CafeTableList;