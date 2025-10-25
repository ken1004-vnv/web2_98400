// src/components/ui/CheckboxGroup.tsx
import React from 'react';

interface Option {
  value: string;
  label: string;
}

interface CheckboxGroupProps {
  options: Option[];
  selectedValues: string[];
  onChange: (selected: string[]) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  labelClassName?: string;
  groupClassName?: string; // Class for the container div
  checkboxLabelClassName?: string; // Class for each checkbox label
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  options,
  selectedValues,
  onChange,
  label,
  error,
  disabled = false,
  labelClassName = '',
  groupClassName = '',
  checkboxLabelClassName = '',
}) => {
  const handleChange = (value: string) => {
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onChange(newSelectedValues);
  };

  return (
    <div className={`mb-4 ${groupClassName}`}>
      {label && (
        <label className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ${labelClassName}`}>
          {label}
        </label>
      )}
      <div className="space-y-2">
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              id={`checkbox-${option.value}`}
              name={option.value} // Use value as name for grouping conceptually
              type="checkbox"
              value={option.value}
              checked={selectedValues.includes(option.value)}
              onChange={() => handleChange(option.value)}
              disabled={disabled}
              className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500 dark:bg-gray-700 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 dark:checked:bg-indigo-600 dark:checked:border-indigo-600"
            />
            <label
              htmlFor={`checkbox-${option.value}`}
              className={`ml-2 block text-sm text-gray-700 dark:text-gray-300 ${checkboxLabelClassName} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
      {error && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};

export default CheckboxGroup;