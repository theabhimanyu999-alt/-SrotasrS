import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface BrandLoaderProps {
  size?: 32 | 64 | 120 | number;
  className?: string;
}

const S_CURVE_PATH =
  'M46 18C46 8 18 8 18 22C18 36 46 28 46 42C46 56 18 56 18 46';

export const BrandLoader: React.FC<BrandLoaderProps> = ({ size = 64, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const gradId = `srotas-loader-${uid}`;

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1="14"
            y1="56"
            x2="50"
            y2="8"
          >
            <stop offset="0%" stopColor="#0C6478" />
            <stop offset="100%" stopColor="#09D1C7" />
          </linearGradient>
        </defs>

        <path
          d={S_CURVE_PATH}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {shouldReduceMotion ? (
          <circle cx="46" cy="18" r="5.2" fill="#F2B84B" />
        ) : (
          <motion.circle
            cx="46"
            cy="18"
            r="5.2"
            fill="#F2B84B"
            style={{ transformOrigin: '46px 18px' }}
            animate={{
              scale: [1, 1.28, 1],
              opacity: [0.85, 1, 0.85],
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </svg>
    </div>
  );
};

export default BrandLoader;
