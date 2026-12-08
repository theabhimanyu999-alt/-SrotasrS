import React, { useMemo, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import {
  getAllDoctorProfiles,
  getDoctorReviews,
} from '../../data/doctorsDiscovery';
import { ConcernChip, DoctorPageShell, ReviewCard } from '../../components/doctors';

export interface DoctorReviewsPageProps {
  doctorId: string;
}

type ReviewFilterKey = 'all' | 'replies' | 'five' | 'verified';

export const DoctorReviewsPage: React.FC<DoctorReviewsPageProps> = ({ doctorId }) => {
  const { language, strings, popNav, resetNav, setActiveTab } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);

  const [filter, setFilter] = useState<ReviewFilterKey>('all');

  const doctor = getAllDoctorProfiles().find((d) => d.id === doctorId);
  const allReviews = useMemo(() => getDoctorReviews(doctorId), [doctorId]);

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  const hasEnoughReviews = doctor ? doctor.reviewCount >= 5 : false;

  const filteredReviews = useMemo(() => {
    if (!hasEnoughReviews) return [];
    return allReviews.filter((r) => {
      if (filter === 'replies') return Boolean(r.doctorReply || r.srotasReply);
      if (filter === 'five') return Math.round(r.rating) === 5;
      if (filter === 'verified') return r.verified;
      return true;
    });
  }, [allReviews, filter, hasEnoughReviews]);

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.reviewsTitle || 'Reviews'}
          </h1>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_doctors',
            title: docCopy.noDoctorsTitle || 'Doctor profile unavailable.',
            subtitle: docCopy.errorSub || 'Please try again or return to Doctors.',
            primaryLabel: docCopy.goToDoctorsBtn || 'Go to Doctors',
            onPrimary: handleBackToDoctors,
          }}
        >
          <div />
        </DoctorPageShell>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={popNav}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.reviewsTitle || 'Reviews'}
          </h1>
          <p className="doc-small text-[#5B7480]">{doctor.name}</p>
        </div>
      </header>

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {!hasEnoughReviews ? (
            <section className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-2">
              <span className="self-start px-2.5 py-1 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold">
                {docCopy.newDoctorBadge || 'New'}
              </span>
              <h2 className="doc-card-title text-[#0B2B33]">{doctor.name}</h2>
              <p className="doc-body text-[#5B7480]">
                {docCopy.reviewNewOnSrotas ||
                  'New on Srotas. Patient feedback appears once 5 visits are reviewed.'}
              </p>
            </section>
          ) : (
            <>
              {/* Overall score card */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[28px] leading-none font-bold text-[#0B2B33] tabular-nums">
                    {doctor.ratingAverage?.toFixed(1) || '4.8'}
                  </span>
                  <Star className="w-5 h-5 fill-[#A86A0A] text-[#A86A0A]" />
                </div>
                <p className="doc-small text-[#5B7480] tabular-nums">
                  {doctor.reviewCount}{' '}
                  {language === 'hi' ? 'समीक्षाएँ' : 'verified patient reviews'}
                </p>
              </section>

              {/* Filter chips */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'all', label: docCopy.reviewFilterAll || 'All' },
                    { key: 'replies', label: docCopy.reviewFilterReplies || 'With doctor reply' },
                    { key: 'five', label: docCopy.reviewFilterFiveStar || '5 stars' },
                    { key: 'verified', label: docCopy.reviewFilterVerified || 'Verified visits' },
                  ] as const
                ).map((chip) => (
                  <ConcernChip
                    key={chip.key}
                    label={chip.label}
                    selected={filter === chip.key}
                    onClick={() => setFilter(chip.key)}
                  />
                ))}
              </div>

              {/* Reviews list */}
              {filteredReviews.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {filteredReviews.map((rev) => (
                    <ReviewCard key={rev.id} review={rev} />
                  ))}
                </div>
              ) : (
                <div className="rounded-[20px] p-5 bg-white doc-card-surface text-center flex flex-col gap-3">
                  <p className="doc-body text-[#5B7480]">
                    {language === 'hi'
                      ? 'इस फ़िल्टर के लिए कोई समीक्षा नहीं मिली।'
                      : 'No reviews match this filter yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold mx-auto cursor-pointer"
                  >
                    {docCopy.reviewFilterAll || 'All'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorReviewsPage;
