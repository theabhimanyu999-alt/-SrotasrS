import React, { useEffect, useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import dataService from '../../data/dataService';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';
import { formatUiDate } from '../../utils/formatters';
import {
  Badge,
  Chip,
  EmptyState,
  ErrorState,
  Header,
  Rating,
  Skeleton,
} from '../../components/ui';

interface VerifiedReviewsPageProps {
  itemId?: string;
  itemType?: 'package' | 'test';
  itemName?: string;
}

export const VerifiedReviewsPage: React.FC<VerifiedReviewsPageProps> = ({
  itemId,
  itemName,
}) => {
  const {
    strings,
    cart,
    popNav,
    resetNav,
    openCart,
    verifiedReviews,
    language,
    hasVisitedScreen,
    markScreenVisited,
  } = useApp();
  const [retryTick, setRetryTick] = useState(0);

  const rStrings = strings.reviews;
  const visitKey = `verifiedReviewsPage:${itemId || 'all'}`;
  const [skeletonReady, setSkeletonReady] = useState<boolean>(() =>
    hasVisitedScreen(visitKey)
  );
  const [filterMode, setFilterMode] = useState<'verified' | 'withText' | 'newest'>('verified');

  useEffect(() => {
    if (hasVisitedScreen(visitKey)) {
      setSkeletonReady(true);
      return;
    }
    setSkeletonReady(false);
    const t = setTimeout(() => {
      markScreenVisited(visitKey);
      setSkeletonReady(true);
    }, 180);
    return () => clearTimeout(t);
  }, [visitKey, hasVisitedScreen, markScreenVisited]);

  const scopedReviews = useMemo(() => {
    const all = verifiedReviews || [];
    if (!itemId) return all;
    return all.filter((r) => !r.targetId || r.targetId === itemId);
  }, [verifiedReviews, itemId]);

  const summary = useMemo(
    () =>
      dataService.getRatingSummary(
        scopedReviews,
        SROTAS_CONFIG.decisions.D14_reviews.minForAverage
      ),
    [scopedReviews]
  );

  const ratingBars = useMemo(() => {
    const total = scopedReviews.length;
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = scopedReviews.filter((r) => Math.round(r.rating) === stars).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { stars, count, pct };
    });
  }, [scopedReviews]);

  const filteredReviews = useMemo(() => {
    let list = [...scopedReviews];
    if (filterMode === 'verified') {
      list = list.filter((r) => r.verified);
    } else if (filterMode === 'withText') {
      list = list.filter((r) => r.text && r.text.trim().length > 0);
    }
    list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return list;
  }, [scopedReviews, filterMode]);

  if (!Array.isArray(verifiedReviews)) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-48">
        <Header
          variant="plain"
          title={rStrings.headerTitle}
          subtitle={itemName}
          onBack={popNav}
          cartCount={cart.length}
          onCartClick={openCart}
        />
        <div className="p-4">
          <ErrorState
            title={language === 'hi' ? 'समीक्षाएं लोड नहीं हो सकीं' : 'Reviews unavailable'}
            message={
              language === 'hi'
                ? 'हम इस समय सत्यापित समीक्षाएं लोड नहीं कर सके। कृपया पुनः प्रयास करें या होम पर जाएँ।'
                : 'We could not load verified reviews right now. Please try again or return Home.'
            }
            retryLabel={language === 'hi' ? 'पुनः प्रयास करें' : 'Try again'}
            onRetry={() => setRetryTick((prev) => prev + 1)}
            goHomeLabel={language === 'hi' ? 'होम पर जाएँ' : 'Go Home'}
            onGoHome={resetNav}
          />
        </div>
      </div>
    );
  }

  return (
    <div key={retryTick} className="min-h-screen bg-[#F3F9F9] flex flex-col font-sans pb-48 select-none">
      <Header
        variant="plain"
        title={rStrings.headerTitle}
        subtitle={itemName}
        onBack={popNav}
        cartCount={cart.length}
        onCartClick={openCart}
      />

      {!skeletonReady ? (
        <div className="p-4">
          <Skeleton variant="list" count={4} />
        </div>
      ) : (
        <div className="px-4 pt-3 flex flex-col gap-4">
          {/* 5-to-1 Rating Breakdown Card */}
          <div className="bg-white rounded-[22px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-extrabold text-[#0B2B33] font-heading">
                {rStrings.ratingSummaryTitle}
              </h2>
              <Rating
                average={summary.average ?? undefined}
                count={summary.count}
                minForAverage={SROTAS_CONFIG.decisions.D14_reviews.minForAverage}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              {ratingBars.map((bar) => (
                <div key={bar.stars} className="flex items-center gap-2.5 text-[12px]">
                  <span className="w-14 font-semibold text-[#5B7480] shrink-0">
                    {rStrings.starsCount.replace('{n}', String(bar.stars))}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#EAF7F4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F4A62A]"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-bold text-[#0B2B33] tabular-nums shrink-0">
                    {bar.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <Chip
              label={rStrings.filterVerified}
              selected={filterMode === 'verified'}
              onClick={() => setFilterMode('verified')}
            />
            <Chip
              label={rStrings.filterWithText}
              selected={filterMode === 'withText'}
              onClick={() => setFilterMode('withText')}
            />
            <Chip
              label={rStrings.filterNewest}
              selected={filterMode === 'newest'}
              onClick={() => setFilterMode('newest')}
            />
          </div>

          {/* Real Reviews OR Cold Start EmptyState */}
          {filteredReviews.length > 0 ? (
            <div className="flex flex-col gap-3">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-[20px] p-4 border border-[#DCE8EA] shadow-[var(--shadow-e1)] flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'text-[#F4A62A] fill-[#F4A62A]'
                              : 'text-[#DCE8EA]'
                          }`}
                        />
                      ))}
                    </div>
                    <Badge
                      label={
                        rev.isPilotTestimonial
                          ? rStrings.pilotBadge
                          : rStrings.verifiedBadge
                      }
                      tone="mint"
                    />
                  </div>

                  {rev.text && (
                    <p className="text-[13.5px] text-[#0B2B33] leading-relaxed">
                      {rev.text}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11.5px] text-[#5B7480] pt-2 border-t border-[#DCE8EA]">
                    <span className="font-bold text-[#0B2B33]">
                      {rev.customerName} · {rStrings.verifiedCustomer}
                    </span>
                    <span>{formatUiDate(rev.createdAt)}</span>
                  </div>

                  {rev.srotasReply && (
                    <div className="mt-1 rounded-2xl bg-[#F3F9F9] border border-[#DCE8EA] p-3">
                      <div className="text-[11px] font-bold text-[#0F5C6B]">
                        {rStrings.srotasReplyLabel}
                      </div>
                      <p className="text-[12.5px] text-[#0B2B33] mt-0.5 leading-relaxed">
                        {rev.srotasReply}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Star className="w-6 h-6 text-[#F4A62A] fill-[#F4A62A]" />}
              title={rStrings.emptyTitle}
              description={rStrings.emptyDesc}
              actionLabel={rStrings.backCta}
              onAction={popNav}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default VerifiedReviewsPage;
