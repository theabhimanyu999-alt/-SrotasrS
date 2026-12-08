import React from 'react';
import { Share2 } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { brand } from '../../config/brand';

export interface ReferCardProps {
  className?: string;
}

export const ReferCard: React.FC<ReferCardProps> = ({ className = '' }) => {
  const { openShare, strings } = useApp();
  const shareStrings = strings.share || {};

  return (
    <div
      onClick={() => openShare()}
      role="button"
      tabIndex={0}
      aria-label={shareStrings.referFriendTitle || 'Refer a friend or family'}
      className={`bg-white rounded-[24px] p-4 border border-[#0C6478]/15 shadow-2xs hover:border-[#0C6478]/35 transition-all cursor-pointer select-none group flex items-start justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
          <Share2 className="w-5 h-5 text-[#0C6478]" />
        </div>
        <div>
          <h4 className="text-[13px] font-extrabold text-[#213A58] font-heading group-hover:text-[#0C6478] transition-colors leading-tight">
            {shareStrings.referFriendTitle || 'Refer a friend or family'}
          </h4>
          <p className="text-[11px] text-[#5B7186] mt-1 leading-relaxed max-w-[280px]">
            {shareStrings.referFriendDesc ||
              `Help loved ones book lab tests and doctor visits with ${brand.name}.`}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          openShare();
        }}
        className="h-9 px-3 rounded-full bg-[#EAF6F6] hover:bg-[#0C6478] text-[#0C6478] hover:text-white transition-colors text-[11px] font-bold flex items-center gap-1 shrink-0 mt-1"
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>{shareStrings.shareWithFamily || 'Share invite'}</span>
      </button>
    </div>
  );
};

export default ReferCard;
