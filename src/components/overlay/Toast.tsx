import React, { useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
  icon?: React.ReactNode;
}

export const Toast: React.FC<ToastProps> = ({
  isOpen,
  onClose,
  message,
  actionLabel,
  onAction,
  duration = 3000,
  icon,
}) => {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [isOpen, duration, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed top-4 left-0 right-0 z-55 flex justify-center px-4 pointer-events-none">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -24, scale: 0.95 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.95 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.1 }
                : { type: 'spring', damping: 25, stiffness: 350 }
            }
            className="w-full max-w-[400px] bg-[#213A58]/95 backdrop-blur-md text-white rounded-2xl px-4 py-3 shadow-[0_8px_30px_rgba(33,58,88,0.25)] border border-white/15 flex items-center justify-between gap-3 pointer-events-auto"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="text-[#80EE98] shrink-0">
                {icon || <CheckCircle2 className="w-4 h-4" />}
              </div>
              <p className="text-[13px] font-semibold text-white/95 truncate">
                {message}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {actionLabel && (
                <button
                  type="button"
                  onClick={() => {
                    if (onAction) onAction();
                    onClose();
                  }}
                  className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-[#80EE98] text-[12px] font-extrabold uppercase tracking-wide transition-colors active:scale-95"
                >
                  {actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-full text-white/60 hover:text-white transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
