import React, { useMemo, useState } from 'react';
import { AlertTriangle, Eye, EyeOff, MessageSquareReply, Star } from 'lucide-react';
import { srotasServices } from '../../services';
import type { ReviewRecord } from '../../services/types';
import { inputClass } from './adminShared';

type ReviewTab = 'all' | 'reported' | 'hidden' | 'visible';

interface AdminReviewsPageProps {
  refreshTick: number;
  onDataChanged: () => void;
}

export const AdminReviewsPage: React.FC<AdminReviewsPageProps> = ({
  refreshTick,
  onDataChanged,
}) => {
  const [tab, setTab] = useState<ReviewTab>('all');
  const [replyTargetId, setReplyTargetId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [hideTargetId, setHideTargetId] = useState<string | null>(null);
  const [hideReason, setHideReason] = useState('');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  const reviews = useMemo(() => srotasServices.admin.getAllDoctorReviews(), [refreshTick]);
  const doctorMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of srotasServices.admin.getAllDoctors(true)) {
      map.set(d.id, d.name);
    }
    return map;
  }, [refreshTick]);

  const counts = useMemo(() => {
    let reported = 0;
    let hidden = 0;
    let visible = 0;
    for (const r of reviews) {
      if (r.reported) reported += 1;
      if (r.hidden) hidden += 1;
      else visible += 1;
    }
    return { all: reviews.length, reported, hidden, visible };
  }, [reviews]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (tab === 'reported') return Boolean(r.reported);
      if (tab === 'hidden') return Boolean(r.hidden);
      if (tab === 'visible') return !r.hidden;
      return true;
    });
  }, [reviews, tab]);

  const handleSaveReply = (rev: ReviewRecord) => {
    const res = srotasServices.admin.moderateReview({
      reviewId: rev.id,
      doctorReply: replyText,
    });
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not save reply.' });
      return;
    }
    setReplyTargetId(null);
    setReplyText('');
    setNotice({ tone: 'ok', text: `Saved clinic reply for ${rev.customerName}'s review.` });
    onDataChanged();
  };

  const handleHideReview = (rev: ReviewRecord) => {
    if (!hideReason.trim()) {
      setNotice({ tone: 'err', text: 'Enter a moderation reason before hiding a review.' });
      return;
    }
    const res = srotasServices.admin.moderateReview({
      reviewId: rev.id,
      hide: true,
      hiddenReason: hideReason.trim(),
    });
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not hide review.' });
      return;
    }
    setHideTargetId(null);
    setHideReason('');
    setNotice({
      tone: 'ok',
      text: 'Review hidden from public profiles. Doctor rating and review count recalculated.',
    });
    onDataChanged();
  };

  const handleUnhide = (rev: ReviewRecord) => {
    const res = srotasServices.admin.moderateReview({ reviewId: rev.id, hide: false });
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not restore review.' });
      return;
    }
    setNotice({ tone: 'ok', text: 'Review restored and doctor rating recalculated.' });
    onDataChanged();
  };

  const handleDismissReport = (rev: ReviewRecord) => {
    const res = srotasServices.admin.moderateReview({ reviewId: rev.id, dismissReport: true });
    if (!res.ok) {
      setNotice({ tone: 'err', text: res.error || 'Could not dismiss report.' });
      return;
    }
    setNotice({ tone: 'ok', text: 'Dismissed flag on review.' });
    onDataChanged();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-[19px] font-bold text-[#0B2B33] tracking-tight">
            Reviews Moderation
          </h2>
          <p className="text-[13px] text-[#5B7480] mt-0.5">
            Reply as the clinic, resolve reported reviews, or hide abusive feedback with live rating
            recalculation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All', count: counts.all },
              { id: 'reported', label: 'Reported', count: counts.reported },
              { id: 'hidden', label: 'Hidden', count: counts.hidden },
              { id: 'visible', label: 'Visible', count: counts.visible },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] px-3.5 rounded-full text-[13px] font-semibold border whitespace-nowrap cursor-pointer tabular-nums ${
                tab === item.id
                  ? 'bg-[#0F5C6B] text-white border-[#0F5C6B]'
                  : 'bg-[#F3F9F9] text-[#5B7480] border-[#0B2B33]/10'
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-[16px] px-4 py-3 border text-[13.5px] font-semibold flex items-center justify-between gap-2 ${
            notice.tone === 'ok'
              ? 'bg-[#EAF7F4] border-[#1E9E6A]/35 text-[#0B2B33]'
              : 'bg-[#FDF0F0] border-[#D64545]/35 text-[#D64545]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[12px] underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-8 text-center">
          <p className="text-[15px] font-bold text-[#0B2B33]">No reviews in this queue</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((rev) => {
            const docName =
              rev.targetName || (rev.targetId ? doctorMap.get(rev.targetId) : undefined) || 'Doctor';

            return (
              <div
                key={rev.id}
                className="bg-white rounded-[20px] border border-[#0B2B33]/[0.08] p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14.5px] font-bold text-[#0B2B33]">
                      {rev.customerName}
                    </span>
                    <span className="text-[12.5px] text-[#5B7480]">for {docName}</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12px] font-bold tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rev.rating.toFixed(1)}</span>
                    </span>
                    {rev.reported && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF6E8] text-[#A86A0A] border border-[#A86A0A]/30 text-[11.5px] font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Reported</span>
                      </span>
                    )}
                    {rev.hidden && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FDF0F0] text-[#D64545] border border-[#D64545]/25 text-[11.5px] font-semibold">
                        Hidden
                      </span>
                    )}
                  </div>
                  <span className="text-[12px] text-[#788F99] tabular-nums">{rev.createdAt}</span>
                </div>

                <p className="text-[13.5px] text-[#0B2B33] leading-relaxed">{rev.text}</p>

                {rev.reportReason && (
                  <p className="text-[12.5px] text-[#A86A0A] bg-[#FEF6E8] px-3 py-2 rounded-[12px]">
                    Report note: {rev.reportReason}
                  </p>
                )}

                {rev.hiddenReason && rev.hidden && (
                  <p className="text-[12.5px] text-[#D64545] bg-[#FDF0F0] px-3 py-2 rounded-[12px]">
                    Hidden reason: {rev.hiddenReason}
                  </p>
                )}

                {rev.doctorReply && (
                  <div className="rounded-[12px] bg-[#EAF7F4] px-3.5 py-2.5 text-[13px] text-[#0B2B33]">
                    <span className="font-bold text-[#0F5C6B]">Clinic reply: </span>
                    <span>{rev.doctorReply}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                  <button
                    type="button"
                    onClick={() => {
                      setHideTargetId(null);
                      setReplyTargetId(replyTargetId === rev.id ? null : rev.id);
                      setReplyText(rev.doctorReply || '');
                    }}
                    className="min-h-[44px] px-4 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquareReply className="w-4 h-4" />
                    <span>{rev.doctorReply ? 'Edit reply' : 'Reply'}</span>
                  </button>

                  {rev.hidden ? (
                    <button
                      type="button"
                      onClick={() => handleUnhide(rev)}
                      className="min-h-[44px] px-4 rounded-[12px] bg-[#0F5C6B] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Unhide review</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTargetId(null);
                        setHideTargetId(hideTargetId === rev.id ? null : rev.id);
                        setHideReason('');
                      }}
                      className="min-h-[44px] px-4 rounded-[12px] bg-[#FDF0F0] text-[#D64545] border border-[#D64545]/25 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <EyeOff className="w-4 h-4" />
                      <span>Hide review</span>
                    </button>
                  )}

                  {rev.reported && (
                    <button
                      type="button"
                      onClick={() => handleDismissReport(rev)}
                      className="min-h-[44px] px-4 rounded-[12px] bg-[#F3F9F9] text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                    >
                      Dismiss report
                    </button>
                  )}
                </div>

                {replyTargetId === rev.id && (
                  <div className="rounded-[14px] bg-[#F3F9F9] p-3.5 flex flex-col gap-2.5">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a warm, clear clinic response..."
                      className="w-full px-3.5 py-2 rounded-[12px] bg-white border border-[#0B2B33]/12 text-[13.5px] text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveReply(rev)}
                        className="min-h-[44px] px-4 rounded-[12px] bg-[#0F5C6B] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Save reply
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyTargetId(null)}
                        className="min-h-[44px] px-4 rounded-[12px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {hideTargetId === rev.id && (
                  <div className="rounded-[14px] bg-[#FDF0F0] p-3.5 flex flex-col gap-2.5">
                    <input
                      type="text"
                      value={hideReason}
                      onChange={(e) => setHideReason(e.target.value)}
                      placeholder="Required moderation reason (e.g., Contains patient phone number)"
                      className={`${inputClass} bg-white`}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleHideReview(rev)}
                        className="min-h-[44px] px-4 rounded-[12px] bg-[#D64545] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        Confirm hide
                      </button>
                      <button
                        type="button"
                        onClick={() => setHideTargetId(null)}
                        className="min-h-[44px] px-4 rounded-[12px] bg-white text-[#5B7480] border border-[#0B2B33]/12 text-[13px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
