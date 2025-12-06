import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    loading = false,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-black dark:bg-opacity-70 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E6E6E6] dark:border-[#333333] shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-6 border-b border-[#E6E6E6] dark:border-[#333333]">
                    <h3 className="text-xl font-semibold text-black dark:text-white font-inter flex items-center gap-2">
                        <AlertTriangle className="text-red-500" />
                        {title}
                    </h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center transition-all duration-150 hover:bg-[#EEEEEE] dark:hover:bg-[#333333] active:scale-95">
                        <X className="w-4 h-4 text-[#4B4B4B] dark:text-[#B0B0B0]" />
                    </button>
                </div>
                <div className="p-6">
                    <p className="text-[#6F6F6F] dark:text-[#AAAAAA] font-inter mb-6">{message}</p>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button onClick={onConfirm} disabled={loading} className="flex-1 h-11 px-6 rounded-lg bg-red-600 text-white font-semibold text-sm transition-all duration-150 hover:bg-red-700 active:scale-[0.98] font-inter disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? 'Deleting...' : confirmText}
                        </button>
                        <button onClick={onClose} className="flex-1 h-11 px-6 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] font-semibold text-sm transition-all duration-150 hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] active:scale-[0.98] font-inter">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;