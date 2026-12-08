import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Phone, ShieldCheck } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { canModifyAppointmentFree } from '../../services/BookingService';
import { getDoctorClinics } from '../../data/doctorsDiscovery';
import { formatUiDate } from '../../utils/formatters';
import { ConcernChip, DoctorPageShell } from '../../components/doctors';

export interface DoctorCancelVisitPageProps {
  appointmentId: string;
}

export const DoctorCancelVisitPage: React.FC<DoctorCancelVisitPageProps> = ({
  appointmentId,
}) => {
  const {
    language,
    strings,
    appointments,
    popNav,
    navigate,
    refreshAppointments,
    refreshNotifications,
  } = useApp();

  const docCopy = (strings.doctorsSection || {}) as any;

  const aptRecord = useMemo(() => {
    void appointments;
    return srotasServices.repositories.appointments.getById(appointmentId);
  }, [appointmentId, appointments]);

  const clinic = useMemo(
    () =>
      aptRecord
        ? getDoctorClinics().find((c) => c.id === aptRecord.clinicId)
        : undefined,
    [aptRecord]
  );

  const reasons: string[] = Array.isArray(docCopy.cancelReasons)
    ? docCopy.cancelReasons
    : ['Schedule changed', 'Feeling better', 'Visited another clinic', 'Other'];

  const [selectedReason, setSelectedReason] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelledDone, setCancelledDone] = useState(false);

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
            {docCopy.cancelVisitTitle || 'Cancel visit'}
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
  const isPaidOnline = aptRecord.paymentState === 'paid';
  const refundableAmount = aptRecord.payableAmount ?? aptRecord.fee;
  const clinicPhone = clinic?.phone || '+91 11 4089 2210';

  const refundWording = isPaidOnline
    ? (
        docCopy.refundOnlineLine ||
        'Full refund of Rs {amount} to your original payment method in 5 to 7 working days.'
      ).replace('{amount}', String(refundableAmount))
    : docCopy.cancelPayAtClinicLine ||
      'No payment was charged. Your clinic slot will be released right away.';

  const confirmLine = (
    docCopy.cancelConfirmLine || 'Cancel your visit with {doctor} on {date}?'
  )
    .replace('{doctor}', aptRecord.doctorName)
    .replace('{date}', formatUiDate(aptRecord.date || aptRecord.dateISO || ''));

  const handleConfirmCancel = () => {
    if (submitting) return;
    setSubmitting(true);
    srotasServices.booking.cancelAppointment(
      aptRecord.id,
      selectedReason || undefined
    );
    refreshAppointments();
    refreshNotifications();
    setSubmitting(false);
    setCancelledDone(true);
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
        <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
          {docCopy.cancelVisitTitle || 'Cancel visit'}
        </h1>
      </header>

      <DoctorPageShell language={language}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {cancelledDone ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="doc-section text-[#0B2B33]">
                    {docCopy.timelineCancelled || 'Cancelled'}
                  </h2>
                  <p className="doc-body text-[#5B7480] mt-1">{refundWording}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('doctorVisits', { initialTab: 'cancelled' })}
                  className="flex-1 min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer"
                >
                  {docCopy.allVisitsBtn || 'All visits'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('doctors')}
                  className="flex-1 min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer"
                >
                  {docCopy.findDoctorCta || 'Find a doctor'}
                </button>
              </div>
            </div>
          ) : !canModify ? (
            <div className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-3.5">
              <h2 className="doc-section text-[#0B2B33]">
                {language === 'hi' ? 'ऑनलाइन रद्दीकरण बंद है' : 'Online cancellation has closed'}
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
              {/* 1-line confirmation header */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2">
                <h2 className="doc-section text-[#0B2B33]">{confirmLine}</h2>
                <p className="doc-small text-[#5B7480] tabular-nums">
                  {aptRecord.clinic} · {aptRecord.slot}
                </p>
              </div>

              {/* Explicit refund / slot release box */}
              <div className="rounded-[20px] p-4 bg-[#EAF7F4] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0F5C6B] shrink-0 mt-0.5" />
                <p className="doc-body text-[#0B2B33]">{refundWording}</p>
              </div>

              {/* Optional reason selection */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.cancelReasonTitle || 'Reason (optional)'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {reasons.map((r) => (
                    <ConcernChip
                      key={r}
                      label={r}
                      selected={selectedReason === r}
                      onClick={() =>
                        setSelectedReason((prev) => (prev === r ? '' : r))
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmCancel}
                  className="min-h-[48px] w-full rounded-full bg-[#D64545] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  {docCopy.confirmCancelBtn || 'Confirm cancellation'}
                </button>
                <button
                  type="button"
                  onClick={popNav}
                  className="min-h-[48px] w-full rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[14px] font-semibold cursor-pointer"
                >
                  {docCopy.keepVisitBtn || 'Keep this visit'}
                </button>
              </div>
            </>
          )}
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorCancelVisitPage;
