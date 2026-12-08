import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarPlus,
  FileText,
  Star,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import {
  canModifyAppointmentFree,
  getAppointmentTimestampMs,
  shouldShowStillComingPrompt,
} from '../../services/BookingService';
import type { AppointmentRecord } from '../../services/types';
import {
  getAllDoctorProfiles,
  getSpecialityMeta,
  splitVisitDateAndTime,
} from '../../data/doctorsDiscovery';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import {
  DoctorPageShell,
  StillComingCard,
  VisitPass,
} from '../../components/doctors';

export interface DoctorAllVisitsPageProps {
  initialTab?: 'upcoming' | 'past' | 'cancelled';
  embedded?: boolean;
}

type VisitsTab = 'upcoming' | 'past' | 'cancelled';

function getLifecycleStatusLabel(
  rec: AppointmentRecord,
  docCopy: Record<string, string>,
  language: string
): { label: string; tone: 'mint' | 'teal' | 'amber' | 'danger' } {
  switch (rec.lifecycleState) {
    case 'checked_in':
      return {
        label: docCopy.timelineArrived || (language === 'hi' ? 'आप पहुँच चुके हैं' : 'You have arrived'),
        tone: 'teal',
      };
    case 'in_consultation':
      return {
        label: docCopy.timelineWithDoctor || (language === 'hi' ? 'डॉक्टर के साथ' : 'With the doctor'),
        tone: 'teal',
      };
    case 'completed':
      return {
        label: docCopy.timelineCompleted || (language === 'hi' ? 'पूर्ण' : 'Completed'),
        tone: 'mint',
      };
    case 'cancelled':
      return {
        label: docCopy.timelineCancelled || (language === 'hi' ? 'रद्द' : 'Cancelled'),
        tone: 'danger',
      };
    case 'no_show':
      return {
        label: language === 'hi' ? 'चूक गए' : 'Missed',
        tone: 'amber',
      };
    default:
      return {
        label: docCopy.timelineConfirmed || (language === 'hi' ? 'पुष्ट' : 'Confirmed'),
        tone: 'mint',
      };
  }
}

export const DoctorAllVisitsPage: React.FC<DoctorAllVisitsPageProps> = ({
  initialTab = 'upcoming',
  embedded = false,
}) => {
  const {
    language,
    strings,
    appointments,
    user,
    activePatient,
    popNav,
    pushNav,
    navigate,
    setDoctorBookingDraft,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;
  const [tab, setTab] = useState<VisitsTab>(initialTab);
  const [refreshTick, setRefreshTick] = useState(0);

  const allRecords = useMemo(() => {
    void appointments;
    void refreshTick;
    return srotasServices.repositories.appointments.getAll();
  }, [appointments, refreshTick]);

  const doctorsMap = useMemo(() => {
    return new Map(getAllDoctorProfiles().map((d) => [d.id, d]));
  }, []);

  const reviewsById = useMemo(() => {
    return new Map(
      srotasServices.repositories.reviews.getAll().map((r) => [r.id, r])
    );
  }, [appointments, refreshTick]);

  const upcomingVisits = useMemo(() => {
    return allRecords
      .filter(
        (r) =>
          r.lifecycleState !== 'completed' &&
          r.lifecycleState !== 'cancelled' &&
          r.lifecycleState !== 'no_show'
      )
      .sort((a, b) => {
        const aMs = getAppointmentTimestampMs(a) ?? Number.MAX_SAFE_INTEGER;
        const bMs = getAppointmentTimestampMs(b) ?? Number.MAX_SAFE_INTEGER;
        return aMs - bMs;
      });
  }, [allRecords]);

  const pastVisits = useMemo(() => {
    return allRecords
      .filter((r) => r.lifecycleState === 'completed' || r.lifecycleState === 'no_show')
      .sort((a, b) => {
        const aMs = getAppointmentTimestampMs(a) ?? 0;
        const bMs = getAppointmentTimestampMs(b) ?? 0;
        return bMs - aMs;
      });
  }, [allRecords]);

  const cancelledVisits = useMemo(() => {
    return allRecords
      .filter((r) => r.lifecycleState === 'cancelled')
      .sort((a, b) => {
        const aMs = Date.parse(b.cancelledAtISO || b.updatedAt || '') || 0;
        const bMs = Date.parse(a.cancelledAtISO || a.updatedAt || '') || 0;
        return aMs - bMs;
      });
  }, [allRecords]);

  const handleBookAgain = (rec: AppointmentRecord) => {
    setDoctorBookingDraft({
      doctorId: rec.doctorId,
      step: 2,
      memberName: rec.patientName || activePatient || user.name || 'Rahul Sharma',
      reasons: ['Follow-up'],
      note: '',
      medications: [],
      allergies: [],
      questions: [],
      sharedReportIds: [],
      paymentMode: 'online',
      paymentMethod: 'upi',
      useWallet: false,
    });
    pushNav({ type: 'doctorBooking', doctorId: rec.doctorId, step: 2 });
  };

  const activeList =
    tab === 'upcoming'
      ? upcomingVisits
      : tab === 'past'
      ? pastVisits
      : cancelledVisits;

  const emptyConfig =
    activeList.length === 0
      ? {
          slot: 'empty_no_visits',
          title: docCopy.noVisitsTitle || 'No visits yet',
          subtitle:
            tab === 'past'
              ? docCopy.noPastVisitsSub ||
                'Completed clinic visits and doctor summaries will appear here.'
              : tab === 'cancelled'
              ? docCopy.noCancelledVisitsSub || 'Cancelled visits will appear here.'
              : docCopy.noVisitsSub ||
                'When you book a clinic visit, your pass and summary appear here.',
          primaryLabel: docCopy.findDoctorCta || 'Find a doctor',
          onPrimary: () => navigate('doctors'),
        }
      : undefined;

  const content = (
    <div className={embedded ? 'flex flex-col gap-4' : 'px-4 pt-4 flex flex-col gap-4'}>
      {/* 3 filter chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {(
          [
            {
              key: 'upcoming' as VisitsTab,
              label: docCopy.upcomingTab || 'Upcoming',
              count: upcomingVisits.length,
            },
            {
              key: 'past' as VisitsTab,
              label: docCopy.pastTab || 'Past',
              count: pastVisits.length,
            },
            {
              key: 'cancelled' as VisitsTab,
              label: docCopy.cancelledTab || 'Cancelled',
              count: cancelledVisits.length,
            },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums ${
                active
                  ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                  : 'bg-white text-[#5B7480] border border-[#0B2B33]/[0.08]'
              }`}
            >
              <span>{item.label}</span>
              <span className="text-[11.5px] opacity-80">{item.count}</span>
            </button>
          );
        })}
      </div>

      <DoctorPageShell language={language} empty={emptyConfig}>
        {tab === 'upcoming' && (
          <div className="flex flex-col gap-4">
            {upcomingVisits.map((rec) => {
              const { dateLabel, timeLabel } = splitVisitDateAndTime(rec.slot, rec.date);
              const badge = getLifecycleStatusLabel(rec, docCopy, language);
              const showStillComing = shouldShowStillComingPrompt(rec);
              const canModify = canModifyAppointmentFree(
                rec,
                srotasServices.admin.getSettings().freeRescheduleCancelCutoffHours
              );

              return (
                <div key={rec.id} className="flex flex-col gap-2.5">
                  {rec.clinicDelayMinutes && rec.clinicDelayMinutes > 0 && (
                    <div className="rounded-[16px] px-3.5 py-2.5 bg-white border border-[#A86A0A]/40 text-[#A86A0A] doc-small font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>
                        {(
                          docCopy.clinicDelayBanner ||
                          'The doctor is running about {minutes} minutes late'
                        ).replace('{minutes}', String(rec.clinicDelayMinutes))}
                      </span>
                    </div>
                  )}

                  {showStillComing && (
                    <StillComingCard
                      appointment={rec}
                      onResponded={() => setRefreshTick((v) => v + 1)}
                    />
                  )}

                  <VisitPass
                    appointmentId={rec.id}
                    checkInToken={rec.checkInToken}
                    doctorName={rec.doctorName}
                    specialty={rec.specialty}
                    clinicName={rec.clinic}
                    dateLabel={dateLabel}
                    timeLabel={timeLabel}
                    patientName={rec.patientName}
                    statusLabel={badge.label}
                    statusTone={badge.tone}
                    language={language}
                    onClick={() => pushNav({ type: 'doctorVisitDetail', appointmentId: rec.id })}
                  />

                  <div className="flex items-center justify-between px-1 text-[12px] text-[#5B7480]">
                    <span>
                      {rec.paymentMode === 'pay_at_clinic'
                        ? docCopy.payAtClinicStatus || 'Pay at clinic'
                        : docCopy.paidOnlineStatus || 'Paid online'}{' '}
                      · {formatPrice(rec.fee)}
                    </span>
                    <span className="font-semibold text-[#0F5C6B]">
                      {canModify
                        ? language === 'hi'
                          ? 'विवरण और बदलाव देखें'
                          : 'View pass & manage'
                        : language === 'hi'
                        ? 'पास खोलें'
                        : 'Open pass'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'past' && (
          <div className="flex flex-col gap-3">
            {pastVisits.map((rec) => {
              const doc = doctorsMap.get(rec.doctorId);
              const spec = getSpecialityMeta(doc?.specialty || rec.specialty);
              const existingReview = rec.ratedReviewId
                ? reviewsById.get(rec.ratedReviewId)
                : undefined;
              const isCompleted = rec.lifecycleState === 'completed';

              return (
                <div
                  key={rec.id}
                  className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {rec.doctorName}
                      </h3>
                      <p className="doc-small text-[#5B7480]">
                        {language === 'hi' ? spec.nameHi : spec.name} · {rec.clinic}
                      </p>
                      <p className="doc-small text-[#788F99] mt-0.5 tabular-nums">
                        {formatUiDate(rec.date || rec.dateISO || '')} · {rec.patientName}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold shrink-0 ${
                        isCompleted
                          ? 'bg-[#EAF7F4] text-[#0F5C6B]'
                          : 'bg-white border border-[#A86A0A]/40 text-[#A86A0A]'
                      }`}
                    >
                      {isCompleted
                        ? docCopy.timelineCompleted || 'Completed'
                        : language === 'hi'
                        ? 'चूक गए'
                        : 'Missed'}
                    </span>
                  </div>

                  {isCompleted && existingReview && (
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#A86A0A]">
                      <Star className="w-3.5 h-3.5 fill-[#A86A0A] text-[#A86A0A]" />
                      <span className="tabular-nums">
                        {language === 'hi'
                          ? `आपकी रेटिंग: ${existingReview.rating}/5`
                          : `Your rating: ${existingReview.rating}/5`}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                    {isCompleted && (
                      <button
                        type="button"
                        onClick={() => pushNav({ type: 'doctorVisitDetail', appointmentId: rec.id })}
                        className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span>{docCopy.viewSummaryBtn || 'View summary'}</span>
                      </button>
                    )}

                    {isCompleted && !rec.ratedReviewId && (
                      <button
                        type="button"
                        onClick={() =>
                          pushNav({ type: 'doctorRateVisit', appointmentId: rec.id })
                        }
                        className="min-h-[44px] px-3.5 rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5 text-[#A86A0A]" />
                        <span>{docCopy.rateVisitCta || 'Rate'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleBookAgain(rec)}
                      className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4 shrink-0" />
                      <span>{docCopy.bookAgainBtn || 'Book again'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'cancelled' && (
          <div className="flex flex-col gap-3">
            {cancelledVisits.map((rec) => {
              const doc = doctorsMap.get(rec.doctorId);
              const spec = getSpecialityMeta(doc?.specialty || rec.specialty);

              return (
                <div
                  key={rec.id}
                  className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {rec.doctorName}
                      </h3>
                      <p className="doc-small text-[#5B7480]">
                        {language === 'hi' ? spec.nameHi : spec.name} · {rec.clinic}
                      </p>
                      <p className="doc-small text-[#788F99] mt-0.5 tabular-nums">
                        {formatUiDate(rec.date || rec.dateISO || '')} ·{' '}
                        {splitVisitDateAndTime(rec.slot, rec.date).timeLabel}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#D64545]/40 text-[#D64545] text-[11.5px] font-semibold shrink-0">
                      {docCopy.timelineCancelled || 'Cancelled'}
                    </span>
                  </div>

                  {(rec.cancellationReason || rec.paymentState === 'refunded') && (
                    <p className="doc-small text-[#5B7480]">
                      {[
                        rec.cancellationReason,
                        rec.paymentState === 'refunded'
                          ? `${docCopy.refundedStatus || 'Refunded'} · ${formatPrice(rec.fee)}`
                          : undefined,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1 border-t border-[#0B2B33]/[0.06]">
                    <button
                      type="button"
                      onClick={() => pushNav({ type: 'doctorVisitDetail', appointmentId: rec.id })}
                      className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
                    >
                      {docCopy.visitDetailTitle || 'Visit details'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookAgain(rec)}
                      className="flex-1 min-h-[44px] px-3.5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                    >
                      {docCopy.bookAgainBtn || 'Book again'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DoctorPageShell>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.allVisitsTitle || 'All visits'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('doctors')}
          className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold shrink-0 cursor-pointer"
        >
          {docCopy.findDoctorCta || 'Find a doctor'}
        </button>
      </header>

      {content}
    </div>
  );
};

export default DoctorAllVisitsPage;
