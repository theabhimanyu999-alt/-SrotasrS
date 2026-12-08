import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Edit3,
  ExternalLink,
  FileCheck2,
  FileText,
  FlaskConical,
  Phone,
  Pill,
  Plus,
  Receipt,
  Star,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import dataService from '../../data/dataService';
import { srotasServices } from '../../services';
import {
  canCheckInAppointment,
  canModifyAppointmentFree,
  shouldShowStillComingPrompt,
} from '../../services/BookingService';
import {
  getAllDoctorProfiles,
  getDoctorClinics,
  getSpecialityMeta,
  splitVisitDateAndTime,
} from '../../data/doctorsDiscovery';
import { formatPrice, formatUiDate, formatUiDateTime } from '../../utils/formatters';
import {
  DoctorPageShell,
  StillComingCard,
  TimelineStatus,
  VisitPass,
} from '../../components/doctors';
import type { TimelineStatusItem } from '../../components/doctors/TimelineStatus';

interface DoctorVisitDetailScreenProps {
  appointmentId: string;
  onBack: () => void;
  onNavigateToCare?: (options?: {
    type: 'tests' | 'packages' | 'doctors';
    categoryOrConcern?: string;
  }) => void;
}

export const DoctorVisitDetailScreen: React.FC<DoctorVisitDetailScreenProps> = ({
  appointmentId,
  onBack,
}) => {
  const {
    language,
    strings,
    appointments,
    cart,
    addToCart,
    openCart,
    pushNav,
    navigate,
    refreshAppointments,
    refreshNotifications,
    setDoctorBookingDraft,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;
  const [refreshTick, setRefreshTick] = useState(0);
  const [receiptExpanded, setReceiptExpanded] = useState(false);
  const [editingBrief, setEditingBrief] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const aptRecord = useMemo(() => {
    void appointments;
    void refreshTick;
    return srotasServices.repositories.appointments.getById(appointmentId);
  }, [appointmentId, appointments, refreshTick]);

  const legacyAppt = useMemo(
    () => appointments.find((a) => a.id === appointmentId),
    [appointments, appointmentId]
  );

  const doctor = useMemo(() => {
    const id = aptRecord?.doctorId || legacyAppt?.doctorId;
    return id ? getAllDoctorProfiles().find((d) => d.id === id) : undefined;
  }, [aptRecord, legacyAppt]);

  const clinic = useMemo(() => {
    const cid = aptRecord?.clinicId || doctor?.clinicId;
    return cid ? getDoctorClinics().find((c) => c.id === cid) : undefined;
  }, [aptRecord, doctor]);

  const brief = useMemo(() => {
    void appointments;
    void refreshTick;
    return srotasServices.repositories.briefs.getByAppointment(appointmentId);
  }, [appointmentId, appointments, refreshTick]);

  const visitSummary = useMemo(() => {
    void appointments;
    void refreshTick;
    return srotasServices.repositories.visitSummaries.getByAppointment(appointmentId);
  }, [appointmentId, appointments, refreshTick]);

  const paymentRecord = useMemo(() => {
    void appointments;
    void refreshTick;
    const records = srotasServices.repositories.payments.getByReference(
      'doctor_appointment',
      appointmentId
    );
    return records[0];
  }, [appointmentId, appointments, refreshTick]);

  const existingReview = useMemo(() => {
    void appointments;
    void refreshTick;
    const all = srotasServices.repositories.reviews.getAll();
    if (aptRecord?.ratedReviewId) {
      return all.find((r) => r.id === aptRecord.ratedReviewId);
    }
    return all.find((r) => r.appointmentId === appointmentId);
  }, [appointmentId, aptRecord, appointments, refreshTick]);

  const [briefComplaint, setBriefComplaint] = useState(brief?.chiefComplaint || '');
  const [briefDuration, setBriefDuration] = useState(brief?.durationText || '');
  const [briefNotes, setBriefNotes] = useState(brief?.notesForDoctor || '');
  const [briefMeds, setBriefMeds] = useState((brief?.medications || []).join(', '));
  const [briefAllergies, setBriefAllergies] = useState(
    (brief?.allergies || []).join(', ')
  );

  const openBriefEditor = () => {
    setBriefComplaint(brief?.chiefComplaint || '');
    setBriefDuration(brief?.durationText || '');
    setBriefNotes(brief?.notesForDoctor || '');
    setBriefMeds((brief?.medications || []).join(', '));
    setBriefAllergies((brief?.allergies || []).join(', '));
    setEditingBrief(true);
  };

  if (!aptRecord) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.visitDetailTitle || 'Visit details'}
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

  const lifecycle = aptRecord.lifecycleState;
  const isCompleted = lifecycle === 'completed';
  const isCancelled = lifecycle === 'cancelled';
  const isNoShow = lifecycle === 'no_show';
  const isUpcoming = !isCompleted && !isCancelled && !isNoShow;

  const cutoffHours =
    srotasServices.admin.getSettings().freeRescheduleCancelCutoffHours;
  const canCheckIn = canCheckInAppointment(aptRecord);
  const canModifyFree = canModifyAppointmentFree(aptRecord, cutoffHours);
  const showStillComing = shouldShowStillComingPrompt(aptRecord);

  const spec = getSpecialityMeta(doctor?.specialty || aptRecord.specialty);
  const { dateLabel, timeLabel } = splitVisitDateAndTime(aptRecord.slot, aptRecord.date);
  const clinicPhone = clinic?.phone || '+91 11 4089 2210';
  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${aptRecord.clinic}, ${aptRecord.address}`
  )}`;

  const statusBadge: { label: string; tone: 'mint' | 'teal' | 'amber' | 'danger' } = (() => {
    switch (lifecycle) {
      case 'checked_in':
        return {
          label: docCopy.timelineArrived || 'You have arrived',
          tone: 'teal',
        };
      case 'in_consultation':
        return {
          label: docCopy.timelineWithDoctor || 'With the doctor',
          tone: 'teal',
        };
      case 'completed':
        return {
          label: docCopy.timelineCompleted || 'Completed',
          tone: 'mint',
        };
      case 'cancelled':
        return {
          label: docCopy.timelineCancelled || 'Cancelled',
          tone: 'danger',
        };
      case 'no_show':
        return {
          label: language === 'hi' ? 'चूक गए' : 'Missed',
          tone: 'amber',
        };
      default:
        return {
          label: docCopy.timelineConfirmed || 'Confirmed',
          tone: 'mint',
        };
    }
  })();

  const timelineItems: TimelineStatusItem[] = [
    {
      id: 'confirmed',
      title: docCopy.timelineConfirmed || 'Confirmed',
      timeLabel: aptRecord.createdAt
        ? formatUiDateTime(aptRecord.createdAt)
        : undefined,
      state:
        lifecycle === 'confirmed'
          ? 'active'
          : lifecycle === 'checked_in' ||
            lifecycle === 'in_consultation' ||
            lifecycle === 'completed'
          ? 'completed'
          : 'pending',
    },
    {
      id: 'checked_in',
      title: docCopy.timelineArrived || 'You have arrived',
      timeLabel:
        lifecycle === 'checked_in' && aptRecord.updatedAt
          ? formatUiDateTime(aptRecord.updatedAt)
          : undefined,
      state:
        lifecycle === 'checked_in'
          ? 'active'
          : lifecycle === 'in_consultation' || lifecycle === 'completed'
          ? 'completed'
          : 'pending',
    },
    {
      id: 'in_consultation',
      title: docCopy.timelineWithDoctor || 'With the doctor',
      timeLabel:
        lifecycle === 'in_consultation' && aptRecord.updatedAt
          ? formatUiDateTime(aptRecord.updatedAt)
          : undefined,
      state:
        lifecycle === 'in_consultation'
          ? 'active'
          : lifecycle === 'completed'
          ? 'completed'
          : 'pending',
    },
    {
      id: 'completed',
      title: docCopy.timelineCompleted || 'Completed',
      timeLabel:
        lifecycle === 'completed' && aptRecord.updatedAt
          ? formatUiDateTime(aptRecord.updatedAt)
          : undefined,
      state: lifecycle === 'completed' ? 'completed' : 'pending',
    },
  ];

  const handleCheckIn = () => {
    const res = srotasServices.booking.checkInAppointment(aptRecord.id);
    if (res.ok) {
      refreshAppointments();
      refreshNotifications();
      setRefreshTick((v) => v + 1);
      setActionNotice(
        docCopy.checkedInStatusNote || 'Reception knows you are here.'
      );
    }
  };

  const handleSaveBrief = () => {
    const meds = briefMeds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const allergies = briefAllergies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = srotasServices.booking.updateVisitBrief({
      appointmentId: aptRecord.id,
      chiefComplaint: briefComplaint.trim() || 'Consultation',
      durationText: briefDuration.trim() || undefined,
      medications: meds,
      allergies,
      notesForDoctor: briefNotes.trim() || undefined,
      sharedReports: aptRecord.sharedReports,
    });
    if (res.ok) {
      setEditingBrief(false);
      refreshAppointments();
      setRefreshTick((v) => v + 1);
      setActionNotice(
        language === 'hi' ? 'विज़िट ब्रीफ़ अपडेट हो गया।' : 'Visit brief updated.'
      );
    }
  };

  const resolveAdvisedTestId = (advTest: { id: string; name: string }): string => {
    const slugMap: Record<string, string> = {
      hba1c: 'T015',
      'lipid-profile': 'T023',
      cbc: 'T001',
      thyroid: 'T035',
    };
    if (slugMap[advTest.id]) return slugMap[advTest.id];
    const direct = dataService.getTestById(advTest.id);
    if (direct) return direct.id;
    const byName = dataService
      .getTests()
      .find(
        (test) =>
          test.name.toLowerCase() === advTest.name.toLowerCase() ||
          test.name.toLowerCase().includes(advTest.name.toLowerCase())
      );
    return byName ? byName.id : advTest.id;
  };

  const handleAddSuggestedTest = (testItem: {
    id: string;
    name: string;
    price: number;
    reportHours?: number;
    fasting?: string;
  }) => {
    const resolvedId = resolveAdvisedTestId(testItem);
    const catalogTest = dataService.getTestById(resolvedId);
    addToCart({
      id: catalogTest?.id || resolvedId,
      type: 'test',
      name: catalogTest?.name || testItem.name,
      price: catalogTest?.price ?? testItem.price,
      reportHours: catalogTest?.reportHours || testItem.reportHours || 24,
      fasting: catalogTest?.fasting || testItem.fasting || 'No fasting required',
      homeCollection: catalogTest ? !dataService.isPartnerOnly(catalogTest) : true,
      mrp: catalogTest?.mrp,
      patientName: aptRecord.patientName,
    });
    setAddedItemIds((prev) => ({ ...prev, [testItem.id]: true, [resolvedId]: true }));
  };

  const handleBookFollowUpOrAgain = (isFollowUp: boolean) => {
    setDoctorBookingDraft({
      doctorId: aptRecord.doctorId,
      step: 2,
      memberName: aptRecord.patientName,
      reasons: isFollowUp ? ['Follow-up'] : [],
      note: isFollowUp && visitSummary?.followUpNotes ? visitSummary.followUpNotes : '',
      medications: [],
      allergies: [],
      questions: [],
      sharedReportIds: [],
      paymentMode: 'online',
      paymentMethod: 'upi',
      useWallet: false,
    });
    pushNav({ type: 'doctorBooking', doctorId: aptRecord.doctorId, step: 2 });
  };

  const paymentStatusLabel =
    aptRecord.paymentState === 'refunded'
      ? docCopy.refundedStatus || 'Refunded'
      : aptRecord.paymentState === 'paid'
      ? docCopy.paidOnlineStatus || 'Paid online'
      : docCopy.payAtClinicStatus || 'Pay at clinic';

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'hi' ? 'वापस' : 'Back'}
          className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.visitDetailTitle || 'Visit details'}
          </h1>
          <p className="doc-small text-[#5B7480]">
            {aptRecord.doctorName} · {language === 'hi' ? spec.nameHi : spec.name}
          </p>
        </div>
      </header>

      <DoctorPageShell language={language}>
        <div className="px-4 pt-4 flex flex-col gap-5">
          {actionNotice && (
            <div className="rounded-[16px] px-4 py-2.5 bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* Optional calm clinic delay alert when set */}
          {isUpcoming &&
            aptRecord.clinicDelayMinutes !== undefined &&
            aptRecord.clinicDelayMinutes > 0 && (
              <div className="rounded-[16px] px-4 py-3 bg-white border border-[#A86A0A]/40 text-[#A86A0A] doc-small font-semibold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  {(
                    docCopy.clinicDelayBanner ||
                    'The doctor is running about {minutes} minutes late'
                  ).replace('{minutes}', String(aptRecord.clinicDelayMinutes))}
                </span>
              </div>
            )}

          {/* Cancelled or missed banner */}
          {(isCancelled || isNoShow) && (
            <div className="rounded-[20px] p-4 bg-white border border-[#D64545]/35 flex flex-col gap-2">
              <span className="doc-card-title text-[#D64545]">
                {isCancelled
                  ? docCopy.timelineCancelled || 'Cancelled'
                  : language === 'hi'
                  ? 'विज़िट चूक गई'
                  : 'Visit missed'}
              </span>
              {aptRecord.cancellationReason && (
                <p className="doc-small text-[#5B7480]">{aptRecord.cancellationReason}</p>
              )}
              {aptRecord.paymentState === 'refunded' && (
                <p className="doc-small font-semibold text-[#0F5C6B]">
                  {(
                    docCopy.refundOnlineLine ||
                    'Full refund of Rs {amount} to your original payment method in 5 to 7 working days.'
                  ).replace('{amount}', String(aptRecord.payableAmount ?? aptRecord.fee))}
                </p>
              )}
              {isCancelled && (
                <button
                  type="button"
                  onClick={() => handleBookFollowUpOrAgain(false)}
                  className="mt-1 min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer"
                >
                  {language === 'hi' ? 'दूसरा स्लॉट बुक करें' : 'Book priority slot'}
                </button>
              )}
            </div>
          )}

          {/* 1. Large VisitPass with QR */}
          <VisitPass
            size="large"
            appointmentId={aptRecord.id}
            checkInToken={aptRecord.checkInToken}
            doctorName={aptRecord.doctorName}
            specialty={aptRecord.specialty}
            clinicName={aptRecord.clinic}
            dateLabel={dateLabel}
            timeLabel={timeLabel}
            patientName={aptRecord.patientName}
            statusLabel={statusBadge.label}
            statusTone={statusBadge.tone}
            language={language}
          />

          {/* 2. "Still coming?" card when eligible */}
          {showStillComing && (
            <StillComingCard
              appointment={aptRecord}
              onResponded={() => setRefreshTick((v) => v + 1)}
            />
          )}

          {/* 3. Check-in ("I have arrived" from 60 mins before slot) */}
          {lifecycle === 'confirmed' && (
            <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
              <button
                type="button"
                disabled={!canCheckIn}
                onClick={handleCheckIn}
                className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {docCopy.iHaveArrivedBtn || 'I have arrived'}
              </button>
              {!canCheckIn && (
                <p className="doc-small text-[#5B7480] text-center">
                  {docCopy.checkInTooEarlyNote ||
                    'Check-in opens 60 minutes before your slot.'}
                </p>
              )}
            </div>
          )}

          {(lifecycle === 'checked_in' || lifecycle === 'in_consultation') && (
            <div className="rounded-[20px] p-4 bg-[#EAF7F4] flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#0F5C6B] shrink-0" />
              <p className="doc-body font-semibold text-[#0F5C6B]">
                {lifecycle === 'in_consultation'
                  ? docCopy.inConsultationStatusNote ||
                    'Your consultation is underway.'
                  : docCopy.checkedInStatusNote || 'Reception knows you are here.'}
              </p>
            </div>
          )}

          {/* 4. Status Timeline */}
          {!isCancelled && !isNoShow && (
            <section className="flex flex-col gap-2.5">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.timelineTitle || 'Visit progress'}
              </h2>
              <TimelineStatus items={timelineItems} />
            </section>
          )}

          {/* 5. Doctor & Clinic with Call and Directions */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
            <div
              onClick={() => pushNav({ type: 'doctorProfile', id: aptRecord.doctorId })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pushNav({ type: 'doctorProfile', id: aptRecord.doctorId });
                }
              }}
              className="flex items-start justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="doc-card-title text-[#0B2B33]">
                    {aptRecord.clinic}
                  </h2>
                  <p className="doc-small text-[#5B7480] mt-0.5 leading-snug">
                    {aptRecord.address}
                  </p>
                  {clinic?.metro && (
                    <p className="doc-small text-[#0F5C6B] font-medium mt-1">
                      {clinic.metro} Metro · {clinic.walkMinutes} min walk
                    </p>
                  )}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#788F99] shrink-0 mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-[#0B2B33]/[0.06]">
              <a
                href={`tel:${clinicPhone.replace(/[^+\d]/g, '')}`}
                className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>{docCopy.callBtn || 'Call'}</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>{docCopy.directionsBtn || 'Directions'}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </div>
          </section>

          {/* 6. Visit Brief (view and edit until completed or cancelled) */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#0F5C6B]" />
                <h2 className="doc-card-title text-[#0B2B33]">
                  {docCopy.visitBriefTitle || 'Visit details'}
                </h2>
              </div>
              {isUpcoming && !editingBrief && (
                <button
                  type="button"
                  onClick={openBriefEditor}
                  className="min-h-[44px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{docCopy.editBriefBtn || 'Edit brief'}</span>
                </button>
              )}
            </div>

            {editingBrief ? (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="doc-small font-semibold text-[#5B7480] block mb-1">
                    {language === 'hi' ? 'मुख्य कारण' : 'Main concern'}
                  </label>
                  <input
                    type="text"
                    value={briefComplaint}
                    onChange={(e) => setBriefComplaint(e.target.value)}
                    className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33]"
                  />
                </div>
                <div>
                  <label className="doc-small font-semibold text-[#5B7480] block mb-1">
                    {language === 'hi' ? 'अवधि' : 'Duration'}
                  </label>
                  <input
                    type="text"
                    value={briefDuration}
                    onChange={(e) => setBriefDuration(e.target.value)}
                    placeholder="e.g. 3 days"
                    className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33]"
                  />
                </div>
                <div>
                  <label className="doc-small font-semibold text-[#5B7480] block mb-1">
                    {language === 'hi' ? 'चल रही दवाइयाँ' : 'Current medicines'}
                  </label>
                  <input
                    type="text"
                    value={briefMeds}
                    onChange={(e) => setBriefMeds(e.target.value)}
                    placeholder="Comma separated"
                    className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33]"
                  />
                </div>
                <div>
                  <label className="doc-small font-semibold text-[#5B7480] block mb-1">
                    {language === 'hi' ? 'एलर्जी' : 'Allergies'}
                  </label>
                  <input
                    type="text"
                    value={briefAllergies}
                    onChange={(e) => setBriefAllergies(e.target.value)}
                    placeholder="Comma separated"
                    className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33]"
                  />
                </div>
                <div>
                  <label className="doc-small font-semibold text-[#5B7480] block mb-1">
                    {language === 'hi' ? 'डॉक्टर के लिए नोट्स' : 'Notes for the doctor'}
                  </label>
                  <textarea
                    rows={2}
                    value={briefNotes}
                    onChange={(e) => setBriefNotes(e.target.value)}
                    className="w-full rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 p-3 doc-body text-[#0B2B33]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingBrief(false)}
                    className="flex-1 min-h-[44px] rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[13px] font-semibold cursor-pointer"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBrief}
                    className="flex-1 min-h-[44px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13px] font-semibold cursor-pointer"
                  >
                    {docCopy.saveBriefBtn || 'Save brief'}
                  </button>
                </div>
              </div>
            ) : brief ? (
              <div className="flex flex-col gap-2 text-[13.5px] text-[#0B2B33]">
                {brief.chiefComplaint && (
                  <p className="font-semibold">{brief.chiefComplaint}</p>
                )}
                {brief.durationText && (
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi' ? 'अवधि:' : 'Duration:'} {brief.durationText}
                  </p>
                )}
                {brief.medications.length > 0 && (
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi' ? 'दवाइयाँ:' : 'Medicines:'}{' '}
                    {brief.medications.join(', ')}
                  </p>
                )}
                {brief.allergies.length > 0 && (
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi' ? 'एलर्जी:' : 'Allergies:'}{' '}
                    {brief.allergies.join(', ')}
                  </p>
                )}
                {brief.notesForDoctor && (
                  <p className="doc-small text-[#5B7480] bg-[#EAF7F4] rounded-[12px] p-2.5">
                    {brief.notesForDoctor}
                  </p>
                )}
              </div>
            ) : (
              <p className="doc-small text-[#5B7480]">
                {docCopy.noBriefYetNote ||
                  'No notes shared yet. Add what you want to discuss before your visit.'}
              </p>
            )}
          </section>

          {/* 7. Fee, payment status & Receipt */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="doc-micro text-[#788F99] block">
                  {docCopy.feeAndReceiptTitle || 'Fee and payment'}
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="doc-fee text-[#0B2B33] text-[18px]">
                    {formatPrice(aptRecord.fee)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[11.5px] font-semibold">
                    {paymentStatusLabel}
                  </span>
                </div>
              </div>

              {paymentRecord && (
                <button
                  type="button"
                  onClick={() => setReceiptExpanded((prev) => !prev)}
                  className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Receipt className="w-4 h-4 shrink-0" />
                  <span>
                    {receiptExpanded
                      ? docCopy.hideReceiptBtn || 'Hide receipt'
                      : docCopy.viewReceiptBtn || 'Receipt'}
                  </span>
                  {receiptExpanded ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>
              )}
            </div>

            {receiptExpanded && paymentRecord && (
              <div className="pt-3 border-t border-dashed border-[#0B2B33]/12 flex flex-col gap-1.5 doc-small text-[#5B7480] tabular-nums">
                <div className="flex justify-between">
                  <span>{language === 'hi' ? 'रसीद संख्या' : 'Receipt ref'}</span>
                  <span className="font-semibold text-[#0B2B33]">{paymentRecord.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'hi' ? 'भुगतान माध्यम' : 'Method'}</span>
                  <span className="font-semibold text-[#0B2B33] uppercase">
                    {paymentRecord.method}
                  </span>
                </div>
                {aptRecord.walletApplied !== undefined && aptRecord.walletApplied > 0 && (
                  <div className="flex justify-between">
                    <span>Srotas Cash</span>
                    <span className="font-semibold text-[#0F5C6B]">
                      -{formatPrice(aptRecord.walletApplied)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{language === 'hi' ? 'कुल भुगतान' : 'Amount'}</span>
                  <span className="font-semibold text-[#0B2B33]">
                    {formatPrice(paymentRecord.amount)}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* 8. Reschedule & Cancel (upcoming only, 2-hour cutoff respected) */}
          {isUpcoming && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              {canModifyFree ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      pushNav({ type: 'doctorReschedule', appointmentId: aptRecord.id })
                    }
                    className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer"
                  >
                    {docCopy.rescheduleBtn || 'Reschedule'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pushNav({ type: 'doctorCancelVisit', appointmentId: aptRecord.id })
                    }
                    className="min-h-[44px] px-3.5 rounded-full bg-white border border-[#D64545]/40 text-[#D64545] text-[13.5px] font-semibold cursor-pointer"
                  >
                    {docCopy.cancelVisitBtn || 'Cancel visit'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi'
                      ? `स्लॉट से ${cutoffHours} घंटे पहले ऑनलाइन बदलाव बंद हो जाते हैं। बदलाव के लिए क्लिनिक पर कॉल करें।`
                      : `Changes online close ${cutoffHours} hours before your slot. Call the clinic desk to update.`}
                  </p>
                  <a
                    href={`tel:${clinicPhone.replace(/[^+\d]/g, '')}`}
                    className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{docCopy.callClinicBtn || 'Call the clinic'}</span>
                  </a>
                </div>
              )}
            </section>
          )}

          {/* 9. VISIT SUMMARY (completed only, each card hidden when its data is missing) */}
          {isCompleted && visitSummary && (
            <section className="flex flex-col gap-3">
              <h2 className="doc-section text-[#0B2B33]">
                {docCopy.visitSummaryTitle || 'Visit summary'}
              </h2>

              {/* Clinical Notes & Diagnosis */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
                {visitSummary.diagnosisSummary && (
                  <p className="doc-card-title text-[#0B2B33]">
                    {visitSummary.diagnosisSummary}
                  </p>
                )}
                <p className="doc-body text-[#5B7480] leading-relaxed">
                  {visitSummary.clinicalNotes}
                </p>
              </div>

              {/* Uploaded prescription file (only when present) */}
              {visitSummary.prescriptionFileName && (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="doc-micro text-[#788F99] block">
                        {docCopy.prescriptionFileTitle || 'Uploaded prescription'}
                      </span>
                      <p className="doc-small font-semibold text-[#0B2B33] mt-0.5">
                        {visitSummary.prescriptionFileName}
                      </p>
                      {visitSummary.prescriptionDate && (
                        <p className="doc-small text-[#5B7480] tabular-nums">
                          {formatUiDate(visitSummary.prescriptionDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Card 1: Book suggested tests (ONLY when advisedTests.length > 0) */}
              {visitSummary.advisedTests.length > 0 && (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                        <FlaskConical className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="doc-card-title text-[#0B2B33]">
                          {docCopy.suggestedTestsTitle || 'Book suggested tests'}
                        </h3>
                        <p className="doc-small text-[#5B7480]">
                          {docCopy.suggestedTestsSub ||
                            'Selected by your clinic doctor during this visit.'}
                        </p>
                      </div>
                    </div>
                    {cart.length > 0 && (
                      <button
                        type="button"
                        onClick={openCart}
                        className="doc-small font-semibold text-[#0F5C6B] shrink-0 cursor-pointer"
                      >
                        {strings.flowContext?.viewCart || 'View cart'}
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    {visitSummary.advisedTests.map((advTest) => {
                      const resolvedId = resolveAdvisedTestId(advTest);
                      const inCart =
                        cart.some((c) => c.id === resolvedId || c.id === advTest.id) ||
                        !!addedItemIds[resolvedId] ||
                        !!addedItemIds[advTest.id];

                      return (
                        <div
                          key={advTest.id}
                          className="p-3 rounded-[16px] bg-[#F3F9F9] flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => navigate('testDetail', { id: resolvedId })}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <p className="doc-small font-semibold text-[#0B2B33]">
                              {dataService.getTestName(resolvedId, language) || advTest.name}
                            </p>
                            <span className="doc-small text-[#0F5C6B] font-semibold tabular-nums">
                              {formatPrice(advTest.price)}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={inCart}
                            onClick={() => handleAddSuggestedTest(advTest)}
                            className={`min-h-[44px] px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                              inCart
                                ? 'bg-[#EAF7F4] text-[#0F5C6B] cursor-default'
                                : 'bg-[#0F5C6B] text-[#FFFFFF]'
                            }`}
                          >
                            {inCart ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{docCopy.addedTestBtn || 'Added'}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>{docCopy.addTestBtn || 'Add to cart'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Action Card 2: Follow-up (ONLY when followUpInDays or followUpNotes present) */}
              {(visitSummary.followUpInDays || visitSummary.followUpNotes) && (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <CalendarPlus className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {docCopy.followUpCardTitle || 'Follow-up'}
                      </h3>
                      <p className="doc-small text-[#5B7480] mt-0.5">
                        {visitSummary.followUpNotes ||
                          (
                            docCopy.followUpWindowDesc ||
                            'Recommended within {days} days for {patient}.'
                          )
                            .replace('{days}', String(visitSummary.followUpInDays || 14))
                            .replace('{patient}', aptRecord.patientName)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookFollowUpOrAgain(true)}
                    className="min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer"
                  >
                    {docCopy.bookFollowUpBtn || 'Book follow-up'}
                  </button>
                </div>
              )}

              {/* Action Card 3: Medicine reminders (ONLY when prescribedMedications.length > 0) */}
              {visitSummary.prescribedMedications.length > 0 && (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-[12px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                      <Pill className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {docCopy.medicineRemindersTitle || 'Medicine reminders'}
                      </h3>
                      <p className="doc-small text-[#5B7480] mt-0.5 tabular-nums">
                        {(
                          docCopy.medicineRemindersSub ||
                          '{count} medicines prescribed during this visit.'
                        ).replace(
                          '{count}',
                          String(visitSummary.prescribedMedications.length)
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {visitSummary.prescribedMedications.map((med, idx) => (
                      <div
                        key={`${med.name}-${idx}`}
                        className="px-3 py-2 rounded-[12px] bg-[#F3F9F9] flex items-center justify-between gap-2"
                      >
                        <span className="doc-small font-semibold text-[#0B2B33]">
                          {med.name} {med.dosage ? `· ${med.dosage}` : ''}
                        </span>
                        <span className="doc-small text-[#5B7480] shrink-0">
                          {med.frequency}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      pushNav({
                        type: 'medicineReminders',
                        appointmentId: aptRecord.id,
                      })
                    }
                    className="min-h-[44px] w-full rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer"
                  >
                    {docCopy.openRemindersBtn || 'Open reminders'}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* 10. One-time Rating Card (completed only) */}
          {isCompleted && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              {existingReview ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="doc-card-title text-[#0B2B33]">
                      {docCopy.alreadyRatedTitle || 'Your verified review'}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#A86A0A] tabular-nums">
                      <Star className="w-4 h-4 fill-[#A86A0A] text-[#A86A0A]" />
                      <span>{existingReview.rating}/5</span>
                    </span>
                  </div>
                  {existingReview.text && (
                    <p className="doc-small text-[#5B7480] bg-[#EAF7F4] rounded-[12px] p-3">
                      {existingReview.text}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <h2 className="doc-card-title text-[#0B2B33]">
                      {docCopy.rateVisitPromptTitle || 'How was your visit?'}
                    </h2>
                    <p className="doc-small text-[#5B7480] mt-1">
                      {(
                        docCopy.rateVisitPromptSub ||
                        'Share feedback once for {doctor}. It helps other patients choose with clarity.'
                      ).replace('{doctor}', aptRecord.doctorName)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      pushNav({
                        type: 'doctorRateVisit',
                        appointmentId: aptRecord.id,
                      })
                    }
                    className="min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Star className="w-4 h-4" />
                    <span>{docCopy.rateVisitCta || 'Rate your visit'}</span>
                  </button>
                </>
              )}
            </section>
          )}

          {/* Shared reports (when present) */}
          {aptRecord.sharedReports && aptRecord.sharedReports.length > 0 && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
              <h2 className="doc-card-title text-[#0B2B33]">
                {strings.recordsFlow?.reportsSharedWithVisit ||
                  'Reports shared with this visit'}
              </h2>
              {aptRecord.sharedReports.map((sr) => (
                <button
                  key={sr.id}
                  type="button"
                  onClick={() => pushNav({ type: 'recordDetail', recordId: sr.id })}
                  className="p-3 rounded-[16px] bg-[#F3F9F9] flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                    <div className="min-w-0">
                      <p className="doc-small font-semibold text-[#0B2B33]">
                        {sr.title}
                      </p>
                      <span className="doc-small text-[#5B7480] tabular-nums">
                        {formatUiDate(sr.date)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#788F99] shrink-0" />
                </button>
              ))}
            </section>
          )}

          {/* Book again CTA */}
          <button
            type="button"
            onClick={() => handleBookFollowUpOrAgain(false)}
            className="min-h-[48px] w-full rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>{docCopy.bookAgainBtn || 'Book again'}</span>
          </button>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorVisitDetailScreen;
