import React from 'react';
import { Check, Clock } from 'lucide-react';

export interface TimelineStatusItem {
  id: string;
  title: string;
  subtitle?: string;
  timeLabel?: string;
  state: 'completed' | 'active' | 'pending';
}

export interface TimelineStatusProps {
  items: TimelineStatusItem[];
  className?: string;
}

export const TimelineStatus: React.FC<TimelineStatusProps> = ({
  items,
  className = '',
}) => {
  return (
    <div className={`rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3 ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const isDone = item.state === 'completed';
        const isActive = item.state === 'active';

        return (
          <div key={item.id} className="flex items-stretch gap-3">
            <div className="flex flex-col items-center shrink-0 w-6">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                  isDone
                    ? 'bg-[#EAF7F4] border-[#0F5C6B]/30 text-[#0F5C6B]'
                    : isActive
                    ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                    : 'bg-white border-[#0B2B33]/15 text-[#788F99]'
                }`}
              >
                {isDone ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <Clock className="w-3.5 h-3.5" />
                )}
              </div>
              {!isLast && (
                <div
                  className={`w-[2px] flex-1 min-h-[16px] my-1 ${
                    isDone ? 'bg-[#0F5C6B]/30' : 'bg-[#0B2B33]/10'
                  }`}
                />
              )}
            </div>

            <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-2'}`}>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`doc-body ${
                    isActive
                      ? 'font-bold text-[#0B2B33]'
                      : isDone
                      ? 'font-semibold text-[#0F5C6B]'
                      : 'text-[#5B7480]'
                  }`}
                >
                  {item.title}
                </span>
                {item.timeLabel && (
                  <span className="doc-small text-[#788F99] tabular-nums shrink-0">
                    {item.timeLabel}
                  </span>
                )}
              </div>
              {item.subtitle && (
                <p className="doc-small text-[#5B7480] mt-0.5">{item.subtitle}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TimelineStatus;
