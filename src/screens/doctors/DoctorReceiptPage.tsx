import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { srotasServices } from '../../services';
import { getDoctorReceiptMeta, splitVisitDateAndTime } from '../../data/doctorsDiscovery';
import { formatPrice, formatUiDate, formatUiDateTime } from '../../utils/formatters';
import { DoctorPageShell } from '../../components/doctors';

export interface DoctorReceiptPageProps {
  appointmentId: string;
}

export const DoctorReceiptPage: React.FC<DoctorReceiptPageProps> = ({
  appointmentId,
}) => {
  const { language, strings, appointments, popNav, pushNav, resetNav, setActiveTab } =
    useApp();
  const docCopy = (strings.doctorsSection || {}) as any;

  const repoAppt = srotasServices.repositories.appointments.getById(appointmentId);
  const ctxAppt = appointments.find((a) => a.id === appointmentId);
  const appt = repoAppt || ctxAppt;

  const paymentRecords = srotasServices.repositories.payments.getByReference(
    'doctor_appointment',
    appointmentId
  );
  const payment = paymentRecords[0];
  const receiptMeta = getDoctorReceiptMeta(appointmentId);
  const bookingFee = srotasServices.admin.getSettings().doctorBookingFee || 0;

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  if (!appt) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.receiptTitle || 'Visit receipt'}
          </h1>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_visits',
            title:
              language === 'hi'
                ? 'रसीद उपलब्ध नहीं है'
                : 'Receipt unavailable',
            subtitle:
              language === 'hi'
                ? 'कृपया माई हेल्थ में अपनी विज़िट देखें।'
                : 'Check your upcoming visits in My Health.',
            primaryLabel: docCopy.viewInMyHealthBtn || 'View in My Health',
            onPrimary: () => {
              resetNav();
              setActiveTab('myHealth');
            },
          }}
        >
          <div />
        </DoctorPageShell>
      </div>
    );
  }

  const baseFee = appt.fee;
  const couponDiscount = receiptMeta?.couponDiscount || 0;
  const offerDiscount = receiptMeta?.firstVisitOfferDiscount || 0;
  const walletApplied = appt.walletApplied || 0;
  const totalPayable = appt.payableAmount ?? Math.max(0, baseFee + bookingFee - couponDiscount - offerDiscount - walletApplied);
  const isPayAtClinic = appt.paymentMode === 'pay_at_clinic';
  const isRefunded = appt.paymentState === 'refunded' || appt.paymentState === 'partially_refunded';

  const statusText = isRefunded
    ? docCopy.refundedStatus || 'Refunded'
    : isPayAtClinic && appt.paymentState !== 'paid'
    ? docCopy.payAtClinicStatus || 'Pay at clinic'
    : docCopy.paidOnlineStatus || 'Paid online';

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28 print:bg-white print:pb-0">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={popNav}
            aria-label={language === 'hi' ? 'वापस' : 'Back'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.receiptTitle || 'Visit receipt'}
          </h1>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>{docCopy.printReceiptBtn || 'Print'}</span>
        </button>
      </header>

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-4 print:px-0 print:pt-0">
          <section className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col gap-4 print:shadow-none print:border print:border-[#0B2B33]/15">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#0B2B33]/[0.08]">
              <div>
                <span className="doc-micro text-[#0F5C6B] block">
                  SROTAS HEALTH
                </span>
                <h2 className="doc-card-title text-[#0B2B33] mt-0.5">
                  {language === 'hi'
                    ? 'क्लिनिक परामर्श रसीद'
                    : 'Clinic consultation receipt'}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold shrink-0">
                {statusText}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <span className="doc-micro text-[#788F99] block">
                  {language === 'hi' ? 'बुकिंग संदर्भ' : 'BOOKING REF'}
                </span>
                <span className="doc-small font-semibold text-[#0B2B33] tabular-nums block mt-0.5">
                  {appt.id}
                </span>
              </div>
              <div>
                <span className="doc-micro text-[#788F99] block">
                  {language === 'hi' ? 'चेक-इन कोड' : 'CHECK-IN CODE'}
                </span>
                <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums block mt-0.5">
                  {appt.checkInToken || `CHK-${appt.id.slice(-4)}`}
                </span>
              </div>
              <div>
                <span className="doc-micro text-[#788F99] block">
                  {language === 'hi' ? 'मरीज़' : 'PATIENT'}
                </span>
                <span className="doc-small font-semibold text-[#0B2B33] block mt-0.5">
                  {appt.patientName}
                </span>
              </div>
              <div>
                <span className="doc-micro text-[#788F99] block">
                  {language === 'hi' ? 'तारीख और समय' : 'DATE & TIME'}
                </span>
                <span className="doc-small font-semibold text-[#0B2B33] tabular-nums block mt-0.5">
                  {(() => {
                    const parsed = splitVisitDateAndTime(appt.slot, appt.date);
                    const datePart =
                      parsed.dateLabel !== 'Upcoming'
                        ? parsed.dateLabel
                        : formatUiDate(appt.date || appt.dateISO || '');
                    return `${datePart} · ${parsed.timeLabel}`;
                  })()}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#0B2B33]/[0.06] flex flex-col gap-1">
              <span className="doc-micro text-[#788F99]">
                {language === 'hi' ? 'डॉक्टर और क्लिनिक' : 'DOCTOR & CLINIC'}
              </span>
              <p className="doc-card-title text-[15px] text-[#0B2B33]">
                {appt.doctorName}
              </p>
              <p className="doc-small text-[#5B7480]">
                {appt.specialty} · {appt.clinic}
              </p>
              <p className="doc-small text-[#788F99]">{appt.address}</p>
            </div>

            <div className="pt-3 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2">
              <span className="doc-micro text-[#788F99]">
                {language === 'hi' ? 'शुल्क विवरण' : 'FEE BREAKDOWN'}
              </span>

              <div className="flex items-center justify-between gap-2">
                <span className="doc-body text-[#5B7480]">
                  {docCopy.consultationFeeLabel || 'Consultation fee'}
                </span>
                <span className="doc-body font-semibold text-[#0B2B33] tabular-nums">
                  {formatPrice(baseFee)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="doc-body text-[#5B7480]">
                  {docCopy.bookingFeeLabel || 'Booking fee'}
                </span>
                <span className="doc-body font-semibold text-[#0F5C6B] tabular-nums">
                  {formatPrice(bookingFee)}
                </span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#0F5C6B]">
                  <span className="doc-small font-semibold">
                    {language === 'hi'
                      ? `कूपन (${receiptMeta?.couponCode || ''})`
                      : `Coupon (${receiptMeta?.couponCode || ''})`}
                  </span>
                  <span className="doc-small font-bold tabular-nums">
                    - {formatPrice(couponDiscount)}
                  </span>
                </div>
              )}

              {offerDiscount > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#0F5C6B]">
                  <span className="doc-small font-semibold">
                    {language === 'hi' ? 'पहली विज़िट छूट' : 'First-visit offer'}
                  </span>
                  <span className="doc-small font-bold tabular-nums">
                    - {formatPrice(offerDiscount)}
                  </span>
                </div>
              )}

              {walletApplied > 0 && (
                <div className="flex items-center justify-between gap-2 text-[#0F5C6B]">
                  <span className="doc-small font-semibold">
                    {docCopy.srotasCashLabel || 'Srotas Cash'}
                  </span>
                  <span className="doc-small font-bold tabular-nums">
                    - {formatPrice(walletApplied)}
                  </span>
                </div>
              )}

              <div className="pt-2.5 border-t border-[#0B2B33]/[0.08] flex items-center justify-between gap-2">
                <span className="doc-card-title text-[#0B2B33]">
                  {isPayAtClinic
                    ? language === 'hi'
                      ? 'क्लिनिक पर देय'
                      : 'Payable at clinic'
                    : docCopy.totalPaidLabel || 'Total paid'}
                </span>
                <span className="doc-fee text-[#0B2B33] tabular-nums">
                  {formatPrice(totalPayable)}
                </span>
              </div>
            </div>

            {payment && (
              <div className="pt-3 border-t border-[#0B2B33]/[0.06] flex flex-col gap-1.5 text-[12px] text-[#5B7480]">
                <div className="flex justify-between gap-2">
                  <span>{language === 'hi' ? 'भुगतान माध्यम' : 'Method'}</span>
                  <span className="font-semibold text-[#0B2B33] uppercase">
                    {payment.method}
                  </span>
                </div>
                {payment.gatewayTransactionId && (
                  <div className="flex justify-between gap-2">
                    <span>{language === 'hi' ? 'लेन-देन आईडी' : 'Transaction ID'}</span>
                    <span className="font-mono text-[#0B2B33] tabular-nums">
                      {payment.gatewayTransactionId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span>{language === 'hi' ? 'जारी समय' : 'Issued'}</span>
                  <span className="tabular-nums">
                    {formatUiDateTime(payment.updatedAt)}
                  </span>
                </div>
              </div>
            )}
          </section>

          <div className="flex flex-col gap-2.5 print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Printer className="w-4 h-4" />
              <span>{docCopy.printOrSavePdfBtn || 'Print or save receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => pushNav({ type: 'doctorVisitDetail', appointmentId })}
              className="w-full min-h-[44px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold cursor-pointer"
            >
              {docCopy.viewVisitDetailsBtn || 'View visit details'}
            </button>
          </div>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorReceiptPage;
