// src/features/admin/cafeTables/components/AddCafeTableModal.tsx
import React, { useState } from 'react';
import Modal from '../../../../components/ui/Modal';
import CafeTableForm from './CafeTableForm';
import { cafeTableAdminService } from '../services/cafeTable.admin.service';
import { CafeTableCreateRequest, CafeTableDto } from '../../../../types/cafeTable.types';

interface AddCafeTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTableAdded: (newTable: CafeTableDto) => void; // Callback after successful addition
}

const AddCafeTableModal: React.FC<AddCafeTableModalProps> = ({ isOpen, onClose, onTableAdded }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CafeTableCreateRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const newTable = await cafeTableAdminService.addTable(data);
      onTableAdded(newTable); // Pass the new table back to the list component
      onClose(); // Close modal on success
    } catch (err: any) {
      console.error("Add table error:", err);
       // Handle potential validation errors or other issues from backend
       if (err && typeof err === 'object') {
           if(err.message) setError(err.message);
           else setError("An unexpected error occurred. Check details and try again.");
           // More specific error handling based on backend response structure if needed
       } else {
           setError('Failed to add table. Please try again.');
       }
    } finally {
      setIsLoading(false);
    }
  };

  // Reset state when modal closes/opens
   React.useEffect(() => {
        if (!isOpen) {
            setIsLoading(false);
            setError(null);
        }
    }, [isOpen]);


  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Cafe Table">
      <CafeTableForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        isLoading={isLoading}
        error={error}
        // No initialData for adding
      />
    </Modal>
  );
};

export default AddCafeTableModal;