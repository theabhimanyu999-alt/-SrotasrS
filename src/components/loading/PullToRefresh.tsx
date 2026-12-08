import React, { useState, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import BrandLoader from './BrandLoader';

export interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const PULL_THRESHOLD = 64; // Distance in px required to trigger refresh
const MAX_PULL = 90;

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  className = '',
  disabled = false,
}) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    if (disabled || isRefreshing) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    // Only initiate pull if we are at the top of the container
    const isAtTop = window.scrollY <= 0 || (containerRef.current && containerRef.current.scrollTop <= 0);
    if (isAtTop) {
      startY.current = clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (startY.current === null || disabled || isRefreshing) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - startY.current;

    if (deltaY > 0) {
      // Apply diminishing pull resistance
      const distance = Math.min(MAX_PULL, deltaY * 0.5);
      setPullDistance(distance);
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = useCallback(async () => {
    if (startY.current === null || disabled || isRefreshing) return;
    startY.current = null;

    if (pullDistance >= PULL_THRESHOLD) {
      setIsRefreshing(true);
      setPullDistance(PULL_THRESHOLD);

      try {
        await Promise.resolve(onRefresh());
        // Small settle delay for visual polish
        await new Promise((r) => setTimeout(r, 600));
      } finally {
        setIsRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  }, [disabled, isRefreshing, onRefresh, pullDistance]);

  const pullProgress = Math.min(1, pullDistance / PULL_THRESHOLD);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseMove={handleTouchMove}
      onMouseUp={handleTouchEnd}
      className={`relative ${className}`}
    >
      {/* Pull Indicator Area */}
      <div
        className="w-full overflow-hidden flex flex-col items-center justify-center transition-all duration-150"
        style={{
          height: `${pullDistance}px`,
          opacity: pullProgress,
        }}
      >
        {isRefreshing ? (
          /* BrandLoader (32) spins once on release */
          <div className="flex items-center justify-center py-2">
            {shouldReduceMotion ? (
              <BrandLoader size={32} />
            ) : (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
              >
                <BrandLoader size={32} />
              </motion.div>
            )}
          </div>
        ) : (
          /* Half-sun rising from a horizon line */
          <div className="relative w-36 h-12 flex flex-col items-center justify-end overflow-hidden pb-1">
            <svg viewBox="0 0 120 40" className="w-28 h-10 overflow-visible">
              <defs>
                <linearGradient id="pullSunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#80EE98" />
                  <stop offset="100%" stopColor="#46DFB1" />
                </linearGradient>
              </defs>

              {/* Horizon line */}
              <line
                x1="10"
                y1="34"
                x2="110"
                y2="34"
                stroke="#0C6478"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.4"
              />

              {/* Half-sun rising from the horizon line */}
              <g
                transform={`translate(60, ${34 - pullProgress * 18})`}
                opacity={pullProgress}
              >
                {/* 5 Short Sun Rays */}
                {[-60, -30, 0, 30, 60].map((angle) => (
                  <line
                    key={angle}
                    x1="0"
                    y1="-14"
                    x2="0"
                    y2="-19"
                    stroke="#46DFB1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    transform={`rotate(${angle})`}
                  />
                ))}

                {/* Sun Disc */}
                <path
                  d="M -12 0 A 12 12 0 0 1 12 0 Z"
                  fill="url(#pullSunGrad)"
                  stroke="#0C6478"
                  strokeWidth="1.5"
                />
              </g>
            </svg>
          </div>
        )}
      </div>

      {/* Content that fades on refresh */}
      <motion.div
        animate={{ opacity: isRefreshing ? 0.7 : 1 }}
        transition={{ duration: 0.28 }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default PullToRefresh;
