import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Camera,
  Check,
  Clock,
  CreditCard,
  FileText,
  Landmark,
  MapPin,
  Paperclip,
  Plus,
  ShieldAlert,
  Smartphone,
  Tag,
  UserPlus,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp, DoctorBookingDraft } from '../../state/AppContext';
import { initialRecords } from '../../data/recordsData';
import { SROTAS_CONFIG } from '../../config/features';
import {
  buildMemberReports,
  computeAgeFromDob,
  getAllDoctorProfiles,
  getDoctor14DayAvailability,
  getDoctorClinics,
  getDoctorDayOpeningHoursLabel,
  getNearestAlternativeSlots,
  getSpecialityMeta,
  getSpecialtyBriefConfig,
  groupDoctorSlotsBySession,
  isSlotBookable,
  markReportReviewed,
  saveDoctorReceiptMeta,
} from '../../data/doctorsDiscovery';
import { srotasServices } from '../../services';
import { SLOT_HOLD_TTL_MS } from '../../services/SlotEngine';
import type { DoctorSlot } from '../../services/types';
import { formatPrice, formatUiDate } from '../../utils/formatters';
import {
  ConcernChip,
  DoctorPageShell,
  SlotChip,
  StepperHeader,
} from '../../components/doctors';

export interface DoctorBookingPageProps {
  doctorId: string;
  step: 1 | 2 | 3 | 4;
  initialSlotId?: string;
  initialDateISO?: string;
}

type SessionKey = 'morning' | 'afternoon' | 'evening';

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const DoctorBookingPage: React.FC<DoctorBookingPageProps> = ({
  doctorId,
  step,
  initialSlotId,
  initialDateISO,
}) => {
  const {
    language,
    strings,
    user,
    activePatient,
    familyMembers,
    addFamilyMember,
    uploadedRecords,
    appointments,
    prescriptionRequests,
    walletBalance,
    deductWallet,
    flowContext,
    doctorBookingDraft,
    setDoctorBookingDraft,
    updateDoctorBookingDraft,
    syncAppointmentRecord,
    refreshNotifications,
    openUploadPrescription,
    navigate,
    popNav,
    pushNav,
    resetNav,
    setActiveTab,
  } = useApp();

  const docCopy = strings.doctorsSection || ({} as any);
  const doctors = getAllDoctorProfiles();
  const doctor = doctors.find((d) => d.id === doctorId);
  const clinic = doctor
    ? getDoctorClinics().find((c) => c.id === doctor.clinicId)
    : undefined;
  const specMeta = getSpecialityMeta(doctor?.specialty);
  const briefConfig = useMemo(
    () => getSpecialtyBriefConfig(doctor?.specialty),
    [doctor?.specialty]
  );

  const adminSettings = srotasServices.admin.getSettings();
  const bookingFee = adminSettings.doctorBookingFee || 0;
  const cutoffHours = adminSettings.freeRescheduleCancelCutoffHours || 2;
  const allowOnlinePay = doctor?.paymentOptions?.online !== false;
  const allowPayAtClinic = doctor?.paymentOptions?.payAtClinic !== false;
  const defaultPaymentMode: 'online' | 'pay_at_clinic' = allowOnlinePay
    ? 'online'
    : 'pay_at_clinic';

  const defaultMemberName = activePatient || user?.name || 'Rahul Sharma';
  const consultReportIdFromContext =
    flowContext?.type === 'report' ? flowContext.id : undefined;

  // Offline status tracking
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Pending-payment async ref cleaned up cleanly on unmount
  const pendingTimerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
    };
  }, []);

  // Step 1 inline Add Family Member state
  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('Spouse');
  const [newMemberAge, setNewMemberAge] = useState('');
  const [newMemberDob, setNewMemberDob] = useState('');
  const [newMemberGender, setNewMemberGender] = useState<'Female' | 'Male' | 'Other'>('Female');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [memberFormError, setMemberFormError] = useState<string | null>(null);

  // Step 2: taken slot recovery state
  const [takenRecovery, setTakenRecovery] = useState<{
    message: string;
    alternatives: DoctorSlot[];
  } | null>(null);

  // Initialize or align persistent booking draft for this doctor
  useEffect(() => {
    if (!doctor) return;

    const currentHolder = doctorBookingDraft?.memberName || defaultMemberName;

    if (!doctorBookingDraft || doctorBookingDraft.doctorId !== doctorId) {
      let seededSlot: DoctorSlot | undefined;
      let holdExpiresAt: string | undefined;

      if (initialSlotId) {
        const res = srotasServices.slotEngine.holdSlot(
          initialSlotId,
          currentHolder,
          SLOT_HOLD_TTL_MS
        );
        if (res.ok && res.slot) {
          seededSlot = res.slot;
          holdExpiresAt = res.expiresAtISO;
        }
      }

      const fresh: DoctorBookingDraft = {
        doctorId,
        step,
        memberName: currentHolder,
        slotId: seededSlot?.id,
        dateISO: seededSlot?.dateISO || initialDateISO,
        dateLabel: seededSlot
          ? formatUiDate(seededSlot.dateISO)
          : initialDateISO
          ? formatUiDate(initialDateISO)
          : undefined,
        slotLabel: seededSlot?.displayTime,
        holdExpiresAt,
        reasons: consultReportIdFromContext ? ['Discuss a report'] : [],
        note: '',
        durationKey: undefined,
        medications: [],
        allergies: [],
        questions: [],
        sharedReportIds: consultReportIdFromContext ? [consultReportIdFromContext] : [],
        attachedPrescriptionId: undefined,
        paymentMode: defaultPaymentMode,
        paymentMethod: 'upi',
        useWallet: false,
        caregiverReminders: false,
        specialtyAnswers: {},
        photoConsentGranted: false,
        couponCode: undefined,
        couponDiscount: 0,
        firstVisitOfferApplied: false,
        acceptedCancellationPolicy: false,
        consultReportId: consultReportIdFromContext,
      };
      setDoctorBookingDraft(fresh);
      return;
    }

    const patch: Partial<DoctorBookingDraft> = {};
    if (doctorBookingDraft.step !== step) {
      patch.step = step;
    }
    if (consultReportIdFromContext && !doctorBookingDraft.consultReportId) {
      patch.consultReportId = consultReportIdFromContext;
      if (!doctorBookingDraft.sharedReportIds.includes(consultReportIdFromContext)) {
        patch.sharedReportIds = [
          consultReportIdFromContext,
          ...doctorBookingDraft.sharedReportIds,
        ];
      }
    }
    if (initialSlotId && doctorBookingDraft.slotId !== initialSlotId) {
      if (doctorBookingDraft.slotId) {
        srotasServices.slotEngine.releaseSlot(doctorBookingDraft.slotId);
      }
      const res = srotasServices.slotEngine.holdSlot(
        initialSlotId,
        currentHolder,
        SLOT_HOLD_TTL_MS
      );
      if (res.ok && res.slot) {
        patch.slotId = res.slot.id;
        patch.dateISO = res.slot.dateISO;
        patch.dateLabel = formatUiDate(res.slot.dateISO);
        patch.slotLabel = res.slot.displayTime;
        patch.holdExpiresAt = res.expiresAtISO;
      }
    }
    if (Object.keys(patch).length > 0) {
      updateDoctorBookingDraft(patch);
    }
  }, [
    doctor,
    doctorId,
    step,
    initialSlotId,
    initialDateISO,
    defaultMemberName,
    defaultPaymentMode,
    consultReportIdFromContext,
    language,
    doctorBookingDraft,
    setDoctorBookingDraft,
    updateDoctorBookingDraft,
  ]);

  const draft: DoctorBookingDraft = useMemo(() => {
    if (doctorBookingDraft && doctorBookingDraft.doctorId === doctorId) {
      return doctorBookingDraft;
    }
    return {
      doctorId,
      step,
      memberName: defaultMemberName,
      reasons: [],
      note: '',
      medications: [],
      allergies: [],
      questions: [],
      sharedReportIds: consultReportIdFromContext ? [consultReportIdFromContext] : [],
      paymentMode: defaultPaymentMode,
      paymentMethod: 'upi',
      useWallet: false,
      caregiverReminders: false,
      specialtyAnswers: {},
      photoConsentGranted: false,
      acceptedCancellationPolicy: false,
      consultReportId: consultReportIdFromContext,
    };
  }, [
    doctorBookingDraft,
    doctorId,
    step,
    defaultMemberName,
    defaultPaymentMode,
    consultReportIdFromContext,
  ]);

  // Step 1: Household member options
  const memberOptions = useMemo(() => {
    const list: Array<{
      name: string;
      relation: string;
      gender: string;
      age?: number;
      isSelf: boolean;
    }> = [];
    if (user?.name) {
      list.push({
        name: user.name,
        relation: language === 'hi' ? 'स्वयं' : 'Self',
        gender: user.gender || 'Male',
        age: computeAgeFromDob(user.dob),
        isSelf: true,
      });
    }
    for (const m of familyMembers || []) {
      if (!list.some((x) => x.name.toLowerCase() === m.name.toLowerCase())) {
        list.push({
          name: m.name,
          relation: m.relation || (language === 'hi' ? 'परिवार' : 'Family'),
          gender: m.gender || 'Female',
          age: computeAgeFromDob(m.dob),
          isSelf: false,
        });
      }
    }
    return list;
  }, [user, familyMembers, language]);

  const selectedMemberMeta = useMemo(
    () =>
      memberOptions.find(
        (m) => m.name.trim().toLowerCase() === draft.memberName.trim().toLowerCase()
      ),
    [memberOptions, draft.memberName]
  );
  const isMinorMember =
    selectedMemberMeta?.age !== undefined && selectedMemberMeta.age < 18;

  // Step 2: 14-day calendar & slots
  const days14 = useMemo(
    () => (doctor ? getDoctor14DayAvailability(doctor.id, language) : []),
    [doctor, language]
  );

  const [selectedDateISO, setSelectedDateISO] = useState<string>(() => {
    if (initialDateISO) return initialDateISO;
    if (draft.dateISO) return draft.dateISO;
    return days14.find((d) => d.hasSlots)?.dateISO || days14[0]?.dateISO || '';
  });

  const appliedInitialDateRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (
      initialDateISO &&
      appliedInitialDateRef.current !== initialDateISO &&
      days14.some((d) => d.dateISO === initialDateISO)
    ) {
      appliedInitialDateRef.current = initialDateISO;
      setSelectedDateISO(initialDateISO);
      return;
    }
    if (
      draft.dateISO &&
      days14.some((d) => d.dateISO === draft.dateISO) &&
      !initialDateISO
    ) {
      setSelectedDateISO(draft.dateISO);
    } else if (
      days14.length > 0 &&
      !days14.some((d) => d.dateISO === selectedDateISO)
    ) {
      setSelectedDateISO(
        days14.find((d) => d.hasSlots)?.dateISO || days14[0].dateISO
      );
    }
  }, [initialDateISO, draft.dateISO, days14, selectedDateISO]);

  const [slotRefreshTick, setSlotRefreshTick] = useState(0);
  const groupedSlots = useMemo(() => {
    void slotRefreshTick;
    if (!doctor || !selectedDateISO) {
      return { morning: [], afternoon: [], evening: [], allForDay: [] };
    }
    return groupDoctorSlotsBySession(doctor.id, selectedDateISO);
  }, [doctor, selectedDateISO, slotRefreshTick]);

  const selectedDayInfo = useMemo(
    () => days14.find((d) => d.dateISO === selectedDateISO),
    [days14, selectedDateISO]
  );

  const selectedDayOpeningHours = useMemo(
    () =>
      doctor && selectedDateISO
        ? getDoctorDayOpeningHoursLabel(doctor, selectedDateISO, language)
        : null,
    [doctor, selectedDateISO, language]
  );

  const [activeSession, setActiveSession] = useState<SessionKey>('morning');
  useEffect(() => {
    if (groupedSlots[activeSession].length > 0) return;
    if (groupedSlots.morning.length > 0) setActiveSession('morning');
    else if (groupedSlots.afternoon.length > 0) setActiveSession('afternoon');
    else if (groupedSlots.evening.length > 0) setActiveSession('evening');
  }, [selectedDateISO, groupedSlots, activeSession]);

  // Live hold timer (ticks strictly off Date.parse(holdExpiresAt) - Date.now())
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!draft.holdExpiresAt) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [draft.holdExpiresAt]);

  const holdRemainingMs = draft.holdExpiresAt
    ? Date.parse(draft.holdExpiresAt) - nowMs
    : 0;
  const isHoldActive = Boolean(draft.slotId && holdRemainingMs > 0);
  const isHoldExpired = Boolean(draft.slotId && !isHoldActive);

  // Step 3: Local tag inputs & member reports
  const [medInput, setMedInput] = useState('');
  const [allergyInput, setAllergyInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');

  const memberReports = useMemo(
    () =>
      buildMemberReports({
        memberName: draft.memberName,
        allRecords: initialRecords.filter(
          (r) => r.type === 'report' && r.status === 'ready'
        ),
        uploadedRecords: uploadedRecords || [],
        appointments: appointments || [],
      }),
    [draft.memberName, uploadedRecords, appointments]
  );

  const memberPrescriptions = useMemo(
    () =>
      (prescriptionRequests || []).filter(
        (rx) =>
          rx.patientName.trim().toLowerCase() ===
          draft.memberName.trim().toLowerCase()
      ),
    [prescriptionRequests, draft.memberName]
  );

  const specialtyAnswersCount = useMemo(
    () =>
      Object.values(draft.specialtyAnswers || {}).filter(
        (v) => typeof v === 'string' && v.trim().length > 0
      ).length,
    [draft.specialtyAnswers]
  );

  const briefCompletionPct = useMemo(() => {
    let score = 0;
    if (draft.reasons.length > 0) score += 15;
    if (draft.durationKey) score += 15;
    if (specialtyAnswersCount > 0) score += Math.min(20, specialtyAnswersCount * 7);
    if (draft.note.trim().length > 0) score += 10;
    if (draft.medications.length > 0) score += 10;
    if (draft.allergies.length > 0) score += 10;
    if (draft.questions.length > 0) score += 10;
    if (
      draft.sharedReportIds.length > 0 ||
      draft.attachedPrescriptionId ||
      draft.attachedPhotoDataUrl
    ) {
      score += 10;
    }
    return Math.min(100, score);
  }, [draft, specialtyAnswersCount]);

  // Step 4: Coupons, offers, policy, pending check, and errors
  const [couponInput, setCouponInput] = useState(draft.couponCode || '');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [simulateDecline, setSimulateDecline] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [duplicateApptId, setDuplicateApptId] = useState<string | null>(null);
  const [slotConflictAlternatives, setSlotConflictAlternatives] = useState<DoctorSlot[]>([]);
  const [policyValidationMsg, setPolicyValidationMsg] = useState<string | null>(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBackToDoctors = () => {
    resetNav();
    setActiveTab('doctors');
  };

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-28">
        <StepperHeader
          title={docCopy.bookVisitBtn || 'Book visit'}
          currentStep={step}
          totalDots={4}
          onBack={popNav}
        />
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

  const stepHeaders: Record<1 | 2 | 3 | 4, string> = {
    1: docCopy.bookingStep1Header || 'Step 1 of 4 · Who is visiting?',
    2: docCopy.bookingStep2Header || 'Step 2 of 4 · Choose date and time',
    3: docCopy.bookingStep3Header || 'Step 3 of 4 · Visit details',
    4: docCopy.bookingStep4Header || 'Step 4 of 4 · Review and pay',
  };

  const handleSelectMember = (newMemberName: string) => {
    if (newMemberName === draft.memberName) return;

    let nextSlotId = draft.slotId;
    let nextHoldExpiresAt = draft.holdExpiresAt;

    if (draft.slotId) {
      srotasServices.slotEngine.releaseSlot(draft.slotId);
      const reHold = srotasServices.slotEngine.holdSlot(
        draft.slotId,
        newMemberName,
        SLOT_HOLD_TTL_MS
      );
      if (reHold.ok) {
        nextHoldExpiresAt = reHold.expiresAtISO;
      } else {
        nextSlotId = undefined;
        nextHoldExpiresAt = undefined;
      }
      setSlotRefreshTick((t) => t + 1);
    }

    updateDoctorBookingDraft({
      memberName: newMemberName,
      slotId: nextSlotId,
      holdExpiresAt: nextHoldExpiresAt,
      sharedReportIds: consultReportIdFromContext ? [consultReportIdFromContext] : [],
      pendingAppointmentId: undefined,
    });
  };

  const handleSaveNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newMemberName.trim();
    if (!cleanName) {
      setMemberFormError(
        language === 'hi' ? 'कृपया नाम दर्ज करें' : 'Please enter a full name'
      );
      return;
    }

    let computedDob = newMemberDob.trim();
    if (!computedDob) {
      const parsedAge = parseInt(newMemberAge.trim(), 10);
      if (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 115) {
        setMemberFormError(
          language === 'hi'
            ? 'कृपया जन्म तिथि या आयु दर्ज करें'
            : 'Please enter a valid date of birth or age'
        );
        return;
      }
      const birthYear = new Date().getFullYear() - parsedAge;
      computedDob = `${birthYear}-01-01`;
    }

    const exists = memberOptions.some(
      (m) => m.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (!exists) {
      addFamilyMember({
        name: cleanName,
        relation: newMemberRelation,
        dob: computedDob,
        gender: newMemberGender,
      });
    }

    setMemberFormError(null);
    setShowAddMemberForm(false);
    setNewMemberName('');
    setNewMemberAge('');
    setNewMemberDob('');
    setNewMemberPhone('');
    handleSelectMember(cleanName);
  };

  const handleSelectSlot = (slot: DoctorSlot) => {
    if (!isSlotBookable(slot)) {
      const alts = getNearestAlternativeSlots(doctor.id, slot.dateISO, slot.startTime, 3);
      setTakenRecovery({
        message: docCopy.slotTakenError || 'That time was just taken. Choose another.',
        alternatives: alts,
      });
      return;
    }
    if (slot.status === 'held' && slot.heldBy && slot.heldBy !== draft.memberName) {
      const alts = getNearestAlternativeSlots(doctor.id, slot.dateISO, slot.startTime, 3);
      setTakenRecovery({
        message: docCopy.slotTakenError || 'That time was just taken. Choose another.',
        alternatives: alts,
      });
      return;
    }

    if (draft.slotId && draft.slotId !== slot.id) {
      srotasServices.slotEngine.releaseSlot(draft.slotId);
    }

    const res = srotasServices.slotEngine.holdSlot(
      slot.id,
      draft.memberName,
      SLOT_HOLD_TTL_MS
    );
    setSlotRefreshTick((t) => t + 1);

    if (res.ok && res.slot) {
      setTakenRecovery(null);
      setSlotConflictAlternatives([]);
      setSelectedDateISO(res.slot.dateISO);
      updateDoctorBookingDraft({
        slotId: res.slot.id,
        dateISO: res.slot.dateISO,
        dateLabel: formatUiDate(res.slot.dateISO),
        slotLabel: res.slot.displayTime,
        holdExpiresAt: res.expiresAtISO,
        pendingAppointmentId: undefined,
      });
      setNowMs(Date.now());
    } else {
      const alts = getNearestAlternativeSlots(doctor.id, slot.dateISO, slot.startTime, 3);
      setTakenRecovery({
        message: docCopy.slotTakenError || 'That time was just taken. Choose another.',
        alternatives: alts,
      });
    }
  };

  const toggleReportConsent = (reportId: string) => {
    const exists = draft.sharedReportIds.includes(reportId);
    const nextGranted = !exists;
    srotasServices.consent.record({
      member: draft.memberName,
      source: 'doctor_booking_brief',
      scope: `share_report:${reportId}`,
      granted: nextGranted,
      version: 'v1',
    });
    const nextList = nextGranted
      ? [...draft.sharedReportIds, reportId]
      : draft.sharedReportIds.filter((id) => id !== reportId);
    updateDoctorBookingDraft({ sharedReportIds: nextList });
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (!dataUrl) return;
      srotasServices.consent.record({
        member: draft.memberName,
        source: 'doctor_booking_brief',
        scope: 'share_visit_photo',
        granted: true,
        version: 'v1',
      });
      updateDoctorBookingDraft({
        attachedPhotoDataUrl: dataUrl,
        attachedPhotoName: file.name,
        photoConsentGranted: true,
      });
    };
    reader.readAsDataURL(file);
  };

  const getUnavailableReasonText = (
    reason: 'leave' | 'closed' | 'full' | null | undefined
  ): string => {
    if (reason === 'leave') {
      return docCopy.reasonLeave || 'Doctor on leave';
    }
    if (reason === 'full') {
      return docCopy.reasonFull || 'Fully booked';
    }
    return docCopy.reasonClosed || 'Clinic closed';
  };

  const effectivePaymentMode: 'online' | 'pay_at_clinic' =
    draft.paymentMode === 'online' && !allowOnlinePay
      ? 'pay_at_clinic'
      : draft.paymentMode === 'pay_at_clinic' && !allowPayAtClinic
      ? 'online'
      : draft.paymentMode;

  const totalVisitCharge = doctor.fee + bookingFee;

  // Config-driven First Visit Offer (off by default unless enabled in features.ts)
  const memberVisitCount = useMemo(
    () =>
      appointments.filter(
        (a) =>
          a.patientName.trim().toLowerCase() ===
            draft.memberName.trim().toLowerCase() &&
          a.status !== 'cancelled' &&
          a.lifecycleState !== 'cancelled' &&
          a.lifecycleState !== 'no_show'
      ).length,
    [appointments, draft.memberName]
  );
  const firstVisitCfg = SROTAS_CONFIG.decisions.doctorFirstVisitOffer;
  const firstVisitDiscount =
    firstVisitCfg.enabled &&
    memberVisitCount === 0 &&
    effectivePaymentMode === 'online'
      ? Math.min(firstVisitCfg.discountAmount, totalVisitCharge)
      : 0;

  // Coupon discount (applied when paying online)
  const couponApplicable =
    effectivePaymentMode === 'online' && draft.couponDiscount
      ? Math.min(draft.couponDiscount, Math.max(0, totalVisitCharge - firstVisitDiscount))
      : 0;

  const afterOffersCharge = Math.max(
    0,
    totalVisitCharge - firstVisitDiscount - couponApplicable
  );

  const walletApplicable =
    effectivePaymentMode === 'online' && walletBalance > 0 && draft.useWallet
      ? Math.min(walletBalance, afterOffersCharge)
      : 0;

  const payableAmount =
    effectivePaymentMode === 'online'
      ? Math.max(0, afterOffersCharge - walletApplicable)
      : totalVisitCharge;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponFeedback(
        language === 'hi' ? 'कूपन कोड दर्ज करें' : 'Enter a coupon code'
      );
      return;
    }
    const found = SROTAS_CONFIG.decisions.doctorCoupons.find(
      (c) => c.code.toUpperCase() === code
    );
    if (!found) {
      setCouponFeedback(
        language === 'hi'
          ? 'यह कूपन कोड मान्य नहीं है'
          : 'This coupon code is not valid'
      );
      return;
    }
    if (doctor.fee < found.minFee) {
      setCouponFeedback(
        language === 'hi'
          ? `यह कूपन Rs ${found.minFee} या उससे अधिक शुल्क पर लागू है`
          : `Valid on consultation fees of Rs ${found.minFee} or more`
      );
      return;
    }
    updateDoctorBookingDraft({
      couponCode: found.code,
      couponDiscount: found.flatDiscount,
    });
    setCouponFeedback(language === 'hi' ? found.labelHi : found.labelEn);
  };

  const handleRemoveCoupon = () => {
    setCouponInput('');
    setCouponFeedback(null);
    updateDoctorBookingDraft({
      couponCode: undefined,
      couponDiscount: 0,
    });
  };

  const commitConfirmTransaction = (opts?: {
    overrideMode?: 'online' | 'pay_at_clinic';
    forceSuccess?: boolean;
    allowDuplicate?: boolean;
  }) => {
    const modeToUse = opts?.overrideMode || effectivePaymentMode;
    const methodToUse =
      modeToUse === 'online' ? draft.paymentMethod : 'pay_at_clinic';
    const firstOfferToUse =
      firstVisitCfg.enabled &&
      memberVisitCount === 0 &&
      modeToUse === 'online'
        ? Math.min(firstVisitCfg.discountAmount, totalVisitCharge)
        : 0;
    const couponToUse =
      modeToUse === 'online' && draft.couponDiscount
        ? Math.min(draft.couponDiscount, Math.max(0, totalVisitCharge - firstOfferToUse))
        : 0;
    const afterOffers = Math.max(0, totalVisitCharge - firstOfferToUse - couponToUse);
    const walletToUse =
      modeToUse === 'online' && draft.useWallet && walletBalance > 0
        ? Math.min(walletBalance, afterOffers)
        : 0;
    const payableToUse =
      modeToUse === 'online'
        ? Math.max(0, afterOffers - walletToUse)
        : totalVisitCharge;

    try {
      // Check hold expiration before finalizing
      if (
        !draft.slotId ||
        !draft.holdExpiresAt ||
        Date.parse(draft.holdExpiresAt) <= Date.now()
      ) {
        setPaymentError(
          docCopy.slotHoldExpiredLabel ||
            'Your selected time was released. Please choose again.'
        );
        setIsCheckingPayment(false);
        setIsSubmitting(false);
        return;
      }

      const targetDateISO = draft.dateISO || selectedDateISO;
      if (!draft.pendingAppointmentId && targetDateISO && !opts?.allowDuplicate) {
        const duplicate = srotasServices.repositories.appointments
          .getAll()
          .find(
            (a) =>
              a.doctorId === doctor.id &&
              a.dateISO === targetDateISO &&
              a.patientName.trim().toLowerCase() ===
                draft.memberName.trim().toLowerCase() &&
              a.lifecycleState !== 'cancelled' &&
              a.lifecycleState !== 'no_show'
          );
        if (duplicate) {
          const readableDate = formatUiDate(targetDateISO);
          setDuplicateApptId(duplicate.id);
          setPaymentError(
            (
              docCopy.duplicateBookingError ||
              'You already have a visit with {doctor} on {date}.'
            )
              .replace('{doctor}', doctor.name)
              .replace('{date}', readableDate)
          );
          setIsCheckingPayment(false);
          setIsSubmitting(false);
          return;
        }
      }

      // Ensure consent ledger has brief consent recorded
      srotasServices.consent.record({
        member: draft.memberName,
        source: 'doctor_booking_checkout',
        scope: 'clinic_visit_brief_and_reports',
        granted: true,
        version: 'v1',
      });

      const sharedRefs = memberReports
        .filter((r) => draft.sharedReportIds.includes(r.id))
        .map((r) => ({ id: r.id, title: r.title, date: r.dateFormatted }));

      const specialtyQnaLines = briefConfig.questions
        .map((q) => {
          const ans = draft.specialtyAnswers?.[q.id]?.trim();
          if (!ans) return '';
          return `${q.labelEn}: ${ans}`;
        })
        .filter(Boolean);

      const notesCombined = [
        draft.note.trim(),
        specialtyQnaLines.length > 0 ? specialtyQnaLines.join(' | ') : '',
        draft.questions.length > 0
          ? `Questions: ${draft.questions.join(' | ')}`
          : '',
        draft.attachedPrescriptionId
          ? `Attached Rx: ${draft.attachedPrescriptionId}`
          : '',
        draft.attachedPhotoName
          ? `Attached photo: ${draft.attachedPhotoName}`
          : '',
        draft.caregiverReminders ? 'Caregiver reminders enabled' : '',
      ]
        .filter(Boolean)
        .join('\n');

      let appointmentId = draft.pendingAppointmentId;

      if (!appointmentId) {
        const startRes = srotasServices.booking.startDoctorBooking({
          doctorId: doctor.id,
          slotId: draft.slotId,
          slotLabel: draft.slotLabel,
          dateISO: draft.dateISO || selectedDateISO,
          dateLabel: draft.dateLabel,
          patientName: draft.memberName,
          memberId: draft.memberName,
          paymentMode: modeToUse,
          paymentMethod: methodToUse,
          walletApplied: walletToUse,
          payableAmount: payableToUse,
          sharedReports: sharedRefs,
          brief: {
            chiefComplaint:
              draft.reasons[0] ||
              (language === 'hi' ? 'क्लिनिक परामर्श' : 'Clinic consultation'),
            symptoms: draft.reasons,
            durationText: draft.durationKey,
            medications: draft.medications,
            allergies: draft.allergies,
            notesForDoctor: notesCombined || undefined,
          },
          consent: {
            source: 'doctor_booking_checkout',
            scope: 'doctor_visit_data_share',
            granted: true,
            version: 'v1',
          },
        });

        if (!startRes.ok || !startRes.appointment) {
          setSlotRefreshTick((t) => t + 1);
          const alts = getNearestAlternativeSlots(
            doctor.id,
            targetDateISO,
            undefined,
            3
          );
          setSlotConflictAlternatives(alts);
          setPaymentError(
            docCopy.slotTakenError ||
              startRes.error ||
              'That time was just taken. Choose another.'
          );
          setIsCheckingPayment(false);
          setIsSubmitting(false);
          return;
        }
        appointmentId = startRes.appointment.id;
        updateDoctorBookingDraft({
          pendingAppointmentId: appointmentId,
          paymentMode: modeToUse,
        });
      } else {
        srotasServices.booking.switchAppointmentPaymentMode({
          appointmentId,
          paymentMode: modeToUse,
          paymentMethod: methodToUse,
          walletApplied: walletToUse,
          payableAmount: payableToUse,
        });
        if (opts?.overrideMode) {
          updateDoctorBookingDraft({ paymentMode: modeToUse });
        }
      }

      const shouldSimulateFail =
        !opts?.forceSuccess && modeToUse === 'online' && simulateDecline;

      const confirmRes = srotasServices.booking.confirmDoctorBooking({
        appointmentId,
        idempotencyKey: `doc-confirm-${appointmentId}-${modeToUse}-${Date.now()}`,
        paymentMethod: methodToUse,
        simulatePaymentFailure: shouldSimulateFail,
        failureReason: shouldSimulateFail
          ? language === 'hi'
            ? 'बैंक द्वारा भुगतान अस्वीकार किया गया।'
            : 'Payment did not go through. Try again or pay at the clinic.'
          : undefined,
      });

      if (!confirmRes.ok || !confirmRes.appointment) {
        const isSlotConflict = confirmRes.error?.toLowerCase().includes('slot');
        if (isSlotConflict) {
          setSlotRefreshTick((t) => t + 1);
          setSlotConflictAlternatives(
            getNearestAlternativeSlots(doctor.id, targetDateISO, undefined, 3)
          );
        }
        setPaymentError(
          isSlotConflict
            ? docCopy.slotTakenError || 'That time was just taken. Choose another.'
            : docCopy.paymentDeclinedSub ||
                confirmRes.error ||
                'Payment did not go through. Try again or pay at the clinic.'
        );
        setIsCheckingPayment(false);
        setIsSubmitting(false);
        return;
      }

      if (modeToUse === 'online' && walletToUse > 0) {
        deductWallet(walletToUse);
      }

      const confirmedId = confirmRes.appointment.id;
      saveDoctorReceiptMeta({
        appointmentId: confirmedId,
        couponCode:
          modeToUse === 'online' && couponToUse > 0 ? draft.couponCode : undefined,
        couponDiscount: modeToUse === 'online' ? couponToUse : 0,
        firstVisitOfferDiscount: firstOfferToUse,
        caregiverReminders: Boolean(draft.caregiverReminders),
        hasAttachedPhoto: Boolean(draft.attachedPhotoDataUrl),
        createdAt: new Date().toISOString(),
      });

      const notifDate = formatUiDate(draft.dateISO || draft.dateLabel || selectedDateISO);
      srotasServices.repositories.notifications.save({
        id: `notif-doc-booked-${confirmedId}`,
        type: 'reminder',
        titleEn: `Visit booked with ${doctor.name}`,
        titleHi: `${doctor.name} के साथ विज़िट बुक हो गई`,
        bodyEn: `${notifDate} at ${draft.slotLabel || ''} · ${clinic?.name || doctor.clinicName}`,
        bodyHi: `${notifDate} · ${draft.slotLabel || ''}`,
        timeEn: 'Just now',
        timeHi: 'अभी',
        createdAtISO: new Date().toISOString(),
        appointmentId: confirmedId,
        doctorId: doctor.id,
        read: false,
      });
      refreshNotifications();

      draft.sharedReportIds.forEach((repId) => markReportReviewed(repId));
      syncAppointmentRecord(confirmRes.appointment);

      setDoctorBookingDraft(null);
      setIsCheckingPayment(false);
      setIsSubmitting(false);
      pushNav({ type: 'doctorBookingConfirmed', appointmentId: confirmedId });
    } catch {
      setPaymentError(
        language === 'hi'
          ? 'बुकिंग पूरी करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Could not complete booking. Please try again.'
      );
      setIsCheckingPayment(false);
      setIsSubmitting(false);
    }
  };

  const executeBookingConfirm = (opts?: {
    overrideMode?: 'online' | 'pay_at_clinic';
    forceSuccess?: boolean;
    allowDuplicate?: boolean;
  }) => {
    if (isSubmitting) return;
    if (!draft.acceptedCancellationPolicy) {
      setPolicyValidationMsg(
        docCopy.pleaseAcceptPolicyNote ||
          'Please accept the cancellation policy to continue.'
      );
      return;
    }
    setPolicyValidationMsg(null);
    setPaymentError(null);
    setDuplicateApptId(null);
    setSlotConflictAlternatives([]);

    if (!isOnline || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      setIsOnline(false);
      setPaymentError(
        docCopy.offlineSavedError || 'You are offline. Your details are saved.'
      );
      return;
    }

    if (isHoldExpired || !draft.slotId) {
      setPaymentError(
        docCopy.slotHoldExpiredLabel ||
          'Your selected time was released. Please choose again.'
      );
      return;
    }

    const modeToUse = opts?.overrideMode || effectivePaymentMode;
    setIsSubmitting(true);

    if (modeToUse === 'online') {
      setIsCheckingPayment(true);
      pendingTimerRef.current = window.setTimeout(() => {
        pendingTimerRef.current = null;
        commitConfirmTransaction(opts);
      }, 450);
    } else {
      commitConfirmTransaction(opts);
    }
  };

  const handleReleaseSlotAndGoBack = () => {
    if (draft.pendingAppointmentId) {
      srotasServices.booking.cancelAppointment(
        draft.pendingAppointmentId,
        'Payment declined and user released slot'
      );
    } else if (draft.slotId) {
      srotasServices.slotEngine.releaseSlot(draft.slotId);
    }
    updateDoctorBookingDraft({
      slotId: undefined,
      holdExpiresAt: undefined,
      pendingAppointmentId: undefined,
    });
    setPaymentError(null);
    setDuplicateApptId(null);
    setSlotConflictAlternatives([]);
    setSimulateDecline(false);
    pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 2 });
  };

  const nextOpenDayItem = days14.find(
    (d) => d.dateISO > selectedDateISO && d.hasSlots
  );

  return (
    <div className="min-h-screen bg-[#F3F9F9] flex flex-col pb-44">
      <StepperHeader
        title={doctor.name}
        stepLabel={stepHeaders[step]}
        currentStep={step}
        totalDots={4}
        onBack={popNav}
      />

      <DoctorPageShell language={language} onGoToDoctors={handleBackToDoctors}>
        <div className="px-4 pt-4 flex flex-col gap-4">
          {/* Persistent Offline Banner with Retry */}
          {!isOnline && (
            <div className="rounded-[16px] p-3.5 bg-white border border-[#A86A0A]/45 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <WifiOff className="w-4 h-4 text-[#A86A0A] shrink-0" />
                <span className="doc-small font-semibold text-[#0B2B33]">
                  {docCopy.offlineSavedError ||
                    'You are offline. Your details are saved.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const backOnline =
                    typeof navigator !== 'undefined' && navigator.onLine !== false;
                  setIsOnline(backOnline);
                  if (backOnline) setPaymentError(null);
                }}
                className="min-h-[36px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold shrink-0 cursor-pointer"
              >
                {docCopy.retryBtn || 'Retry'}
              </button>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 1: WHO                                                    */}
          {/* ============================================================== */}
          {step === 1 && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="doc-title text-[#0B2B33]">
                    {docCopy.whoTitle || 'Who is the visit for?'}
                  </h2>
                  <p className="doc-body text-[#5B7480] mt-1">
                    {docCopy.whoSub || 'Select a family member or add someone new.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMemberFormError(null);
                    setShowAddMemberForm((prev) => !prev);
                  }}
                  className="min-h-[44px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {showAddMemberForm
                      ? language === 'hi'
                        ? 'बंद करें'
                        : 'Close'
                      : docCopy.addNewMemberBtn || 'Add'}
                  </span>
                </button>
              </div>

              {/* Inline Add Family Member form (no leaving booking) */}
              {showAddMemberForm && (
                <form
                  onSubmit={handleSaveNewMember}
                  className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3 border border-[#0F5C6B]/20"
                >
                  <h3 className="doc-card-title text-[#0B2B33]">
                    {docCopy.addFamilyMemberTitle || 'Add a family member'}
                  </h3>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="doc-add-member-name"
                      className="doc-small font-semibold text-[#5B7480]"
                    >
                      {language === 'hi' ? 'पूरा नाम' : 'Full name'}
                    </label>
                    <input
                      id="doc-add-member-name"
                      type="text"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder={
                        language === 'hi' ? 'जैसे सुनीता शर्मा' : 'e.g. Sunita Sharma'
                      }
                      className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3.5 doc-body text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="doc-add-member-rel"
                        className="doc-small font-semibold text-[#5B7480]"
                      >
                        {language === 'hi' ? 'रिश्ता' : 'Relation'}
                      </label>
                      <select
                        id="doc-add-member-rel"
                        value={newMemberRelation}
                        onChange={(e) => setNewMemberRelation(e.target.value)}
                        className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                      >
                        <option value="Spouse">
                          {language === 'hi' ? 'जीवनसाथी' : 'Spouse'}
                        </option>
                        <option value="Parent">
                          {language === 'hi' ? 'माता / पिता' : 'Parent'}
                        </option>
                        <option value="Child">
                          {language === 'hi' ? 'बच्चा' : 'Child'}
                        </option>
                        <option value="Sibling">
                          {language === 'hi' ? 'भाई / बहन' : 'Sibling'}
                        </option>
                        <option value="Other">
                          {language === 'hi' ? 'अन्य' : 'Other'}
                        </option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="doc-add-member-gender"
                        className="doc-small font-semibold text-[#5B7480]"
                      >
                        {language === 'hi' ? 'लिंग' : 'Sex'}
                      </label>
                      <select
                        id="doc-add-member-gender"
                        value={newMemberGender}
                        onChange={(e) =>
                          setNewMemberGender(
                            e.target.value as 'Female' | 'Male' | 'Other'
                          )
                        }
                        className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                      >
                        <option value="Female">
                          {language === 'hi' ? 'महिला' : 'Female'}
                        </option>
                        <option value="Male">
                          {language === 'hi' ? 'पुरुष' : 'Male'}
                        </option>
                        <option value="Other">
                          {language === 'hi' ? 'अन्य' : 'Other'}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="doc-add-member-dob"
                        className="doc-small font-semibold text-[#5B7480]"
                      >
                        {language === 'hi' ? 'जन्म तिथि' : 'Date of birth'}
                      </label>
                      <input
                        id="doc-add-member-dob"
                        type="date"
                        value={newMemberDob}
                        onChange={(e) => setNewMemberDob(e.target.value)}
                        className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-small text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="doc-add-member-age"
                        className="doc-small font-semibold text-[#5B7480]"
                      >
                        {language === 'hi' ? 'या उम्र (वर्ष)' : 'Or age (yrs)'}
                      </label>
                      <input
                        id="doc-add-member-age"
                        type="number"
                        min={0}
                        max={115}
                        value={newMemberAge}
                        onChange={(e) => setNewMemberAge(e.target.value)}
                        placeholder={language === 'hi' ? 'जैसे 62' : 'e.g. 62'}
                        className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3 doc-body text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="doc-add-member-phone"
                      className="doc-small font-semibold text-[#5B7480]"
                    >
                      {language === 'hi'
                        ? 'मोबाइल नंबर (वैकल्पिक)'
                        : 'Mobile number (optional)'}
                    </label>
                    <input
                      id="doc-add-member-phone"
                      type="tel"
                      value={newMemberPhone}
                      onChange={(e) => setNewMemberPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/12 px-3.5 doc-body text-[#0B2B33] focus:outline-none focus:border-[#0F5C6B]"
                    />
                  </div>

                  {memberFormError && (
                    <p className="doc-small text-[#D64545] font-semibold">
                      {memberFormError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddMemberForm(false)}
                      className="min-h-[42px] px-4 rounded-full bg-white border border-[#0B2B33]/12 text-[#5B7480] doc-small font-semibold cursor-pointer"
                    >
                      {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="min-h-[42px] px-5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] doc-small font-semibold cursor-pointer"
                    >
                      {language === 'hi' ? 'जोड़ें और चुनें' : 'Save member'}
                    </button>
                  </div>
                </form>
              )}

              {draft.consultReportId && (
                <div className="rounded-[16px] p-3.5 bg-[#EAF7F4] flex items-center gap-2.5 text-[#0F5C6B]">
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="doc-small font-semibold">
                    {language === 'hi'
                      ? 'रिपोर्ट परामर्श के लिए जुड़ी है'
                      : `Report linked for this visit: ${
                          flowContext?.label || draft.consultReportId
                        }`}
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                {memberOptions.map((member) => {
                  const selected =
                    draft.memberName.trim().toLowerCase() ===
                    member.name.trim().toLowerCase();
                  const initials = member.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() || '')
                    .join('');
                  const metaLine = [
                    member.relation,
                    member.age != null
                      ? `${member.age} ${language === 'hi' ? 'वर्ष' : 'yrs'}`
                      : undefined,
                    member.gender,
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <button
                      key={member.name}
                      type="button"
                      onClick={() => handleSelectMember(member.name)}
                      className={`w-full min-h-[72px] p-4 rounded-[20px] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                          : 'bg-white doc-card-surface'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-white text-[#0F5C6B] border border-[#0B2B33]/[0.08] font-bold text-[15px] flex items-center justify-center shrink-0">
                          {initials || 'M'}
                        </div>
                        <div className="min-w-0">
                          <div className="doc-card-title text-[#0B2B33]">
                            {member.name}
                          </div>
                          <div className="doc-small text-[#5B7480] mt-0.5 tabular-nums">
                            {metaLine}
                          </div>
                        </div>
                      </div>
                      {selected && (
                        <span className="w-6 h-6 rounded-full bg-[#0F5C6B] text-[#FFFFFF] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isMinorMember && (
                <div className="rounded-[16px] p-3.5 bg-white border border-[#0F5C6B]/25 text-[#0F5C6B] doc-small font-semibold">
                  {docCopy.minorGuardianNotice ||
                    'A parent or guardian books and attends'}
                </div>
              )}

              {/* Caregiver reminders toggle */}
              <button
                type="button"
                role="checkbox"
                aria-checked={Boolean(draft.caregiverReminders)}
                onClick={() =>
                  updateDoctorBookingDraft({
                    caregiverReminders: !draft.caregiverReminders,
                  })
                }
                className={`w-full min-h-[52px] p-4 rounded-[18px] flex items-center justify-between gap-3 text-left cursor-pointer ${
                  draft.caregiverReminders
                    ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                    : 'bg-white doc-card-surface'
                }`}
              >
                <span className="doc-small font-semibold text-[#0B2B33]">
                  {docCopy.caregiverRemindersLabel ||
                    'Booking for a parent? Send reminders to me too'}
                </span>
                <span
                  className={`w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 border ${
                    draft.caregiverReminders
                      ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                      : 'bg-white border-[#0B2B33]/25'
                  }`}
                >
                  {draft.caregiverReminders && (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  )}
                </span>
              </button>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 2: WHEN                                                   */}
          {/* ============================================================== */}
          {step === 2 && (
            <>
              {/* Header line with doctor, speciality and fee */}
              <div className="rounded-[20px] p-3.5 bg-white doc-card-surface flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="doc-card-title text-[15px] text-[#0B2B33]">
                    {doctor.name}
                  </div>
                  <div className="doc-small text-[#5B7480]">
                    {language === 'hi' ? specMeta.nameHi : specMeta.name}
                  </div>
                </div>
                <span className="doc-fee text-[#0B2B33] shrink-0">
                  {formatPrice(doctor.fee)}
                </span>
              </div>

              <div>
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.whenTitle || 'Choose date and time'}
                </h2>
              </div>

              {/* 14-day horizontal calendar strip */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                {days14.map((day) => {
                  const selected = selectedDateISO === day.dateISO;
                  const shortReason =
                    day.unavailableReason === 'leave'
                      ? language === 'hi'
                        ? 'छुट्टी'
                        : 'Leave'
                      : day.unavailableReason === 'full'
                      ? language === 'hi'
                        ? 'भरा है'
                        : 'Full'
                      : language === 'hi'
                      ? 'बंद'
                      : 'Closed';
                  return (
                    <button
                      key={day.dateISO}
                      type="button"
                      onClick={() => {
                        setSelectedDateISO(day.dateISO);
                        setTakenRecovery(null);
                      }}
                      className={`min-w-[76px] min-h-[78px] px-2.5 py-2 rounded-[18px] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                          : day.hasSlots
                          ? 'bg-white text-[#0B2B33] doc-card-surface'
                          : 'bg-[#F3F9F9] text-[#788F99] border border-[#0B2B33]/[0.08]'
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
                          : shortReason}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live hold countdown banner or expired slot release banner */}
              {draft.slotId && (
                <div
                  className={`rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    isHoldActive
                      ? 'bg-[#EAF7F4] text-[#0F5C6B]'
                      : 'bg-white border border-[#A86A0A]/45 text-[#A86A0A]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 doc-small font-semibold tabular-nums">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      {isHoldActive
                        ? (
                            docCopy.slotHeldLabel || 'Slot held for {time}'
                          ).replace('{time}', formatCountdown(holdRemainingMs))
                        : docCopy.slotHoldExpiredLabel ||
                          'Your selected time was released. Please choose again.'}
                    </span>
                  </span>
                  {draft.slotLabel && isHoldActive && (
                    <span className="doc-small font-bold tabular-nums">
                      {draft.slotLabel}
                    </span>
                  )}
                </div>
              )}

              {/* Slot taken -> nearest 3 alternatives */}
              {takenRecovery && (
                <section className="rounded-[20px] p-4 bg-white border border-[#A86A0A]/45 flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-[#A86A0A] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {takenRecovery.message}
                      </h3>
                      {takenRecovery.alternatives.length > 0 && (
                        <p className="doc-small text-[#5B7480] mt-0.5">
                          {language === 'hi'
                            ? 'नज़दीकी उपलब्ध समय'
                            : 'Nearest available times'}
                        </p>
                      )}
                    </div>
                  </div>
                  {takenRecovery.alternatives.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {takenRecovery.alternatives.map((alt) => (
                        <SlotChip
                          key={alt.id}
                          label={`${formatUiDate(alt.dateISO)} · ${alt.displayTime}`}
                          state="idle"
                          onClick={() => handleSelectSlot(alt)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Dynamic clinic opening hours for open scheduled days only */}
              {!selectedDayInfo?.isLeaveDay &&
                groupedSlots.allForDay.length > 0 &&
                selectedDayOpeningHours && (
                  <div className="flex items-center gap-2 px-1">
                    <Clock className="w-4 h-4 text-[#0F5C6B] shrink-0" />
                    <span className="doc-small text-[#5B7480] font-medium tabular-nums">
                      {selectedDayOpeningHours}
                    </span>
                  </div>
                )}

              {/* Session tabs & slots OR Leave/Closed/Full notice */}
              {!selectedDayInfo?.isLeaveDay && groupedSlots.allForDay.length > 0 ? (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3.5">
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          key: 'morning',
                          label: docCopy.sessionMorning || 'Morning',
                          count: groupedSlots.morning.length,
                        },
                        {
                          key: 'afternoon',
                          label: docCopy.sessionAfternoon || 'Afternoon',
                          count: groupedSlots.afternoon.length,
                        },
                        {
                          key: 'evening',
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
                      {groupedSlots[activeSession].map((slot) => {
                        const isMineSelected =
                          draft.slotId === slot.id &&
                          slot.status === 'held' &&
                          isHoldActive;
                        const heldByOther =
                          slot.status === 'held' &&
                          Boolean(slot.heldBy) &&
                          slot.heldBy !== draft.memberName;
                        const bookable = isSlotBookable(slot) && !heldByOther;
                        const chipState = isMineSelected
                          ? 'selected'
                          : heldByOther
                          ? 'held'
                          : bookable
                          ? 'idle'
                          : 'disabled';

                        return (
                          <SlotChip
                            key={slot.id}
                            label={slot.displayTime}
                            state={chipState}
                            onClick={() => handleSelectSlot(slot)}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <p className="doc-body text-[#5B7480]">
                      {docCopy.noSlotsOnDate || 'No slots open in this session.'}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <CalendarClock className="w-5 h-5 text-[#0F5C6B] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {getUnavailableReasonText(selectedDayInfo?.unavailableReason)}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {nextOpenDayItem && (
                      <button
                        type="button"
                        onClick={() => setSelectedDateISO(nextOpenDayItem.dateISO)}
                        className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold cursor-pointer"
                      >
                        {(
                          docCopy.nextAvailableDayHint ||
                          'Next open day: {day}'
                        ).replace('{day}', formatUiDate(nextOpenDayItem.dateISO))}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        pushNav({
                          type: 'doctorsNotifyMe',
                          initialTopic: 'specialty',
                        })
                      }
                      className="min-h-[44px] px-4 rounded-full bg-white border border-[#0B2B33]/12 text-[#0B2B33] text-[13px] font-semibold cursor-pointer"
                    >
                      {docCopy.notifyForEarlierBtn || 'Notify me'}
                    </button>
                  </div>
                </div>
              )}

              {/* Clinic address 1 line + free reschedule line */}
              <div className="rounded-[18px] p-3.5 bg-white doc-card-surface flex flex-col gap-1.5">
                <div className="flex items-start gap-2 text-[#0B2B33] doc-small font-semibold">
                  <MapPin className="w-4 h-4 text-[#0F5C6B] shrink-0 mt-0.5" />
                  <span>
                    {clinic?.name || doctor.clinicName} · {clinic?.address || doctor.address}
                  </span>
                </div>
                <p className="doc-small text-[#5B7480] pl-6">
                  {language === 'hi'
                    ? `विज़िट से ${cutoffHours} घंटे पहले तक निःशुल्क बदलाव या रद्दीकरण`
                    : docCopy.freeCancelPolicyLine ||
                      `Free reschedule or cancel until ${cutoffHours} hours before`}
                </p>
              </div>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 3: DETAILS & VISIT BRIEF                                  */}
          {/* ============================================================== */}
          {step === 3 && (
            <>
              {/* Progress ring + Skip for now */}
              <div className="rounded-[20px] p-4 bg-white doc-card-surface flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: `conic-gradient(#0F5C6B ${briefCompletionPct}%, #EAF7F4 0)`,
                    }}
                  >
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center doc-small font-bold text-[#0F5C6B] tabular-nums">
                      {briefCompletionPct}%
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="doc-title text-[18px] leading-[23px] text-[#0B2B33]">
                      {(
                        docCopy.visitBriefReadyPct || 'Visit brief {pct}% ready'
                      ).replace('{pct}', String(briefCompletionPct))}
                    </h2>
                    <p className="doc-small text-[#5B7480] mt-0.5">
                      {docCopy.briefSub || 'Optional. Helps the doctor prepare.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 4 })
                  }
                  className="min-h-[40px] px-3.5 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold shrink-0 cursor-pointer"
                >
                  {docCopy.skipForNowBtn || 'Skip for now'}
                </button>
              </div>

              {/* a. Reason chips tailored by speciality */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.briefReasonTitle || 'What brings you here?'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {briefConfig.reasonChips.map((chip) => {
                    const selected = draft.reasons.includes(chip.value);
                    return (
                      <ConcernChip
                        key={chip.value}
                        label={language === 'hi' ? chip.labelHi : chip.labelEn}
                        selected={selected}
                        onClick={() => {
                          const next = selected
                            ? draft.reasons.filter((r) => r !== chip.value)
                            : [...draft.reasons, chip.value];
                          updateDoctorBookingDraft({ reasons: next });
                        }}
                      />
                    );
                  })}
                </div>
              </section>

              {/* b. How long */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
                <span className="doc-card-title text-[#0B2B33]">
                  {docCopy.briefDurationTitle || 'How long has this lasted?'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'today', label: docCopy.durationToday || 'Today' },
                      {
                        key: 'few_days',
                        label: docCopy.durationFewDays || '2 to 3 days',
                      },
                      {
                        key: 'week_plus',
                        label: docCopy.durationWeekPlus || 'About a week',
                      },
                      {
                        key: 'ongoing',
                        label: docCopy.durationOngoing || 'Over a month',
                      },
                    ] as const
                  ).map((d) => {
                    const active = draft.durationKey === d.key;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() =>
                          updateDoctorBookingDraft({
                            durationKey: active ? undefined : d.key,
                          })
                        }
                        className={`min-h-[44px] px-3 rounded-full text-[13px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                            : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* c. Up to 3 speciality-specific optional questions */}
              {briefConfig.questions.length > 0 && (
                <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-4">
                  {briefConfig.questions.map((q) => {
                    const ans = draft.specialtyAnswers?.[q.id] || '';
                    const updateAnswer = (val: string) => {
                      const nextAnswers = {
                        ...(draft.specialtyAnswers || {}),
                        [q.id]: val,
                      };
                      updateDoctorBookingDraft({ specialtyAnswers: nextAnswers });
                      if (
                        val === 'Yes' &&
                        q.emergencyTriggerOnYes === 'open_emergency'
                      ) {
                        pushNav({ type: 'doctorsEmergency', mode: 'emergency' });
                      }
                    };

                    const showEmergencyNotice =
                      ans === 'Yes' && Boolean(q.emergencyTriggerOnYes);

                    return (
                      <div key={q.id} className="flex flex-col gap-2">
                        <span className="doc-small font-semibold text-[#0B2B33]">
                          {language === 'hi' ? q.labelHi : q.labelEn}
                        </span>

                        {q.type === 'yesno' && (
                          <div className="flex gap-2">
                            {[
                              { val: 'Yes', en: 'Yes', hi: 'हाँ' },
                              { val: 'No', en: 'No', hi: 'नहीं' },
                            ].map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  updateAnswer(ans === opt.val ? '' : opt.val)
                                }
                                className={`min-h-[40px] px-4 rounded-full text-[13px] font-semibold cursor-pointer ${
                                  ans === opt.val
                                    ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                                    : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
                                }`}
                              >
                                {language === 'hi' ? opt.hi : opt.en}
                              </button>
                            ))}
                          </div>
                        )}

                        {q.type === 'yesno_unsure' && (
                          <div className="flex flex-wrap gap-2">
                            {[
                              { val: 'Yes', en: 'Yes', hi: 'हाँ' },
                              { val: 'No', en: 'No', hi: 'नहीं' },
                              { val: 'Not sure', en: 'Not sure', hi: 'पता नहीं' },
                            ].map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() =>
                                  updateAnswer(ans === opt.val ? '' : opt.val)
                                }
                                className={`min-h-[40px] px-4 rounded-full text-[13px] font-semibold cursor-pointer ${
                                  ans === opt.val
                                    ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                                    : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
                                }`}
                              >
                                {language === 'hi' ? opt.hi : opt.en}
                              </button>
                            ))}
                          </div>
                        )}

                        {q.type === 'choice' && q.options && (
                          <div className="flex flex-wrap gap-2">
                            {q.options.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  updateAnswer(ans === opt.value ? '' : opt.value)
                                }
                                className={`min-h-[40px] px-4 rounded-full text-[13px] font-semibold cursor-pointer ${
                                  ans === opt.value
                                    ? 'bg-[#EAF7F4] text-[#0F5C6B] border border-[#0F5C6B]'
                                    : 'bg-white text-[#0B2B33] border border-[#0B2B33]/12'
                                }`}
                              >
                                {language === 'hi' ? opt.labelHi : opt.labelEn}
                              </button>
                            ))}
                          </div>
                        )}

                        {q.type === 'text' && (
                          <input
                            type="text"
                            value={ans}
                            onChange={(e) => updateAnswer(e.target.value)}
                            placeholder={
                              language === 'hi' ? q.placeholderHi : q.placeholderEn
                            }
                            className="w-full min-h-[44px] rounded-[14px] bg-[#F3F9F9] border border-[#0B2B33]/10 px-3.5 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                          />
                        )}

                        {q.type === 'scale10' && (
                          <div className="grid grid-cols-5 gap-1.5">
                            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map(
                              (num) => (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() =>
                                    updateAnswer(ans === num ? '' : num)
                                  }
                                  className={`min-h-[40px] rounded-[12px] text-[13px] font-semibold tabular-nums cursor-pointer ${
                                    ans === num
                                      ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                                      : 'bg-[#F3F9F9] text-[#0B2B33] border border-[#0B2B33]/10'
                                  }`}
                                >
                                  {num}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        {showEmergencyNotice && (
                          <div className="rounded-[16px] p-3.5 bg-white border border-[#D64545]/45 flex flex-col gap-2">
                            <div className="flex items-start gap-2.5">
                              <ShieldAlert className="w-4 h-4 text-[#D64545] shrink-0 mt-0.5" />
                              <span className="doc-small text-[#0B2B33]">
                                {language === 'hi'
                                  ? q.emergencyNoteHi ||
                                    'कृपया तुरंत आपातकालीन देखभाल प्राप्त करें।'
                                  : q.emergencyNoteEn ||
                                    'This symptom can need urgent medical evaluation.'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                pushNav({
                                  type: 'doctorsEmergency',
                                  mode: 'emergency',
                                })
                              }
                              className="self-start min-h-[38px] px-4 rounded-full bg-[#D64545] text-[#FFFFFF] doc-small font-semibold cursor-pointer"
                            >
                              {docCopy.emergencyPageTitle || 'Urgent help'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>
              )}

              {/* d. Short note, Current medicines, Allergies & Up to 3 questions */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="doc-brief-note"
                    className="doc-card-title text-[#0B2B33]"
                  >
                    {docCopy.briefNoteLabel || 'Short note (optional)'}
                  </label>
                  <textarea
                    id="doc-brief-note"
                    rows={3}
                    maxLength={240}
                    value={draft.note}
                    onChange={(e) =>
                      updateDoctorBookingDraft({ note: e.target.value })
                    }
                    placeholder={
                      docCopy.briefNotePlaceholder ||
                      'Briefly describe what you want to discuss'
                    }
                    className="w-full rounded-[16px] bg-[#F3F9F9] border border-[#0B2B33]/10 p-3 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                  />
                </div>

                {/* Current medicines */}
                <div className="flex flex-col gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
                  <label
                    htmlFor="doc-brief-meds"
                    className="doc-card-title text-[#0B2B33]"
                  >
                    {docCopy.briefMedicationsTitle || 'Current medicines'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="doc-brief-meds"
                      type="text"
                      value={medInput}
                      onChange={(e) => setMedInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && medInput.trim()) {
                          e.preventDefault();
                          const val = medInput.trim();
                          if (!draft.medications.includes(val)) {
                            updateDoctorBookingDraft({
                              medications: [...draft.medications, val],
                            });
                          }
                          setMedInput('');
                        }
                      }}
                      placeholder={
                        docCopy.briefMedicationsPlaceholder || 'Add medicine name'
                      }
                      className="flex-1 min-h-[44px] rounded-full bg-[#F3F9F9] border border-[#0B2B33]/10 px-4 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = medInput.trim();
                        if (!val) return;
                        if (!draft.medications.includes(val)) {
                          updateDoctorBookingDraft({
                            medications: [...draft.medications, val],
                          });
                        }
                        setMedInput('');
                      }}
                      aria-label="Add medicine"
                      className="w-11 h-11 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {draft.medications.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {draft.medications.map((med) => (
                        <button
                          key={med}
                          type="button"
                          onClick={() =>
                            updateDoctorBookingDraft({
                              medications: draft.medications.filter(
                                (m) => m !== med
                              ),
                            })
                          }
                          className="min-h-[36px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{med}</span>
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Allergies */}
                <div className="flex flex-col gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
                  <label
                    htmlFor="doc-brief-allergies"
                    className="doc-card-title text-[#0B2B33]"
                  >
                    {docCopy.briefAllergiesTitle || 'Allergies'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="doc-brief-allergies"
                      type="text"
                      value={allergyInput}
                      onChange={(e) => setAllergyInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && allergyInput.trim()) {
                          e.preventDefault();
                          const val = allergyInput.trim();
                          if (!draft.allergies.includes(val)) {
                            updateDoctorBookingDraft({
                              allergies: [...draft.allergies, val],
                            });
                          }
                          setAllergyInput('');
                        }
                      }}
                      placeholder={
                        docCopy.briefAllergiesPlaceholder || 'Add allergy (if any)'
                      }
                      className="flex-1 min-h-[44px] rounded-full bg-[#F3F9F9] border border-[#0B2B33]/10 px-4 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = allergyInput.trim();
                        if (!val) return;
                        if (!draft.allergies.includes(val)) {
                          updateDoctorBookingDraft({
                            allergies: [...draft.allergies, val],
                          });
                        }
                        setAllergyInput('');
                      }}
                      aria-label="Add allergy"
                      className="w-11 h-11 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {draft.allergies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {draft.allergies.map((al) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() =>
                            updateDoctorBookingDraft({
                              allergies: draft.allergies.filter((a) => a !== al),
                            })
                          }
                          className="min-h-[36px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{al}</span>
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Up to 3 questions */}
                <div className="flex flex-col gap-2 pt-2 border-t border-[#0B2B33]/[0.06]">
                  <label
                    htmlFor="doc-brief-questions"
                    className="doc-card-title text-[#0B2B33]"
                  >
                    {docCopy.briefQuestionsTitle ||
                      'Up to 3 questions for the doctor'}
                  </label>
                  {draft.questions.length < 3 && (
                    <div className="flex items-center gap-2">
                      <input
                        id="doc-brief-questions"
                        type="text"
                        value={questionInput}
                        onChange={(e) => setQuestionInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && questionInput.trim()) {
                            e.preventDefault();
                            const val = questionInput.trim();
                            if (draft.questions.length < 3) {
                              updateDoctorBookingDraft({
                                questions: [...draft.questions, val],
                              });
                            }
                            setQuestionInput('');
                          }
                        }}
                        placeholder={
                          docCopy.briefQuestionPlaceholder || 'Add a question'
                        }
                        className="flex-1 min-h-[44px] rounded-full bg-[#F3F9F9] border border-[#0B2B33]/10 px-4 doc-body text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = questionInput.trim();
                          if (!val || draft.questions.length >= 3) return;
                          updateDoctorBookingDraft({
                            questions: [...draft.questions, val],
                          });
                          setQuestionInput('');
                        }}
                        aria-label="Add question"
                        className="w-11 h-11 rounded-full bg-[#EAF7F4] text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {draft.questions.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {draft.questions.map((q, idx) => (
                        <div
                          key={idx}
                          className="rounded-[14px] px-3 py-2.5 bg-[#EAF7F4] text-[#0B2B33] doc-small flex items-center justify-between gap-2"
                        >
                          <span className="min-w-0 flex-1">{q}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDoctorBookingDraft({
                                questions: draft.questions.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            aria-label="Remove question"
                            className="w-7 h-7 rounded-full bg-white text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* e. Share reports & f. Attach photo / prescription */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.briefShareReportsTitle || 'Share reports'}
                </h3>

                {memberReports.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {memberReports.map((rep) => {
                      const checked = draft.sharedReportIds.includes(rep.id);
                      return (
                        <button
                          key={rep.id}
                          type="button"
                          onClick={() => toggleReportConsent(rep.id)}
                          role="checkbox"
                          aria-checked={checked}
                          className={`w-full min-h-[52px] p-3 rounded-[16px] flex items-center justify-between gap-3 text-left cursor-pointer ${
                            checked
                              ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                              : 'bg-[#F3F9F9] border border-[#0B2B33]/[0.08]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="doc-small font-semibold text-[#0B2B33]">
                              {rep.title}
                            </div>
                            <div className="doc-small text-[#5B7480] tabular-nums">
                              {rep.dateFormatted}
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 border ${
                              checked
                                ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                                : 'bg-white border-[#0B2B33]/25'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-[16px] p-3.5 bg-[#EAF7F4] flex items-center justify-between gap-3">
                    <span className="doc-small text-[#0B2B33]">
                      {docCopy.briefShareReportsEmpty ||
                        'No reports in this member profile yet.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('tests')}
                      className="min-h-[40px] px-3.5 rounded-full bg-[#0F5C6B] text-[#FFFFFF] doc-small font-semibold shrink-0 cursor-pointer"
                    >
                      {docCopy.briefBookTestBtn || 'Book a test'}
                    </button>
                  </div>
                )}

                {/* Attach prescription */}
                <div className="pt-2 border-t border-[#0B2B33]/[0.06] flex flex-wrap items-center gap-2">
                  {memberPrescriptions.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const firstRxId = memberPrescriptions[0].id;
                        updateDoctorBookingDraft({
                          attachedPrescriptionId:
                            draft.attachedPrescriptionId === firstRxId
                              ? undefined
                              : firstRxId,
                        });
                      }}
                      className={`min-h-[44px] px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer ${
                        draft.attachedPrescriptionId
                          ? 'bg-[#EAF7F4] border border-[#0F5C6B] text-[#0F5C6B]'
                          : 'bg-white border border-[#0B2B33]/12 text-[#0B2B33]'
                      }`}
                    >
                      <Paperclip className="w-4 h-4" />
                      <span>
                        {draft.attachedPrescriptionId
                          ? docCopy.briefAttachedRxBadge || 'Prescription attached'
                          : docCopy.briefAttachRxBtn || 'Attach a prescription'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        openUploadPrescription({ patientName: draft.memberName })
                      }
                      className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Paperclip className="w-4 h-4" />
                      <span>
                        {docCopy.briefAttachRxBtn || 'Attach a prescription'}
                      </span>
                    </button>
                  )}
                </div>

                {/* Attach photo (when supported for speciality: Skin & Hair, Bones & Joints) */}
                {briefConfig.supportsPhotoAttachment && (
                  <div className="pt-2 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2.5">
                    <span className="doc-small font-semibold text-[#0B2B33]">
                      {language === 'hi'
                        ? briefConfig.photoPromptHi || 'फ़ोटो जोड़ें (वैकल्पिक)'
                        : briefConfig.photoPromptEn || 'Attach a photo (optional)'}
                    </span>

                    {draft.attachedPhotoDataUrl ? (
                      <div className="rounded-[16px] p-3 bg-[#EAF7F4] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={draft.attachedPhotoDataUrl}
                            alt={draft.attachedPhotoName || 'Uploaded concern'}
                            className="w-12 h-12 rounded-[10px] object-cover border border-[#0B2B33]/10 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="doc-small font-semibold text-[#0B2B33]">
                              {docCopy.attachedPhotoBadge || 'Photo attached'}
                            </div>
                            <div className="doc-small text-[#5B7480]">
                              {draft.attachedPhotoName}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDoctorBookingDraft({
                              attachedPhotoDataUrl: undefined,
                              attachedPhotoName: undefined,
                              photoConsentGranted: false,
                            })
                          }
                          aria-label="Remove attached photo"
                          className="w-9 h-9 rounded-full bg-white text-[#0F5C6B] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="min-h-[44px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13px] font-semibold inline-flex items-center gap-2 self-start cursor-pointer">
                        <Camera className="w-4 h-4" />
                        <span>{docCopy.attachPhotoBtn || 'Attach photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoFileChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    <p className="doc-small text-[#788F99]">
                      {docCopy.photoConsentLine ||
                        'Only shared privately with your clinic doctor for this visit.'}
                    </p>
                  </div>
                )}

                <p className="doc-small text-[#788F99]">
                  {docCopy.briefConsentLine ||
                    'By sharing reports, you consent to show them to the clinic doctor for this visit.'}
                </p>
              </section>
            </>
          )}

          {/* ============================================================== */}
          {/* STEP 4: REVIEW & PAY                                           */}
          {/* ============================================================== */}
          {step === 4 && (
            <>
              <div>
                <h2 className="doc-title text-[#0B2B33]">
                  {docCopy.reviewPayTitle || 'Review and pay'}
                </h2>
              </div>

              {/* Checking your payment pending view */}
              {isCheckingPayment && (
                <section className="rounded-[20px] p-5 bg-[#EAF7F4] border border-[#0F5C6B]/30 flex flex-col items-center text-center gap-2">
                  <Clock className="w-6 h-6 text-[#0F5C6B]" />
                  <h3 className="doc-card-title text-[#0B2B33]">
                    {docCopy.checkingPaymentTitle || 'Checking your payment'}
                  </h3>
                  <p className="doc-small text-[#5B7480]">
                    {docCopy.checkingPaymentSub ||
                      'Confirming with your payment provider. Do not go back.'}
                  </p>
                </section>
              )}

              {/* Expired hold recovery on Step 4 */}
              {isHoldExpired && (
                <section className="rounded-[20px] p-4 bg-white border border-[#A86A0A]/45 flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#A86A0A] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {docCopy.slotHoldExpiredLabel ||
                          'Your selected time was released. Please choose again.'}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReleaseSlotAndGoBack}
                    className="min-h-[44px] px-4 rounded-full bg-[#0F5C6B] text-[#FFFFFF] doc-small font-semibold self-start cursor-pointer"
                  >
                    {docCopy.whenTitle || 'Choose date and time'}
                  </button>
                </section>
              )}

              {/* Ticket summary */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
                <span className="doc-micro text-[#0F5C6B]">
                  {docCopy.visitSummaryLabel || 'Visit details'}
                </span>
                <div>
                  <h3 className="doc-card-title text-[#0B2B33]">{doctor.name}</h3>
                  <p className="doc-small text-[#5B7480]">
                    {language === 'hi' ? specMeta.nameHi : specMeta.name} ·{' '}
                    {doctor.clinicName}, {doctor.locality}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#0B2B33]/[0.06] grid grid-cols-2 gap-2">
                  <div>
                    <span className="doc-small text-[#788F99] block">
                      {language === 'hi' ? 'तारीख और समय' : 'Date and time'}
                    </span>
                    <span className="doc-small font-semibold text-[#0B2B33] tabular-nums">
                      {formatUiDate(draft.dateISO || draft.dateLabel || selectedDateISO)} ·{' '}
                      {draft.slotLabel || ''}
                    </span>
                  </div>
                  <div>
                    <span className="doc-small text-[#788F99] block">
                      {language === 'hi' ? 'मरीज़' : 'Patient'}
                    </span>
                    <span className="doc-small font-semibold text-[#0B2B33]">
                      {draft.memberName}
                    </span>
                  </div>
                </div>
                {draft.caregiverReminders && (
                  <p className="doc-small text-[#0F5C6B] pt-1">
                    {language === 'hi'
                      ? 'रिमाइंडर आपको भी भेजे जाएँगे'
                      : 'Visit reminders will also be sent to you'}
                  </p>
                )}
              </section>

              {/* Fee breakdown, Offer/Coupon & Srotas Cash */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-3">
                <h3 className="doc-card-title text-[#0B2B33]">
                  {docCopy.feeBreakdownTitle || 'Bill summary'}
                </h3>

                <div className="flex items-center justify-between gap-3">
                  <span className="doc-body text-[#5B7480]">
                    {docCopy.consultationFeeLabel || 'Consultation fee'}
                  </span>
                  <span className="doc-body font-semibold text-[#0B2B33] tabular-nums">
                    {formatPrice(doctor.fee)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="doc-body text-[#5B7480]">
                    {docCopy.bookingFeeLabel || 'Booking fee'}
                  </span>
                  <span className="doc-body font-semibold text-[#0F5C6B] tabular-nums">
                    {formatPrice(bookingFee)}
                  </span>
                </div>

                {firstVisitDiscount > 0 && (
                  <div className="flex items-center justify-between gap-3 text-[#0F5C6B]">
                    <span className="doc-small font-semibold">
                      {language === 'hi'
                        ? firstVisitCfg.labelHi
                        : firstVisitCfg.labelEn}
                    </span>
                    <span className="doc-small font-bold tabular-nums">
                      - {formatPrice(firstVisitDiscount)}
                    </span>
                  </div>
                )}

                {/* Offer or coupon */}
                <div className="pt-2 border-t border-[#0B2B33]/[0.06] flex flex-col gap-2">
                  <label
                    htmlFor="doc-coupon-input"
                    className="doc-small font-semibold text-[#0B2B33] inline-flex items-center gap-1.5"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#0F5C6B]" />
                    <span>{docCopy.applyCouponLabel || 'Offer or coupon'}</span>
                  </label>

                  {draft.couponCode ? (
                    <div className="rounded-[14px] px-3 py-2.5 bg-[#EAF7F4] flex items-center justify-between gap-2">
                      <span className="doc-small font-semibold text-[#0F5C6B]">
                        {draft.couponCode}
                        {effectivePaymentMode === 'online'
                          ? ` (- ${formatPrice(couponApplicable)})`
                          : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="doc-small font-semibold text-[#0F5C6B] underline cursor-pointer"
                      >
                        {docCopy.removeCouponBtn || 'Remove'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        id="doc-coupon-input"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={
                          docCopy.couponPlaceholder ||
                          'Enter coupon code (e.g. SROTAS50)'
                        }
                        className="flex-1 min-h-[42px] rounded-full bg-[#F3F9F9] border border-[#0B2B33]/12 px-3.5 doc-small text-[#0B2B33] placeholder:text-[#788F99] focus:outline-none focus:border-[#0F5C6B]"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="min-h-[42px] px-4 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold shrink-0 cursor-pointer"
                      >
                        {docCopy.applyBtn || 'Apply'}
                      </button>
                    </div>
                  )}

                  {couponFeedback && (
                    <p className="doc-small text-[#0F5C6B]">{couponFeedback}</p>
                  )}

                  {effectivePaymentMode === 'pay_at_clinic' &&
                    (draft.couponCode || draft.useWallet) && (
                      <p className="doc-small text-[#5B7480]">
                        {docCopy.couponAppliedOnlineOnly ||
                          'Coupons and Srotas Cash apply when paying online.'}
                      </p>
                    )}
                </div>

                {couponApplicable > 0 && (
                  <div className="flex items-center justify-between gap-3 text-[#0F5C6B]">
                    <span className="doc-small font-semibold">
                      {language === 'hi' ? 'कूपन छूट' : `Coupon (${draft.couponCode})`}
                    </span>
                    <span className="doc-small font-bold tabular-nums">
                      - {formatPrice(couponApplicable)}
                    </span>
                  </div>
                )}

                {walletBalance > 0 && allowOnlinePay && (
                  <button
                    type="button"
                    onClick={() =>
                      updateDoctorBookingDraft({ useWallet: !draft.useWallet })
                    }
                    className={`min-h-[48px] px-3.5 py-2 rounded-[16px] flex items-center justify-between gap-3 cursor-pointer ${
                      draft.useWallet && effectivePaymentMode === 'online'
                        ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                        : 'bg-[#F3F9F9] border border-[#0B2B33]/[0.08]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-[#0B2B33] doc-small font-semibold">
                      <Wallet className="w-4 h-4 text-[#0F5C6B]" />
                      <span>
                        {(
                          docCopy.applySrotasCashBtn ||
                          'Use Rs {amount} Srotas Cash'
                        ).replace(
                          '{amount}',
                          String(Math.min(walletBalance, afterOffersCharge))
                        )}
                      </span>
                    </span>
                    <span
                      className={`w-5 h-5 rounded-[6px] flex items-center justify-center border ${
                        draft.useWallet && effectivePaymentMode === 'online'
                          ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                          : 'bg-white border-[#0B2B33]/25'
                      }`}
                    >
                      {draft.useWallet && effectivePaymentMode === 'online' && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                    </span>
                  </button>
                )}

                {walletApplicable > 0 && (
                  <div className="flex items-center justify-between gap-3 text-[#0F5C6B]">
                    <span className="doc-small font-semibold">
                      {docCopy.srotasCashLabel || 'Srotas Cash'}
                    </span>
                    <span className="doc-small font-bold tabular-nums">
                      - {formatPrice(walletApplicable)}
                    </span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-[#0B2B33]/[0.08] flex items-center justify-between gap-3">
                  <span className="doc-card-title text-[#0B2B33]">
                    {docCopy.totalPayableLabel || 'Total payable'}
                  </span>
                  <span className="doc-fee text-[#0B2B33]">
                    {formatPrice(payableAmount)}
                  </span>
                </div>
              </section>

              {/* Payment mode selector */}
              <section className="flex flex-col gap-2.5">
                <h3 className="doc-section text-[#0B2B33] px-0.5">
                  {docCopy.paymentModeTitle || 'Choose how to pay'}
                </h3>

                {/* Pay online */}
                {allowOnlinePay && (
                  <div
                    className={`rounded-[20px] p-4 flex flex-col gap-3 ${
                      effectivePaymentMode === 'online'
                        ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                        : 'bg-white doc-card-surface'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentError(null);
                        updateDoctorBookingDraft({ paymentMode: 'online' });
                      }}
                      className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div>
                        <div className="doc-card-title text-[#0B2B33]">
                          {docCopy.payOnlineTitle || 'Pay online'}
                        </div>
                        <div className="doc-small text-[#5B7480]">
                          {docCopy.payOnlineSub || 'UPI, card, or net banking'}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          effectivePaymentMode === 'online'
                            ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                            : 'bg-white border-[#0B2B33]/25'
                        }`}
                      >
                        {effectivePaymentMode === 'online' && (
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        )}
                      </span>
                    </button>

                    {effectivePaymentMode === 'online' && (
                      <div className="flex flex-col gap-2.5 pt-2 border-t border-[#0B2B33]/[0.08]">
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { key: 'upi', label: 'UPI', Icon: Smartphone },
                              { key: 'card', label: 'Card', Icon: CreditCard },
                              {
                                key: 'netbanking',
                                label: 'Netbanking',
                                Icon: Landmark,
                              },
                            ] as const
                          ).map(({ key, label, Icon }) => {
                            const active = draft.paymentMethod === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() =>
                                  updateDoctorBookingDraft({ paymentMethod: key })
                                }
                                className={`min-h-[44px] px-2.5 rounded-[14px] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                                  active
                                    ? 'bg-[#0F5C6B] text-[#FFFFFF]'
                                    : 'bg-white text-[#0B2B33] border border-[#0B2B33]/10'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
                          <span className="doc-small text-[#5B7480]">
                            {docCopy.testPaymentDeclineLabel ||
                              'Simulate payment decline (test mode)'}
                          </span>
                          <input
                            type="checkbox"
                            checked={simulateDecline}
                            onChange={(e) => setSimulateDecline(e.target.checked)}
                            className="w-4 h-4 accent-[#0F5C6B]"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* Pay at clinic */}
                {allowPayAtClinic && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentError(null);
                      updateDoctorBookingDraft({ paymentMode: 'pay_at_clinic' });
                    }}
                    className={`w-full rounded-[20px] p-4 flex items-center justify-between gap-3 text-left cursor-pointer ${
                      effectivePaymentMode === 'pay_at_clinic'
                        ? 'bg-[#EAF7F4] border border-[#0F5C6B]'
                        : 'bg-white doc-card-surface'
                    }`}
                  >
                    <div>
                      <div className="doc-card-title text-[#0B2B33]">
                        {docCopy.payAtClinicTitle || 'Pay at clinic'}
                      </div>
                      <div className="doc-small text-[#5B7480] mt-0.5">
                        {docCopy.payAtClinicSub ||
                          'Pay at the desk. We will ask you to confirm 2 hours before.'}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        effectivePaymentMode === 'pay_at_clinic'
                          ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                          : 'bg-white border-[#0B2B33]/25'
                      }`}
                    >
                      {effectivePaymentMode === 'pay_at_clinic' && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                    </span>
                  </button>
                )}
              </section>

              {/* Cancellation policy line + single acceptance checkbox */}
              <section className="rounded-[20px] p-4 bg-white doc-card-surface flex flex-col gap-2.5">
                <p className="doc-small text-[#5B7480]">
                  {language === 'hi'
                    ? `निःशुल्क बदलाव या रद्दीकरण ${cutoffHours} घंटे पहले तक`
                    : docCopy.freeCancelPolicyLine ||
                      `Free reschedule or cancel until ${cutoffHours} hours before`}
                </p>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={Boolean(draft.acceptedCancellationPolicy)}
                    onClick={() => {
                      setPolicyValidationMsg(null);
                      updateDoctorBookingDraft({
                        acceptedCancellationPolicy: !draft.acceptedCancellationPolicy,
                      });
                    }}
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-[6px] flex items-center justify-center shrink-0 border ${
                        draft.acceptedCancellationPolicy
                          ? 'bg-[#0F5C6B] border-[#0F5C6B] text-[#FFFFFF]'
                          : 'bg-white border-[#0B2B33]/30'
                      }`}
                    >
                      {draft.acceptedCancellationPolicy && (
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                    </span>
                    <span className="doc-small font-semibold text-[#0B2B33]">
                      {docCopy.acceptCancelPolicyLabel ||
                        'I accept the cancellation policy'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      pushNav({
                        type: 'aboutSubpage',
                        subpage: 'legal',
                        legalDoc: 'refund',
                      })
                    }
                    className="doc-small font-semibold text-[#0F5C6B] underline shrink-0 cursor-pointer"
                  >
                    {docCopy.viewPolicyLink || 'View policy'}
                  </button>
                </div>

                {policyValidationMsg && (
                  <p className="doc-small font-semibold text-[#D64545]">
                    {policyValidationMsg}
                  </p>
                )}
              </section>

              {/* Duplicate booking prompt */}
              {duplicateApptId && paymentError && (
                <section className="rounded-[20px] p-4 bg-white border border-[#A86A0A]/50 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#A86A0A] shrink-0 mt-0.5" />
                    <p className="doc-small font-semibold text-[#0B2B33]">
                      {paymentError}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        pushNav({
                          type: 'doctorVisitDetail',
                          appointmentId: duplicateApptId,
                        })
                      }
                      className="min-h-[44px] px-3 rounded-full bg-[#EAF7F4] text-[#0F5C6B] doc-small font-semibold cursor-pointer"
                    >
                      {docCopy.viewVisitBtn || 'View visit'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        executeBookingConfirm({ allowDuplicate: true })
                      }
                      className="min-h-[44px] px-3 rounded-full bg-[#0F5C6B] text-[#FFFFFF] doc-small font-semibold cursor-pointer"
                    >
                      {docCopy.bookAnotherBtn || 'Book another'}
                    </button>
                  </div>
                </section>
              )}

              {/* Payment failure or slot conflict recovery panel */}
              {!duplicateApptId && paymentError && (
                <section className="rounded-[20px] p-4 bg-white border border-[#D64545] flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#D64545] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <h3 className="doc-card-title text-[#0B2B33]">
                        {slotConflictAlternatives.length > 0
                          ? docCopy.slotTakenError ||
                            'That time was just taken. Choose another.'
                          : docCopy.paymentDeclinedTitle ||
                            'Payment did not go through'}
                      </h3>
                      <p className="doc-small text-[#5B7480] mt-1">
                        {paymentError}
                      </p>
                    </div>
                  </div>

                  {slotConflictAlternatives.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap gap-2">
                        {slotConflictAlternatives.map((alt) => (
                          <SlotChip
                            key={alt.id}
                            label={`${formatUiDate(alt.dateISO)} · ${alt.displayTime}`}
                            state="idle"
                            onClick={() => {
                              handleSelectSlot(alt);
                              setPaymentError(null);
                            }}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleReleaseSlotAndGoBack}
                        className="w-full min-h-[44px] rounded-full bg-white border border-[#0B2B33]/12 text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
                      >
                        {docCopy.whenTitle || 'Choose date and time'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSimulateDecline(false);
                          executeBookingConfirm({ forceSuccess: true });
                        }}
                        className="w-full min-h-[44px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[13.5px] font-semibold cursor-pointer"
                      >
                        {docCopy.retryPaymentBtn || 'Try again'}
                      </button>
                      {allowPayAtClinic && (
                        <button
                          type="button"
                          onClick={() => {
                            setSimulateDecline(false);
                            executeBookingConfirm({
                              overrideMode: 'pay_at_clinic',
                              forceSuccess: true,
                            });
                          }}
                          className="w-full min-h-[44px] rounded-full bg-[#EAF7F4] text-[#0F5C6B] text-[13.5px] font-semibold cursor-pointer"
                        >
                          {docCopy.switchToClinicPayBtn ||
                            'Switch to Pay at clinic'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleReleaseSlotAndGoBack}
                        className="w-full min-h-[44px] rounded-full bg-white border border-[#0B2B33]/12 text-[#5B7480] text-[13.5px] font-semibold cursor-pointer"
                      >
                        {docCopy.releaseSlotBackBtn ||
                          'Release slot and go back'}
                      </button>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </DoctorPageShell>

      {/* Sticky step CTA bar above slim BottomNav */}
      <div className="fixed bottom-[82px] left-0 right-0 z-30 flex justify-center pointer-events-none px-3">
        <div className="w-full max-w-[456px] rounded-[22px] bg-white/95 backdrop-blur-md doc-card-surface px-4 py-2.5 flex items-center justify-between gap-3 pointer-events-auto shadow-[0_8px_24px_rgba(11,43,51,0.12)]">
          {step === 1 && (
            <button
              type="button"
              onClick={() =>
                pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 2 })
              }
              className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer active:scale-[0.98]"
            >
              {docCopy.continueBtn || 'Continue'}
            </button>
          )}

          {step === 2 && (
            <button
              type="button"
              disabled={!isHoldActive}
              onClick={() =>
                pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 3 })
              }
              className={`w-full min-h-[48px] rounded-full text-[14px] font-semibold ${
                isHoldActive
                  ? 'bg-[#0F5C6B] text-[#FFFFFF] cursor-pointer active:scale-[0.98]'
                  : 'bg-[#0B2B33]/10 text-[#788F99] cursor-not-allowed'
              }`}
            >
              {docCopy.continueBtn || 'Continue'}
            </button>
          )}

          {step === 3 && (
            <button
              type="button"
              onClick={() =>
                pushNav({ type: 'doctorBooking', doctorId: doctor.id, step: 4 })
              }
              className="w-full min-h-[48px] rounded-full bg-[#0F5C6B] text-[#FFFFFF] text-[14px] font-semibold cursor-pointer active:scale-[0.98]"
            >
              {docCopy.continueBtn || 'Continue'}
            </button>
          )}

          {step === 4 && (
            <>
              <div className="min-w-0">
                <span className="doc-small text-[#5B7480] block">
                  {docCopy.totalPayableLabel || 'Total payable'}
                </span>
                <span className="doc-fee text-[#0B2B33] whitespace-nowrap">
                  {formatPrice(payableAmount)}
                </span>
              </div>
              <button
                type="button"
                disabled={isSubmitting || isHoldExpired}
                onClick={() => executeBookingConfirm()}
                className={`min-h-[48px] px-6 rounded-full text-[14px] font-semibold shrink-0 ${
                  isSubmitting || isHoldExpired
                    ? 'bg-[#0B2B33]/10 text-[#788F99] cursor-not-allowed'
                    : 'bg-[#0F5C6B] text-[#FFFFFF] cursor-pointer active:scale-[0.98]'
                }`}
              >
                {effectivePaymentMode === 'online'
                  ? (docCopy.payAmountBtn || 'Pay Rs {amount}').replace(
                      '{amount}',
                      String(payableAmount)
                    )
                  : docCopy.confirmBookingBtn || 'Confirm booking'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorBookingPage;
