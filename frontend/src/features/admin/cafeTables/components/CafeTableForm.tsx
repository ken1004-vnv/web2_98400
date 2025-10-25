// src/features/admin/cafeTables/components/CafeTableForm.tsx
import React, { useState, useEffect } from 'react';
import { CafeTableDto, CafeTableCreateRequest, CafeTableUpdateRequest } from '../../../../types/cafeTable.types';
import Input from '../../../../components/ui/Input';
import Button from '../../../../components/ui/Button';

interface CafeTableFormProps {
  initialData?: CafeTableDto | null; // For editing, pass existing data
  onSubmit: (data: CafeTableCreateRequest | CafeTableUpdateRequest) => Promise<void>; // Async submit handler
  onCancel: () => void;
  isLoading: boolean;
  error?: string | null; // General error from submission
}

const CafeTableForm: React.FC<CafeTableFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
  error
}) => {
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState<number | string>(''); // Use string initially for input field
  const [formErrors, setFormErrors] = useState<{ name?: string; capacity?: string }>({});

  const isEditing = !!initialData;

  useEffect(() => {
    if (isEditing && initialData) {
      setName(initialData.name);
      setCapacity(initialData.capacity);
    } else {
        // Reset form for adding
        setName('');
        setCapacity('');
    }
    setFormErrors({}); // Clear errors when initial data changes
  }, [initialData, isEditing]);

  const validateForm = (): boolean => {
      const errors: { name?: string; capacity?: string } = {};
      let isValid = true;

      if (!name.trim()) {
          errors.name = 'Table name is required.';
          isValid = false;
      }
      const capNum = Number(capacity);
       if (capacity === '' || !Number.isInteger(capNum) || capNum <= 0) {
          errors.capacity = 'Capacity must be a positive whole number.';
          isValid = false;
      }

      setFormErrors(errors);
      return isValid;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) {
        return;
    }

    const submittedData: CafeTableCreateRequest | CafeTableUpdateRequest = {
      name: name.trim(),
      capacity: Number(capacity),
    };
    // Call the async onSubmit passed from the modal
    onSubmit(submittedData);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
       {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 rounded">
                {error}
            </div>
        )}
      <Input
        id="tableName"
        label="Table Name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={formErrors.name}
        required
        disabled={isLoading}
        className="mb-4"
      />
      <Input
        id="tableCapacity"
        label="Capacity"
        type="number" // Use number type, but handle string state
        value={capacity}
        onChange={(e) => setCapacity(e.target.value)}
        error={formErrors.capacity}
        required
        min="1" // HTML5 validation
        step="1"
        disabled={isLoading}
        className="mb-6" // More margin before buttons
      />

      <div className="flex justify-end space-x-3">
        <Button
          type="button" // Important: Not submit
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
          disabled={isLoading}
        >
          {isLoading ? (isEditing ? 'Saving...' : 'Adding...') : (isEditing ? 'Save Changes' : 'Add Table')}
        </Button>
      </div>
    </form>
  );
};

export default CafeTableForm;