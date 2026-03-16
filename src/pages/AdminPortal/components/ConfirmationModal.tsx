// ─── Confirmation Modal ──────────────────────────────────────────────────────
// A reusable dialogue for destructive or critical actions (e.g. Deleting a 
// booking or Resetting system cache). It supports multiple visual variants 
// (Danger, Warning, Info) to convey the appropriate level of caution.

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '../utils';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger'
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-safari-dark/60 backdrop-blur-sm">
          {/* Modal Container with entrance animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="glass-card w-full max-w-md p-8 shadow-2xl border-slate-200 bg-white"
          >
            {/* Header: Icon and Close Button */}
            <div className="flex justify-between items-start mb-6">
              <div className={cn(
                "p-3 rounded-2xl",
                variant === 'danger' ? "bg-rose-50 text-rose-600" :
                variant === 'warning' ? "bg-amber-50 text-amber-600" :
                "bg-blue-50 text-blue-600"
              )}>
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button 
                onClick={onClose} 
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content: Title and Explanatory Text */}
            <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-8">
              {message}
            </p>

            {/* Actions: Reversible 'Cancel' or Final 'Confirm' */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all active:scale-95"
              >
                {cancelLabel}
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className={cn(
                  "flex-1 py-3 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95",
                  variant === 'danger' ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20" :
                  variant === 'warning' ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20" :
                  "bg-blue-500 hover:bg-blue-600 shadow-blue-500/20"
                )}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
