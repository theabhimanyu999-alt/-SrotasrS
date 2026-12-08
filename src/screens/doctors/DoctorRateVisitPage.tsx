import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Star } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { formatUiDate } from '../../utils/formatters';
import { DoctorPageShell, ImageSlot } from '../../components/doctors';

export interface DoctorRateVisitPageProps {
  appointmentId: string;
}

export const DoctorRateVisitPage: React.FC<DoctorRateVisitPageProps> = ({
  appointmentId,
}) => {
  const { language, strings, appointments, popNav, refreshAppointments, navigate } = useApp();
  const docCopy = (strings.doctorsSection || {}) as any;

  const aptRecord = useMemo(() => {
    void appointments;
    return srotasServices.repositories.appointments.getById(appointmentId);
  }, [appointmentId, appointments]);

  const existingReview = useMemo(() => {
    void appointments;
    const reviews = srotasServices.repositories.reviews.getAll();
    if (aptRecord?.ratedReviewId) {
      return reviews.find((r) => r.id === aptRecord.ratedReviewId);
    }
    return reviews.find((r) => r.appointmentId === appointmentId);
  }, [appointmentId, aptRecord, appointments]);

  const [listening, setListening] = useState(5);
  const [clarity, setClarity] = useState(5);
  const [waitTime, setWaitTime] = useState(4);
  const [clinicScore, setClinicScore] = useState(5);
  const [note, setNote] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedDone, setSubmittedDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!aptRecord) {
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
            {docCopy.rateVisitTitle || 'Rate your visit'}
          </h1>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_visits',
            title: language === 'hi' ? 'अपॉइंटमेंट नहीं मिला' : 'Visit not found',
            subtitle:
              language === 'hi'
                ? 'कृपया विज़िट सूची पर वापस जाएँ।'
                : 'Return to your visits list to check other appointments.',
            primaryLabel: docCopy.allVisitsBtn || 'All visits',
            onPrimary: () => navigate('doctorVisits'),
          }}
        >
          <div />
        </DoctorPageShell>
      </div>
    );
  }

  const categories: Array<{
    key: string;
    label: string;
    value: number;
    setValue: (val: number) => void;
  }> = [
    {
      key: 'listening',
      label: docCopy.rateListening || 'Listening',
      value: listening,
      setValue: setListening,
    },
    {
      key: 'clarity',
      label: docCopy.rateClarity || 'Clarity',
      value: clarity,
      setValue: setClarity,
    },
    {
      key: 'waitTime',
      label: docCopy.rateWaitTime || 'Wait time',
      value: waitTime,
      setValue: setWaitTime,
    },
    {
      key: 'clinic',
      label: docCopy.rateClinic || 'Clinic',
      value: clinicScore,
      setValue: setClinicScore,
    },
  ];

  const handleSubmit = () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = srotasServices.booking.submitVisitReview({
      appointmentId: aptRecord.id,
      listening,
      clarity,
      waitTime,
      clinic: clinicScore,
      text: note.trim(),
      wouldRecommend,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(
        res.error ||
          (language === 'hi'
            ? 'समीक्षा सहेजी नहीं जा सकी।'
            : 'Could not save your rating.')
      );
      return;
    }
    refreshAppointments();
    setSubmittedDone(true);
  };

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
        <div className="min-w-0 flex-1">
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.rateVisitTitle || 'Rate your visit'}
          </h1>
          <p className="doc-small text-[#5B7480]">
            {aptRecord.doctorName} · {formatUiDate(aptRecord.date || aptRecord.dateISO || '')}
          </p>
        </div>
      </header>

      <DoctorPageShell language={language}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {submittedDone ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col items-center text-center gap-4">
              <div className="w-36">
                <ImageSlot slot="review_thanks" ratio="4:3" rounded="md" className="w-full" />
              </div>
              <div className="max-w-[290px]">
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.reviewThanksTitle || 'Thank you for rating your visit'}
                </h2>
                <p className="doc-body text-[#5B7480] mt-1">
                  {(
                    docCopy.reviewThanksSub ||
                    "Your verified feedback has been added to {doctor}'s profile."
                  ).replace('{doctor}', aptRecord.doctorName)}
                </p>
              </div>
              <button
                type="button"
                onClick={popNav}
                className="min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
              >
                {docCopy.backToVisitBtn || 'Back to visit'}
              </button>
            </div>
          ) : existingReview ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="doc-card-title text-[#0B2B33]">
                  {docCopy.alreadyRatedTitle || 'Your verified review'}
                </h2>
                <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#A86A0A] tabular-nums">
                  <Star className="w-4 h-4 fill-[#A86A0A] text-[#A86A0A]" />
                  <span>{existingReview.rating}/5</span>
                </span>
              </div>
              {existingReview.subRatings && (
                <div className="grid grid-cols-2 gap-2 text-[12px] text-[#5B7480] tabular-nums">
                  <span>
                    {docCopy.rateListening || 'Listening'}: {existingReview.subRatings.listening}/5
                  </span>
                  <span>
                    {docCopy.rateClarity || 'Clarity'}: {existingReview.subRatings.clarity}/5
                  </span>
                  <span>
                    {docCopy.rateWaitTime || 'Wait time'}: {existingReview.subRatings.punctuality}/5
                  </span>
                  <span>
                    {docCopy.rateClinic || 'Clinic'}: {existingReview.subRatings.clinic}/5
                  </span>
                </div>
              )}
              {existingReview.text && (
                <p className="doc-body text-[#0B2B33] bg-[#EAF7F4] rounded-[14px] p-3">
                  {existingReview.text}
                </p>
              )}
              <button
                type="button"
                onClick={popNav}
                className="min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
              >
                {docCopy.backToVisitBtn || 'Back to visit'}
              </button>
            </div>
          ) : (
            <>
              {/* 4 tap ratings */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-4">
                {categories.map((cat) => (
                  <div key={cat.key} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="doc-card-title text-[#0B2B33]">{cat.label}</span>
                      <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums">
                        {cat.value} / 5
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((score) => {
                        const active = score <= cat.value;
                        return (
                          <button
                            key={score}
                            type="button"
                            onClick={() => cat.setValue(score)}
                            aria-label={`${cat.label} ${score}`}
                            className={`min-h-[44px] rounded-[14px] font-semibold text-[14px] tabular-nums inline-flex items-center justify-center gap-1 cursor-pointer ${
                              active
                                ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                                : 'bg-white text-[#5B7480] border border-[#0B2B33]/[0.1]'
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                active ? 'fill-[#A86A0A] text-[#A86A0A]' : 'text-[#788F99]'
                              }`}
                            />
                            <span>{score}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional note up to 300 chars */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2">
                <label className="doc-card-title text-[#0B2B33]" htmlFor="rate-visit-note">
                  {docCopy.rateOptionalNote || 'Share more (optional, up to 300 characters)'}
                </label>
                <textarea
                  id="rate-visit-note"
                  rows={3}
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 300))}
                  placeholder={docCopy.rateNotePlaceholder || 'What went well or could be clearer?'}
                  className="w-full rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 p-3 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                />
                <div className="text-right doc-small text-[#788F99] tabular-nums">
                  {note.length} / 300
                </div>
              </div>

              {/* Would you recommend? */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <span className="doc-card-title text-[#0B2B33]">
                  {docCopy.wouldRecommendQ || 'Would you recommend this doctor?'}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWouldRecommend(true)}
                    className={`min-h-[44px] px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      wouldRecommend
                        ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                        : 'bg-white border border-[#0B2B33]/12 text-[#0B2B33]'
                    }`}
                  >
                    {wouldRecommend && <Check className="w-4 h-4" />}
                    <span>{docCopy.recommendYes || 'Yes'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWouldRecommend(false)}
                    className={`min-h-[44px] px-4 rounded-full text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      !wouldRecommend
                        ? 'bg-[#EAF7F4] border border-[#0F5C6B] text-[#0F5C6B]'
                        : 'bg-white border border-[#0B2B33]/12 text-[#0B2B33]'
                    }`}
                  >
                    {!wouldRecommend && <Check className="w-4 h-4" />}
                    <span>{docCopy.recommendNo || 'No'}</span>
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-[16px] px-3.5 py-2.5 bg-white border border-[#D64545]/40 text-[#D64545] doc-small font-semibold">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="min-h-[48px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
              >
                {docCopy.submitReviewBtn || 'Submit review'}
              </button>
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorRateVisitPage;
