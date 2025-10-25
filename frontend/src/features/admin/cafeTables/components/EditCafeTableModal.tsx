// src/features/admin/cafeTables/components/EditCafeTableModal.tsx
import React, { useState, useEffect } from 'react';
import Modal from '../../../../components/ui/Modal';
import CafeTableForm from './CafeTableForm';
import { cafeTableAdminService } from '../services/cafeTable.admin.service';
import { CafeTableDto, CafeTableUpdateRequest } from '../../../../types/cafeTable.types';

interface EditCafeTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableData: CafeTableDto | null; // Table to edit
  onTableUpdated: (updatedTable: CafeTableDto) => void; // Callback after successful update
}

const EditCafeTableModal: React.FC<EditCafeTableModalProps> = ({ isOpen, onClose, tableData, onTableUpdated }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset state if modal is closed or tableData changes while modal is closed
    if (!isOpen) {
      setIsLoading(false);
      setError(null);
    }
  }, [isOpen, tableData]);

  const handleSubmit = async (data: CafeTableUpdateRequest) => {
     if (!tableData) return; // Should not happen if modal is open with data

    setIsLoading(true);
    setError(null);
    try {
      const updatedTable = await cafeTableAdminService.updateTable(tableData.id, data);
      onTableUpdated(updatedTable); // Pass the updated table back
      onClose(); // Close modal on success
    } catch (err: any) {
       console.error("Update table error:", err);
       if (err && typeof err === 'object') {
            if(err.message) setError(err.message);
            else setError("An unexpected error occurred. Check details and try again.");
        } else {
            setError('Failed to update table. Please try again.');
        }
    } finally {
      setIsLoading(false);
    }
  };

  if (!tableData) return null; // Don't render modal content if no table data is provided

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Table: ${tableData.name}`}>
      <CafeTableForm
        initialData={tableData} // Pass existing data to the form
        onSubmit={handleSubmit}
        onCancel={onClose}
        isLoading={isLoading}
        error={error}
      />
    </Modal>
  );
};

export default EditCafeTableModal;