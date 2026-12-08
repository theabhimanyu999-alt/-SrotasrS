import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  ClipboardList,
  ExternalLink,
  HeartPulse,
  Phone,
  Receipt,
  Share2,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { SROTAS_CONFIG } from '../../config/features';
import { dataService, type TestItem } from '../../data/dataService';
import {
  downloadAppointmentICS,
  getAllDoctorProfiles,
  getBeforeVisitChecklist,
  getDoctorClinics,
  getDoctorReceiptMeta,
  getSpecialityMeta,
  splitVisitDateAndTime,
} from '../../data/doctorsDiscovery';
import { srotasServices } from '../../services';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import { DoctorPageShell, VisitPass } from '../../components/doctors';

export interface DoctorBookingConfirmedPageProps {
  appointmentId: string;
}

export const DoctorBookingConfirmedPage: React.FC<
  DoctorBookingConfirmedPageProps
> = ({ appointmentId }) => {
  const {
    language,
    strings,
    appointments,
    cart,
    addToCart,
    popNav,
    pushNav,
    resetNav,
    setActiveTab,
  } = useApp();
  const docCopy = strings.doctorsSection || ({} as any);

  const [calendarFeedback, setCalendarFeedback] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const repoAppt = srotasServices.repositories.appointments.getById(appointmentId);
  const ctxAppt = appointments.find((a) => a.id === appointmentId);
  const receiptMeta = getDoctorReceiptMeta(appointmentId);

  const doctorId = repoAppt?.doctorId || ctxAppt?.doctorId || '';
  const doctor = getAllDoctorProfiles().find((d) => d.id === doctorId);
  const clinic = doctor
    ? getDoctorClinics().find((c) => c.id === doctor.clinicId)
    : undefined;

  const specialtyRaw =
    repoAppt?.specialty || ctxAppt?.specialty || doctor?.specialty || '';
  const specMeta = getSpecialityMeta(specialtyRaw);

  const preVisitTests = useMemo<TestItem[]>(() => {
    const map = SROTAS_CONFIG.decisions.doctorPreVisitTestsBySpecialty;
    const ids = map[specialtyRaw] || map[specMeta.name] || [];
    return ids
      .map((id) => dataService.getTestById(id))
      .filter((t): t is TestItem => Boolean(t) && !dataService.isPartnerOnly(t));
  }, [specialtyRaw, specMeta.name]);

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  if (!repoAppt && !ctxAppt) {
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
            {docCopy.confirmedTitle || 'Your visit is booked'}
          </h1>
        </header>
        <DoctorPageShell
          language={language}
          empty={{
            slot: 'empty_no_doctors',
            title:
              language === 'hi'
                ? 'बुकिंग विवरण उपलब्ध नहीं है'
                : 'Booking details unavailable',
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

  const doctorName =
    repoAppt?.doctorName || ctxAppt?.doctorName || doctor?.name || '';
  const clinicName = repoAppt?.clinic || ctxAppt?.clinic || clinic?.name || '';
  const address = repoAppt?.address || ctxAppt?.address || clinic?.address || '';
  const rawDateLabel = repoAppt?.date || ctxAppt?.date || repoAppt?.dateISO || '';
  const rawSlotLabel = repoAppt?.slot || ctxAppt?.slot || '';
  const parsedSlot = splitVisitDateAndTime(rawSlotLabel, rawDateLabel);
  const dateLabel =
    parsedSlot.dateLabel !== 'Upcoming'
      ? parsedSlot.dateLabel
      : rawDateLabel
      ? formatUiDate(rawDateLabel)
      : 'Upcoming';
  const slotLabel = parsedSlot.timeLabel;
  const patientName = repoAppt?.patientName || ctxAppt?.patientName || '';
  const payableFee = repoAppt?.payableAmount ?? repoAppt?.fee ?? ctxAppt?.fee ?? 0;
  const walletApplied = repoAppt?.walletApplied ?? ctxAppt?.walletApplied ?? 0;
  const paymentMode = repoAppt?.paymentMode || 'online';
  const clinicPhone = clinic?.phone || srotasServices.admin.getSettings().helplineNumber || '011-4000-2000';
  const cleanPhoneHref = `tel:${clinicPhone.replace(/[^0-9+]/g, '')}`;

  const bookedSlot = repoAppt?.slotId
    ? srotasServices.repositories.slots.getById(repoAppt.slotId)
    : undefined;

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${clinicName}, ${address}`
  )}`;

  const handleAddToCalendar = () => {
    downloadAppointmentICS({
      id: appointmentId,
      doctorName,
      specialty: specMeta.name,
      clinicName,
      address,
      dateISO: repoAppt?.dateISO,
      startTime: bookedSlot?.startTime,
      endTime: bookedSlot?.endTime,
    });
    setCalendarFeedback(
      docCopy.calendarAddedNotice || 'Calendar invite downloaded'
    );
    setTimeout(() => setCalendarFeedback(null), 2400);
  };

  // Share ONLY clinic visit logistics — NEVER patient health info
  const handleShareLogistics = async () => {
    const text = `${doctorName} (${specMeta.name}) at ${clinicName}, ${address} on ${dateLabel} at ${slotLabel}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: doctorName, text });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setShareFeedback(
        language === 'hi' ? 'क्लिनिक विवरण कॉपी हो गया' : 'Visit details copied'
      );
      setTimeout(() => setShareFeedback(null), 2200);
    } catch {
      setShareFeedback(
        language === 'hi' ? 'क्लिनिक विवरण कॉपी हो गया' : 'Visit details copied'
      );
      setTimeout(() => setShareFeedback(null), 2200);
    }
  };

  const whatHappensNextSteps =
    language === 'hi'
      ? [
          'विज़िट से 24 घंटे और 2 घंटे पहले आपको रिमाइंडर मिलेगा।',
          'समय से 10 मिनट पहले पहुँचें और रिसेप्शन पर विज़िट पास दिखाएँ।',
          'परामर्श के बाद विज़िट सारांश और पर्चा माई हेल्थ में सहेजे जाते हैं।',
        ]
      : [
          'We will send reminders 24 hours and 2 hours before your visit.',
          'Arrive 10 minutes early and show your Visit pass at the desk.',
          'Your visit summary and prescription appear in My Health afterwards.',
        ];
  const preVisitTips = useMemo(
    () =>
      getBeforeVisitChecklist(specialtyRaw, language).filter(
        (tip) => !/arrive 10 minutes/i.test(tip)
      ),
    [specialtyRaw, language]
  );

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
      <header className="sticky top-0 z-30 bg-[#F3F9F9]/95 backdrop-blur-md border-b border-[#0B2B33]/[0.06] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleBackToDoctors}
            aria-label={language === 'hi' ? 'डॉक्टर पेज' : 'Doctors'}
            className="w-11 h-11 rounded-full bg-white border border-[#0B2B33]/[0.08] flex items-center justify-center text-[#0B2B33] cursor-pointer shrink-0 active:scale-[0.95]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="doc-title text-[19px] leading-[24px] text-[#0B2B33]">
            {docCopy.confirmedTitle || 'Your visit is booked'}
          </h1>
        </div>
      </header>

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {/* Confirmation tick + message */}
          <section className="rounded-[20px] p-5 bg-white doc-card-surface flex flex-col items-center text-center gap-2.5">
            <div className="w-14 h-14 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center">
              <Check className="w-7 h-7 stroke-[2.5]" />
            </div>
            <h2 className="doc-title text-[#0B2B33]">
              {docCopy.confirmedTitle || 'Your visit is booked'}
            </h2>
            <p className="doc-body text-[#5B7480]">
              {docCopy.confirmedSubtitle ||
                'Saved in My Health. We will remind you before the visit.'}
            </p>
            <p className="doc-small font-semibold text-[#0F5C6B]">
              {docCopy.confirmedReminderLine ||
                'We will remind you 24 hours and 2 hours before.'}
            </p>
            {receiptMeta?.caregiverReminders && (
              <p className="doc-small text-[#5B7480]">
                {language === 'hi'
                  ? 'आपके नंबर पर भी विज़िट रिमाइंडर भेजे जाएँगे।'
                  : 'Caregiver reminders will also be sent to you.'}
              </p>
            )}
          </section>

          {/* Notched VisitPass card with QR */}
          <VisitPass
            appointmentId={appointmentId}
            checkInToken={repoAppt?.checkInToken}
            doctorName={doctorName}
            specialty={specialtyRaw}
            clinicName={clinicName}
            dateLabel={dateLabel}
            timeLabel={slotLabel}
            patientName={patientName}
            statusLabel={docCopy.timelineConfirmed || 'Confirmed'}
            language={language}
          />

          {/* Patient & payment summary */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="doc-small text-[#5B7480]">
                {language === 'hi' ? 'मरीज़' : 'Patient'}
              </span>
              <span className="doc-small font-semibold text-[#0B2B33]">
                {patientName}
              </span>
            </div>
            {(receiptMeta?.couponDiscount || 0) > 0 && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
                <span className="doc-small text-[#0F5C6B]">
                  {language === 'hi'
                    ? `कूपन छूट (${receiptMeta?.couponCode || ''})`
                    : `Coupon (${receiptMeta?.couponCode || ''})`}
                </span>
                <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums">
                  - {formatPrice(receiptMeta?.couponDiscount || 0)}
                </span>
              </div>
            )}
            {walletApplied > 0 && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
                <span className="doc-small text-[#0F5C6B]">
                  {docCopy.srotasCashLabel || 'Srotas Cash'}
                </span>
                <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums">
                  - {formatPrice(walletApplied)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
              <span className="doc-small text-[#5B7480]">
                {language === 'hi' ? 'भुगतान स्थिति' : 'Payment'}
              </span>
              <span className="doc-small font-semibold text-[#0F5C6B] tabular-nums">
                {paymentMode === 'pay_at_clinic'
                  ? `${docCopy.payAtClinicTitle || 'Pay at clinic'} · ${formatPrice(
                      payableFee
                    )}`
                  : `${language === 'hi' ? 'ऑनलाइन भुगतान पूर्ण' : 'Paid online'} · ${formatPrice(
                      payableFee
                    )}`}
              </span>
            </div>
          </section>

          {(calendarFeedback || shareFeedback) && (
            <div className="px-3.5 py-2.5 rounded-[14px] bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold text-center">
              {calendarFeedback || shareFeedback}
            </div>
          )}

          {/* Action buttons (6 actions) */}
          <section className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleAddToCalendar}
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] cursor-pointer active:scale-[0.97]"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.addToCalendarBtn || 'Add to calendar'}
              </span>
            </button>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] active:scale-[0.97]"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.directionsBtn || 'Directions'}
              </span>
            </a>

            <button
              type="button"
              onClick={handleShareLogistics}
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] cursor-pointer active:scale-[0.97]"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.shareLabel || 'Share'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                pushNav({ type: 'doctorVisitDetail', appointmentId })
              }
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] cursor-pointer active:scale-[0.97]"
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.prepareVisitBriefBtn || 'Prepare for your visit'}
              </span>
            </button>

            <a
              href={cleanPhoneHref}
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] active:scale-[0.97]"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.callClinicBtn || 'Call the clinic'}
              </span>
            </a>

            <button
              type="button"
              onClick={() =>
                pushNav({ type: 'doctorReceipt', appointmentId })
              }
              className="min-h-[68px] p-2.5 rounded-[18px] bg-white doc-card-surface flex flex-col items-center justify-center gap-1.5 text-[#0F5C6B] cursor-pointer active:scale-[0.97]"
            >
              <Receipt className="w-4 h-4 shrink-0" />
              <span className="doc-small text-[12px] leading-[15px] font-semibold text-center text-[#0B2B33]">
                {docCopy.downloadReceiptBtn || 'Download receipt'}
              </span>
            </button>
          </section>

          {/* "What happens next" card including pre-visit preparation tips */}
          <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
            <h3 className="doc-card-title text-[#0B2B33]">
              {docCopy.whatHappensNextTitle || 'What happens next'}
            </h3>
            <div className="flex flex-col gap-2.5">
              {whatHappensNextSteps.map((stepText, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="doc-body text-[#5B7480] leading-[20px]">
                    {stepText}
                  </span>
                </div>
              ))}
            </div>
            {preVisitTips.length > 0 && (
              <div className="pt-3 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2">
                <span className="doc-micro text-[#788F99]">
                  {language === 'hi' ? 'साथ लाने योग्य जानकारी' : 'WHAT TO CARRY'}
                </span>
                <ul className="flex flex-col gap-2">
                  {preVisitTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
                      <span className="doc-small text-[#0B2B33]">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Config-driven "Get tested before your visit" section */}
          {preVisitTests.length > 0 && (
            <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.getTestedBeforeTitle || 'Get tested before your visit'}
                </h3>
              </div>

              <div className="flex flex-col gap-2.5">
                {preVisitTests.map((test) => {
                  const inCart = cart.some((item) => item.id === test.id);
                  return (
                    <div
                      key={test.id}
                      className="rounded-[16px] p-3.5 bg-[#F3F9F9] border border-[#0B2B33]/[0.06] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="doc-small font-semibold text-[#0B2B33]">
                          {test.name}
                        </div>
                        <div className="doc-small text-[#5B7480] mt-0.5 tabular-nums">
                          {formatPrice(test.price)}
                          {test.homeCollection
                            ? ` · ${
                                language === 'hi'
                                  ? 'होम सैंपल उपलब्ध'
                                  : 'Home collection'
                              }`
                            : ''}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={inCart}
                        onClick={() =>
                          addToCart({
                            id: test.id,
                            type: 'test',
                            name: test.name,
                            price: test.price,
                            mrp: test.mrp,
                            reportHours: test.reportHours,
                            fasting: test.fasting,
                            patientName,
                            homeCollection: test.homeCollection,
                          })
                        }
                        className={`min-h-[38px] px-3.5 rounded-full doc-small font-semibold shrink-0 ${
                          inCart
                            ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]/30 cursor-default'
                            : 'bg-[#0F5C6B] text-[#FFFFFF] cursor-pointer'
                        }`}
                      >
                        {inCart
                          ? docCopy.addedTestBtn || 'Added'
                          : docCopy.addTestBtn || 'Add to cart'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Primary & secondary completion buttons */}
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                pushNav({ type: 'doctorVisitDetail', appointmentId })
              }
              className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <HeartPulse className="w-4 h-4" />
              <span>{docCopy.viewInMyHealthBtn || 'View in My Health'}</span>
            </button>

            <button
              type="button"
              onClick={handleBackToDoctors}
              className="w-full min-h-[44px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[14px] font-semibold cursor-pointer"
            >
              {docCopy.goToDoctorsBtn || 'Go to Doctors'}
            </button>
          </div>
        </div>
      </DoctorPageShell>
    </div>
  );
};

export default DoctorBookingConfirmedPage;
