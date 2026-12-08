import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../state/AppContext';

export interface PricePromiseCardProps {
  className?: string;
}

/**
 * PricePromiseCard:
 * "Clear prices, shown before you pay."
 * Soft tinted card with no link, no collection wording, no divider line.
 * Placed on: Cart, booking review, package detail. (NOT on Home).
 */
export const PricePromiseCard: React.FC<PricePromiseCardProps> = ({
  className = '',
}) => {
  const { strings } = useApp();
  const showcaseStrings = strings.showcase || {};

  return (
    <div
      className={`bg-[#EAF6F6] rounded-[22px] p-4 border border-[#0C6478]/15 flex items-start gap-3 select-none ${className}`}
    >
      <div className="w-9 h-9 rounded-xl bg-white text-[#0C6478] flex items-center justify-center shrink-0 border border-[#0C6478]/15 shadow-2xs">
        <ShieldCheck className="w-5 h-5 text-[#0C6478]" />
      </div>

      <div className="flex-1">
        <h4 className="text-[13px] font-extrabold text-[#213A58] font-heading leading-tight">
          {showcaseStrings.pricePromiseTitle || 'Clear prices, shown before you pay.'}
        </h4>
      </div>
    </div>
  );
};

export default PricePromiseCard;
