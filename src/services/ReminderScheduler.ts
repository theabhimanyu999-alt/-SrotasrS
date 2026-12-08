import {
  AppointmentRecord,
  DoctorProfile,
  PersistedNotification,
  ReminderChannel,
  ReminderType,
  ScheduledReminder,
} from './types';
import {
  INotificationRepository,
  IReminderRepository,
} from './repository/Repositories';
import { IAuditLogService } from './AuditLogService';

export interface ChannelDeliveryPayload {
  reminderId: string;
  appointmentId: string;
  patientName: string;
  type: ReminderType;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  actionType?: 'still_coming_prompt';
}

export interface ChannelDeliveryResult {
  ok: boolean;
  externalMessageId?: string;
  error?: string;
}

export interface INotificationChannel {
  readonly channel: ReminderChannel;
  isConfigured(): boolean;
  send(payload: ChannelDeliveryPayload): ChannelDeliveryResult;
}

export class InAppNotificationChannel implements INotificationChannel {
  readonly channel = 'in_app' as const;
  private readonly notificationRepo: INotificationRepository;
  private readonly onDelivered?: (notification: PersistedNotification) => void;

  constructor(
    notificationRepo: INotificationRepository,
    onDelivered?: (notification: PersistedNotification) => void
  ) {
    this.notificationRepo = notificationRepo;
    this.onDelivered = onDelivered;
  }

  isConfigured(): boolean {
    return true;
  }

  send(payload: ChannelDeliveryPayload): ChannelDeliveryResult {
    const nowISO = new Date().toISOString();
    const notification: PersistedNotification = {
      id: `notif-rem-${payload.reminderId}`,
      type: 'reminder',
      titleEn: payload.titleEn,
      titleHi: payload.titleHi,
      bodyEn: payload.bodyEn,
      bodyHi: payload.bodyHi,
      timeEn: 'Just now',
      timeHi: 'अभी',
      createdAtISO: nowISO,
      appointmentId: payload.appointmentId,
      reminderId: payload.reminderId,
      reminderType: payload.type,
      actionType: payload.actionType,
      read: false,
    };
    this.notificationRepo.save(notification);
    if (this.onDelivered) {
      this.onDelivered(notification);
    }
    return { ok: true, externalMessageId: notification.id };
  }
}

export class SmsNotificationChannel implements INotificationChannel {
  readonly channel = 'sms' as const;
  private configured = false;
  private sender?: (payload: ChannelDeliveryPayload) => ChannelDeliveryResult;

  configure(sender: (payload: ChannelDeliveryPayload) => ChannelDeliveryResult): void {
    this.sender = sender;
    this.configured = true;
  }

  isConfigured(): boolean {
    return this.configured && Boolean(this.sender);
  }

  send(payload: ChannelDeliveryPayload): ChannelDeliveryResult {
    if (!this.isConfigured() || !this.sender) {
      return { ok: false, error: 'SMS provider not configured' };
    }
    return this.sender(payload);
  }
}

export class WhatsAppNotificationChannel implements INotificationChannel {
  readonly channel = 'whatsapp' as const;
  private configured = false;
  private sender?: (payload: ChannelDeliveryPayload) => ChannelDeliveryResult;

  configure(sender: (payload: ChannelDeliveryPayload) => ChannelDeliveryResult): void {
    this.sender = sender;
    this.configured = true;
  }

  isConfigured(): boolean {
    return this.configured && Boolean(this.sender);
  }

  send(payload: ChannelDeliveryPayload): ChannelDeliveryResult {
    if (!this.isConfigured() || !this.sender) {
      return { ok: false, error: 'WhatsApp provider not configured' };
    }
    return this.sender(payload);
  }
}

export interface IReminderScheduler {
  scheduleForAppointment(
    appointment: AppointmentRecord,
    doctor?: DoctorProfile,
    channels?: ReminderChannel[]
  ): ScheduledReminder[];
  cancelForAppointment(appointmentId: string): number;
  processDueReminders(nowMs?: number): { sent: number; failed: number; retried: number };
  acknowledgeStillComing(appointmentId: string, stillComing: boolean): ScheduledReminder[];
  getReminders(appointmentId?: string): ScheduledReminder[];
  registerChannel(adapter: INotificationChannel): void;
  subscribeNotifications(listener: (notification: PersistedNotification) => void): () => void;
}

const DEFAULT_LEAVE_OFFSET_MIN = 45;
const BASE_RETRY_DELAY_MS = 60 * 1000;
const DEFAULT_MAX_ATTEMPTS = 3;

function buildReminderContent(
  type: ReminderType,
  appointment: AppointmentRecord,
  doctor?: DoctorProfile
): {
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  actionType?: 'still_coming_prompt';
} {
  const doctorName = doctor?.name || appointment.doctorName;
  const clinicName = doctor?.clinicName || appointment.clinic;
  const metro = doctor?.metro ? ` (${doctor.metro} Metro)` : '';

  switch (type) {
    case '24h':
      return {
        titleEn: `Visit tomorrow with ${doctorName}`,
        titleHi: `कल ${doctorName} के साथ अपॉइंटमेंट`, // needs translator review
        bodyEn: `Your consultation at ${clinicName} is scheduled for ${appointment.slot}. Keep recent reports ready if needed.`,
        bodyHi: `${clinicName} में आपकी अपॉइंटमेंट ${appointment.slot} पर है। ज़रूरी होने पर अपनी रिपोर्ट साथ रखें।`, // needs translator review
      };
    case '2h':
      return {
        titleEn: `Visit in 2 hours with ${doctorName}`,
        titleHi: `2 घंटे में ${doctorName} के साथ अपॉइंटमेंट`, // needs translator review
        bodyEn: `Your slot at ${clinicName}${metro} is in 2 hours (${appointment.slot}).`,
        bodyHi: `${clinicName}${metro} में आपकी अपॉइंटमेंट 2 घंटे में (${appointment.slot}) है।`, // needs translator review
      };
    case 'still_coming_2h':
      return {
        titleEn: 'Still coming?',
        titleHi: 'क्या आप आ रहे हैं?', // needs translator review
        bodyEn: `Your pay-at-clinic visit with ${doctorName} at ${clinicName} is in 2 hours. Confirm so we keep your slot ready.`,
        bodyHi: `${clinicName} में ${doctorName} के साथ आपकी क्लिनिक पर भुगतान वाली अपॉइंटमेंट 2 घंटे में है। स्लॉट पक्का रखने के लिए पुष्टि करें।`, // needs translator review
        actionType: 'still_coming_prompt',
      };
    case 'leave_now':
      return {
        titleEn: `Leave now for ${clinicName}`,
        titleHi: `${clinicName} के लिए निकलने का समय`, // needs translator review
        bodyEn: `Plan to leave now for your consultation with ${doctorName} at ${clinicName}${metro}.`,
        bodyHi: `${clinicName}${metro} में ${doctorName} के साथ अपनी अपॉइंटमेंट के लिए समय पर निकलें।`, // needs translator review
      };
  }
}

function resolveScheduledTimestampMs(appointment: AppointmentRecord): number {
  if (appointment.scheduledAtISO) {
    const parsed = Date.parse(appointment.scheduledAtISO);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (appointment.dateISO) {
    const parsed = Date.parse(`${appointment.dateISO}T10:00:00`);
    if (Number.isFinite(parsed)) return parsed;
  }
  // Fallback: 26 hours from now so all three milestones exist for demo bookings without ISO date
  return Date.now() + 26 * 3600 * 1000;
}

export class ReminderScheduler implements IReminderScheduler {
  private readonly reminderRepo: IReminderRepository;
  private readonly notificationRepo: INotificationRepository;
  private readonly auditLog: IAuditLogService;
  private readonly channels = new Map<ReminderChannel, INotificationChannel>();
  private readonly listeners = new Set<(notification: PersistedNotification) => void>();

  constructor(
    reminderRepo: IReminderRepository,
    notificationRepo: INotificationRepository,
    auditLog: IAuditLogService
  ) {
    this.reminderRepo = reminderRepo;
    this.notificationRepo = notificationRepo;
    this.auditLog = auditLog;

    this.registerChannel(
      new InAppNotificationChannel(this.notificationRepo, (notif) => {
        for (const listener of this.listeners) {
          listener(notif);
        }
      })
    );
    this.registerChannel(new SmsNotificationChannel());
    this.registerChannel(new WhatsAppNotificationChannel());
  }

  registerChannel(adapter: INotificationChannel): void {
    this.channels.set(adapter.channel, adapter);
  }

  subscribeNotifications(listener: (notification: PersistedNotification) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  scheduleForAppointment(
    appointment: AppointmentRecord,
    doctor?: DoctorProfile,
    channels: ReminderChannel[] = ['in_app']
  ): ScheduledReminder[] {
    // Cancel any existing scheduled reminders for this appointment before rescheduling
    this.cancelForAppointment(appointment.id);

    const visitMs = resolveScheduledTimestampMs(appointment);
    const nowMs = Date.now();
    const nowISO = new Date(nowMs).toISOString();

    const milestones: Array<{ type: ReminderType; offsetMs: number }> = [
      { type: '24h', offsetMs: 24 * 3600 * 1000 },
      { type: '2h', offsetMs: 2 * 3600 * 1000 },
      { type: 'leave_now', offsetMs: DEFAULT_LEAVE_OFFSET_MIN * 60 * 1000 },
    ];

    if (
      appointment.paymentState === 'pay_at_clinic' ||
      appointment.paymentMode === 'pay_at_clinic'
    ) {
      milestones.push({ type: 'still_coming_2h', offsetMs: 2 * 3600 * 1000 });
    }

    const created: ScheduledReminder[] = [];

    for (const milestone of milestones) {
      const targetMs = visitMs - milestone.offsetMs;
      // If appointment is already past, skip
      if (visitMs <= nowMs) continue;
      // If a milestone (like 24h) is already in the past for a same-day booking, schedule only upcoming ones
      // except keep 2h / still_coming_2h / leave_now if target is within 15 minutes or upcoming
      if (targetMs < nowMs - 15 * 60 * 1000) continue;

      const effectiveScheduledMs = Math.max(nowMs, targetMs);
      const copy = buildReminderContent(milestone.type, appointment, doctor);

      for (const ch of channels) {
        const reminder: ScheduledReminder = {
          id: `REM-${appointment.id}-${milestone.type}-${ch}`,
          appointmentId: appointment.id,
          doctorId: appointment.doctorId,
          patientName: appointment.patientName,
          type: milestone.type,
          channel: ch,
          scheduledForISO: new Date(effectiveScheduledMs).toISOString(),
          titleEn: copy.titleEn,
          titleHi: copy.titleHi,
          bodyEn: copy.bodyEn,
          bodyHi: copy.bodyHi,
          status: 'scheduled',
          attempts: 0,
          maxAttempts: DEFAULT_MAX_ATTEMPTS,
          createdAt: nowISO,
          updatedAt: nowISO,
        };
        this.reminderRepo.save(reminder);
        created.push(reminder);
      }
    }

    if (created.length > 0) {
      this.auditLog.log({
        actor: 'reminder_scheduler',
        action: 'reminders.scheduled',
        entityType: 'reminder',
        entityId: appointment.id,
        summary: `Scheduled ${created.length} reminder(s) for appointment ${appointment.id}`,
        metadata: {
          types: created.map((r) => r.type),
          paymentMode: appointment.paymentMode,
        },
      });
    }

    return created;
  }

  cancelForAppointment(appointmentId: string): number {
    const existing = this.reminderRepo.getByAppointment(appointmentId);
    const nowISO = new Date().toISOString();
    let cancelledCount = 0;

    for (const rem of existing) {
      if (rem.status === 'scheduled' || rem.status === 'failed') {
        this.reminderRepo.update(rem.id, {
          status: 'cancelled',
          updatedAt: nowISO,
        });
        cancelledCount += 1;
      }
    }

    if (cancelledCount > 0) {
      this.auditLog.log({
        actor: 'reminder_scheduler',
        action: 'reminders.cancelled',
        entityType: 'reminder',
        entityId: appointmentId,
        summary: `Cancelled ${cancelledCount} pending reminder(s) for appointment ${appointmentId}`,
      });
    }

    return cancelledCount;
  }

  processDueReminders(nowMs: number = Date.now()): {
    sent: number;
    failed: number;
    retried: number;
  } {
    const nowISO = new Date(nowMs).toISOString();
    const due = this.reminderRepo.getDue(nowISO);
    let sent = 0;
    let failed = 0;
    let retried = 0;

    for (const rem of due) {
      const wasRetry = rem.attempts > 0;
      const adapter = this.channels.get(rem.channel);

      this.reminderRepo.update(rem.id, {
        status: 'sending',
        updatedAt: nowISO,
      });

      let result: ChannelDeliveryResult;
      if (!adapter || !adapter.isConfigured()) {
        result = {
          ok: false,
          error: `Channel adapter ${rem.channel} is not configured`,
        };
      } else {
        result = adapter.send({
          reminderId: rem.id,
          appointmentId: rem.appointmentId,
          patientName: rem.patientName,
          type: rem.type,
          titleEn: rem.titleEn,
          titleHi: rem.titleHi,
          bodyEn: rem.bodyEn,
          bodyHi: rem.bodyHi,
          actionType: rem.type === 'still_coming_2h' ? 'still_coming_prompt' : undefined,
        });
      }

      const nextAttempts = rem.attempts + 1;
      if (result.ok) {
        sent += 1;
        if (wasRetry) retried += 1;
        this.reminderRepo.update(rem.id, {
          status: 'sent',
          attempts: nextAttempts,
          sentAtISO: nowISO,
          nextRetryAtISO: undefined,
          lastError: undefined,
          updatedAt: nowISO,
        });
        this.auditLog.log({
          actor: 'reminder_scheduler',
          action: 'reminder.sent',
          entityType: 'reminder',
          entityId: rem.id,
          summary: `Delivered ${rem.type} reminder via ${rem.channel} for ${rem.appointmentId}`,
          metadata: { externalMessageId: result.externalMessageId, attempts: nextAttempts },
        });
      } else {
        failed += 1;
        const backoffMs = BASE_RETRY_DELAY_MS * Math.pow(2, Math.max(0, nextAttempts - 1));
        const nextRetryAtISO =
          nextAttempts < rem.maxAttempts
            ? new Date(nowMs + backoffMs).toISOString()
            : undefined;
        this.reminderRepo.update(rem.id, {
          status: 'failed',
          attempts: nextAttempts,
          nextRetryAtISO,
          lastError: result.error || 'Delivery error',
          updatedAt: nowISO,
        });
        this.auditLog.log({
          actor: 'reminder_scheduler',
          action: 'reminder.failed',
          entityType: 'reminder',
          entityId: rem.id,
          summary: `Reminder ${rem.type} delivery failed (attempt ${nextAttempts}/${rem.maxAttempts})`,
          metadata: { error: result.error, nextRetryAtISO },
        });
      }
    }

    return { sent, failed, retried };
  }

  acknowledgeStillComing(appointmentId: string, stillComing: boolean): ScheduledReminder[] {
    const existing = this.reminderRepo
      .getByAppointment(appointmentId)
      .filter((r) => r.type === 'still_coming_2h');
    const nowISO = new Date().toISOString();
    const updated: ScheduledReminder[] = [];

    for (const rem of existing) {
      const next = this.reminderRepo.update(rem.id, {
        status: 'acknowledged',
        acknowledgedResponse: stillComing ? 'yes' : 'no',
        updatedAt: nowISO,
      });
      if (next) updated.push(next);
    }

    this.auditLog.log({
      actor: 'patient',
      action: 'reminder.still_coming_acknowledged',
      entityType: 'reminder',
      entityId: appointmentId,
      summary: `Patient responded "${stillComing ? 'Yes, still coming' : 'No, need to cancel'}" for ${appointmentId}`,
    });

    return updated;
  }

  getReminders(appointmentId?: string): ScheduledReminder[] {
    const list = appointmentId
      ? this.reminderRepo.getByAppointment(appointmentId)
      : this.reminderRepo.getAll();
    return list.sort((a, b) => a.scheduledForISO.localeCompare(b.scheduledForISO));
  }
}
