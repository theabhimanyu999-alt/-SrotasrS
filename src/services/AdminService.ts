import {
  AdminSettings,
  AppointmentRecord,
  Clinic,
  DayOfWeekKey,
  DoctorProfile,
  DoctorPublicationStatus,
  DoctorRegistrationDetails,
  DoctorSlot,
  DoctorVerificationChecklist,
  PaymentRecord,
  PaymentRefundRecord,
  ReviewRecord,
  WeeklyScheduleTemplate,
  WeeklySessionWindow,
} from './types';
import { RepositoryRegistry } from './repository/Repositories';
import { ISlotEngine } from './SlotEngine';
import { IConsentService } from './ConsentService';
import { IAuditLogService } from './AuditLogService';
import { BookingActionResult, IBookingService, getAppointmentTimestampMs } from './BookingService';

export interface GoLiveStepStatus {
  step: 1 | 2 | 3 | 4 | 5 | 6;
  key: 'profile' | 'consent' | 'registration' | 'checklist' | 'schedule' | 'publish';
  label: string;
  done: boolean;
  detail: string;
}

export interface PublishCheckResult {
  ok: boolean;
  missing: string[];
}

export interface SchedulePreviewDay {
  dateISO: string;
  dayKey: DayOfWeekKey;
  isLeave: boolean;
  availableCount: number;
  bookedCount: number;
  heldCount: number;
  blockedCount: number;
  slots: DoctorSlot[];
}

export interface RefundQueueItem {
  payment: PaymentRecord;
  refund: PaymentRefundRecord;
  payoutStatus: 'pending' | 'processed';
}

export interface SaveDoctorInput {
  id?: string;
  name: string;
  specialty: string;
  clinicalSpecialty: string;
  degrees: string;
  experienceYears: number;
  languages: string[];
  fee: number;
  followUpWindowDays: number;
  clinicId: string;
  timings?: string;
  gender: 'Male' | 'Female';
  bio: string;
  conditionsSeen?: string[];
  educationAndPractice?: DoctorProfile['educationAndPractice'];
  paymentOptions?: { online: boolean; payAtClinic: boolean };
  photoDataUrl?: string;
  registrationDetails?: DoctorRegistrationDetails;
  verificationChecklist?: DoctorVerificationChecklist;
  weeklySchedule?: WeeklyScheduleTemplate;
  leaveDates?: string[];
  isDemo?: boolean;
}

export interface SaveClinicInput {
  id?: string;
  name: string;
  locality: string;
  address: string;
  metro: string;
  walkMinutes: number;
  pincode: string;
  hours: string;
  phone: string;
  facilities: string[];
  isDemo?: boolean;
}

const DAY_KEYS: DayOfWeekKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function computeInitials(name: string): string {
  const cleaned = name
    .replace(/^(dr\.?|dt\.?)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length === 0) return 'DR';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[cleaned.length - 1][0]}`.toUpperCase();
}

export function formatScheduleSummary(weeklySchedule: WeeklyScheduleTemplate): string {
  const days = weeklySchedule.days || ({} as Record<DayOfWeekKey, WeeklySessionWindow[]>);
  const activeCount = DAY_KEYS.filter((k) => (days[k] || []).length > 0).length;
  const sampleWin = DAY_KEYS.flatMap((k) => days[k] || []);
  if (sampleWin.length === 0) return 'By schedule';
  const uniqueTimes = Array.from(
    new Set(sampleWin.map((w) => `${w.startTime}-${w.endTime}`))
  ).slice(0, 2);
  return `${activeCount}d/wk · ${uniqueTimes.join(', ')}`;
}

export function emptyChecklist(): DoctorVerificationChecklist {
  return {
    councilAndRegEntered: false,
    registrationDateChecked: false,
    identityChecked: false,
    signedConsentAttached: false,
    photoConsentRecorded: false,
    profileReviewedChecked: false,
  };
}

export class AdminService {
  private readonly repos: RepositoryRegistry;
  private readonly slotEngine: ISlotEngine;
  private readonly consentService: IConsentService;
  private readonly auditLog: IAuditLogService;
  private readonly booking: IBookingService;

  constructor(deps: {
    repos: RepositoryRegistry;
    slotEngine: ISlotEngine;
    consentService: IConsentService;
    auditLog: IAuditLogService;
    booking: IBookingService;
  }) {
    this.repos = deps.repos;
    this.slotEngine = deps.slotEngine;
    this.consentService = deps.consentService;
    this.auditLog = deps.auditLog;
    this.booking = deps.booking;
  }

  // ---------------------------------------------------------------------------
  // SETTINGS & PIN
  // ---------------------------------------------------------------------------

  getSettings(): AdminSettings {
    return this.repos.adminSettings.get();
  }

  verifyPin(pin: string): boolean {
    const current = this.getSettings();
    return pin.trim() === (current.adminPin || '2468');
  }

  updateSettings(
    partial: Partial<Omit<AdminSettings, 'id' | 'updatedAt'>>,
    actor: string = 'clinic_admin'
  ): AdminSettings {
    const current = this.getSettings();
    const next: AdminSettings = {
      ...current,
      ...partial,
      id: 'default',
      bookingWindowDays: Math.max(
        1,
        Math.min(60, Math.round(partial.bookingWindowDays ?? current.bookingWindowDays))
      ),
      freeRescheduleCancelCutoffHours: Math.max(
        0,
        Math.min(72, Math.round(partial.freeRescheduleCancelCutoffHours ?? current.freeRescheduleCancelCutoffHours))
      ),
      doctorBookingFee: Math.max(
        0,
        Math.round(partial.doctorBookingFee ?? current.doctorBookingFee)
      ),
      freeCollectionThreshold: Math.max(
        0,
        Math.round(partial.freeCollectionThreshold ?? current.freeCollectionThreshold)
      ),
      noShowCutoffMinutes: Math.max(
        5,
        Math.min(180, Math.round(partial.noShowCutoffMinutes ?? current.noShowCutoffMinutes))
      ),
      helplineNumber: (partial.helplineNumber ?? current.helplineNumber).trim() || '14416',
      adminPin: (partial.adminPin ?? current.adminPin).trim() || current.adminPin || '2468',
      updatedAt: new Date().toISOString(),
    };

    const saved = this.repos.adminSettings.save(next);
    if (partial.bookingWindowDays && partial.bookingWindowDays !== current.bookingWindowDays) {
      this.slotEngine.generateAllSlots(new Date(), saved.bookingWindowDays);
    }

    this.auditLog.log({
      actor,
      action: 'admin.settings_updated',
      entityType: 'settings',
      entityId: 'default',
      summary: 'Updated clinic & app configuration settings',
      metadata: {
        bookingWindowDays: saved.bookingWindowDays,
        freeRescheduleCancelCutoffHours: saved.freeRescheduleCancelCutoffHours,
        doctorBookingFee: saved.doctorBookingFee,
        freeCollectionThreshold: saved.freeCollectionThreshold,
        noShowCutoffMinutes: saved.noShowCutoffMinutes,
        hideFictionalDoctors: saved.hideFictionalDoctors,
      },
    });

    return saved;
  }

  // ---------------------------------------------------------------------------
  // CLINICS
  // ---------------------------------------------------------------------------

  getAllClinics(): Clinic[] {
    return this.repos.clinics.getAll();
  }

  saveClinic(input: SaveClinicInput, actor: string = 'clinic_admin'): Clinic {
    const existing = input.id ? this.repos.clinics.getById(input.id) : undefined;
    const clinicId =
      existing?.id || input.id || `clinic-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

    const record: Clinic = {
      id: clinicId,
      name: input.name.trim(),
      locality: input.locality.trim(),
      address: input.address.trim(),
      metro: input.metro.trim(),
      walkMinutes: Math.max(1, Math.round(input.walkMinutes || 5)),
      pincode: input.pincode.trim(),
      hours: input.hours.trim() || '9:00 AM - 8:00 PM',
      phone: input.phone.trim(),
      facilities: input.facilities.filter(Boolean),
      isDemo: existing ? existing.isDemo : Boolean(input.isDemo),
    };

    this.repos.clinics.save(record);

    // Sync clinic fields across linked doctors
    const linkedDoctors = this.repos.doctors.getByClinic(clinicId);
    for (const doc of linkedDoctors) {
      this.repos.doctors.update(doc.id, {
        clinicName: record.name,
        locality: record.locality,
        address: record.address,
        metro: record.metro,
        pincode: record.pincode,
      });
    }

    this.auditLog.log({
      actor,
      action: existing ? 'clinic.updated' : 'clinic.created',
      entityType: 'clinic',
      entityId: record.id,
      summary: `${existing ? 'Updated' : 'Created'} clinic ${record.name} (${record.locality})`,
    });

    return record;
  }

  // ---------------------------------------------------------------------------
  // DOCTORS, VERIFICATION & PUBLISH GATING
  // ---------------------------------------------------------------------------

  getDoctorStatus(doc: DoctorProfile): DoctorPublicationStatus {
    if (doc.publicationStatus) return doc.publicationStatus;
    return doc.registrationVerified ? 'published' : 'draft';
  }

  getAllDoctors(includeFictional: boolean = true): DoctorProfile[] {
    const all = this.repos.doctors.getAll();
    if (includeFictional) return all;
    return all.filter((d) => !d.isDemo);
  }

  getPublishedDoctors(): DoctorProfile[] {
    const hideFictional = this.getSettings().hideFictionalDoctors;
    return this.repos.doctors.getAll().filter((d) => {
      if (hideFictional && d.isDemo) return false;
      const status = this.getDoctorStatus(d);
      return status === 'published' && d.registrationVerified === true;
    });
  }

  canPublishDoctor(doc: DoctorProfile): PublishCheckResult {
    const missing: string[] = [];

    if (!doc.name?.trim()) missing.push('Doctor full name');
    if (!doc.specialty?.trim()) missing.push('Speciality');
    if (!doc.degrees?.trim()) missing.push('Qualifications');

    const clinic = doc.clinicId ? this.repos.clinics.getById(doc.clinicId) : undefined;
    if (!clinic) missing.push('Assigned clinic');

    if (!Number.isFinite(doc.fee) || doc.fee <= 0) {
      missing.push('Consultation fee');
    }

    const payOpts = doc.paymentOptions || { online: true, payAtClinic: true };
    if (!payOpts.online && !payOpts.payAtClinic) {
      missing.push('At least one payment option (online or at clinic)');
    }

    const duration = doc.weeklySchedule?.slotDurationMin;
    if (duration !== 15 && duration !== 20 && duration !== 30) {
      missing.push('Slot length (15, 20, or 30 minutes)');
    }
    const weeklyWindows = DAY_KEYS.reduce(
      (acc, key) => acc + (doc.weeklySchedule?.days?.[key]?.length || 0),
      0
    );
    const extraWindows = Object.values(doc.weeklySchedule?.extraSessionsByDate || {}).reduce(
      (acc, list) => acc + (list?.length || 0),
      0
    );
    if (weeklyWindows + extraWindows === 0) {
      missing.push('At least one weekly or extra consultation session');
    }

    const reg = doc.registrationDetails;
    if (!reg?.councilName?.trim()) missing.push('Medical council name');
    if (!reg?.registrationNumber?.trim()) missing.push('Registration number');
    if (!reg?.dateChecked?.trim()) missing.push('Registration date checked');
    if (!reg?.signedConsentFileName?.trim()) missing.push('Signed consent document');
    if (!reg?.reviewedOnDate?.trim()) missing.push('Profile reviewed-on date');

    const chk = doc.verificationChecklist || emptyChecklist();
    if (!chk.councilAndRegEntered) missing.push('Checklist: Council & registration entered');
    if (!chk.registrationDateChecked) missing.push('Checklist: Registration date checked');
    if (!chk.identityChecked) missing.push('Checklist: Identity checked');
    if (!chk.signedConsentAttached) missing.push('Checklist: Signed consent attached');
    if (!chk.photoConsentRecorded) missing.push('Checklist: Photo consent recorded');
    if (!chk.profileReviewedChecked) missing.push('Checklist: Profile reviewed on date');

    return { ok: missing.length === 0, missing };
  }

  getDoctorGoLiveSteps(doc: DoctorProfile): GoLiveStepStatus[] {
    const clinicExists = Boolean(doc.clinicId && this.repos.clinics.getById(doc.clinicId));
    const profileDone = Boolean(
      doc.name?.trim() &&
        doc.specialty?.trim() &&
        doc.degrees?.trim() &&
        clinicExists &&
        doc.fee > 0
    );

    const chk = doc.verificationChecklist || emptyChecklist();
    const reg = doc.registrationDetails;
    const consentDone = Boolean(
      reg?.signedConsentFileName?.trim() &&
        chk.signedConsentAttached &&
        (chk.photoConsentRecorded || Boolean(doc.photoConsentId))
    );

    const registrationDone = Boolean(
      reg?.councilName?.trim() &&
        reg?.registrationNumber?.trim() &&
        reg?.dateChecked?.trim() &&
        chk.councilAndRegEntered &&
        chk.registrationDateChecked
    );

    const checklistDone = Boolean(
      chk.councilAndRegEntered &&
        chk.registrationDateChecked &&
        chk.identityChecked &&
        chk.signedConsentAttached &&
        chk.photoConsentRecorded &&
        chk.profileReviewedChecked &&
        reg?.reviewedOnDate?.trim()
    );

    const weeklyWindows = DAY_KEYS.reduce(
      (acc, k) => acc + (doc.weeklySchedule?.days?.[k]?.length || 0),
      0
    );
    const scheduleDone =
      (doc.weeklySchedule?.slotDurationMin === 15 ||
        doc.weeklySchedule?.slotDurationMin === 20 ||
        doc.weeklySchedule?.slotDurationMin === 30) &&
      weeklyWindows > 0;

    const status = this.getDoctorStatus(doc);
    const publishDone = status === 'published' && doc.registrationVerified === true;

    return [
      {
        step: 1,
        key: 'profile',
        label: 'Add profile',
        done: profileDone,
        detail: profileDone ? `${doc.clinicName} · ₹${doc.fee}` : 'Profile, clinic & fees required',
      },
      {
        step: 2,
        key: 'consent',
        label: 'Upload consent',
        done: consentDone,
        detail: consentDone ? reg?.signedConsentFileName || 'Consents recorded' : 'Signed consent & photo consent needed',
      },
      {
        step: 3,
        key: 'registration',
        label: 'Enter registration',
        done: registrationDone,
        detail: registrationDone ? `${reg?.councilName} (${reg?.registrationNumber})` : 'Council, reg no. & date needed',
      },
      {
        step: 4,
        key: 'checklist',
        label: 'Tick checklist',
        done: checklistDone,
        detail: checklistDone
          ? `Reviewed on ${reg?.reviewedOnDate}`
          : `${Object.values(chk).filter(Boolean).length}/6 verification items ticked`,
      },
      {
        step: 5,
        key: 'schedule',
        label: 'Build schedule',
        done: scheduleDone,
        detail: scheduleDone
          ? `${doc.weeklySchedule.slotDurationMin}m slots configured`
          : 'Add weekly session & slot length',
      },
      {
        step: 6,
        key: 'publish',
        label: 'Publish',
        done: publishDone,
        detail: publishDone
          ? 'Live in patient discovery'
          : status === 'hidden'
          ? 'Currently hidden'
          : 'Blocked until steps 1–5 are complete',
      },
    ];
  }

  saveDoctorProfile(input: SaveDoctorInput, actor: string = 'clinic_admin'): DoctorProfile {
    const existing = input.id ? this.repos.doctors.getById(input.id) : undefined;
    const clinic =
      this.repos.clinics.getById(input.clinicId) ||
      this.repos.clinics.getAll()[0];

    const doctorId =
      existing?.id ||
      input.id ||
      `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

    const defaultSchedule: WeeklyScheduleTemplate = existing?.weeklySchedule || {
      slotDurationMin: 20,
      days: {
        mon: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
        tue: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
        wed: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
        thu: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
        fri: [{ startTime: '09:30', endTime: '12:30', session: 'morning' }],
        sat: [{ startTime: '10:00', endTime: '13:00', session: 'morning' }],
        sun: [],
      },
    };

    const scheduleToUse = input.weeklySchedule || defaultSchedule;
    const checklist: DoctorVerificationChecklist = {
      ...(existing?.verificationChecklist || emptyChecklist()),
      ...(input.verificationChecklist || {}),
    };

    let photoConsentId = existing?.photoConsentId;
    if (input.photoDataUrl && input.photoDataUrl !== existing?.photoDataUrl) {
      const rec = this.consentService.record({
        member: input.name.trim(),
        source: 'admin_doctor_onboarding',
        scope: 'doctor_profile_photo',
        granted: true,
        version: 'v1',
      });
      photoConsentId = rec.id;
      checklist.photoConsentRecorded = true;
    }

    const mergedReg: DoctorRegistrationDetails = {
      ...(existing?.registrationDetails || {}),
      ...(input.registrationDetails || {}),
    };

    if (
      mergedReg.signedConsentFileName &&
      mergedReg.signedConsentFileName !== existing?.registrationDetails?.signedConsentFileName
    ) {
      const consentRec = this.consentService.record({
        member: input.name.trim(),
        source: 'admin_doctor_onboarding',
        scope: 'doctor_signed_agreement',
        granted: true,
        version: 'v1',
      });
      mergedReg.consentRecordId = consentRec.id;
    }

    let publicationStatus: DoctorPublicationStatus = existing
      ? this.getDoctorStatus(existing)
      : 'draft';
    let registrationVerified = existing?.registrationVerified ?? false;

    const draftCandidate: DoctorProfile = {
      id: doctorId,
      name: input.name.trim(),
      specialty: input.specialty.trim(),
      clinicalSpecialty: input.clinicalSpecialty.trim() || input.specialty.trim(),
      degrees: input.degrees.trim(),
      degreesShort:
        existing?.degreesShort ||
        input.degrees
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 2)
          .join(', '),
      expertise:
        input.conditionsSeen?.map((s) => s.trim()).filter(Boolean).slice(0, 4) ||
        existing?.expertise,
      experienceYears: Math.max(0, Math.round(input.experienceYears || 0)),
      languages:
        input.languages.length > 0 ? input.languages.filter(Boolean) : ['English', 'Hindi'],
      fee: Math.max(0, Math.round(input.fee || 0)),
      followUpWindowDays: Math.max(0, Math.round(input.followUpWindowDays || 0)),
      registrationVerified,
      publicationStatus,
      ratingAverage: existing?.ratingAverage,
      reviewCount: existing?.reviewCount ?? 0,
      reviewSubRatings: existing?.reviewSubRatings,
      clinicId: clinic?.id || input.clinicId,
      clinicName: clinic?.name || existing?.clinicName || 'Clinic',
      locality: clinic?.locality || existing?.locality || 'South Delhi',
      address: clinic?.address || existing?.address || '',
      metro: clinic?.metro || existing?.metro || '',
      pincode: clinic?.pincode || existing?.pincode || '110016',
      timings: input.timings?.trim() || formatScheduleSummary(scheduleToUse),
      gender: input.gender,
      bio: input.bio.trim(),
      conditionsSeen: input.conditionsSeen?.map((s) => s.trim()).filter(Boolean),
      educationAndPractice: input.educationAndPractice?.filter((e) => e.title.trim()),
      paymentOptions: input.paymentOptions || existing?.paymentOptions || {
        online: true,
        payAtClinic: true,
      },
      photoDataUrl: input.photoDataUrl ?? existing?.photoDataUrl,
      photoConsentId,
      registrationDetails: mergedReg,
      verificationChecklist: checklist,
      initials: existing?.initials || computeInitials(input.name),
      avatarBg: existing?.avatarBg || '#EAF7F4',
      avatarText: existing?.avatarText || '#0F5C6B',
      slotBannerId: existing?.slotBannerId || 'avatar_bg_1',
      bookedTodayPreset: existing?.bookedTodayPreset,
      isDemo: existing ? existing.isDemo : Boolean(input.isDemo),
      weeklySchedule: scheduleToUse,
      leaveDates: input.leaveDates ?? existing?.leaveDates ?? [],
    };

    const publishCheck = this.canPublishDoctor(draftCandidate);
    if (!publishCheck.ok && publicationStatus === 'published') {
      publicationStatus = 'verification_pending';
      registrationVerified = false;
      draftCandidate.publicationStatus = publicationStatus;
      draftCandidate.registrationVerified = registrationVerified;
    }

    this.repos.doctors.save(draftCandidate);
    this.slotEngine.generateSlotsForDoctor(
      draftCandidate.id,
      new Date(),
      this.getSettings().bookingWindowDays
    );

    this.auditLog.log({
      actor,
      action: existing ? 'doctor.updated' : 'doctor.created',
      entityType: 'doctor',
      entityId: draftCandidate.id,
      summary: `${existing ? 'Updated' : 'Created'} doctor ${draftCandidate.name} (${draftCandidate.publicationStatus})`,
      metadata: {
        clinicId: draftCandidate.clinicId,
        specialty: draftCandidate.specialty,
      },
    });

    return draftCandidate;
  }

  updateDoctorVerification(
    doctorId: string,
    registrationDetails: DoctorRegistrationDetails,
    checklist: DoctorVerificationChecklist,
    actor: string = 'clinic_admin'
  ): DoctorProfile | undefined {
    const doc = this.repos.doctors.getById(doctorId);
    if (!doc) return undefined;

    const mergedDetails: DoctorRegistrationDetails = {
      ...(doc.registrationDetails || {}),
      ...registrationDetails,
    };

    if (
      mergedDetails.signedConsentFileName &&
      mergedDetails.signedConsentFileName !== doc.registrationDetails?.signedConsentFileName
    ) {
      const consentRec = this.consentService.record({
        member: doc.name,
        source: 'admin_verification_checklist',
        scope: 'doctor_signed_agreement',
        granted: true,
        version: 'v1',
      });
      mergedDetails.consentRecordId = consentRec.id;
    }

    const candidate: DoctorProfile = {
      ...doc,
      registrationDetails: mergedDetails,
      verificationChecklist: checklist,
    };

    const check = this.canPublishDoctor(candidate);
    const currentStatus = this.getDoctorStatus(doc);
    let nextStatus: DoctorPublicationStatus = currentStatus;
    let nextVerified = doc.registrationVerified;

    if (!check.ok) {
      nextVerified = false;
      if (currentStatus === 'published') {
        nextStatus = 'verification_pending';
      } else if (currentStatus === 'draft') {
        nextStatus = 'verification_pending';
      }
    } else if (currentStatus === 'draft') {
      nextStatus = 'verification_pending';
    }

    const updated = this.repos.doctors.update(doctorId, {
      registrationDetails: mergedDetails,
      verificationChecklist: checklist,
      publicationStatus: nextStatus,
      registrationVerified: nextVerified,
    });

    this.auditLog.log({
      actor,
      action: 'doctor.verification_updated',
      entityType: 'doctor',
      entityId: doctorId,
      summary: `Updated verification checklist for ${doc.name} (${Object.values(checklist).filter(Boolean).length}/6 ticked)`,
      metadata: { readyToPublish: check.ok, missing: check.missing },
    });

    return updated;
  }

  publishDoctor(
    doctorId: string,
    actor: string = 'clinic_admin'
  ): { ok: boolean; doctor?: DoctorProfile; missing?: string[] } {
    const doc = this.repos.doctors.getById(doctorId);
    if (!doc) {
      return { ok: false, missing: ['Doctor not found'] };
    }

    const check = this.canPublishDoctor(doc);
    if (!check.ok) {
      this.auditLog.log({
        actor,
        action: 'doctor.publish_blocked',
        entityType: 'doctor',
        entityId: doctorId,
        summary: `Blocked publish for ${doc.name}: ${check.missing.join(', ')}`,
        metadata: { missing: check.missing },
      });
      return { ok: false, doctor: doc, missing: check.missing };
    }

    const updated = this.repos.doctors.update(doctorId, {
      publicationStatus: 'published',
      registrationVerified: true,
    });

    this.slotEngine.generateSlotsForDoctor(
      doctorId,
      new Date(),
      this.getSettings().bookingWindowDays
    );

    this.auditLog.log({
      actor,
      action: 'doctor.published',
      entityType: 'doctor',
      entityId: doctorId,
      summary: `Published ${doc.name} to patient discovery with verified badge`,
      metadata: {
        reviewedOnDate: doc.registrationDetails?.reviewedOnDate,
        council: doc.registrationDetails?.councilName,
      },
    });

    return { ok: true, doctor: updated };
  }

  setDoctorPublicationStatus(
    doctorId: string,
    status: DoctorPublicationStatus,
    actor: string = 'clinic_admin'
  ): { ok: boolean; doctor?: DoctorProfile; missing?: string[] } {
    if (status === 'published') {
      return this.publishDoctor(doctorId, actor);
    }

    const doc = this.repos.doctors.getById(doctorId);
    if (!doc) return { ok: false, missing: ['Doctor not found'] };

    const updated = this.repos.doctors.update(doctorId, {
      publicationStatus: status,
      registrationVerified:
        status === 'hidden' ? doc.registrationVerified : false,
    });

    this.auditLog.log({
      actor,
      action: 'doctor.status_changed',
      entityType: 'doctor',
      entityId: doctorId,
      summary: `Changed ${doc.name} status to ${status}`,
    });

    return { ok: true, doctor: updated };
  }

  // ---------------------------------------------------------------------------
  // SCHEDULE BUILDER
  // ---------------------------------------------------------------------------

  updateDoctorSchedule(
    doctorId: string,
    weeklySchedule: WeeklyScheduleTemplate,
    leaveDates: string[],
    actor: string = 'clinic_admin'
  ): { ok: boolean; doctor?: DoctorProfile; slots?: DoctorSlot[]; error?: string } {
    const doc = this.repos.doctors.getById(doctorId);
    if (!doc) return { ok: false, error: 'Doctor not found' };

    const len = weeklySchedule.slotDurationMin;
    if (len !== 15 && len !== 20 && len !== 30) {
      return { ok: false, error: 'Slot length must be 15, 20, or 30 minutes' };
    }

    const updated = this.repos.doctors.update(doctorId, {
      weeklySchedule,
      leaveDates: Array.from(new Set(leaveDates)).sort(),
      timings: formatScheduleSummary(weeklySchedule),
    });

    const slots = this.slotEngine.generateSlotsForDoctor(
      doctorId,
      new Date(),
      this.getSettings().bookingWindowDays
    );

    const bookedPreserved = slots.filter((s) => s.status === 'booked').length;

    this.auditLog.log({
      actor,
      action: 'doctor.schedule_updated',
      entityType: 'doctor',
      entityId: doctorId,
      summary: `Updated schedule for ${doc.name} (${len}m slots, ${bookedPreserved} booked slots preserved)`,
      metadata: {
        slotDurationMin: len,
        leaveCount: leaveDates.length,
        extraSessionDates: Object.keys(weeklySchedule.extraSessionsByDate || {}),
        bookedPreserved,
      },
    });

    return { ok: true, doctor: updated, slots };
  }

  getSchedulePreview(doctorId: string, days?: number): SchedulePreviewDay[] {
    const windowDays = days ?? this.getSettings().bookingWindowDays;
    const doctor = this.repos.doctors.getById(doctorId);
    if (!doctor) return [];

    const allSlots = this.slotEngine.getSlotsForDoctor(doctorId, {
      includeUnavailable: true,
      autoGenerate: true,
    });
    const leaveSet = new Set(doctor.leaveDates || []);
    const byDate = new Map<string, DoctorSlot[]>();

    for (const s of allSlots) {
      const list = byDate.get(s.dateISO) || [];
      list.push(s);
      byDate.set(s.dateISO, list);
    }

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const result: SchedulePreviewDay[] = [];

    for (let i = 0; i < windowDays; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateISO = `${yyyy}-${mm}-${dd}`;
      const slots = (byDate.get(dateISO) || []).sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );

      result.push({
        dateISO,
        dayKey: DAY_KEYS[d.getDay()],
        isLeave: leaveSet.has(dateISO),
        availableCount: slots.filter((s) => s.status === 'available').length,
        bookedCount: slots.filter((s) => s.status === 'booked').length,
        heldCount: slots.filter((s) => s.status === 'held').length,
        blockedCount: slots.filter((s) => s.status === 'blocked').length,
        slots,
      });
    }

    return result;
  }

  // ---------------------------------------------------------------------------
  // CLINIC DESK HELPERS
  // ---------------------------------------------------------------------------

  canMarkNoShow(
    appointment: AppointmentRecord,
    nowMs: number = Date.now()
  ): { allowed: boolean; minutesPastSlot: number; cutoffMinutes: number } {
    const cutoffMinutes = this.getSettings().noShowCutoffMinutes;
    const scheduledMs = getAppointmentTimestampMs(appointment);
    if (scheduledMs === null) {
      return { allowed: true, minutesPastSlot: cutoffMinutes, cutoffMinutes };
    }
    const minutesPastSlot = Math.floor((nowMs - scheduledMs) / 60000);
    return {
      allowed: minutesPastSlot >= cutoffMinutes,
      minutesPastSlot,
      cutoffMinutes,
    };
  }

  markNoShowEnforced(
    appointmentId: string,
    overrideRule: boolean = false
  ): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    const check = this.canMarkNoShow(appt);
    if (!check.allowed && !overrideRule) {
      return {
        ok: false,
        error: `No-show rule requires ${check.cutoffMinutes} minutes past slot time (currently ${check.minutesPastSlot} min).`,
      };
    }

    const res = this.booking.markNoShow(appointmentId);
    if (res.ok && overrideRule && !check.allowed) {
      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'appointment.no_show_override',
        entityType: 'appointment',
        entityId: appointmentId,
        summary: `Marked ${appt.patientName} no-show with manual cutoff override (${check.minutesPastSlot}m vs ${check.cutoffMinutes}m rule)`,
      });
    }
    return res;
  }

  // ---------------------------------------------------------------------------
  // REVIEWS MODERATION
  // ---------------------------------------------------------------------------

  getAllDoctorReviews(): ReviewRecord[] {
    return this.repos.reviews
      .getAll()
      .filter((r) => !r.targetType || r.targetType === 'doctor')
      .sort((a, b) => {
        if (Boolean(a.reported) !== Boolean(b.reported)) return a.reported ? -1 : 1;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }

  moderateReview(input: {
    reviewId: string;
    doctorReply?: string;
    hide?: boolean;
    hiddenReason?: string;
    dismissReport?: boolean;
    actor?: string;
  }): { ok: boolean; review?: ReviewRecord; error?: string } {
    const rev = this.repos.reviews.getById(input.reviewId);
    if (!rev) return { ok: false, error: 'Review not found' };

    if (input.hide && !input.hiddenReason?.trim()) {
      return { ok: false, error: 'Please enter a reason to hide this review.' };
    }

    const nowISO = new Date().toISOString();
    const patch: Partial<ReviewRecord> = {
      moderatedAtISO: nowISO,
      moderatedBy: input.actor || 'clinic_admin',
    };

    if (input.doctorReply !== undefined) {
      const trimmed = input.doctorReply.trim();
      patch.doctorReply = trimmed || undefined;
    }

    if (input.hide === true) {
      patch.hidden = true;
      patch.hiddenReason = input.hiddenReason?.trim();
      patch.reported = false;
    } else if (input.hide === false) {
      patch.hidden = false;
      patch.hiddenReason = undefined;
    }

    if (input.dismissReport) {
      patch.reported = false;
    }

    const updated = this.repos.reviews.update(rev.id, patch);

    if (rev.targetId && (!rev.targetType || rev.targetType === 'doctor')) {
      this.recomputeDoctorRatings(rev.targetId);
    }

    this.auditLog.log({
      actor: input.actor || 'clinic_admin',
      action:
        input.hide === true
          ? 'review.hidden'
          : input.hide === false
          ? 'review.unhidden'
          : input.dismissReport
          ? 'review.report_dismissed'
          : 'review.replied',
      entityType: 'review',
      entityId: rev.id,
      summary:
        input.hide === true
          ? `Hid review ${rev.id} (${patch.hiddenReason})`
          : input.hide === false
          ? `Restored visibility for review ${rev.id}`
          : input.dismissReport
          ? `Dismissed report on review ${rev.id}`
          : `Saved clinic reply on review ${rev.id}`,
    });

    return { ok: true, review: updated };
  }

  private recomputeDoctorRatings(doctorId: string): void {
    const doc = this.repos.doctors.getById(doctorId);
    if (!doc) return;
    const visibleReviews = this.repos.reviews
      .getByTarget(doctorId, 'doctor')
      .filter((r) => !r.hidden);

    if (visibleReviews.length === 0) {
      this.repos.doctors.update(doctorId, {
        reviewCount: 0,
        ratingAverage: undefined,
      });
      return;
    }

    const avg =
      visibleReviews.reduce((acc, r) => acc + r.rating, 0) / visibleReviews.length;
    this.repos.doctors.update(doctorId, {
      reviewCount: visibleReviews.length,
      ratingAverage: Number(avg.toFixed(1)),
    });
  }

  // ---------------------------------------------------------------------------
  // REFUNDS QUEUE
  // ---------------------------------------------------------------------------

  getRefundsQueue(): RefundQueueItem[] {
    const items: RefundQueueItem[] = [];
    for (const payment of this.repos.payments.getAll()) {
      for (const refund of payment.refunds || []) {
        items.push({
          payment,
          refund,
          payoutStatus: refund.payoutStatus || 'pending',
        });
      }
    }
    return items.sort((a, b) => {
      if (a.payoutStatus !== b.payoutStatus) {
        return a.payoutStatus === 'pending' ? -1 : 1;
      }
      return (b.refund.createdAt || '').localeCompare(a.refund.createdAt || '');
    });
  }

  markRefundProcessed(
    paymentId: string,
    refundId: string,
    actor: string = 'clinic_admin'
  ): { ok: boolean; payment?: PaymentRecord; error?: string } {
    const payment = this.repos.payments.getById(paymentId);
    if (!payment) return { ok: false, error: 'Payment not found' };

    const target = payment.refunds.find((r) => r.id === refundId);
    if (!target) return { ok: false, error: 'Refund record not found' };

    const nowISO = new Date().toISOString();
    const updatedRefunds = payment.refunds.map((r) =>
      r.id === refundId
        ? {
            ...r,
            payoutStatus: 'processed' as const,
            processedAt: nowISO,
            processedBy: actor,
          }
        : r
    );

    const updatedPayment = this.repos.payments.update(paymentId, {
      refunds: updatedRefunds,
      updatedAt: nowISO,
    });

    this.repos.notifications.save({
      id: `notif-refund-done-${refundId}`,
      type: 'order_update',
      titleEn: `Refund of ₹${target.amount} processed`,
      titleHi: `₹${target.amount} का रिफंड पूरा हुआ`, // needs translator review
      bodyEn: `Your refund (${refundId}) for ${
        payment.referenceType === 'doctor_appointment' ? 'clinic visit' : 'lab booking'
      } ${payment.referenceId} has been marked processed.`,
      bodyHi: `${payment.referenceId} के लिए आपका रिफंड (${refundId}) पूरा हो गया है।`, // needs translator review
      timeEn: 'Just now',
      timeHi: 'अभी', // needs translator review
      createdAtISO: nowISO,
      appointmentId:
        payment.referenceType === 'doctor_appointment' ? payment.referenceId : undefined,
      orderId: payment.referenceType === 'lab_order' ? payment.referenceId : undefined,
      read: false,
    });

    this.auditLog.log({
      actor,
      action: 'refund.marked_processed',
      entityType: 'payment',
      entityId: payment.id,
      summary: `Marked refund ${refundId} (₹${target.amount}) as processed`,
      metadata: { refundId, referenceId: payment.referenceId },
    });

    return { ok: true, payment: updatedPayment };
  }
}
