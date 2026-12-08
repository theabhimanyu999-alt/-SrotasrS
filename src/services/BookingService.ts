import {
  AdvisedTestRef,
  AppointmentPaymentState,
  AppointmentRecord,
  AppointmentState,
  PaymentMethod,
  PaymentMode,
  PaymentRecord,
  PersistedNotification,
  PersistedOrderRecord,
  PreVisitBrief,
  PrescribedMedication,
  ReviewRecord,
  SharedReportRef,
  VisitSummary,
} from './types';
import { SROTAS_CONFIG } from '../config/features';
import { RepositoryRegistry } from './repository/Repositories';
import { ISlotEngine, SLOT_HOLD_TTL_MS } from './SlotEngine';
import { IPaymentProvider } from './PaymentProvider';
import { IReminderScheduler } from './ReminderScheduler';
import { IConsentService } from './ConsentService';
import { IAuditLogService } from './AuditLogService';
import { formatUiDate } from '../utils/formatters';

export interface StartDoctorBookingInput {
  doctorId: string;
  slotId?: string;
  slotLabel?: string;
  dateISO?: string;
  dateLabel?: string;
  patientName: string;
  memberId?: string;
  paymentMode: PaymentMode;
  paymentMethod?: PaymentMethod;
  walletApplied?: number;
  payableAmount?: number;
  sharedReports?: SharedReportRef[];
  brief?: {
    chiefComplaint: string;
    symptoms?: string[];
    durationText?: string;
    medications?: string[];
    allergies?: string[];
    notesForDoctor?: string;
  };
  consent?: {
    source: string;
    scope: string;
    granted: boolean;
    version?: string;
  };
}

export interface ConfirmDoctorBookingInput {
  appointmentId: string;
  idempotencyKey?: string;
  paymentMethod?: PaymentMethod;
  simulatePaymentFailure?: boolean;
  failureReason?: string;
}

export interface BookingActionResult {
  ok: boolean;
  appointment?: AppointmentRecord;
  payment?: PaymentRecord;
  visitSummary?: VisitSummary;
  error?: string;
}

export interface CompleteVisitInput {
  appointmentId: string;
  clinicalNotes: string;
  diagnosisSummary?: string;
  prescriptionFileName?: string;
  prescriptionDate?: string;
  advisedTests?: AdvisedTestRef[];
  prescribedMedications?: PrescribedMedication[];
  followUpInDays?: number;
  followUpNotes?: string;
}

export interface UpdateVisitBriefInput {
  appointmentId: string;
  chiefComplaint: string;
  symptoms?: string[];
  durationText?: string;
  medications?: string[];
  allergies?: string[];
  notesForDoctor?: string;
  sharedReports?: SharedReportRef[];
}

export interface BriefActionResult {
  ok: boolean;
  brief?: PreVisitBrief;
  appointment?: AppointmentRecord;
  error?: string;
}

export interface SubmitVisitReviewInput {
  appointmentId: string;
  listening: number;
  clarity: number;
  waitTime: number;
  clinic: number;
  text?: string;
  wouldRecommend: boolean;
}

export interface ReviewActionResult {
  ok: boolean;
  review?: ReviewRecord;
  appointment?: AppointmentRecord;
  error?: string;
}

export interface ProcessLabOrderInput {
  order: PersistedOrderRecord;
  paymentMethod: PaymentMethod;
  idempotencyKey?: string;
  simulateFailure?: boolean;
  failureReason?: string;
}

export interface LabOrderActionResult {
  ok: boolean;
  order?: PersistedOrderRecord;
  payment?: PaymentRecord;
  error?: string;
}

export function getAppointmentTimestampMs(appointment: AppointmentRecord): number | null {
  if (appointment.scheduledAtISO) {
    const parsed = Date.parse(appointment.scheduledAtISO);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (appointment.dateISO) {
    const parsed = Date.parse(`${appointment.dateISO}T10:00:00`);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

export function canCheckInAppointment(
  appointment: AppointmentRecord,
  nowMs: number = Date.now(),
  windowMinutes: number = SROTAS_CONFIG.decisions.doctorCheckInWindowMinutes
): boolean {
  if (appointment.lifecycleState !== 'confirmed') return false;
  const scheduledMs = getAppointmentTimestampMs(appointment);
  if (scheduledMs === null) return true;
  const openAtMs = scheduledMs - windowMinutes * 60 * 1000;
  // Allow check-in from 60 minutes before until 3 hours after slot time
  return nowMs >= openAtMs && nowMs <= scheduledMs + 3 * 3600 * 1000;
}

export function canModifyAppointmentFree(
  appointment: AppointmentRecord,
  cutoffHours: number = SROTAS_CONFIG.decisions.D7_freeRescheduleCancelCutoffHours,
  nowMs: number = Date.now()
): boolean {
  if (
    appointment.lifecycleState === 'cancelled' ||
    appointment.lifecycleState === 'completed' ||
    appointment.lifecycleState === 'no_show' ||
    appointment.lifecycleState === 'checked_in' ||
    appointment.lifecycleState === 'in_consultation'
  ) {
    return false;
  }
  const scheduledMs = getAppointmentTimestampMs(appointment);
  if (scheduledMs === null) return true;
  return scheduledMs - nowMs > cutoffHours * 3600 * 1000;
}

export function shouldShowStillComingPrompt(
  appointment: AppointmentRecord,
  nowMs: number = Date.now()
): boolean {
  if (appointment.lifecycleState !== 'confirmed') return false;
  if (appointment.paymentMode !== 'pay_at_clinic' && appointment.paymentState !== 'pay_at_clinic') {
    return false;
  }
  if (appointment.stillComingConfirmed !== undefined) return false;
  const scheduledMs = getAppointmentTimestampMs(appointment);
  if (scheduledMs === null) return false;
  const diffMs = scheduledMs - nowMs;
  // ~2 hours before (show from 2h 30m before until start + 15m)
  return diffMs <= 2.5 * 3600 * 1000 && diffMs >= -15 * 60 * 1000;
}

export interface IBookingService {
  startDoctorBooking(input: StartDoctorBookingInput): BookingActionResult;
  confirmDoctorBooking(input: ConfirmDoctorBookingInput): BookingActionResult;
  switchAppointmentPaymentMode(input: {
    appointmentId: string;
    paymentMode: PaymentMode;
    paymentMethod?: PaymentMethod;
    walletApplied?: number;
    payableAmount?: number;
  }): BookingActionResult;
  bookAppointmentFromLegacyScreen(input: {
    id: string;
    doctorId: string;
    doctorName: string;
    specialty: string;
    clinic: string;
    address: string;
    slot: string;
    patientName: string;
    fee: number;
    date: string;
    status: 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
    testsAdvised?: AdvisedTestRef[];
    sharedReports?: SharedReportRef[];
  }): AppointmentRecord;
  collectPayAtClinic(
    appointmentId: string,
    method?: PaymentMethod,
    idempotencyKey?: string
  ): BookingActionResult;
  handleStillComingResponse(appointmentId: string, stillComing: boolean): BookingActionResult;
  checkInAppointment(appointmentId: string): BookingActionResult;
  startConsultation(appointmentId: string): BookingActionResult;
  completeConsultation(input: CompleteVisitInput): BookingActionResult;
  rescheduleAppointment(appointmentId: string, newSlotId: string): BookingActionResult;
  cancelAppointment(appointmentId: string, reason?: string, actor?: string): BookingActionResult;
  cancelAppointmentByClinic(appointmentId: string, reason: string): BookingActionResult;
  markNoShow(appointmentId: string): BookingActionResult;
  updateVisitBrief(input: UpdateVisitBriefInput): BriefActionResult;
  submitVisitReview(input: SubmitVisitReviewInput): ReviewActionResult;
  setClinicDelay(
    appointmentId: string,
    delayMinutes?: number,
    notifyPatient?: boolean
  ): BookingActionResult;
  markReportReadyNotification(input: {
    recordId: string;
    reportTitle: string;
    patientName?: string;
  }): PersistedNotification;

  // Existing lab-order payment & lifecycle routed through PaymentProvider
  processLabOrderPayment(input: ProcessLabOrderInput): LabOrderActionResult;
  rescheduleLabOrder(orderId: string, newSlot: string): PersistedOrderRecord | undefined;
  cancelLabOrderWithRefund(orderId: string, reason?: string): LabOrderActionResult;
}

function buildJourneyStatusLabel(state: AppointmentState): string {
  switch (state) {
    case 'draft':
    case 'slot_held':
      return 'Slot held';
    case 'pending_payment':
      return 'Payment pending';
    case 'confirmed':
      return 'Confirmed';
    case 'checked_in':
      return 'Checked in';
    case 'in_consultation':
      return 'In consultation';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    case 'no_show':
      return 'Missed';
    case 'rescheduled':
      return 'Rescheduled';
  }
}

export class BookingService implements IBookingService {
  private readonly repos: RepositoryRegistry;
  private readonly slotEngine: ISlotEngine;
  private readonly paymentProvider: IPaymentProvider;
  private readonly reminderScheduler: IReminderScheduler;
  private readonly consentService: IConsentService;
  private readonly auditLog: IAuditLogService;

  constructor(deps: {
    repos: RepositoryRegistry;
    slotEngine: ISlotEngine;
    paymentProvider: IPaymentProvider;
    reminderScheduler: IReminderScheduler;
    consentService: IConsentService;
    auditLog: IAuditLogService;
  }) {
    this.repos = deps.repos;
    this.slotEngine = deps.slotEngine;
    this.paymentProvider = deps.paymentProvider;
    this.reminderScheduler = deps.reminderScheduler;
    this.consentService = deps.consentService;
    this.auditLog = deps.auditLog;
  }

  private syncAppointmentJourney(appt: AppointmentRecord): void {
    this.repos.journeyState.upsertItem({
      id: appt.id,
      kind: 'doctor_appointment',
      title: `${appt.doctorName} (${appt.specialty})`,
      patientName: appt.patientName,
      statusLabel: buildJourneyStatusLabel(appt.lifecycleState),
      state: appt.lifecycleState,
      updatedAt: appt.updatedAt,
    });
  }

  private syncLabOrderJourney(order: PersistedOrderRecord): void {
    const isCancelled =
      order.exception === 'cancelled' || order.status.toLowerCase() === 'cancelled';
    const isCompleted = order.status.toLowerCase() === 'report ready';
    this.repos.journeyState.upsertItem({
      id: order.id,
      kind: 'lab_order',
      title: order.items?.[0] || 'Lab Booking',
      patientName: order.patient,
      statusLabel: order.status,
      state: isCancelled ? 'cancelled' : isCompleted ? 'completed' : 'active',
      updatedAt: order.updatedAt || new Date().toISOString(),
    });
  }

  startDoctorBooking(input: StartDoctorBookingInput): BookingActionResult {
    const doctor = this.repos.doctors.getById(input.doctorId);
    if (!doctor) {
      return { ok: false, error: 'Doctor not found' };
    }

    const nowISO = new Date().toISOString();
    const appointmentId = `APT-${Math.floor(1000 + Math.random() * 9000)}`;
    const holderId = input.memberId || input.patientName || appointmentId;

    let resolvedSlotId = input.slotId;
    let resolvedDateISO = input.dateISO;
    let resolvedSlotLabel = input.slotLabel || '10:00 AM';
    let scheduledAtISO: string | undefined;
    let lifecycleState: AppointmentState = 'draft';

    if (resolvedSlotId) {
      const holdResult = this.slotEngine.holdSlot(resolvedSlotId, holderId, SLOT_HOLD_TTL_MS);
      if (!holdResult.ok || !holdResult.slot) {
        return { ok: false, error: holdResult.error || 'Selected slot is unavailable' };
      }
      resolvedSlotId = holdResult.slot.id;
      resolvedDateISO = holdResult.slot.dateISO;
      const formattedDate = formatUiDate(input.dateLabel || holdResult.slot.dateISO);
      resolvedSlotLabel = `${formattedDate} • ${holdResult.slot.displayTime}`;
      scheduledAtISO = `${holdResult.slot.dateISO}T${holdResult.slot.startTime}:00`;
      lifecycleState = input.paymentMode === 'online' ? 'pending_payment' : 'slot_held';
    } else if (resolvedDateISO) {
      scheduledAtISO = `${resolvedDateISO}T10:00:00`;
      lifecycleState = input.paymentMode === 'online' ? 'pending_payment' : 'slot_held';
    }

    const paymentState: AppointmentPaymentState =
      input.paymentMode === 'pay_at_clinic'
        ? 'pay_at_clinic'
        : input.paymentMode === 'online'
        ? 'pending'
        : 'unpaid';

    let briefId: string | undefined;
    if (input.brief) {
      const brief: PreVisitBrief = {
        id: `BRF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        appointmentId,
        doctorId: doctor.id,
        memberId: input.memberId || input.patientName,
        patientName: input.patientName,
        chiefComplaint: input.brief.chiefComplaint,
        symptoms: input.brief.symptoms || [],
        durationText: input.brief.durationText,
        medications: input.brief.medications || [],
        allergies: input.brief.allergies || [],
        sharedRecordIds: (input.sharedReports || []).map((r) => r.id),
        notesForDoctor: input.brief.notesForDoctor,
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      this.repos.briefs.save(brief);
      briefId = brief.id;
    }

    if (input.consent) {
      this.consentService.record({
        member: input.patientName,
        source: input.consent.source,
        scope: input.consent.scope,
        granted: input.consent.granted,
        version: input.consent.version,
      });
    }

    const maxCharge = Math.max(doctor.fee, Math.round(input.payableAmount ?? doctor.fee));
    const walletApplied = Math.max(0, Math.min(maxCharge, Math.round(input.walletApplied ?? 0)));
    const payableAmount =
      input.payableAmount !== undefined
        ? Math.max(0, Math.round(input.payableAmount))
        : Math.max(0, doctor.fee - (input.paymentMode === 'online' ? walletApplied : 0));

    const record: AppointmentRecord = {
      id: appointmentId,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      clinicId: doctor.clinicId,
      clinic: doctor.clinicName,
      address: doctor.address,
      slotId: resolvedSlotId,
      slot: resolvedSlotLabel,
      dateISO: resolvedDateISO,
      scheduledAtISO,
      patientName: input.patientName,
      memberId: input.memberId || input.patientName,
      fee: doctor.fee,
      walletApplied: input.paymentMode === 'online' ? walletApplied : 0,
      payableAmount: input.paymentMode === 'online' ? payableAmount : maxCharge,
      date:
        input.dateLabel || resolvedDateISO
          ? formatUiDate(input.dateLabel || resolvedDateISO)
          : 'Upcoming',
      status: 'confirmed',
      lifecycleState,
      paymentState,
      paymentMode: input.paymentMode,
      paymentMethod:
        input.paymentMode === 'pay_at_clinic'
          ? 'pay_at_clinic'
          : input.paymentMethod || 'upi',
      checkInToken: `CHK-${appointmentId.replace(/[^A-Z0-9]/gi, '').slice(-4)}`,
      briefId,
      sharedReports: input.sharedReports,
      createdAt: nowISO,
      updatedAt: nowISO,
      isDemo: true,
    };

    this.repos.appointments.save(record);
    this.syncAppointmentJourney(record);

    this.auditLog.log({
      actor: input.patientName,
      action: 'appointment.draft_created',
      entityType: 'appointment',
      entityId: record.id,
      summary: `Started booking ${record.id} with ${doctor.name} (${record.paymentMode})`,
      metadata: { slotId: resolvedSlotId, lifecycleState, paymentState },
    });

    return { ok: true, appointment: record };
  }

  confirmDoctorBooking(input: ConfirmDoctorBookingInput): BookingActionResult {
    const appt = this.repos.appointments.getById(input.appointmentId);
    if (!appt) {
      return { ok: false, error: 'Appointment not found' };
    }

    if (appt.lifecycleState === 'cancelled') {
      return { ok: false, error: 'Cannot confirm a cancelled appointment' };
    }

    const holderId = appt.memberId || appt.patientName || appt.id;
    let paymentRecord: PaymentRecord | undefined;
    let nextPaymentState: AppointmentPaymentState = appt.paymentState;

    if (appt.paymentMode === 'online') {
      const chargeAmount = Math.max(0, appt.payableAmount ?? appt.fee);
      const idempotencyKey =
        input.idempotencyKey || `apt_pay_${appt.id}_${chargeAmount}`;
      paymentRecord = this.paymentProvider.createPayment({
        idempotencyKey,
        referenceType: 'doctor_appointment',
        referenceId: appt.id,
        amount: chargeAmount,
        method: input.paymentMethod || appt.paymentMethod || 'upi',
        metadata: {
          doctorId: appt.doctorId,
          patientName: appt.patientName,
          walletApplied: appt.walletApplied || 0,
        },
      });

      paymentRecord = this.paymentProvider.confirmPayment(paymentRecord.id, {
        simulateFailure: input.simulatePaymentFailure,
        failureReason: input.failureReason,
      });

      if (paymentRecord.status === 'failed') {
        const failedAppt = this.repos.appointments.update(appt.id, {
          lifecycleState: 'pending_payment',
          paymentState: 'failed',
          paymentId: paymentRecord.id,
          updatedAt: new Date().toISOString(),
        });
        if (failedAppt) this.syncAppointmentJourney(failedAppt);
        return {
          ok: false,
          appointment: failedAppt,
          payment: paymentRecord,
          error: paymentRecord.failureReason || 'Payment failed',
        };
      }
      nextPaymentState = 'paid';
    } else {
      nextPaymentState = 'pay_at_clinic';
    }

    if (appt.slotId) {
      const confirmRes = this.slotEngine.confirmSlot(appt.slotId, holderId, appt.id);
      if (!confirmRes.ok) {
        if (paymentRecord && paymentRecord.status === 'succeeded') {
          this.paymentProvider.refundPayment({
            paymentId: paymentRecord.id,
            idempotencyKey: `auto_refund_slot_fail_${appt.id}`,
            reason: confirmRes.error || 'Slot confirmation failed',
          });
          nextPaymentState = 'refunded';
        }
        const failedAppt = this.repos.appointments.update(appt.id, {
          paymentState: nextPaymentState,
          updatedAt: new Date().toISOString(),
        });
        return {
          ok: false,
          appointment: failedAppt,
          payment: paymentRecord,
          error: confirmRes.error || 'Could not lock slot',
        };
      }
    }

    const nowISO = new Date().toISOString();
    const checkInToken =
      appt.checkInToken || `CHK-${appt.id.replace(/[^A-Z0-9]/gi, '').slice(-4)}`;
    const confirmed = this.repos.appointments.update(appt.id, {
      status: 'confirmed',
      lifecycleState: 'confirmed',
      paymentState: nextPaymentState,
      paymentId: paymentRecord?.id || appt.paymentId,
      checkInToken,
      updatedAt: nowISO,
    });

    if (!confirmed) {
      return { ok: false, error: 'Failed to save confirmed appointment' };
    }

    const doctor = this.repos.doctors.getById(confirmed.doctorId);
    this.reminderScheduler.scheduleForAppointment(confirmed, doctor, ['in_app']);
    this.syncAppointmentJourney(confirmed);

    this.auditLog.log({
      actor: confirmed.patientName,
      action: 'appointment.confirmed',
      entityType: 'appointment',
      entityId: confirmed.id,
      summary: `Confirmed appointment ${confirmed.id} with ${confirmed.doctorName} (${confirmed.paymentState})`,
      metadata: { slotId: confirmed.slotId, paymentId: confirmed.paymentId },
    });

    return { ok: true, appointment: confirmed, payment: paymentRecord };
  }

  switchAppointmentPaymentMode(input: {
    appointmentId: string;
    paymentMode: PaymentMode;
    paymentMethod?: PaymentMethod;
    walletApplied?: number;
    payableAmount?: number;
  }): BookingActionResult {
    const appt = this.repos.appointments.getById(input.appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };
    if (appt.lifecycleState === 'cancelled') {
      return { ok: false, error: 'Cannot update a cancelled appointment' };
    }

    const maxCharge = Math.max(appt.fee, Math.round(input.payableAmount ?? appt.fee));
    const walletApplied =
      input.paymentMode === 'online'
        ? Math.max(0, Math.min(maxCharge, Math.round(input.walletApplied ?? 0)))
        : 0;
    const payableAmount =
      input.paymentMode === 'online'
        ? input.payableAmount !== undefined
          ? Math.max(0, Math.round(input.payableAmount))
          : Math.max(0, appt.fee - walletApplied)
        : input.payableAmount !== undefined
        ? Math.max(0, Math.round(input.payableAmount))
        : appt.fee;

    const updated = this.repos.appointments.update(appt.id, {
      paymentMode: input.paymentMode,
      paymentMethod:
        input.paymentMode === 'pay_at_clinic'
          ? 'pay_at_clinic'
          : input.paymentMethod || appt.paymentMethod || 'upi',
      paymentState: input.paymentMode === 'pay_at_clinic' ? 'pay_at_clinic' : 'pending',
      lifecycleState: input.paymentMode === 'pay_at_clinic' ? 'slot_held' : 'pending_payment',
      walletApplied,
      payableAmount,
      updatedAt: new Date().toISOString(),
    });
    if (updated) this.syncAppointmentJourney(updated);
    return { ok: true, appointment: updated };
  }

  bookAppointmentFromLegacyScreen(input: {
    id: string;
    doctorId: string;
    doctorName: string;
    specialty: string;
    clinic: string;
    address: string;
    slot: string;
    patientName: string;
    fee: number;
    date: string;
    status: 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
    testsAdvised?: AdvisedTestRef[];
    sharedReports?: SharedReportRef[];
  }): AppointmentRecord {
    const existing = this.repos.appointments.getById(input.id);
    if (existing) return existing;

    const nowISO = new Date().toISOString();
    const doctor = this.repos.doctors.getById(input.doctorId);

    // Match an open slot in SlotEngine if available for the time label
    let matchedSlotId: string | undefined;
    let dateISO: string | undefined;
    let scheduledAtISO: string | undefined;

    if (doctor) {
      const allOpen = this.slotEngine.getSlotsForDoctor(doctor.id, {
        includeUnavailable: false,
        autoGenerate: true,
      });
      const timePart = input.slot.split('•').pop()?.trim().toUpperCase();
      const candidate = allOpen.find((s) => s.displayTime.toUpperCase() === timePart);
      if (candidate) {
        const res = this.slotEngine.confirmSlot(
          candidate.id,
          input.patientName || input.id,
          input.id
        );
        if (res.ok && res.slot) {
          matchedSlotId = res.slot.id;
          dateISO = res.slot.dateISO;
          scheduledAtISO = `${res.slot.dateISO}T${res.slot.startTime}:00`;
        }
      }
    }

    const lifecycleState: AppointmentState =
      input.status === 'completed'
        ? 'completed'
        : input.status === 'cancelled'
        ? 'cancelled'
        : 'confirmed';

    const paymentState: AppointmentPaymentState =
      input.status === 'completed' ? 'paid' : 'pay_at_clinic';

    const record: AppointmentRecord = {
      id: input.id,
      doctorId: input.doctorId,
      doctorName: input.doctorName,
      specialty: input.specialty,
      clinicId: doctor?.clinicId,
      clinic: input.clinic,
      address: input.address,
      slotId: matchedSlotId,
      slot: input.slot,
      dateISO,
      scheduledAtISO,
      patientName: input.patientName,
      memberId: input.patientName,
      fee: input.fee,
      date: input.date,
      status: input.status,
      lifecycleState,
      paymentState,
      paymentMode: paymentState === 'paid' ? 'online' : 'pay_at_clinic',
      paymentMethod: paymentState === 'paid' ? 'upi' : 'pay_at_clinic',
      notes: input.notes,
      testsAdvised: input.testsAdvised,
      sharedReports: input.sharedReports,
      createdAt: nowISO,
      updatedAt: nowISO,
      isDemo: true,
    };

    this.repos.appointments.save(record);
    this.syncAppointmentJourney(record);

    if (record.lifecycleState === 'confirmed') {
      this.reminderScheduler.scheduleForAppointment(record, doctor, ['in_app']);
    }

    this.auditLog.log({
      actor: input.patientName,
      action: 'appointment.recorded',
      entityType: 'appointment',
      entityId: record.id,
      summary: `Recorded appointment ${record.id} with ${record.doctorName}`,
      metadata: { slotId: matchedSlotId, status: record.lifecycleState },
    });

    return record;
  }

  collectPayAtClinic(
    appointmentId: string,
    method: PaymentMethod = 'cash',
    idempotencyKey?: string
  ): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    const amountToCollect = Math.max(0, Math.round(appt.payableAmount ?? appt.fee));
    const key = idempotencyKey || `clinic_collect_${appt.id}`;
    const payment = this.paymentProvider.confirmPayment(
      this.paymentProvider.createPayment({
        idempotencyKey: key,
        referenceType: 'doctor_appointment',
        referenceId: appt.id,
        amount: amountToCollect,
        method,
        metadata: { doctorId: appt.doctorId, patientName: appt.patientName, source: 'clinic_desk' },
      }).id
    );

    const updated = this.repos.appointments.update(appt.id, {
      paymentState: payment.status === 'succeeded' ? 'paid' : 'failed',
      paymentMethod: method,
      paymentId: payment.id,
      updatedAt: new Date().toISOString(),
    });

    if (updated) {
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'payment.collected_at_clinic',
        entityType: 'payment',
        entityId: payment.id,
        summary: `Collected ₹${amountToCollect} via ${method} at clinic for ${appt.id}`,
        metadata: { appointmentId: appt.id, method },
      });
    }
    return { ok: payment.status === 'succeeded', appointment: updated, payment };
  }

  handleStillComingResponse(appointmentId: string, stillComing: boolean): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    this.reminderScheduler.acknowledgeStillComing(appointmentId, stillComing);

    if (!stillComing) {
      return this.cancelAppointment(
        appointmentId,
        'Patient indicated not coming on 2h reminder',
        appt.patientName
      );
    }

    const updated = this.repos.appointments.update(appointmentId, {
      stillComingConfirmed: true,
      updatedAt: new Date().toISOString(),
    });
    return { ok: true, appointment: updated };
  }

  checkInAppointment(appointmentId: string): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    const updated = this.repos.appointments.update(appointmentId, {
      lifecycleState: 'checked_in',
      updatedAt: new Date().toISOString(),
    });
    if (updated) {
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'appointment.checked_in',
        entityType: 'appointment',
        entityId: appointmentId,
        summary: `Checked in ${appt.patientName} at ${appt.clinic}`,
      });
    }
    return { ok: true, appointment: updated };
  }

  startConsultation(appointmentId: string): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    const updated = this.repos.appointments.update(appointmentId, {
      lifecycleState: 'in_consultation',
      updatedAt: new Date().toISOString(),
    });
    if (updated) {
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'appointment.in_consultation',
        entityType: 'appointment',
        entityId: appointmentId,
        summary: `${appt.patientName} is now with ${appt.doctorName}`,
      });
    }
    return { ok: true, appointment: updated };
  }

  completeConsultation(input: CompleteVisitInput): BookingActionResult {
    const appt = this.repos.appointments.getById(input.appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    const nowISO = new Date().toISOString();
    const visitSummary: VisitSummary = {
      id: `VS-${appt.id}`,
      appointmentId: appt.id,
      doctorId: appt.doctorId,
      doctorName: appt.doctorName,
      clinicName: appt.clinic,
      patientName: appt.patientName,
      visitDateISO: appt.dateISO || nowISO.slice(0, 10),
      clinicalNotes: input.clinicalNotes,
      diagnosisSummary: input.diagnosisSummary,
      prescriptionFileName: input.prescriptionFileName,
      prescriptionDate: input.prescriptionDate,
      advisedTests: input.advisedTests || [],
      prescribedMedications: input.prescribedMedications || [],
      followUpInDays: input.followUpInDays,
      followUpNotes: input.followUpNotes,
      sharedRecordIds: (appt.sharedReports || []).map((r) => r.id),
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    this.repos.visitSummaries.save(visitSummary);
    this.reminderScheduler.cancelForAppointment(appt.id);

    const updated = this.repos.appointments.update(appt.id, {
      status: 'completed',
      lifecycleState: 'completed',
      clinicDelayMinutes: undefined,
      visitSummaryId: visitSummary.id,
      notes: input.clinicalNotes,
      testsAdvised: input.advisedTests || appt.testsAdvised,
      updatedAt: nowISO,
    });

    if (updated) {
      this.syncAppointmentJourney(updated);
      const testsCount = visitSummary.advisedTests.length;
      this.repos.notifications.save({
        id: `notif-visit-complete-${appt.id}`,
        type: 'report_ready',
        titleEn: 'Visit summary ready',
        titleHi: 'विज़िट सारांश तैयार है', // needs translator review
        bodyEn: `${appt.doctorName} added your visit notes${
          testsCount > 0 ? ` and ${testsCount} suggested test${testsCount > 1 ? 's' : ''}` : ''
        }. Tap to view summary.`,
        bodyHi: `${appt.doctorName} ने आपके विज़िट नोट्स${
          testsCount > 0 ? ` और ${testsCount} सुझाई गई जाँचें` : ''
        } जोड़ दिए हैं। सारांश देखने के लिए टैप करें।`, // needs translator review
        timeEn: 'Just now',
        timeHi: 'अभी', // needs translator review
        createdAtISO: nowISO,
        appointmentId: appt.id,
        doctorId: appt.doctorId,
        actionType: 'visit_completed',
        read: false,
      });
      this.auditLog.log({
        actor: appt.doctorName,
        action: 'appointment.completed',
        entityType: 'visit_summary',
        entityId: visitSummary.id,
        summary: `Completed consultation ${appt.id} and saved visit summary`,
        metadata: {
          testsCount,
          hasPrescription: Boolean(input.prescriptionFileName),
          followUpInDays: input.followUpInDays,
        },
      });
    }

    return { ok: true, appointment: updated, visitSummary };
  }

  rescheduleAppointment(appointmentId: string, newSlotId: string): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    if (appt.lifecycleState === 'cancelled' || appt.lifecycleState === 'completed') {
      return { ok: false, error: `Cannot reschedule appointment in ${appt.lifecycleState} state` };
    }

    const holderId = appt.memberId || appt.patientName || appt.id;
    const swap = this.slotEngine.rescheduleSlot(appt.slotId, newSlotId, holderId, appt.id);
    if (!swap.ok || !swap.newSlot) {
      return { ok: false, error: swap.error || 'Could not reschedule slot' };
    }

    const nowISO = new Date().toISOString();
    const formattedDate = formatUiDate(swap.newSlot.dateISO);
    const updated = this.repos.appointments.update(appt.id, {
      slotId: swap.newSlot.id,
      dateISO: swap.newSlot.dateISO,
      scheduledAtISO: `${swap.newSlot.dateISO}T${swap.newSlot.startTime}:00`,
      slot: `${formattedDate} • ${swap.newSlot.displayTime}`,
      date: formattedDate,
      status: 'confirmed',
      lifecycleState: 'confirmed',
      stillComingConfirmed: undefined,
      updatedAt: nowISO,
    });

    if (updated) {
      const doctor = this.repos.doctors.getById(updated.doctorId);
      this.reminderScheduler.scheduleForAppointment(updated, doctor, ['in_app']);
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor: updated.patientName,
        action: 'appointment.rescheduled',
        entityType: 'appointment',
        entityId: updated.id,
        summary: `Rescheduled appointment ${updated.id} to ${updated.slot}`,
        metadata: { oldSlotId: appt.slotId, newSlotId: swap.newSlot.id },
      });
    }

    return { ok: true, appointment: updated };
  }

  cancelAppointment(
    appointmentId: string,
    reason?: string,
    actor: string = 'patient'
  ): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    if (appt.lifecycleState === 'cancelled') {
      return { ok: true, appointment: appt };
    }

    if (appt.slotId) {
      this.slotEngine.releaseSlot(appt.slotId, appt.id);
    }

    let nextPaymentState = appt.paymentState;
    let refundedPayment: PaymentRecord | undefined;

    if (appt.paymentId && appt.paymentState === 'paid') {
      const refundRes = this.paymentProvider.refundPayment({
        paymentId: appt.paymentId,
        idempotencyKey: `refund_apt_${appt.id}`,
        reason: reason || 'Appointment cancelled',
      });
      if (refundRes.ok && refundRes.payment) {
        nextPaymentState = 'refunded';
        refundedPayment = refundRes.payment;
      }
    }

    this.reminderScheduler.cancelForAppointment(appt.id);

    const nowISO = new Date().toISOString();
    const updated = this.repos.appointments.update(appt.id, {
      status: 'cancelled',
      lifecycleState: 'cancelled',
      paymentState: nextPaymentState,
      cancellationReason: reason,
      cancelledAtISO: nowISO,
      updatedAt: nowISO,
    });

    if (updated) {
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor,
        action: 'appointment.cancelled',
        entityType: 'appointment',
        entityId: updated.id,
        summary: `Cancelled appointment ${updated.id}${reason ? `: ${reason}` : ''}`,
        metadata: { slotId: appt.slotId, paymentState: nextPaymentState },
      });
    }

    return { ok: true, appointment: updated, payment: refundedPayment };
  }

  cancelAppointmentByClinic(appointmentId: string, reason: string): BookingActionResult {
    const cleanReason = reason.trim();
    if (!cleanReason) {
      return { ok: false, error: 'A cancellation reason is required when the clinic cancels.' };
    }

    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    if (appt.slotId) {
      this.slotEngine.releaseSlot(appt.slotId, appt.id);
    }

    let nextPaymentState = appt.paymentState;
    let refundedPayment: PaymentRecord | undefined;

    if (appt.paymentId && appt.paymentState === 'paid') {
      const refundRes = this.paymentProvider.refundPayment({
        paymentId: appt.paymentId,
        idempotencyKey: `clinic_cancel_refund_${appt.id}`,
        reason: `Clinic cancelled: ${cleanReason}`,
      });
      if (refundRes.ok && refundRes.payment) {
        nextPaymentState = 'refunded';
        refundedPayment = refundRes.payment;
      }
    }

    this.reminderScheduler.cancelForAppointment(appt.id);

    const nowISO = new Date().toISOString();
    const updated = this.repos.appointments.update(appt.id, {
      status: 'cancelled',
      lifecycleState: 'cancelled',
      paymentState: nextPaymentState,
      cancellationReason: cleanReason,
      cancelledAtISO: nowISO,
      updatedAt: nowISO,
    });

    if (updated) {
      this.syncAppointmentJourney(updated);
      const refundSentenceEn = refundedPayment
        ? ' Your online payment has been queued for full refund.'
        : '';
      const refundSentenceHi = refundedPayment
        ? ' आपका ऑनलाइन भुगतान पूर्ण रिफंड के लिए कतार में है।'
        : '';

      this.repos.notifications.save({
        id: `notif-clinic-cancel-${appt.id}`,
        type: 'order_update',
        titleEn: `Visit cancelled by ${appt.clinic} — priority rebook`,
        titleHi: `${appt.clinic} द्वारा विज़िट रद्द — प्राथमिकता से नया स्लॉट चुनें`, // needs translator review
        bodyEn: `We are sorry, your visit with ${appt.doctorName} was cancelled (${cleanReason}).${refundSentenceEn} Tap to pick a priority slot.`,
        bodyHi: `हमें खेद है, ${appt.doctorName} के साथ आपकी विज़िट रद्द की गई (${cleanReason})।${refundSentenceHi} प्राथमिकता स्लॉट चुनने के लिए टैप करें।`, // needs translator review
        timeEn: 'Just now',
        timeHi: 'अभी', // needs translator review
        createdAtISO: nowISO,
        appointmentId: appt.id,
        doctorId: appt.doctorId,
        actionType: 'priority_rebook',
        read: false,
      });

      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'appointment.cancelled_by_clinic',
        entityType: 'appointment',
        entityId: updated.id,
        summary: `Clinic cancelled ${updated.id}: ${cleanReason}`,
        metadata: {
          slotId: appt.slotId,
          paymentState: nextPaymentState,
          refundId: refundedPayment?.refunds?.[0]?.id,
          priorityRebookOffered: true,
        },
      });
    }

    return { ok: true, appointment: updated, payment: refundedPayment };
  }

  markNoShow(appointmentId: string): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };

    this.reminderScheduler.cancelForAppointment(appt.id);
    const updated = this.repos.appointments.update(appt.id, {
      lifecycleState: 'no_show',
      updatedAt: new Date().toISOString(),
    });

    if (updated) {
      this.syncAppointmentJourney(updated);
      this.auditLog.log({
        actor: 'clinic_desk',
        action: 'appointment.no_show',
        entityType: 'appointment',
        entityId: updated.id,
        summary: `Marked appointment ${updated.id} as no-show`,
      });
    }

    return { ok: true, appointment: updated };
  }

  updateVisitBrief(input: UpdateVisitBriefInput): BriefActionResult {
    const appt = this.repos.appointments.getById(input.appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };
    if (
      appt.lifecycleState === 'completed' ||
      appt.lifecycleState === 'cancelled' ||
      appt.lifecycleState === 'no_show'
    ) {
      return { ok: false, error: 'Visit brief can no longer be edited after the visit finishes' };
    }

    const nowISO = new Date().toISOString();
    const existingBrief =
      (appt.briefId ? this.repos.briefs.getById(appt.briefId) : undefined) ||
      this.repos.briefs.getByAppointment(appt.id);

    const sharedReports = input.sharedReports ?? appt.sharedReports ?? [];
    const sharedRecordIds = sharedReports.map((r) => r.id);

    let savedBrief: PreVisitBrief;
    if (existingBrief) {
      savedBrief =
        this.repos.briefs.update(existingBrief.id, {
          chiefComplaint: input.chiefComplaint.trim(),
          symptoms: input.symptoms ?? existingBrief.symptoms,
          durationText: input.durationText,
          medications: input.medications ?? existingBrief.medications,
          allergies: input.allergies ?? existingBrief.allergies,
          notesForDoctor: input.notesForDoctor,
          sharedRecordIds,
          updatedAt: nowISO,
        }) || existingBrief;
    } else {
      savedBrief = {
        id: `BRF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        appointmentId: appt.id,
        doctorId: appt.doctorId,
        memberId: appt.memberId || appt.patientName,
        patientName: appt.patientName,
        chiefComplaint: input.chiefComplaint.trim(),
        symptoms: input.symptoms || [],
        durationText: input.durationText,
        medications: input.medications || [],
        allergies: input.allergies || [],
        sharedRecordIds,
        notesForDoctor: input.notesForDoctor,
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      this.repos.briefs.save(savedBrief);
    }

    const updatedAppt = this.repos.appointments.update(appt.id, {
      briefId: savedBrief.id,
      sharedReports,
      updatedAt: nowISO,
    });

    this.auditLog.log({
      actor: appt.patientName,
      action: 'brief.updated',
      entityType: 'brief',
      entityId: savedBrief.id,
      summary: `Updated visit brief for appointment ${appt.id}`,
    });

    return { ok: true, brief: savedBrief, appointment: updatedAppt };
  }

  submitVisitReview(input: SubmitVisitReviewInput): ReviewActionResult {
    const appt = this.repos.appointments.getById(input.appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };
    if (appt.lifecycleState !== 'completed') {
      return { ok: false, error: 'Reviews can only be submitted after the visit is completed' };
    }
    const existingForAppointment = this.repos.reviews
      .getByTarget(appt.doctorId, 'doctor')
      .find((r) => r.appointmentId === appt.id);
    if (appt.ratedReviewId || existingForAppointment) {
      return { ok: false, error: 'You have already rated this visit' };
    }

    const clampRating = (v: number) => Math.max(1, Math.min(5, Math.round(v)));
    const listening = clampRating(input.listening);
    const clarity = clampRating(input.clarity);
    const punctuality = clampRating(input.waitTime);
    const clinic = clampRating(input.clinic);
    const overall = Number(((listening + clarity + punctuality + clinic) / 4).toFixed(1));
    const trimmedText = (input.text || '').trim().slice(0, 300);
    const nowISO = new Date().toISOString();

    const review: ReviewRecord = {
      id: `drev-${appt.doctorId}-${appt.id}-${Date.now().toString(36)}`,
      targetId: appt.doctorId,
      targetType: 'doctor',
      targetName: appt.doctorName,
      appointmentId: appt.id,
      rating: Math.round(overall),
      text:
        trimmedText ||
        (input.wouldRecommend
          ? 'Clear explanation and helpful clinic visit.'
          : 'Shared visit feedback.'),
      customerName: appt.patientName,
      createdAt: nowISO.slice(0, 10),
      verified: true,
      wouldRecommend: input.wouldRecommend,
      subRatings: {
        listening,
        clarity,
        punctuality,
        clinic,
      },
    };

    this.repos.reviews.save(review);

    const doctor = this.repos.doctors.getById(appt.doctorId);
    if (doctor) {
      const prevCount = Math.max(0, doctor.reviewCount || 0);
      const nextCount = prevCount + 1;
      const prevAvg = doctor.ratingAverage ?? overall;
      const nextAvg = Number((((prevAvg * prevCount) + overall) / nextCount).toFixed(1));
      const prevSub = doctor.reviewSubRatings || {
        listening: overall,
        clarity: overall,
        punctuality: overall,
        clinic: overall,
      };
      const blendSub = (prevVal: number, nextVal: number) =>
        Number((((prevVal * prevCount) + nextVal) / nextCount).toFixed(1));

      this.repos.doctors.update(doctor.id, {
        reviewCount: nextCount,
        ratingAverage: nextAvg,
        reviewSubRatings: {
          listening: blendSub(prevSub.listening, listening),
          clarity: blendSub(prevSub.clarity, clarity),
          punctuality: blendSub(prevSub.punctuality, punctuality),
          clinic: blendSub(prevSub.clinic, clinic),
        },
      });
    }

    const updatedAppt = this.repos.appointments.update(appt.id, {
      ratedReviewId: review.id,
      updatedAt: nowISO,
    });

    this.auditLog.log({
      actor: appt.patientName,
      action: 'review.submitted',
      entityType: 'review',
      entityId: review.id,
      summary: `Verified visit review ${review.id} (${overall}/5) for ${appt.doctorName}`,
      metadata: { appointmentId: appt.id, wouldRecommend: input.wouldRecommend },
    });

    return { ok: true, review, appointment: updatedAppt };
  }

  setClinicDelay(
    appointmentId: string,
    delayMinutes?: number,
    notifyPatient: boolean = true
  ): BookingActionResult {
    const appt = this.repos.appointments.getById(appointmentId);
    if (!appt) return { ok: false, error: 'Appointment not found' };
    const cleanDelay =
      delayMinutes !== undefined && delayMinutes > 0 ? Math.round(delayMinutes) : undefined;
    const nowISO = new Date().toISOString();
    const updated = this.repos.appointments.update(appt.id, {
      clinicDelayMinutes: cleanDelay,
      updatedAt: nowISO,
    });

    if (updated) {
      if (cleanDelay && notifyPatient) {
        this.repos.notifications.save({
          id: `notif-delay-${appt.id}-${cleanDelay}`,
          type: 'reminder',
          titleEn: `${appt.doctorName} is running ~${cleanDelay} min late`,
          titleHi: `${appt.doctorName} लगभग ${cleanDelay} मिनट देरी से हैं`, // needs translator review
          bodyEn: `Your clinic visit at ${appt.clinic} is delayed by about ${cleanDelay} minutes. Your slot remains held.`,
          bodyHi: `${appt.clinic} पर आपकी क्लिनिक विज़िट लगभग ${cleanDelay} मिनट देरी से है। आपका स्लॉट सुरक्षित है।`, // needs translator review
          timeEn: 'Just now',
          timeHi: 'अभी', // needs translator review
          createdAtISO: nowISO,
          appointmentId: appt.id,
          doctorId: appt.doctorId,
          actionType: 'clinic_delay',
          read: false,
        });
      }
      this.auditLog.log({
        actor: 'clinic_desk',
        action: cleanDelay ? 'appointment.clinic_delay_set' : 'appointment.clinic_delay_cleared',
        entityType: 'appointment',
        entityId: appt.id,
        summary: cleanDelay
          ? `Set ${cleanDelay}m clinic delay for ${appt.doctorName} (${appt.id})`
          : `Cleared clinic delay for ${appt.id}`,
      });
    }

    return { ok: true, appointment: updated };
  }

  markReportReadyNotification(input: {
    recordId: string;
    reportTitle: string;
    patientName?: string;
  }): PersistedNotification {
    const notifId = `notif-report-ready-${input.recordId}`;
    const existing = this.repos.notifications.getById(notifId);
    if (existing) return existing;

    const notif: PersistedNotification = {
      id: notifId,
      type: 'report_ready',
      titleEn: 'Your report is ready',
      titleHi: 'आपकी रिपोर्ट तैयार है', // needs translator review
      bodyEn: 'Your report is ready. Want a doctor to go through it?',
      bodyHi: 'आपकी रिपोर्ट तैयार है। क्या आप चाहेंगे कि डॉक्टर इसे समझें?', // needs translator review
      timeEn: 'Just now',
      timeHi: 'अभी', // needs translator review
      createdAtISO: new Date().toISOString(),
      recordId: input.recordId,
      actionType: 'discuss_report',
      read: false,
    };
    this.repos.notifications.save(notif);
    return notif;
  }

  // =========================================================================
  // EXISTING LAB-ORDER PAYMENT INTEGRATION VIA PAYMENT PROVIDER
  // =========================================================================

  processLabOrderPayment(input: ProcessLabOrderInput): LabOrderActionResult {
    const { order, paymentMethod, simulateFailure, failureReason } = input;
    const amount = Math.max(0, Math.round(order.total ?? order.subtotal ?? 0));
    const isPayOnCollection = paymentMethod === 'wallet' || paymentMethod === 'pay_at_clinic';
    const idempotencyKey =
      input.idempotencyKey || `lab_order_${order.id}_${amount}`;

    let payment = this.paymentProvider.createPayment({
      idempotencyKey,
      referenceType: 'lab_order',
      referenceId: order.id,
      amount,
      method: paymentMethod,
      metadata: {
        patient: order.patient,
        collectionMode: order.collectionMode || 'home',
        items: order.items,
      },
    });

    let paymentState: AppointmentPaymentState = 'pending';

    if (isPayOnCollection) {
      paymentState = 'pay_at_clinic';
    } else {
      payment = this.paymentProvider.confirmPayment(payment.id, {
        simulateFailure,
        failureReason,
      });
      if (payment.status === 'failed') {
        return {
          ok: false,
          payment,
          error: payment.failureReason || 'Lab order payment failed',
        };
      }
      paymentState = 'paid';
    }

    const nowISO = new Date().toISOString();
    const persistedOrder: PersistedOrderRecord = {
      ...order,
      createdAt: order.createdAt || Date.now(),
      paymentId: payment.id,
      paymentState,
      paymentMethod,
      updatedAt: nowISO,
    };

    this.repos.orders.save(persistedOrder);
    this.syncLabOrderJourney(persistedOrder);

    this.auditLog.log({
      actor: order.patient || 'patient',
      action: 'lab_order.booked',
      entityType: 'lab_order',
      entityId: order.id,
      summary: `Booked lab order ${order.id} (₹${amount}, ${paymentState})`,
      metadata: { paymentId: payment.id, method: paymentMethod },
    });

    return { ok: true, order: persistedOrder, payment };
  }

  rescheduleLabOrder(orderId: string, newSlot: string): PersistedOrderRecord | undefined {
    const existing = this.repos.orders.getById(orderId);
    if (!existing) return undefined;

    const updated = this.repos.orders.update(orderId, {
      slot: newSlot,
      arrivalWindow: newSlot,
      delayWindow: undefined,
      freshSampleReason: undefined,
      exception: 'none',
      status:
        existing.exception === 'fresh_sample'
          ? existing.collectionMode === 'lab'
            ? 'Booked'
            : 'Collector assigned'
          : existing.status,
      updatedAt: new Date().toISOString(),
    });

    if (updated) {
      this.syncLabOrderJourney(updated);
      this.auditLog.log({
        actor: updated.patient || 'patient',
        action: 'lab_order.rescheduled',
        entityType: 'lab_order',
        entityId: orderId,
        summary: `Rescheduled lab order ${orderId} to ${newSlot}`,
      });
    }

    return updated;
  }

  cancelLabOrderWithRefund(orderId: string, reason?: string): LabOrderActionResult {
    const existing = this.repos.orders.getById(orderId);
    const nowISO = new Date().toISOString();

    let payment: PaymentRecord | undefined;
    let nextPaymentState: AppointmentPaymentState | undefined = existing?.paymentState;

    const paymentId =
      existing?.paymentId ||
      this.paymentProvider.getByReference('lab_order', orderId)[0]?.id;

    if (paymentId) {
      const pRecord = this.paymentProvider.getPayment(paymentId);
      if (pRecord && pRecord.status === 'succeeded') {
        const refundRes = this.paymentProvider.refundPayment({
          paymentId: pRecord.id,
          idempotencyKey: `refund_lab_${orderId}`,
          reason: reason || 'Lab order cancelled',
        });
        if (refundRes.ok) {
          payment = refundRes.payment;
          nextPaymentState = 'refunded';
        }
      }
    }

    let updated: PersistedOrderRecord | undefined;
    if (existing) {
      updated = this.repos.orders.update(orderId, {
        status: 'Cancelled',
        exception: 'cancelled',
        paymentState: nextPaymentState,
        updatedAt: nowISO,
      });
      if (updated) {
        this.syncLabOrderJourney(updated);
      }
    }

    this.auditLog.log({
      actor: existing?.patient || 'patient',
      action: 'lab_order.cancelled',
      entityType: 'lab_order',
      entityId: orderId,
      summary: `Cancelled lab order ${orderId}${payment ? ` with refund ${payment.refunds[0]?.id || ''}` : ''}`,
      metadata: { paymentId, paymentState: nextPaymentState },
    });

    return { ok: true, order: updated, payment };
  }
}
