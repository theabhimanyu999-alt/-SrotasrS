/**
 * Srotas Motion Kit - Aurora Animation System
 * Strict compliance with Section 9: transform and opacity only
 */

export const transitions = {
  enter: {
    duration: 0.32,
    ease: [0.16, 1, 0.3, 1], // ease-out
  },
  sheetSpring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  },
  stagger: 0.06, // 60ms
  countUpDuration: 0.9, // 900ms
  floatLoop: {
    duration: 6,
    repeat: Infinity,
    repeatType: 'reverse' as const,
    ease: 'easeInOut',
  },
  blobDrift: {
    duration: 14,
    repeat: Infinity,
    repeatType: 'reverse' as const,
    ease: 'easeInOut',
  },
};

export const tapAnimation = {
  scale: 0.97,
  transition: { duration: 0.1 },
};

export const screenEnterVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: transitions.enter },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: transitions.enter },
};

export const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: transitions.stagger,
    },
  },
};

export const sheetVariants = {
  hidden: { y: '100%', opacity: 0.5 },
  visible: { y: 0, opacity: 1, transition: transitions.sheetSpring },
  exit: { y: '100%', opacity: 0, transition: { duration: 0.25 } },
};

export const aroFloat = {
  animate: {
    y: [-4, 4, -4],
    transition: transitions.floatLoop,
  },
};
