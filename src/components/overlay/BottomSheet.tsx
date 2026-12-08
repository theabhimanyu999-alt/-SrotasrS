import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export interface BottomSheetProps {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  showGrabHandle?: boolean;
  maxHeight?: string;
  className?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen = true,
  onClose = () => {},
  title,
  children,
  showGrabHandle = true,
  maxHeight = 'max-h-[85vh]',
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          {/* Sheet Container */}
          <motion.div
            drag={shouldReduceMotion ? false : 'y'}
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
            initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
            transition={
              shouldReduceMotion
                ? { duration: 0.1 }
                : { type: 'spring', damping: 28, stiffness: 300 }
            }
            className={`relative w-full max-w-[430px] ${maxHeight} bg-white rounded-t-[28px] shadow-2xl flex flex-col z-10 overflow-hidden ${className}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle */}
            {showGrabHandle && (
              <div className="w-full pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing select-none">
                <span className="w-12 h-1.5 rounded-full bg-gray-300/80 block" />
              </div>
            )}

            {/* Glass Header */}
            {title && (
              <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between bg-white/90 backdrop-blur-md sticky top-0 z-10">
                <h3 className="font-heading font-extrabold text-[#213A58] text-base leading-tight truncate pr-2">
                  {title}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200/70 flex items-center justify-center transition-colors shrink-0"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Scrollable Body with 20px padding */}
            <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BottomSheet;
