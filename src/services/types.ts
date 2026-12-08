export type DayOfWeekKey = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface Clinic {
  id: string;
  name: string;
  locality: string;
  address: string;
  metro: string;
  walkMinutes: number;
  pincode: string;
  hours: string;
  phone: string;
  facilities: string[];
  lat?: number;
  lng?: number;
  isDemo?: boolean;
}

export interface WeeklySessionWindow {
  startTime: string; // HH:mm 24h
  endTime: string; // HH:mm 24h
  session: 'morning' | 'afternoon' | 'evening';
}

export interface WeeklyBreakWindow {
  id: string;
  dayKey: DayOfWeekKey | 'all';
  startTime: string; // HH:mm 24h
  endTime: string; // HH:mm 24h
  label?: string;
}

export interface WeeklyScheduleTemplate {
  slotDurationMin: number;
  days: Record<DayOfWeekKey, WeeklySessionWindow[]>;
  breaks?: WeeklyBreakWindow[];
  extraSessionsByDate?: Record<string, WeeklySessionWindow[]>;
}

export interface DoctorReviewSubRatings {
  listening: number;
  clarity: number;
  punctuality: number;
  clinic: number;
}

export type DoctorPublicationStatus =
  | 'draft'
  | 'verification_pending'
  | 'published'
  | 'hidden';

export interface DoctorRegistrationDetails {
  councilName?: string;
  registrationNumber?: string;
  dateChecked?: string; // YYYY-MM-DD
  signedConsentFileName?: string;
  consentRecordId?: string;
  reviewedOnDate?: string; // YYYY-MM-DD or human date
}

export interface DoctorVerificationChecklist {
  councilAndRegEntered: boolean;
  registrationDateChecked: boolean;
  identityChecked: boolean;
  signedConsentAttached: boolean;
  photoConsentRecorded: boolean;
  profileReviewedChecked: boolean;
}

export interface DoctorEducationPracticeItem {
  title: string;
  institution: string;
  years?: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  specialty: string;
  clinicalSpecialty: string;
  degrees: string;
  degreesShort?: string;
  expertise?: string[];
  memberships?: string[];
  experienceYears: number;
  languages: string[];
  fee: number;
  followUpWindowDays: number;
  registrationVerified: boolean;
  publicationStatus?: DoctorPublicationStatus;
  ratingAverage?: number;
  reviewCount: number;
  reviewSubRatings?: DoctorReviewSubRatings;
  clinicId: string;
  clinicName: string;
  locality: string;
  address: string;
  metro: string;
  pincode: string;
  timings: string;
  gender: 'Male' | 'Female';
  bio: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  photoDataUrl?: string;
  photoConsentId?: string;
  conditionsSeen?: string[];
  educationAndPractice?: DoctorEducationPracticeItem[];
  paymentOptions?: {
    online: boolean;
    payAtClinic: boolean;
  };
  registrationDetails?: DoctorRegistrationDetails;
  verificationChecklist?: DoctorVerificationChecklist;
  slotBannerId: string;
  bookedTodayPreset?: boolean;
  isDemo?: boolean;
  weeklySchedule: WeeklyScheduleTemplate;
  leaveDates: string[]; // YYYY-MM-DD
}

export type SlotStatus = 'available' | 'held' | 'booked' | 'blocked';

export interface DoctorSlot {
  id: string;
  doctorId: string;
  clinicId: string;
  dateISO: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  displayTime: string; // e.g., 10:00 AM
  session: 'morning' | 'afternoon' | 'evening';
  status: SlotStatus;
  heldBy?: string;
  holdExpiresAt?: string; // ISO
  appointmentId?: string;
  updatedAt: string; // ISO
}

/**
 * Appointment & payment lifecycle states aligned with consultation booking flow.
 */
export type AppointmentState =
  | 'draft'
  | 'slot_held'
  | 'pending_payment'
  | 'confirmed'
  | 'checked_in'
  | 'in_consultation'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'rescheduled';

export type AppointmentPaymentState =
  | 'unpaid'
  | 'pending'
  | 'authorized'
  | 'paid'
  | 'pay_at_clinic'
  | 'failed'
  | 'refund_pending'
  | 'refunded'
  | 'partially_refunded';

export type PaymentMode = 'online' | 'pay_at_clinic';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'cash' | 'pay_at_clinic';

export interface SharedReportRef {
  id: string;
  title: string;
  date: string;
}

export interface AdvisedTestRef {
  id: string;
  name: string;
  price: number;
  reportHours?: number;
  fasting?: string;
}

export interface AppointmentRecord {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  clinicId?: string;
  clinic: string;
  address: string;
  slotId?: string;
  slot: string;
  dateISO?: string;
  scheduledAtISO?: string;
  patientName: string;
  memberId?: string;
  fee: number;
  walletApplied?: number;
  payableAmount?: number;
  date: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  lifecycleState: AppointmentState;
  paymentState: AppointmentPaymentState;
  paymentMode: PaymentMode;
  paymentMethod?: PaymentMethod;
  paymentId?: string;
  checkInToken?: string;
  briefId?: string;
  visitSummaryId?: string;
  stillComingConfirmed?: boolean;
  stillComingPromptSentAtISO?: string;
  clinicDelayMinutes?: number;
  ratedReviewId?: string;
  cancellationReason?: string;
  cancelledAtISO?: string;
  notes?: string;
  testsAdvised?: AdvisedTestRef[];
  sharedReports?: SharedReportRef[];
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface ReviewRecord {
  id: string;
  targetId?: string;
  targetType?: 'package' | 'test' | 'doctor';
  targetName?: string;
  appointmentId?: string;
  rating: number;
  text: string;
  customerName: string;
  createdAt: string;
  verified: boolean;
  wouldRecommend?: boolean;
  isPilotTestimonial?: boolean;
  tags?: string[];
  srotasReply?: string;
  doctorReply?: string;
  subRatings?: DoctorReviewSubRatings;
  reported?: boolean;
  reportReason?: string;
  hidden?: boolean;
  hiddenReason?: string;
  moderatedAtISO?: string;
  moderatedBy?: string;
}

export interface PreVisitBrief {
  id: string;
  appointmentId: string;
  doctorId: string;
  memberId: string;
  patientName: string;
  chiefComplaint: string;
  symptoms: string[];
  durationText?: string;
  medications: string[];
  allergies: string[];
  sharedRecordIds: string[];
  notesForDoctor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrescribedMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface VisitSummary {
  id: string;
  appointmentId: string;
  doctorId: string;
  doctorName: string;
  clinicName: string;
  patientName: string;
  visitDateISO: string;
  clinicalNotes: string;
  diagnosisSummary?: string;
  prescriptionFileName?: string;
  prescriptionDate?: string;
  advisedTests: AdvisedTestRef[];
  prescribedMedications: PrescribedMedication[];
  followUpInDays?: number;
  followUpNotes?: string;
  sharedRecordIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ConsentRecord {
  id: string;
  member: string;
  source: string;
  scope: string;
  granted: boolean;
  time: string;
  version: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entityType:
    | 'doctor'
    | 'clinic'
    | 'slot'
    | 'appointment'
    | 'lab_order'
    | 'payment'
    | 'reminder'
    | 'consent'
    | 'brief'
    | 'visit_summary'
    | 'review'
    | 'chat_session'
    | 'journey'
    | 'content'
    | 'settings'
    | 'system';
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  attachments?: Array<{ type: 'report' | 'prescription' | 'test'; id: string; label: string }>;
}

export interface ChatSession {
  id: string;
  memberId: string;
  patientName: string;
  title: string;
  topic?: string;
  messages: ChatMessage[];
  linkedRecordIds: string[];
  linkedDoctorIds: string[];
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface JourneyItemSummary {
  id: string;
  kind: 'lab_order' | 'doctor_appointment' | 'prescription';
  title: string;
  patientName: string;
  statusLabel: string;
  state: string;
  updatedAt: string;
}

export interface JourneyState {
  id: string;
  activeOrderIds: string[];
  activeAppointmentIds: string[];
  activePrescriptionIds: string[];
  items: JourneyItemSummary[];
  lastUpdatedAt: string;
}

export interface ContentEntry {
  id: string;
  kind: 'video' | 'article' | 'faq' | 'campaign';
  titleEn: string;
  titleHi: string;
  bodyEn?: string;
  bodyHi?: string;
  topic?: string;
  duration?: string;
  readTimeEn?: string;
  readTimeHi?: string;
  category?: string;
  contexts?: string[];
  tags?: string[];
  isDemo?: boolean;
}

export type PaymentStatus =
  | 'created'
  | 'pending'
  | 'succeeded'
  | 'failed'
  | 'refund_pending'
  | 'refunded'
  | 'partially_refunded';

export interface PaymentRefundRecord {
  id: string;
  idempotencyKey: string;
  amount: number;
  reason?: string;
  status: 'succeeded' | 'failed';
  payoutStatus?: 'pending' | 'processed';
  processedAt?: string;
  processedBy?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  idempotencyKey: string;
  referenceType: 'lab_order' | 'doctor_appointment';
  referenceId: string;
  amount: number;
  currency: 'INR';
  method: PaymentMethod;
  status: PaymentStatus;
  gatewayMode: 'test';
  gatewayTransactionId: string;
  refundedAmount: number;
  refunds: PaymentRefundRecord[];
  failureCode?: string;
  failureReason?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export type ReminderType = '24h' | '2h' | 'leave_now' | 'still_coming_2h';
export type ReminderChannel = 'in_app' | 'sms' | 'whatsapp';
export type ReminderStatus =
  | 'scheduled'
  | 'sending'
  | 'sent'
  | 'failed'
  | 'cancelled'
  | 'acknowledged';

export interface ScheduledReminder {
  id: string;
  appointmentId: string;
  doctorId: string;
  patientName: string;
  type: ReminderType;
  channel: ReminderChannel;
  scheduledForISO: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  status: ReminderStatus;
  attempts: number;
  maxAttempts: number;
  nextRetryAtISO?: string;
  lastError?: string;
  sentAtISO?: string;
  acknowledgedResponse?: 'yes' | 'no';
  createdAt: string;
  updatedAt: string;
}

export interface PersistedNotification {
  id: string;
  type: 'rx_tests_found' | 'report_ready' | 'order_update' | 'reminder' | 'advisory' | 'offer' | 'blog';
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  timeEn: string;
  timeHi: string;
  createdAtISO?: string;
  rxId?: string;
  recordId?: string;
  orderId?: string;
  appointmentId?: string;
  doctorId?: string;
  reminderId?: string;
  reminderType?: ReminderType;
  actionType?:
    | 'still_coming_prompt'
    | 'discuss_report'
    | 'priority_rebook'
    | 'clinic_delay'
    | 'clinic_cancelled'
    | 'visit_completed';
  read?: boolean;
}

export interface AdminSettings {
  id: string;
  bookingWindowDays: number;
  freeRescheduleCancelCutoffHours: number;
  doctorBookingFee: number;
  freeCollectionThreshold: number;
  noShowCutoffMinutes: number;
  helplineNumber: string;
  hideFictionalDoctors: boolean;
  adminPin: string;
  updatedAt: string;
}

export interface PersistedOrderRecord {
  id: string;
  type: string;
  collectionMode?: 'home' | 'lab';
  collectionFee?: number;
  subtotal?: number;
  total?: number;
  selectedCentre?: string;
  centreAddress?: string;
  centreHours?: string;
  centrePhone?: string;
  address?: string;
  labName?: string;
  otp?: string;
  date?: string;
  arrivalWindow?: string;
  reportExpectedTime?: string;
  reportId?: string;
  prescriptionId?: string;
  exception?: 'none' | 'delay' | 'fresh_sample' | 'cancelled';
  delayWindow?: string;
  freshSampleReason?: string;
  createdAt?: number;
  stepTimes?: {
    booked?: string;
    assigned?: string;
    collected?: string;
    at_lab?: string;
    testing?: string;
    ready?: string;
  };
  patient: string;
  items: string[];
  slot: string;
  status: string;
  timeline: string[];
  collector?: {
    name: string;
    phone: string;
  };
  paymentId?: string;
  paymentState?: AppointmentPaymentState;
  paymentMethod?: PaymentMethod;
  updatedAt?: string;
}
