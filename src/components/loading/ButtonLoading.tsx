import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const BouncingDotsLoader: React.FC<{ color?: string }> = ({ color = 'currentColor' }) => {
  const shouldReduceMotion = useReducedMotion();

  const dots = [0, 1, 2];

  return (
    <div className="flex items-center justify-center gap-1.5 h-full py-1">
      {dots.map((i) => (
        <React.Fragment key={i}>
          {shouldReduceMotion ? (
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color, opacity: 0.8 }}
            />
          ) : (
            <motion.span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color }}
              animate={{
                y: [-3, 3, -3],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 0.7,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.15,
              }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  loading = false,
  disabled = false,
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  ...props
}) => {
  const baseVariant =
    variant === 'primary'
      ? 'bg-[#0C6478] hover:bg-[#0C6478]/90 text-white shadow-xs'
      : variant === 'secondary'
      ? 'bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white'
      : variant === 'danger'
      ? 'bg-[#D9534F] hover:bg-[#D9534F]/90 text-white shadow-xs'
      : 'bg-white border border-[#0C6478]/20 text-[#0C6478] hover:bg-gray-50';

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={`relative inline-flex items-center justify-center rounded-full font-bold select-none transition-all duration-150 active:scale-[0.98] ${
        loading ? 'pointer-events-none cursor-default' : ''
      } ${isDisabled && !loading ? 'opacity-50 cursor-not-allowed' : ''} ${baseVariant} ${className}`}
      {...props}
    >
      {/* Invisible placeholder of children to preserve exact button dimensions */}
      <span
        className={`inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ${
          loading ? 'opacity-0 select-none' : 'opacity-100'
        }`}
      >
        {children}
      </span>

      {/* Centered bouncing three-dot drop loader replacing the label */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <BouncingDotsLoader
            color={
              variant === 'secondary' || variant === 'outline' ? '#0C6478' : '#FFFFFF'
            }
          />
        </div>
      )}
    </button>
  );
};

export default PrimaryButton;
