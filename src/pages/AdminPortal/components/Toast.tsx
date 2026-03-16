// ─── Passive Feedback (Toast) ───────────────────────────────────────────────
// A non-interruptive notification system for success or error feedback.
// It automatically self-destructs after 5 seconds but can be manually 
// dismissed by the admin.

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '../utils';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
  /**
   * Auto-dismissal Timer
   * Ensures the UI remains clean by purging old notifications.
   */
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      className={cn(
        "fixed bottom-8 right-8 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl",
        type === 'success' ? "bg-emerald-50/90 border-emerald-200 text-emerald-800" :
        type === 'error' ? "bg-rose-50/90 border-rose-200 text-rose-800" :
        "bg-white/90 border-slate-200 text-slate-800"
      )}
    >
      {/* Dynamic Icon based on alert severity */}
      {type === 'success' ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
      ) : (
        <AlertCircle className={cn("w-5 h-5 shrink-0", type === 'error' ? "text-rose-500" : "text-blue-500")} />
      )}
      
      <p className="font-bold text-xs uppercase tracking-tight">{message}</p>
      
      {/* Manual Dismissal Trigger */}
      <button 
        onClick={onClose} 
        className="ml-4 p-1 hover:bg-black/5 rounded-full transition-colors shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
