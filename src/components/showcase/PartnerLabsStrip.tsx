import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService, { LabItem } from '../../data/dataService';
import { LabSeal } from '../texture';
import { formatDemoLabel } from '../../config/demo';

export interface PartnerLabsStripProps {
  className?: string;
  showTitle?: boolean;
}

export const PartnerLabsStrip: React.FC<PartnerLabsStripProps> = ({
  className = '',
  showTitle = true,
}) => {
  const { strings, language, navigate } = useApp();
  const labs = dataService.getLabs();
  const showcaseStrings = strings.showcase || {};

  return (
    <div className={`flex flex-col gap-3.5 ${className}`}>
      {showTitle && (
        <div className="px-0.5">
          <h3 className="text-[16px] font-extrabold text-[#213A58] font-heading">
            {showcaseStrings.partnerLabsTitle || (language === 'hi' ? 'पार्टनर लैब' : 'Partner labs')}
          </h3>
          <span className="text-[12px] text-[#5B7186] block truncate">
            {showcaseStrings.partnerLabsSubtitle || (language === 'hi' ? 'पार्टनर लैब' : 'Partner labs')}
          </span>
        </div>
      )}

      {/* Horizontal list of demo labs */}
      <div className="flex gap-3.5 overflow-x-auto pb-1 no-scrollbar snap-x">
        {labs.map((lab: LabItem) => (
          <button
            key={lab.id}
            type="button"
            onClick={() => navigate('aboutSubpage', { subpage: 'partnerStandards' })}
            className="snap-start shrink-0 w-[280px] bg-white rounded-[24px] p-4.5 border border-[#0C6478]/12 hover:border-[#0C6478]/35 shadow-[0_2px_12px_rgba(12,100,120,0.05)] flex items-center justify-between gap-3 text-left select-none cursor-pointer transition-all active:scale-[0.99] group"
          >
            <div className="flex-1 pr-1 min-w-0">
              {(() => {
                const badgeText = formatDemoLabel(showcaseStrings.demoPartnerBadge || '');
                return badgeText ? (
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF6F6] text-[#0C6478] mb-1.5 uppercase tracking-wide">
                    {badgeText}
                  </span>
                ) : null;
              })()}
              <h4 className="text-[14px] font-extrabold text-[#213A58] font-heading truncate group-hover:text-[#0C6478] transition-colors">
                {formatDemoLabel(lab.name)}
              </h4>
              <p className="text-[12px] text-[#5B7186] mt-0.5 line-clamp-2">
                {dataService.getVerifiedLabAccreditation(lab.id)?.accreditation ||
                  (language === 'hi' ? 'पार्टनर लैब में जाँच' : 'Partner diagnostic lab')}
              </p>
              <div className="flex items-center justify-between gap-2 mt-2">
                <span className="text-[11px] font-semibold text-[#0C6478] bg-[#F4FAFA] px-2 py-0.5 rounded-md border border-[#0C6478]/10">
                  {lab.report_time_hours} hrs report
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#0C6478]/60 group-hover:text-[#0C6478]" />
              </div>
            </div>

            <div className="shrink-0 flex items-center justify-center">
              <LabSeal
                size={50}
                label={
                  dataService.getVerifiedLabAccreditation(lab.id)?.accreditation
                    ? 'VERIFIED'
                    : 'PARTNER'
                }
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PartnerLabsStrip;
