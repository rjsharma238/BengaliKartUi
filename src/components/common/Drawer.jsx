import React from 'react';
import { HiX } from 'react-icons/hi';

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
};

const Drawer = ({ isOpen, onClose, title, children, size = 'xl', footer }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Panel */}
      <div className={`absolute inset-y-0 right-0 w-full ${sizes[size] || sizes.xl} bg-white dark:bg-[#1E1E1E] shadow-2xl border-l border-gray-200 dark:border-[#333] transform transition-transform duration-300 ease-out`}>
        {/* Header */}
        <div className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-gray-200 dark:border-[#333]">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Close"
            title="Close"
          >
            <HiX className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Body */}
        <div className="h-[calc(100%-3.5rem-0px)] overflow-y-auto p-4 sm:p-6">
          {children}
        </div>

        {/* Footer (optional) */}
        {footer ? (
          <div className="h-14 px-4 sm:px-6 flex items-center justify-end gap-3 border-t border-gray-200 dark:border-[#333]">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Drawer;