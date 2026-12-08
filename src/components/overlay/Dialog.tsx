import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export interface DialogProps {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen = true,
  onClose = () => {},
  title,
  children,
  className = '',
  showCloseButton = true,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          {/* Backdrop (tap outside dismiss) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          {/* Dialog Container */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.1 }
                : { type: 'spring', damping: 25, stiffness: 320 }
            }
            className={`relative w-full max-w-[340px] bg-white rounded-[24px] p-5 shadow-2xl z-10 flex flex-col gap-4 border border-[#0C6478]/10 overflow-hidden ${className}`}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="flex items-center justify-between pb-1">
                <h3 className="font-heading font-extrabold text-[#213A58] text-[17px] leading-tight pr-2">
                  {title}
                </h3>
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200/70 flex items-center justify-center transition-colors shrink-0"
                    aria-label="Close"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col gap-3">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Dialog;
