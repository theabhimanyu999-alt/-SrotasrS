import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface ShimmerProps {
  className?: string;
  children?: React.ReactNode;
}

export const Shimmer: React.FC<ShimmerProps> = ({ className = '', children }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {children}
      {!shouldReduceMotion && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(105deg, transparent 20%, rgba(9, 209, 199, 0.12) 50%, transparent 80%)',
          }}
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{
            repeat: Infinity,
            duration: 1.4,
            ease: 'linear',
          }}
        />
      )}
    </div>
  );
};

export const SkeletonBlock: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className = '', style }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`relative overflow-hidden bg-[#0C6478]/8 rounded-lg ${className}`}
      style={style}
    >
      {!shouldReduceMotion && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(105deg, transparent 20%, rgba(9, 209, 199, 0.12) 50%, transparent 80%)',
          }}
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{
            repeat: Infinity,
            duration: 1.4,
            ease: 'linear',
          }}
        />
      )}
    </div>
  );
};

export default Shimmer;
