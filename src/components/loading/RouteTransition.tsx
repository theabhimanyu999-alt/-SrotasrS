import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface DetailPushTransitionProps {
  children: React.ReactNode;
  screenKey: string;
}

/**
 * Instant slide transition without fade-out hold so route skeletons appear immediately
 */
export const DetailPushTransition: React.FC<DetailPushTransitionProps> = ({
  children,
  screenKey,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={screenKey}
      initial={shouldReduceMotion ? false : { x: 18, opacity: 1 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{
        duration: 0.2,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="w-full flex-1"
    >
      {children}
    </motion.div>
  );
};

export interface GradientWipeProps {
  isVisible: boolean;
  onAnimationComplete?: () => void;
}

/**
 * Brief gradient wipe (aqua #09D1C7 to mint #46DFB1, 350ms) only for Home to Care
 */
export const GradientWipe: React.FC<GradientWipeProps> = ({
  isVisible,
  onAnimationComplete,
}) => {
  const shouldReduceMotion = useReducedMotion();

  if (!isVisible) return null;

  return (
    <motion.div
      role="presentation"
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
      style={{
        background: 'linear-gradient(135deg, #09D1C7 0%, #46DFB1 100%)',
      }}
      initial={shouldReduceMotion ? { opacity: 0 } : { x: '-100%', opacity: 0.85 }}
      animate={
        shouldReduceMotion
          ? { opacity: [0, 0.8, 0] }
          : { x: ['-100%', '0%', '100%'], opacity: [0.85, 0.95, 0] }
      }
      transition={{
        duration: 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={onAnimationComplete}
    />
  );
};

export default DetailPushTransition;
