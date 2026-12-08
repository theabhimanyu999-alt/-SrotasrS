import { IStorageAdapter, defaultStorageAdapter } from '../storage/StorageAdapter';
import {
  AdminSettings,
  AppointmentRecord,
  AuditLogEntry,
  ChatSession,
  Clinic,
  ConsentRecord,
  ContentEntry,
  DoctorProfile,
  DoctorSlot,
  JourneyItemSummary,
  JourneyState,
  PaymentRecord,
  PersistedNotification,
  PersistedOrderRecord,
  PreVisitBrief,
  ReviewRecord,
  ScheduledReminder,
  VisitSummary,
} from '../types';
import {
  IRepository,
  ISingletonRepository,
  LocalStorageRepository,
  LocalStorageSingletonRepository,
} from './BaseRepository';
import {
  SOUTH_DELHI_CLINICS_SEED,
  buildContentSeed,
  buildDoctorReviewsSeed,
  buildDoctorsSeed,
  buildInitialAppointmentsSeed,
  buildInitialBriefsSeed,
  buildInitialNotificationsSeed,
  buildInitialPaymentsSeed,
  buildInitialVisitSummariesSeed,
} from '../seed/doctorsAndClinicsSeed';

export interface IDoctorRepository extends IRepository<DoctorProfile> {
  getByClinic(clinicId: string): DoctorProfile[];
  getBySpecialty(specialty: string): DoctorProfile[];
  search(query: string): DoctorProfile[];
}

export interface IClinicRepository extends IRepository<Clinic> {
  getByLocality(locality: string): Clinic[];
  getByPincode(pincode: string): Clinic[];
}

export interface ISlotRepository extends IRepository<DoctorSlot> {
  getByDoctor(doctorId: string): DoctorSlot[];
  getByDoctorAndDate(doctorId: string, dateISO: string): DoctorSlot[];
  replaceForDoctor(doctorId: string, slots: DoctorSlot[]): DoctorSlot[];
}

export interface IAppointmentRepository extends IRepository<AppointmentRecord> {
  getByPatient(patientName: string): AppointmentRecord[];
  getByDoctor(doctorId: string): AppointmentRecord[];
  getByState(state: AppointmentRecord['lifecycleState']): AppointmentRecord[];
}

export interface IReviewRepository extends IRepository<ReviewRecord> {
  getByTarget(targetId: string, targetType?: ReviewRecord['targetType']): ReviewRecord[];
  getVerified(): ReviewRecord[];
}

export interface IBriefRepository extends IRepository<PreVisitBrief> {
  getByAppointment(appointmentId: string): PreVisitBrief | undefined;
  getByMember(memberIdOrName: string): PreVisitBrief[];
}

export interface IVisitSummaryRepository extends IRepository<VisitSummary> {
  getByAppointment(appointmentId: string): VisitSummary | undefined;
  getByPatient(patientName: string): VisitSummary[];
}

export interface IConsentRepository extends IRepository<ConsentRecord> {
  getByMember(member: string): ConsentRecord[];
  getByMemberAndScope(member: string, scope: string): ConsentRecord[];
}

export interface IChatSessionRepository extends IRepository<ChatSession> {
  getByMember(memberId: string): ChatSession[];
  getActive(memberId?: string): ChatSession[];
}

export interface IJourneyStateRepository extends ISingletonRepository<JourneyState> {
  upsertItem(item: JourneyItemSummary): JourneyState;
  removeItem(id: string): JourneyState;
}

export interface IContentRepository extends IRepository<ContentEntry> {
  getByKind(kind: ContentEntry['kind']): ContentEntry[];
  getByTopic(topic: string): ContentEntry[];
  getFaqsByContext(context: string, limit?: number): ContentEntry[];
}

export interface IOrderRepository extends IRepository<PersistedOrderRecord> {
  getByPatient(patientName: string): PersistedOrderRecord[];
}

export interface IPaymentRepository extends IRepository<PaymentRecord> {
  getByIdempotencyKey(key: string): PaymentRecord | undefined;
  getByReference(
    referenceType: PaymentRecord['referenceType'],
    referenceId: string
  ): PaymentRecord[];
}

export interface IReminderRepository extends IRepository<ScheduledReminder> {
  getByAppointment(appointmentId: string): ScheduledReminder[];
  getDue(nowISO: string): ScheduledReminder[];
}

export interface IAuditLogRepository extends IRepository<AuditLogEntry> {
  getByEntity(entityType: AuditLogEntry['entityType'], entityId?: string): AuditLogEntry[];
}

export interface INotificationRepository extends IRepository<PersistedNotification> {
  getUnreadCount(): number;
  markRead(id: string): PersistedNotification | undefined;
  markAllRead(): void;
}

export interface IAdminSettingsRepository extends ISingletonRepository<AdminSettings> {}

export interface RepositoryRegistry {
  doctors: IDoctorRepository;
  clinics: IClinicRepository;
  slots: ISlotRepository;
  appointments: IAppointmentRepository;
  reviews: IReviewRepository;
  briefs: IBriefRepository;
  visitSummaries: IVisitSummaryRepository;
  consents: IConsentRepository;
  chatSessions: IChatSessionRepository;
  journeyState: IJourneyStateRepository;
  content: IContentRepository;
  orders: IOrderRepository;
  payments: IPaymentRepository;
  reminders: IReminderRepository;
  auditLogs: IAuditLogRepository;
  notifications: INotificationRepository;
  adminSettings: IAdminSettingsRepository;
}

class DoctorRepository extends LocalStorageRepository<DoctorProfile> implements IDoctorRepository {
  getByClinic(clinicId: string): DoctorProfile[] {
    return this.find((d) => d.clinicId === clinicId);
  }

  getBySpecialty(specialty: string): DoctorProfile[] {
    const norm = specialty.trim().toLowerCase();
    return this.find((d) => d.specialty.toLowerCase() === norm);
  }

  search(query: string): DoctorProfile[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.getAll();
    return this.find(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.clinicName.toLowerCase().includes(q) ||
        d.metro.toLowerCase().includes(q)
    );
  }
}

class ClinicRepository extends LocalStorageRepository<Clinic> implements IClinicRepository {
  getByLocality(locality: string): Clinic[] {
    const norm = locality.trim().toLowerCase();
    return this.find((c) => c.locality.toLowerCase().includes(norm));
  }

  getByPincode(pincode: string): Clinic[] {
    return this.find((c) => c.pincode === pincode.trim());
  }
}

class SlotRepository extends LocalStorageRepository<DoctorSlot> implements ISlotRepository {
  getByDoctor(doctorId: string): DoctorSlot[] {
    return this.find((s) => s.doctorId === doctorId);
  }

  getByDoctorAndDate(doctorId: string, dateISO: string): DoctorSlot[] {
    return this.find((s) => s.doctorId === doctorId && s.dateISO === dateISO);
  }

  replaceForDoctor(doctorId: string, slots: DoctorSlot[]): DoctorSlot[] {
    const others = this.find((s) => s.doctorId !== doctorId);
    this.replaceAll([...others, ...slots]);
    return slots;
  }
}

class AppointmentRepository
  extends LocalStorageRepository<AppointmentRecord>
  implements IAppointmentRepository
{
  getByPatient(patientName: string): AppointmentRecord[] {
    const norm = patientName.trim().toLowerCase();
    return this.find((a) => a.patientName.toLowerCase() === norm);
  }

  getByDoctor(doctorId: string): AppointmentRecord[] {
    return this.find((a) => a.doctorId === doctorId);
  }

  getByState(state: AppointmentRecord['lifecycleState']): AppointmentRecord[] {
    return this.find((a) => a.lifecycleState === state);
  }
}

class ReviewRepository extends LocalStorageRepository<ReviewRecord> implements IReviewRepository {
  getByTarget(targetId: string, targetType?: ReviewRecord['targetType']): ReviewRecord[] {
    return this.find(
      (r) =>
        r.targetId === targetId &&
        (!targetType || !r.targetType || r.targetType === targetType)
    );
  }

  getVerified(): ReviewRecord[] {
    return this.find((r) => Boolean(r.verified));
  }
}

class BriefRepository extends LocalStorageRepository<PreVisitBrief> implements IBriefRepository {
  getByAppointment(appointmentId: string): PreVisitBrief | undefined {
    return this.find((b) => b.appointmentId === appointmentId)[0];
  }

  getByMember(memberIdOrName: string): PreVisitBrief[] {
    const norm = memberIdOrName.trim().toLowerCase();
    return this.find(
      (b) => b.memberId.toLowerCase() === norm || b.patientName.toLowerCase() === norm
    );
  }
}

class VisitSummaryRepository
  extends LocalStorageRepository<VisitSummary>
  implements IVisitSummaryRepository
{
  getByAppointment(appointmentId: string): VisitSummary | undefined {
    return this.find((v) => v.appointmentId === appointmentId)[0];
  }

  getByPatient(patientName: string): VisitSummary[] {
    const norm = patientName.trim().toLowerCase();
    return this.find((v) => v.patientName.toLowerCase() === norm);
  }
}

class ConsentRepository extends LocalStorageRepository<ConsentRecord> implements IConsentRepository {
  getByMember(member: string): ConsentRecord[] {
    const norm = member.trim().toLowerCase();
    return this.find((c) => c.member.toLowerCase() === norm).sort((a, b) =>
      b.time.localeCompare(a.time)
    );
  }

  getByMemberAndScope(member: string, scope: string): ConsentRecord[] {
    const normMember = member.trim().toLowerCase();
    const normScope = scope.trim().toLowerCase();
    return this.find(
      (c) => c.member.toLowerCase() === normMember && c.scope.toLowerCase() === normScope
    ).sort((a, b) => b.time.localeCompare(a.time));
  }
}

class ChatSessionRepository
  extends LocalStorageRepository<ChatSession>
  implements IChatSessionRepository
{
  getByMember(memberId: string): ChatSession[] {
    return this.find((s) => s.memberId === memberId).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
  }

  getActive(memberId?: string): ChatSession[] {
    return this.find(
      (s) => s.status === 'active' && (!memberId || s.memberId === memberId)
    ).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}

class JourneyStateRepository
  extends LocalStorageSingletonRepository<JourneyState>
  implements IJourneyStateRepository
{
  upsertItem(item: JourneyItemSummary): JourneyState {
    const current = this.get();
    const existingIdx = current.items.findIndex((i) => i.id === item.id);
    const nextItems = [...current.items];
    if (existingIdx >= 0) {
      nextItems[existingIdx] = item;
    } else {
      nextItems.unshift(item);
    }

    const activeOrderIds = nextItems
      .filter((i) => i.kind === 'lab_order' && i.state !== 'cancelled' && i.state !== 'completed')
      .map((i) => i.id);
    const activeAppointmentIds = nextItems
      .filter(
        (i) =>
          i.kind === 'doctor_appointment' &&
          i.state !== 'cancelled' &&
          i.state !== 'completed' &&
          i.state !== 'no_show'
      )
      .map((i) => i.id);
    const activePrescriptionIds = nextItems
      .filter((i) => i.kind === 'prescription' && i.state !== 'Closed' && i.state !== 'Booked')
      .map((i) => i.id);

    return this.save({
      ...current,
      items: nextItems,
      activeOrderIds,
      activeAppointmentIds,
      activePrescriptionIds,
      lastUpdatedAt: new Date().toISOString(),
    });
  }

  removeItem(id: string): JourneyState {
    const current = this.get();
    const nextItems = current.items.filter((i) => i.id !== id);
    return this.save({
      ...current,
      items: nextItems,
      activeOrderIds: current.activeOrderIds.filter((oid) => oid !== id),
      activeAppointmentIds: current.activeAppointmentIds.filter((aid) => aid !== id),
      activePrescriptionIds: current.activePrescriptionIds.filter((pid) => pid !== id),
      lastUpdatedAt: new Date().toISOString(),
    });
  }
}

class ContentRepository extends LocalStorageRepository<ContentEntry> implements IContentRepository {
  getByKind(kind: ContentEntry['kind']): ContentEntry[] {
    return this.find((c) => c.kind === kind);
  }

  getByTopic(topic: string): ContentEntry[] {
    const norm = topic.trim().toLowerCase();
    return this.find((c) => (c.topic || '').toLowerCase() === norm);
  }

  getFaqsByContext(context: string, limit: number = 4): ContentEntry[] {
    const matches = this.find(
      (c) => c.kind === 'faq' && Array.isArray(c.contexts) && c.contexts.includes(context)
    );
    return matches.slice(0, limit);
  }
}

class OrderRepository
  extends LocalStorageRepository<PersistedOrderRecord>
  implements IOrderRepository
{
  getByPatient(patientName: string): PersistedOrderRecord[] {
    const norm = patientName.trim().toLowerCase();
    return this.find((o) => o.patient.toLowerCase() === norm);
  }
}

class PaymentRepository extends LocalStorageRepository<PaymentRecord> implements IPaymentRepository {
  getByIdempotencyKey(key: string): PaymentRecord | undefined {
    return this.find((p) => p.idempotencyKey === key)[0];
  }

  getByReference(
    referenceType: PaymentRecord['referenceType'],
    referenceId: string
  ): PaymentRecord[] {
    return this.find(
      (p) => p.referenceType === referenceType && p.referenceId === referenceId
    );
  }
}

class ReminderRepository
  extends LocalStorageRepository<ScheduledReminder>
  implements IReminderRepository
{
  getByAppointment(appointmentId: string): ScheduledReminder[] {
    return this.find((r) => r.appointmentId === appointmentId);
  }

  getDue(nowISO: string): ScheduledReminder[] {
    const nowMs = Date.parse(nowISO);
    return this.find((r) => {
      if (r.status === 'scheduled') {
        return Date.parse(r.scheduledForISO) <= nowMs;
      }
      if (r.status === 'failed' && r.attempts < r.maxAttempts) {
        if (!r.nextRetryAtISO) return true;
        return Date.parse(r.nextRetryAtISO) <= nowMs;
      }
      return false;
    });
  }
}

class AuditLogRepository extends LocalStorageRepository<AuditLogEntry> implements IAuditLogRepository {
  getByEntity(entityType: AuditLogEntry['entityType'], entityId?: string): AuditLogEntry[] {
    return this.find(
      (entry) =>
        entry.entityType === entityType && (entityId === undefined || entry.entityId === entityId)
    );
  }
}

class NotificationRepository
  extends LocalStorageRepository<PersistedNotification>
  implements INotificationRepository
{
  getUnreadCount(): number {
    return this.find((n) => !n.read).length;
  }

  markRead(id: string): PersistedNotification | undefined {
    return this.update(id, { read: true });
  }

  markAllRead(): void {
    const all = this.getAll().map((n) => ({ ...n, read: true }));
    this.replaceAll(all);
  }
}

class AdminSettingsRepository
  extends LocalStorageSingletonRepository<AdminSettings>
  implements IAdminSettingsRepository {}

export function buildDefaultAdminSettings(): AdminSettings {
  return {
    id: 'default',
    bookingWindowDays: 14,
    freeRescheduleCancelCutoffHours: 2,
    doctorBookingFee: 0,
    freeCollectionThreshold: 699,
    noShowCutoffMinutes: 30,
    helplineNumber: '14416',
    hideFictionalDoctors: false,
    adminPin: '2468',
    updatedAt: new Date().toISOString(),
  };
}

export function createRepositories(
  storage: IStorageAdapter = defaultStorageAdapter
): RepositoryRegistry {
  return {
    doctors: new DoctorRepository(storage, 'doctors', buildDoctorsSeed, 5),
    clinics: new ClinicRepository(storage, 'clinics', () => SOUTH_DELHI_CLINICS_SEED, 4),
    slots: new SlotRepository(storage, 'slots', () => [], 2),
    appointments: new AppointmentRepository(
      storage,
      'appointments',
      buildInitialAppointmentsSeed,
      2
    ),
    reviews: new ReviewRepository(storage, 'reviews', buildDoctorReviewsSeed, 4),
    briefs: new BriefRepository(storage, 'briefs', buildInitialBriefsSeed, 2),
    visitSummaries: new VisitSummaryRepository(
      storage,
      'visit_summaries',
      buildInitialVisitSummariesSeed,
      2
    ),
    consents: new ConsentRepository(storage, 'consents', () => [], 1),
    chatSessions: new ChatSessionRepository(storage, 'chat_sessions', () => [], 1),
    journeyState: new JourneyStateRepository(storage, 'journey_state', () => ({
      id: 'default',
      activeOrderIds: [],
      activeAppointmentIds: [],
      activePrescriptionIds: [],
      items: [],
      lastUpdatedAt: new Date().toISOString(),
    })),
    content: new ContentRepository(storage, 'content', buildContentSeed, 1),
    orders: new OrderRepository(storage, 'orders', () => [], 1),
    payments: new PaymentRepository(storage, 'payments', buildInitialPaymentsSeed, 2),
    reminders: new ReminderRepository(storage, 'reminders', () => [], 1),
    auditLogs: new AuditLogRepository(storage, 'audit_logs', () => [], 1),
    notifications: new NotificationRepository(
      storage,
      'notifications',
      buildInitialNotificationsSeed,
      2
    ),
    adminSettings: new AdminSettingsRepository(
      storage,
      'admin_settings',
      buildDefaultAdminSettings
    ),
  };
}

export const defaultRepositories: RepositoryRegistry = createRepositories(defaultStorageAdapter);
