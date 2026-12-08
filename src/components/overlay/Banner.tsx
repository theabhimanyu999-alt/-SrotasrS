import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, AlertCircle, Bell, Clock, FileText } from 'lucide-react';

export interface BannerProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  message: string;
  variant?: 'teal' | 'amber' | 'blue' | 'rose';
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  isSticky?: boolean;
}

export const Banner: React.FC<BannerProps> = ({
  isOpen,
  onClose,
  title,
  message,
  variant = 'teal',
  actionLabel,
  onAction,
  icon,
  isSticky = false,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const variantStyles = {
    teal: 'bg-[#EAF6F6] text-[#0C6478] border-[#0C6478]/20',
    amber: 'bg-amber-50 text-amber-900 border-amber-200',
    blue: 'bg-sky-50 text-sky-900 border-sky-200',
    rose: 'bg-rose-50 text-rose-900 border-rose-200',
  };

  const actionStyles = {
    teal: 'bg-[#0C6478] text-white hover:bg-[#094e5e]',
    amber: 'bg-amber-800 text-white hover:bg-amber-900',
    blue: 'bg-sky-800 text-white hover:bg-sky-900',
    rose: 'bg-rose-800 text-white hover:bg-rose-900',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={
            shouldReduceMotion ? { duration: 0.1 } : { type: 'spring', damping: 25, stiffness: 350 }
          }
          className={`${
            isSticky ? 'sticky top-0 z-40' : 'relative'
          } w-full p-3.5 rounded-2xl border ${variantStyles[variant]} flex items-center justify-between gap-3 shadow-xs my-1`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {icon ? (
              <div className="shrink-0 mt-0.5">{icon}</div>
            ) : (
              <Bell className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              {title && (
                <span className="font-bold text-[12px] block font-heading leading-tight">
                  {title}
                </span>
              )}
              <p className="text-[12px] font-medium leading-relaxed [text-wrap:balance]">
                {message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {actionLabel && (
              <button
                type="button"
                onClick={() => {
                  if (onAction) onAction();
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${actionStyles[variant]}`}
              >
                {actionLabel}
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-black/5 transition-colors opacity-70 hover:opacity-100"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Banner;
