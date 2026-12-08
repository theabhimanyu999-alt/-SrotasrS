export * from './types';
export * from './storage/StorageAdapter';
export * from './repository/BaseRepository';
export * from './repository/Repositories';
export * from './AuditLogService';
export * from './ConsentService';
export * from './SlotEngine';
export * from './PaymentProvider';
export * from './ReminderScheduler';
export * from './BookingService';
export * from './AdminService';

import { IStorageAdapter, defaultStorageAdapter } from './storage/StorageAdapter';
import { RepositoryRegistry, createRepositories } from './repository/Repositories';
import { AuditLogService, IAuditLogService } from './AuditLogService';
import { ConsentService, IConsentService } from './ConsentService';
import { ISlotEngine, SlotEngine } from './SlotEngine';
import { IPaymentProvider, TestModePaymentProvider } from './PaymentProvider';
import { IReminderScheduler, ReminderScheduler } from './ReminderScheduler';
import { BookingService, IBookingService } from './BookingService';
import { AdminService } from './AdminService';

export interface SrotasServiceContainer {
  storage: IStorageAdapter;
  repositories: RepositoryRegistry;
  auditLog: IAuditLogService;
  consent: IConsentService;
  slotEngine: ISlotEngine;
  paymentProvider: IPaymentProvider;
  reminderScheduler: IReminderScheduler;
  booking: IBookingService;
  admin: AdminService;
}

export function createSrotasServices(
  storage: IStorageAdapter = defaultStorageAdapter
): SrotasServiceContainer {
  const repositories = createRepositories(storage);
  const auditLog = new AuditLogService(repositories.auditLogs);
  const consent = new ConsentService(repositories.consents, auditLog);
  const slotEngine = new SlotEngine(
    repositories.doctors,
    repositories.slots,
    auditLog,
    repositories.adminSettings
  );
  const paymentProvider = new TestModePaymentProvider(repositories.payments, auditLog);
  const reminderScheduler = new ReminderScheduler(
    repositories.reminders,
    repositories.notifications,
    auditLog
  );
  const booking = new BookingService({
    repos: repositories,
    slotEngine,
    paymentProvider,
    reminderScheduler,
    consentService: consent,
    auditLog,
  });
  const admin = new AdminService({
    repos: repositories,
    slotEngine,
    consentService: consent,
    auditLog,
    booking,
  });

  // Ensure 14-day slots exist for all seeded doctors on boot / schema refresh
  if (repositories.slots.count() === 0) {
    slotEngine.generateAllSlots();
  }

  // Reserve slots belonging to seeded upcoming appointments
  for (const appt of repositories.appointments.getAll()) {
    if (
      appt.slotId &&
      (appt.lifecycleState === 'confirmed' ||
        appt.lifecycleState === 'checked_in' ||
        appt.lifecycleState === 'in_consultation')
    ) {
      const slot = repositories.slots.getById(appt.slotId);
      if (slot && slot.status === 'available') {
        repositories.slots.update(slot.id, {
          status: 'booked',
          appointmentId: appt.id,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  }

  return {
    storage,
    repositories,
    auditLog,
    consent,
    slotEngine,
    paymentProvider,
    reminderScheduler,
    booking,
    admin,
  };
}

export const srotasServices: SrotasServiceContainer = createSrotasServices(defaultStorageAdapter);
export const repositories = srotasServices.repositories;
