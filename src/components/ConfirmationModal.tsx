import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Trash2, HelpCircle } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'success' | 'info';
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "info",
  isLoading = false,
  onConfirm,
  onCancel
}: ConfirmationModalProps) {
  
  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <Trash2 id="modal-icon-danger" className="w-6 h-6 text-red-400" />;
      case 'warning':
        return <AlertCircle id="modal-icon-warning" className="w-6 h-6 text-amber-400" />;
      case 'success':
        return <CheckCircle2 id="modal-icon-success" className="w-6 h-6 text-emerald-400" />;
      default:
        return <HelpCircle id="modal-icon-info" className="w-6 h-6 text-indigo-400" />;
    }
  };

  const getButtonClass = () => {
    if (isLoading) return "bg-gray-700 text-gray-500 cursor-not-allowed";
    switch (type) {
      case 'danger':
        return "bg-red-600 hover:bg-red-700 text-white font-medium focus:ring-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-900 shadow-lg shadow-red-900/20";
      case 'warning':
        return "bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold focus:ring-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-900 shadow-lg shadow-amber-500/20";
      case 'success':
        return "bg-emerald-600 hover:bg-emerald-700 text-white font-medium focus:ring-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-900 shadow-lg shadow-emerald-900/20";
      default:
        return "bg-indigo-600 hover:bg-indigo-700 text-white font-medium focus:ring-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-stone-900 shadow-lg shadow-indigo-900/20";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="confirmation-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            id="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isLoading ? undefined : onCancel}
            className="absolute inset-0 bg-stone-950/80 backdrop-blur-md"
          />

          {/* Modal Content Card */}
          <motion.div
            id="modal-content-card"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-md overflow-hidden bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl"
          >
            {/* Upper Accent bar */}
            <div className={`h-1 w-full ${
              type === 'danger' ? 'bg-red-500' : 
              type === 'warning' ? 'bg-amber-500' : 
              type === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'
            }`} />

            <div className="p-6">
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl bg-stone-800 flex items-center justify-center shrink-0`}>
                  {getIcon()}
                </div>
                <div className="space-y-2 flex-grow">
                  <h3 id="modal-title" className="text-lg font-semibold text-white tracking-tight">
                    {title}
                  </h3>
                  <p id="modal-message" className="text-sm text-stone-400 leading-relaxed font-sans">
                    {message}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex items-center justify-end space-x-3">
                <button
                  id="modal-cancel-btn"
                  type="button"
                  disabled={isLoading}
                  onClick={onCancel}
                  className="px-4 py-2 text-sm font-medium transition-colors border rounded-xl bg-transparent border-stone-700 text-stone-300 hover:bg-stone-800 hover:text-white disabled:opacity-50"
                >
                  {cancelText}
                </button>
                <button
                  id="modal-confirm-btn"
                  type="button"
                  disabled={isLoading}
                  onClick={onConfirm}
                  className={`px-4 py-2 text-sm transition-all rounded-xl flex items-center space-x-2 ${getButtonClass()}`}
                >
                  {isLoading && (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  <span>{confirmText}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
