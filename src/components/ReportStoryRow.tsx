import React from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import { useApp } from '../state/AppContext';

interface ReportStoryRowProps {
  className?: string;
  onClick?: () => void;
}

export const ReportStoryRow: React.FC<ReportStoryRowProps> = ({
  className = '',
  onClick,
}) => {
  const { strings, language, openReportStory } = useApp();
  const t = (strings as any).reportStory || (strings as any).showcase || {};

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      openReportStory();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full bg-white rounded-[22px] p-3.5 border border-[#0C6478]/12 shadow-[0_2px_12px_rgba(12,100,120,0.05)] hover:border-[#0C6478]/35 transition-all flex items-center justify-between text-left cursor-pointer group active:scale-[0.99] select-none min-w-0 ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
        {/* 36px tinted square with spark icon */}
        <div className="w-9 h-9 rounded-xl bg-[#EAF6F6] text-[#0C6478] flex items-center justify-center shrink-0 border border-[#0C6478]/10 group-hover:bg-[#0C6478] group-hover:text-white transition-colors shadow-2xs">
          <Sparkles className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="text-[14px] font-extrabold text-[#213A58] group-hover:text-[#0C6478] transition-colors leading-snug truncate">
            {t.includedTitle || (language === 'hi' ? 'रिपोर्ट स्टोरी शामिल' : 'Report Story included')}
          </h4>
          <p className="text-[12px] text-[#5B7186] mt-0.5 leading-tight truncate">
            {t.includedSubline || (language === 'hi' ? 'हर नतीजा, समझाया हुआ।' : 'Every result, explained.')}
          </p>
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-[#0C6478] group-hover:translate-x-0.5 transition-transform shrink-0" />
    </button>
  );
};

export default ReportStoryRow;
