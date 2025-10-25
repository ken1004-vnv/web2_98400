// src/components/ui/Card.tsx
import React, { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string; // Optional card title
  className?: string;
  titleClassName?: string;
  bodyClassName?: string;
}

const Card: React.FC<CardProps> = ({
  children,
  title,
  className = '',
  titleClassName = '',
  bodyClassName = '',
  ...props
}) => {
  return (
    <div
      className={`
        bg-white dark:bg-gray-800 
        shadow-lg hover:shadow-xl
        rounded-xl overflow-hidden 
        border border-gray-100 dark:border-gray-700
        transition-all duration-300 ease-in-out
        backdrop-blur-sm bg-opacity-95 dark:bg-opacity-90
        ${className}
      `}
      {...props}
    >
      {title && (
        <div className={`
          px-6 py-4 
          border-b border-gray-100 dark:border-gray-700
          bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-750
          ${titleClassName}
        `}>
          <h3 className="text-lg font-semibold leading-6 text-gray-900 dark:text-gray-100">{title}</h3>
        </div>
      )}
      <div className={`p-6 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
};

export default Card;