// src/components/shared/LoadingSpinner.tsx
import React from 'react';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg'; // Optional size prop
    color?: string; // Optional color class (e.g., 'text-indigo-600')
    className?: string; // Allow passing additional classes
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'md',
    color = 'text-indigo-600',
    className = '',
 }) => {
    const sizeClasses = {
        sm: 'h-5 w-5 border-2',
        md: 'h-8 w-8 border-4',
        lg: 'h-12 w-12 border-4',
    };

  return (
    <div className="relative" role="status">
      <div
        className={`
          inline-block rounded-full
          ${sizeClasses[size]} 
          border-solid border-current 
          border-r-transparent
          animate-[spin_0.6s_linear_infinite]
          ${color}
          ${className}
          before:content-[''] before:absolute before:top-0 before:left-0 before:w-full before:h-full 
          before:rounded-full before:bg-current before:opacity-20
        `}
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default LoadingSpinner;