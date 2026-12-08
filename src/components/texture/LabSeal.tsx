import React from 'react';
import { getAssetUrl } from '../../assets/assetLoader';

export interface LabSealProps {
  size?: number;
  label?: string;
  className?: string;
}

/**
 * LabSeal: A round stamp-style seal (SVG):
 * - Two concentric rings
 * - A laurel-like ring of small leaves
 * - Blank center with a check mark
 * - The label under it comes from props (never baked into the image)
 * If the asset seal-lab exists, shows it instead.
 */
export const LabSeal: React.FC<LabSealProps> = ({
  size = 56,
  label,
  className = '',
}) => {
  const customAssetUrl = getAssetUrl('seal-lab');

  // Generate 16 laurel leaf pairs radially around the seal ring
  const leafAngles = [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5];

  return (
    <div className={`inline-flex flex-col items-center justify-center shrink-0 ${className}`}>
      <div
        className="relative flex items-center justify-center rounded-full overflow-hidden"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        {customAssetUrl ? (
          <img
            src={customAssetUrl}
            alt={label || 'Lab partner seal'}
            width={size}
            height={size}
            className="w-full h-full object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full select-none"
            fill="none"
            aria-hidden="true"
          >
            {/* Subtle soft background circle */}
            <circle cx="50" cy="50" r="48" fill="#F4FAFA" />

            {/* Concentric Ring 1: Outer circle */}
            <circle
              cx="50"
              cy="50"
              r="46"
              stroke="#0C6478"
              strokeWidth="1.8"
            />

            {/* Concentric Ring 2: Inner boundary circle */}
            <circle
              cx="50"
              cy="50"
              r="34"
              stroke="#0C6478"
              strokeWidth="1"
              strokeDasharray="2.5 2.5"
            />

            {/* Laurel-like ring of small leaves between rings */}
            <g id="laurel-wreath">
              {leafAngles.map((angle) => (
                <g key={angle} transform={`rotate(${angle} 50 50)`}>
                  {/* Left leaf */}
                  <path
                    d="M 50,10 C 47,12 47,15 50,17 C 51,15 51,12 50,10 Z"
                    fill="#15919B"
                    opacity="0.85"
                  />
                  {/* Right leaf */}
                  <path
                    d="M 50,10 C 53,12 53,15 50,17 C 49,15 49,12 50,10 Z"
                    fill="#15919B"
                    opacity="0.85"
                  />
                </g>
              ))}
            </g>

            {/* Blank Center with crisp clean checkmark */}
            <circle cx="50" cy="50" r="26" fill="#FFFFFF" stroke="#0C6478" strokeWidth="1.2" />

            <path
              d="M 40,50 L 47,57 L 62,42"
              stroke="#0C6478"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        )}
      </div>

      {/* Label under the seal (never baked into the image) */}
      {label && (
        <span className="text-[11px] font-bold text-[#0C6478] tracking-tight text-center mt-1 max-w-[120px] leading-tight font-sans">
          {label}
        </span>
      )}
    </div>
  );
};

export default LabSeal;
