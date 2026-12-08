import React from 'react';
import { Star } from 'lucide-react';
import type { ReviewRecord } from '../../services/types';
import { formatUiDate } from '../../utils/formatters';

export interface ReviewCardProps {
  review: ReviewRecord;
}

function formatReviewerName(raw: string): string {
  const parts = raw.trim().split(/\s+/);
  if (parts.length <= 1) return raw;
  return `${parts[0]} ${parts[1][0]}.`;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const shortName = formatReviewerName(review.customerName);
  const initial = shortName[0]?.toUpperCase() || 'A';

  return (
    <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center font-bold text-[14px] shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#0B2B33]">
              {shortName}
            </div>
            <div className="doc-small text-[#788F99] tabular-nums">
              {formatUiDate(review.createdAt)}
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-0.5 shrink-0" aria-label={`${review.rating} stars`}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className={`w-3.5 h-3.5 ${
                idx < Math.round(review.rating)
                  ? 'fill-[#A86A0A] text-[#A86A0A]'
                  : 'text-[#788F99]/30'
              }`}
            />
          ))}
        </div>
      </div>

      <p className="doc-body text-[#0B2B33]">{review.text}</p>

      {(review.doctorReply || review.srotasReply) && (
        <div className="pt-2.5 mt-0.5 border-t border-[#0B2B33]/[0.06] doc-small text-[#5B7480]">
          <span className="font-semibold text-[#0F5C6B]">Reply: </span>
          <span>{review.doctorReply || review.srotasReply}</span>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
