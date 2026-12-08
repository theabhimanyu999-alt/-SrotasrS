import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../state/AppContext';

export interface CollectionTicksProps {
  homeAvailable?: boolean;
  className?: string;
}

/**
 * CollectionTicks component (Milestone J2)
 * Renders an inline row with 13px medium navy text and 14px gap.
 * - If homeAvailable: Green check (#1E9E6A) + "Home collection", Green check + "Lab visit"
 * - If not homeAvailable: ONLY Green check + "Lab visit" (no cross, no dash, no grey item, no "not available" text)
 */
export const CollectionTicks: React.FC<CollectionTicksProps> = ({
  homeAvailable = true,
  className = '',
}) => {
  const { language } = useApp();

  const homeText = language === 'hi' ? 'घर से कलेक्शन' : 'Home collection';
  const labText = language === 'hi' ? 'लैब विज़िट' : 'Lab visit';

  return (
    <div
      className={`flex flex-row items-center gap-[14px] text-[13px] font-medium text-[#213A58] dark:text-[#EAF0F7] ${className}`}
      aria-label={
        homeAvailable
          ? `${homeText}, ${labText}`
          : labText
      }
    >
      {homeAvailable && (
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <Check
            className="w-3.5 h-3.5 text-[#1E9E6A] stroke-[2.5] shrink-0"
            aria-hidden="true"
          />
          <span>{homeText}</span>
        </span>
      )}

      <span className="inline-flex items-center gap-1.5 shrink-0">
        <Check
          className="w-3.5 h-3.5 text-[#1E9E6A] stroke-[2.5] shrink-0"
          aria-hidden="true"
        />
        <span>{labText}</span>
      </span>
    </div>
  );
};

export default CollectionTicks;
