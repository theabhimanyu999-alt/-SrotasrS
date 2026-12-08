import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Phone } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { canModifyAppointmentFree } from '../../services/BookingService';
import {
  getAllDoctorProfiles,
  getDoctor14DayAvailability,
  getDoctorClinics,
  groupDoctorSlotsBySession,
  splitVisitDateAndTime,
} from '../../data/doctorsDiscovery';
import { formatUiDate } from '../../utils/formatters';
import { DoctorPageShell, SlotChip } from '../../components/doctors';

export interface DoctorReschedulePageProps {
  appointmentId: string;
}

type SessionKey = 'morning' | 'afternoon' | 'evening';

export const DoctorReschedulePage: React.FC<DoctorReschedulePageProps> = ({
  appointmentId,
}) => {
  const {
    language,
    strings,
    appointments,
    popNav,
    refreshAppointments,
    refreshNotifications,
    navigate,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;

  const aptRecord = useMemo(() => {
    void appointments;
    return srotasServices.repositories.appointments.getById(appointmentId);
  }, [appointmentId, appointments]);

  const doctor = useMemo(
    () =>
      aptRecord
        ? getAllDoctorProfiles().find((d) => d.id === aptRecord.doctorId)
        : undefined,
    [aptRecord]
  );

  const clinic = useMemo(
    () =>
      doctor
        ? getDoctorClinics().find((c) => c.id === doctor.clinicId)
        : undefined,
    [doctor]
  );

  const days14 = useMemo(
    () =>
      doctor ? getDoctor14DayAvailability(doctor.id, language) : [],
    [doctor, language]
  );

  const [selectedDateISO, setSelectedDateISO] = useState<string>(() => {
    const firstWithSlots = days14.find((d) => d.hasSlots);
    return firstWithSlots?.dateISO || days14[0]?.dateISO || '';
  });

  useEffect(() => {
    if (!selectedDateISO && days14.length > 0) {
      const firstOpen = days14.find((d) => d.hasSlots);
      setSelectedDateISO(firstOpen?.dateISO || days14[0].dateISO);
    }
  }, [days14, selectedDateISO]);

  const groupedSlots = useMemo(() => {
    if (!doctor || !selectedDateISO) {
      return { morning: [], afternoon: [], evening: [], allForDay: [] };
    }
    return groupDoctorSlotsBySession(doctor.id, selectedDateISO);
  }, [doctor, selectedDateISO]);

  const [activeSession, setActiveSession] = useState<SessionKey>('morning');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneBanner, setDoneBanner] = useState<string | null>(null);

  useEffect(() => {
    if (groupedSlots[activeSession].length === 0) {
      if (groupedSlots.morning.length > 0) setActiveSession('morning');
      else if (groupedSlots.afternoon.length > 0) setActiveSession('afternoon');
      else if (groupedSlots.evening.length > 0) setActiveSession('evening');
    }
  }, [groupedSlots, activeSession]);

  if (!aptRecord || !doctor) {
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
            {docCopy.rescheduleTitle || 'Reschedule visit'}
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

  const cutoffHours =
    srotasServices.admin.getSettings().freeRescheduleCancelCutoffHours;
  const canModify = canModifyAppointmentFree(aptRecord, cutoffHours);
  const clinicPhone = clinic?.phone || '+91 11 4089 2210';

  const handleConfirmReschedule = () => {
    if (!selectedSlotId || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = srotasServices.booking.rescheduleAppointment(aptRecord.id, selectedSlotId);
    setSubmitting(false);
    if (!res.ok || !res.appointment) {
      setErrorMsg(
        docCopy.slotTakenError ||
          res.error ||
          'That time was just taken. Choose another.'
      );
      return;
    }
    refreshAppointments();
    refreshNotifications();
    const updatedSlotObj = srotasServices.slotEngine
      .getSlotsForDoctor(doctor.id, { includeUnavailable: true })
      .find((s) => s.id === selectedSlotId);
    const updatedDateStr = formatUiDate(
      updatedSlotObj?.dateISO || res.appointment.dateISO || res.appointment.date
    );
    const updatedTimeStr =
      updatedSlotObj?.displayTime ||
      splitVisitDateAndTime(res.appointment.slot, res.appointment.date).timeLabel;
    const relativeLabel = `${updatedDateStr} · ${updatedTimeStr}`;
    setDoneBanner(
      language === 'hi'
        ? `नया समय पुष्ट: ${relativeLabel}`
        : `Updated to ${relativeLabel}`
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-40">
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
            {docCopy.rescheduleTitle || 'Reschedule visit'}
          </h1>
          <p className="doc-small text-[#5B7480]">
            {doctor.name} · {doctor.clinicName}
          </p>
        </div>
      </header>

      <DoctorPageShell language={language}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {doneBanner ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="doc-section text-[#0B2B33]">{doneBanner}</h2>
                  <p className="doc-body text-[#5B7480] mt-1">
                    {language === 'hi'
                      ? 'मरीज़ विवरण और विज़िट ब्रीफ़ सुरक्षित हैं।'
                      : 'Patient details and your visit brief stay saved.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={popNav}
                className="min-h-[44px] w-full rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer"
              >
                {docCopy.backToVisitBtn || 'Back to visit'}
              </button>
            </div>
          ) : !canModify ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-3.5">
              <h2 className="doc-section text-[#0B2B33]">
                {language === 'hi' ? 'ऑनलाइन बदलाव बंद हैं' : 'Online changes have closed'}
              </h2>
              <p className="doc-body text-[#5B7480]">
                {language === 'hi'
                  ? `स्लॉट से ${cutoffHours} घंटे पहले ऑनलाइन बदलाव बंद हो जाते हैं। बदलाव के लिए क्लिनिक पर कॉल करें।`
                  : `Changes online close ${cutoffHours} hours before your slot. Call the clinic desk to update.`}
              </p>
              <a
                href={`tel:${clinicPhone.replace(/[^+\d]/g, '')}`}
                className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>{docCopy.callClinicBtn || 'Call the clinic'}</span>
              </a>
            </div>
          ) : (
            <>
              <div className="rounded-[20px] p-3.5 bg-white doc-card-surface flex items-center gap-3">
                <div className="w-10 h-10 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="doc-micro text-[#788F99] block">
                    {language === 'hi' ? 'वर्तमान समय' : 'CURRENT SLOT'}
                  </span>
                  <p className="doc-small font-semibold text-[#0B2B33] tabular-nums">
                    {formatUiDate(aptRecord.dateISO || aptRecord.date || '')} ·{' '}
                    {splitVisitDateAndTime(aptRecord.slot, aptRecord.date).timeLabel}
                  </p>
                </div>
              </div>

              <p className="doc-body text-[#5B7480]">
                {(
                  docCopy.rescheduleSub ||
                  'Pick a new date and time with {doctor}. Your patient details and brief stay saved.'
                ).replace('{doctor}', doctor.name)}
              </p>

              {/* 14-day horizontal calendar */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {days14.map((day) => {
                  const selected = selectedDateISO === day.dateISO;
                  return (
                    <button
                      key={day.dateISO}
                      type="button"
                      onClick={() => {
                        setSelectedDateISO(day.dateISO);
                        setSelectedSlotId('');
                      }}
                      className={`min-w-[74px] min-h-[76px] px-2.5 py-2 rounded-[18px] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                          : day.hasSlots
                          ? 'bg-white text-[#0B2B33] doc-card-surface'
                          : 'bg-white text-[#788F99] border border-[#0B2B33]/[0.06]'
                      }`}
                    >
                      <span
                        className={`doc-micro ${
                          selected ? 'text-[#FFFFFF]' : 'text-[#5B7480]'
                        }`}
                      >
                        {day.dayShort}
                      </span>
                      <span className="text-[18px] font-bold leading-tight tabular-nums">
                        {day.dayNum}
                      </span>
                      <span
                        className={`doc-small text-[11px] tabular-nums ${
                          selected
                            ? 'text-[#FFFFFF]'
                            : day.hasSlots
                            ? 'text-[#0F5C6B] font-semibold'
                            : 'text-[#788F99]'
                        }`}
                      >
                        {day.hasSlots
                          ? `${day.slotCount} ${language === 'hi' ? 'स्लॉट' : 'open'}`
                          : language === 'hi'
                          ? 'बंद'
                          : 'None'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Session tabs & slots */}
              {groupedSlots.allForDay.length > 0 ? (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3.5">
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          key: 'morning' as SessionKey,
                          label: docCopy.sessionMorning || 'Morning',
                          count: groupedSlots.morning.length,
                        },
                        {
                          key: 'afternoon' as SessionKey,
                          label: docCopy.sessionAfternoon || 'Afternoon',
                          count: groupedSlots.afternoon.length,
                        },
                        {
                          key: 'evening' as SessionKey,
                          label: docCopy.sessionEvening || 'Evening',
                          count: groupedSlots.evening.length,
                        },
                      ] as const
                    ).map((sess) => {
                      const active = activeSession === sess.key;
                      return (
                        <button
                          key={sess.key}
                          type="button"
                          onClick={() => setActiveSession(sess.key)}
                          className={`min-h-[44px] px-2 rounded-full text-[13px] font-semibold cursor-pointer tabular-nums ${
                            active
                              ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                              : 'bg-white text-[#5B7480] border border-[#0B2B33]/[0.08]'
                          }`}
                        >
                          {sess.label} ({sess.count})
                        </button>
                      );
                    })}
                  </div>

                  {groupedSlots[activeSession].length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {groupedSlots[activeSession].map((slot) => (
                        <SlotChip
                          key={slot.id}
                          label={slot.displayTime}
                          state={
                            selectedSlotId === slot.id
                              ? 'selected'
                              : slot.status !== 'available' && slot.id !== aptRecord.slotId
                              ? 'disabled'
                              : 'idle'
                          }
                          onClick={() => setSelectedSlotId(slot.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="doc-small text-[#5B7480] py-2">
                      {language === 'hi'
                        ? 'इस सत्र में कोई समय उपलब्ध नहीं है।'
                        : 'No slots open in this session.'}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface">
                  <p className="doc-body text-[#5B7480]">
                    {docCopy.clinicClosedDay || 'No slots available on this date.'}
                  </p>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-[16px] px-3.5 py-2.5 bg-white border border-[#D64545]/40 text-[#D64545] doc-small font-semibold">
                  {errorMsg}
                </div>
              )}
            </>
          )}
        </div>
      </DoctorPageShell>

      {canModify && !doneBanner && (
        <div className="fixed bottom-16 inset-x-0 z-20 mx-auto max-w-[430px] px-4 py-3 bg-[#F3F9F9]/95 backdrop-blur-md border-t border-[#0B2B33]/[0.06]">
          <button
            type="button"
            disabled={!selectedSlotId || submitting}
            onClick={handleConfirmReschedule}
            className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer disabled:opacity-50"
          >
            {docCopy.confirmRescheduleBtn || 'Confirm new time'}
          </button>
        </div>
      )}
    </div>
  );
};

export default DoctorReschedulePage;
