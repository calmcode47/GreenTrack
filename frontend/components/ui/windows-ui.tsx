'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// Windows UI Component Library for GreenTrack
// Provides Windows Fluent Design compatible components

interface WindowsButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'subtle' | 'accent';
  size?: 'small' | 'medium' | 'large';
  children: React.ReactNode;
}

export const WindowsButton: React.FC<WindowsButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  className,
  children,
  ...props
}) => {
  const baseClasses = 'font-windows focus:outline-none focus:ring-2 focus:ring-windows-blue focus:ring-offset-1 transition-all duration-150 ease-out';
  
  const variantClasses = {
    primary: 'bg-windows-blue hover:bg-windows-blue-hover active:bg-windows-blue-active text-white border border-windows-blue',
    secondary: 'bg-windows-neutral-20 hover:bg-windows-neutral-30 active:bg-windows-neutral-40 text-windows-neutral-190 border border-windows-neutral-50',
    subtle: 'bg-transparent hover:bg-windows-neutral-20 active:bg-windows-neutral-30 text-windows-neutral-160 border border-transparent hover:border-windows-neutral-50',
    accent: 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0',
  };
  
  const sizeClasses = {
    small: 'px-3 py-1.5 text-windows-sm rounded-windows',
    medium: 'px-4 py-2 text-windows-base rounded-windows',
    large: 'px-6 py-3 text-windows-lg rounded-windows-lg',
  };
  
  return (
    <button
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

interface WindowsInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const WindowsInput: React.FC<WindowsInputProps> = ({
  label,
  error,
  className,
  ...props
}) => {
  return (
    <div className="flex flex-col space-y-1">
      {label && (
        <label className="text-windows-sm font-windows text-windows-neutral-160">
          {label}
        </label>
      )}
      <input
        className={cn(
          'font-windows text-windows-base px-3 py-2',
          'bg-white border-2 border-windows-neutral-130',
          'rounded-windows text-windows-neutral-190',
          'hover:border-windows-neutral-190 focus:border-windows-blue',
          'focus:outline-none focus:ring-1 focus:ring-windows-blue',
          'transition-colors duration-150 ease-out',
          'placeholder:text-windows-neutral-90',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && (
        <span className="text-windows-xs text-red-500 font-windows">
          {error}
        </span>
      )}
    </div>
  );
};

interface WindowsCardProps {
  children: React.ReactNode;
  hover?: boolean;
  className?: string;
}

export const WindowsCard: React.FC<WindowsCardProps> = ({
  children,
  hover = true,
  className
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-windows-neutral-30 rounded-windows',
        'shadow-windows p-4 font-windows',
        hover && 'hover:shadow-windows-lg transition-shadow duration-150 ease-out',
        'text-windows-neutral-190',
        className
      )}
    >
      {children}
    </div>
  );
};

interface WindowsToastProps {
  children: React.ReactNode;
  type?: 'info' | 'success' | 'warning' | 'error';
  className?: string;
}

export const WindowsToast: React.FC<WindowsToastProps> = ({
  children,
  type = 'info',
  className
}) => {
  const typeClasses = {
    info: 'border-l-windows-blue',
    success: 'border-l-green-500',
    warning: 'border-l-yellow-500',
    error: 'border-l-red-500',
  };
  
  return (
    <div
      className={cn(
        'bg-white border border-windows-neutral-50',
        'border-l-4 rounded-windows shadow-windows-lg',
        'p-4 font-windows text-windows-base text-windows-neutral-190',
        typeClasses[type],
        className
      )}
    >
      {children}
    </div>
  );
};

// Windows-specific scrollbar wrapper
interface WindowsScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  height?: string;
}

export const WindowsScrollArea: React.FC<WindowsScrollAreaProps> = ({
  children,
  className,
  height = '400px'
}) => {
  return (
    <div
      className={cn(
        'overflow-auto',
        // Windows-specific scrollbar styling
        '[&::-webkit-scrollbar]:w-4',
        '[&::-webkit-scrollbar-track]:bg-windows-neutral-20',
        '[&::-webkit-scrollbar-thumb]:bg-windows-neutral-90',
        '[&::-webkit-scrollbar-thumb]:rounded-none',
        '[&::-webkit-scrollbar-thumb:hover]:bg-windows-neutral-130',
        // Firefox scrollbar styling
        'scrollbar-width-auto scrollbar-color-windows-neutral-90',
        className
      )}
      style={{ height }}
    >
      {children}
    </div>
  );
};

// Windows navigation component
interface WindowsNavProps {
  items: Array<{
    label: string;
    href?: string;
    onClick?: () => void;
    active?: boolean;
  }>;
  className?: string;
}

export const WindowsNav: React.FC<WindowsNavProps> = ({
  items,
  className
}) => {
  return (
    <nav className={cn('flex space-x-1 font-windows', className)}>
      {items.map((item, index) => (
        <button
          key={index}
          onClick={item.onClick}
          className={cn(
            'px-4 py-2 text-windows-base rounded-windows',
            'transition-colors duration-150 ease-out',
            item.active
              ? 'bg-windows-blue text-white'
              : 'text-windows-neutral-160 hover:bg-windows-neutral-20 hover:text-windows-neutral-190'
          )}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
};

// Windows modal component
interface WindowsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const WindowsModal: React.FC<WindowsModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div
        className={cn(
          'relative bg-white rounded-windows-lg shadow-windows-xl',
          'max-w-md w-full mx-4 font-windows',
          className
        )}
      >
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-windows-neutral-30">
            <h2 className="text-windows-lg font-semibold text-windows-neutral-190">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-windows-neutral-160 hover:text-windows-neutral-190 p-1"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}
        
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

// Windows loading spinner
export const WindowsSpinner: React.FC<{ className?: string; size?: 'small' | 'medium' | 'large' }> = ({
  className,
  size = 'medium'
}) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };
  
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-windows-neutral-50',
        'border-t-windows-blue',
        sizeClasses[size],
        className
      )}
    />
  );
};

// Windows progress bar
interface WindowsProgressBarProps {
  value: number; // 0-100
  className?: string;
  showValue?: boolean;
}

export const WindowsProgressBar: React.FC<WindowsProgressBarProps> = ({
  value,
  className,
  showValue = false
}) => {
  return (
    <div className={cn('w-full', className)}>
      <div className="w-full bg-windows-neutral-30 rounded-windows h-2">
        <div
          className="bg-windows-blue h-2 rounded-windows transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showValue && (
        <div className="text-windows-xs text-windows-neutral-160 mt-1 text-center font-windows">
          {Math.round(value)}%
        </div>
      )}
    </div>
  );
};

export default {
  WindowsButton,
  WindowsInput,
  WindowsCard,
  WindowsToast,
  WindowsScrollArea,
  WindowsNav,
  WindowsModal,
  WindowsSpinner,
  WindowsProgressBar,
};