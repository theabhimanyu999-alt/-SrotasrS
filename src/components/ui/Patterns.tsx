import React from 'react';

/**
 * Design System Section 6.1: Stream lines
 * 6 to 10 flowing parallel contour lines, 1.5px, mint at 8% opacity over teal gradients.
 */
export const StreamLines: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity,
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 480 180"
    preserveAspectRatio="none"
    style={typeof opacity === 'number' ? { opacity } : undefined}
    className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
  >
    {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
      const yBase = 24 + idx * 22;
      return (
        <path
          key={idx}
          d={`M -20 ${yBase} C 95 ${yBase - 24}, 195 ${yBase + 26}, 310 ${yBase - 14} S 430 ${yBase + 16}, 500 ${yBase - 8}`}
          fill="none"
          stroke="#7EE0C3"
          strokeOpacity="0.08"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

/**
 * Design System Section 6.4: Soft mesh glow
 * Two blurred mint and teal blobs behind hero illustrations, never behind body text.
 */
export const SoftMeshGlow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
  >
    <div
      className="absolute -top-10 -right-8 w-44 h-44 rounded-full blur-3xl opacity-30"
      style={{ background: '#7EE0C3' }}
    />
    <div
      className="absolute -bottom-12 -left-8 w-40 h-40 rounded-full blur-3xl opacity-35"
      style={{ background: '#138A94' }}
    />
  </div>
);

/**
 * Design System Section 6.2: Dot grid
 * 16px dot grid at 5% opacity for lab-related page headers.
 */
export const DotGridOverlay: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity,
}) => (
  <div
    aria-hidden="true"
    style={typeof opacity === 'number' ? { opacity } : undefined}
    className={`pointer-events-none select-none absolute inset-0 srotas-dot-grid opacity-50 ${className}`}
  />
);
