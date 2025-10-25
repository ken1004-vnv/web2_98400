// src/components/ui/Input.tsx
import React, { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string; // To display validation errors
  labelClassName?: string;
  inputClassName?: string;
  errorClassName?: string;
}

const Input: React.FC<InputProps> = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, error, labelClassName = '', inputClassName = '', errorClassName = '', ...props }, ref) => {
    const baseInputClasses = `
      mt-2 block w-full 
      px-4 py-2.5
      bg-white dark:bg-gray-800 
      border-2 border-gray-200 dark:border-gray-700
      rounded-lg text-base
      shadow-sm 
      placeholder-gray-400 dark:placeholder-gray-500
      transition-all duration-200
      hover:border-gray-300 dark:hover:border-gray-600
      focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 
      dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20
      disabled:bg-gray-50 dark:disabled:bg-gray-800/50 
      disabled:text-gray-500 disabled:cursor-not-allowed
    `;
    
    const errorInputClasses = `
      border-red-300 dark:border-red-500/50
      hover:border-red-400 dark:hover:border-red-500
      focus:border-red-500 dark:focus:border-red-400 
      focus:ring-red-500/20 dark:focus:ring-red-400/20
    `;
    
    const finalInputClassName = `${baseInputClasses} ${error ? errorInputClasses : ''} ${inputClassName}`;

    return (
      <div className="mb-5">
        {label && (
          <label
            htmlFor={id}
            className={`block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 ${labelClassName}`}
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={id}
            ref={ref}
            className={finalInputClassName}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${id}-error` : undefined}
            {...props}
          />
          {error && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        {error && (
          <p id={`${id}-error`} className={`mt-2 text-sm font-medium text-red-600 dark:text-red-400 ${errorClassName}`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input'; // Add display name for React DevTools

export default Input;