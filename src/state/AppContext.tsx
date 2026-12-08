import React, { createContext, useContext, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import dataService, { DemoUser, FamilyMember, DemoOrder, VerifiedReviewItem } from '../data/dataService';
import { brand } from '../config/brand';
import type { RxTrackingStage } from '../utils/prescriptionHelper';
import en from '../i18n/en';
import hi from '../i18n/hi';
import { getRecordById, RecordItem } from '../data/recordsData';
import {
  BlueprintPageId,
  NavTab,
  buildPathForPage,
  getRouteMeta,
  resolveUrlToBlueprint,
} from '../navigation/routes';
import { SROTAS_CONFIG } from '../config/features';
import { formatUiDate, formatUiDateTime } from '../utils/formatters';
import {
  repositories,
  srotasServices,
  SrotasServiceContainer,
  AppointmentRecord,
  AppointmentState,
  AppointmentPaymentState,
  PaymentMode,
  PaymentMethod,
  PersistedOrderRecord,
  PersistedNotification,
  ReminderType,
} from '../services';
import {
  BodyRegionId,
  DoctorFilterState,
  DoctorReasonId,
  DoctorSortOption,
  DEFAULT_DOCTOR_FILTERS,
  OpenDoctorMatchOptions,
  registerDoctorMatchHandler,
} from '../data/doctorsDiscovery';

export type Language = 'en' | 'hi';
export type Theme = 'light' | 'dark' | 'system';
export type { NavTab, BlueprintPageId };

export type AboutSubpageId =
  | 'story'
  | 'whatWeDo'
  | 'promise'
  | 'partnerStandards'
  | 'medicalReview'
  | 'privacyPromise'
  | 'partnerWithUs'
  | 'contact'
  | 'legal';

export type LegalDocType = 'terms' | 'privacy' | 'refund' | 'disclaimer';

export type ProfileSubpageId =
  | 'help'
  | 'family'
  | 'addresses'
  | 'orders'
  | 'appointments'
  | 'prescriptions'
  | 'notifications'
  | 'faqs'
  | 'followUs';

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  addressLine: string;
  locality: string;
  pincode: string;
  isDefault?: boolean;
}

export interface NotificationPreferences {
  bookingUpdates: boolean;
  reportAlerts: boolean;
  reminders: boolean;
  whatsAppUpdates: boolean;
  offers: boolean;
}

export interface CouponDefinition {
  code: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  discountPct?: number;
  maxDiscount?: number;
  flatDiscount?: number;
  minOrder: number;
}

export interface BookingDraft {
  selectedDateIndex: number;
  selectedDateLabel: string;
  selectedSlot: string;
  selectedAddressId: string;
  selectedCentreId: string;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet';
  memberCount: 1 | 2 | 4;
  selectedMemberNames: string[];
  lastConfirmedOrderId?: string;
}

export type NavScreen =
  | { type: 'testDetail'; id: string }
  | { type: 'packageDetail'; id: string; initialSection?: 'includes' }
  | { type: 'tileLanding'; tileId: 'blood' | 'specialized' | 'fullbody' | 'scans' }
  | { type: 'allergyLanding' }
  | { type: 'allConcerns'; initialTab?: 'concerns' | 'lifestyle' | 'organs' }
  | { type: 'allTests'; tileId?: 'blood' | 'specialized' }
  | { type: 'destination'; axis: string; slug: string }
  | { type: 'makeYourOwnPackage' }
  | { type: 'homeCollectionLanding' }
  | { type: 'campaignPage'; slug: string }
  | { type: 'verifiedReviewsPage'; itemId?: string; itemType?: 'package' | 'test'; itemName?: string }
  | { type: 'doctorProfile'; id: string; autoScrollToBooking?: boolean }
  | { type: 'comparePackages'; packageIds?: string[] }
  | { type: 'assetCheck' }
  | { type: 'aboutBrand' }
  | { type: 'aboutSubpage'; subpage: AboutSubpageId; legalDoc?: LegalDocType }
  | { type: 'profileSubpage'; page: ProfileSubpageId }
  | { type: 'recordDetail'; recordId: string }
  | { type: 'doctorVisitDetail'; appointmentId: string }
  | { type: 'recordLabReport'; recordId: string }
  | { type: 'recordTrends'; recordId: string; parameter?: string }
  | { type: 'recordResultDetail'; recordId: string; testName: string }
  | { type: 'prescriptionStatus'; recordId: string; focusSection?: 'tests' }
  | { type: 'orderDetail'; orderId: string }
  // Phase 0: Blueprint full-page routes (replacing pop-ups & retired tabs)
  | { type: 'bookingsPage' }
  | { type: 'healthRecordsPage' }
  | { type: 'reportsInvoicesPage'; initialTab?: 'reports' | 'invoices' }
  | { type: 'cartPage' }
  | { type: 'notificationsPage' }
  | { type: 'searchPage'; initialQuery?: string }
  | { type: 'filterPage' }
  | { type: 'sortPage'; segment?: 'tests' | 'packages' | 'doctors'; target?: 'care' | 'destination' }
  | { type: 'selectMembersPage'; packageId?: string }
  | { type: 'couponsPage' }
  | { type: 'reportTimesPage' }
  | { type: 'selectAddressPage' }
  | { type: 'addAddressPage'; addressId?: string }
  | { type: 'selectSlotPage' }
  | { type: 'reviewPayPage' }
  | { type: 'paymentProcessingPage'; amount: number }
  | { type: 'paymentFailedPage'; reason?: string }
  | { type: 'bookingConfirmedPage'; orderId: string }
  | { type: 'reschedulePage'; orderId: string }
  | { type: 'cancelBookingPage'; orderId: string }
  | { type: 'prescriptionFlow'; options?: OpenPrescriptionOptions | null }
  | { type: 'locationPage' }
  | { type: 'firstProfilePage' }
  | { type: 'languagePage' }
  | { type: 'walletPage' }
  | { type: 'settingsPage' }
  | { type: 'callbackPage'; initialTopic?: 'Booking' | 'Report' | 'Prescription' | 'Doctor' | 'Other' }
  | { type: 'systemPage'; pageId: 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6'; info?: string }
  | { type: 'doctorsHome' }
  | { type: 'doctorsSearch'; initialQuery?: string }
  | { type: 'doctorsSpecialities'; initialSegment?: 'specialities' | 'concerns' }
  | { type: 'doctorConcerns'; reasonId?: DoctorReasonId | 'all'; title?: string }
  | { type: 'doctorCheckups' }
  | {
      type: 'doctorMatch';
      initialMemberId?: string;
      initialReportId?: string;
      initialConcern?: string;
      initialRegion?: BodyRegionId;
    }
  | {
      type: 'doctorsList';
      initialSpecialty?: string;
      initialLocality?: string;
      initialConcern?: string;
    }
  | { type: 'doctorsFilters' }
  | { type: 'doctorsSort' }
  | { type: 'doctorsNotifyMe'; initialTopic?: 'more_clinics' | 'specialty' }
  | { type: 'doctorsEmergency'; mode?: 'emergency' | 'helpline' }
  | { type: 'doctorReportConsult'; initialReportId?: string }
  | { type: 'doctorClinic'; clinicId: string; doctorId?: string }
  | { type: 'doctorReviews'; doctorId: string }
  | { type: 'doctorBooking'; doctorId: string; step: 1 | 2 | 3 | 4; initialSlotId?: string; initialDateISO?: string }
  | { type: 'doctorBookingConfirmed'; appointmentId: string }
  | { type: 'doctorReceipt'; appointmentId: string }
  | { type: 'doctorVisits'; initialTab?: 'upcoming' | 'past' | 'cancelled' }
  | { type: 'myDoctors' }
  | { type: 'doctorReschedule'; appointmentId: string }
  | { type: 'doctorCancelVisit'; appointmentId: string }
  | { type: 'doctorRateVisit'; appointmentId: string }
  | { type: 'medicineReminders'; appointmentId?: string }
  | {
      type: 'adminPortal';
      section?: 'desk' | 'doctors' | 'wizard' | 'schedule' | 'golive' | 'reviews' | 'refunds' | 'settings';
      doctorId?: string;
    }
  | { type: 'blueprintPage'; pageId: BlueprintPageId; params?: Record<string, any> };

export interface CareFilterState {
  category: string;
  selectedCategories?: string[];
  forTarget: 'Everyone' | 'Women' | 'Men' | 'Kids' | 'Seniors';
  fasting: 'all' | 'fasting' | 'no_fasting';
  collectionMode: 'all' | 'home' | 'centre';
  priceRange: 'all' | 'under1000' | '1000to2500' | 'above2500';
  sameDay?: boolean;
  sampleType?: 'all' | 'blood' | 'urine' | 'stool';
  reportTime?: 'all' | 'same_day' | 'next_day';
}

export interface CareListState {
  activeSegment: 'tests' | 'packages' | 'doctors';
  searchQuery: string;
  selectedGoal: string;
  sortOption: string;
  destinationSortOption?: 'popular' | 'priceLowHigh' | 'priceHighLow' | 'reportFastest';
  filterState: CareFilterState;
  comparedPackageIds: string[];
  scrollY: number;
  selectedGroupId?: string;
  selectedCategoryId?: string;
  derivedSpecialties?: string[];
  selectedDoctorSpecialty?: string;
}

export type FlowContextType = 'report' | 'prescription' | 'order' | 'package' | 'cart' | 'homeCollection';

export interface CallbackTicket {
  id: string;
  mobile: string;
  name: string;
  city: string;
  pincode: string;
  topic: string;
  createdAt: string;
  status: 'open' | 'scheduled';
}

export interface FlowOrigin {
  tab: NavTab;
  navStack: NavScreen[];
  scrollY: number;
  careListState?: CareListState;
}

export interface FlowContext {
  type: FlowContextType;
  id: string;
  label: string;
  specialties?: string[];
  returnTo?: FlowOrigin;
}

export interface DoctorBookingDraft {
  doctorId: string;
  step: 1 | 2 | 3 | 4;
  memberName: string;
  slotId?: string;
  dateISO?: string;
  dateLabel?: string;
  slotLabel?: string;
  holdExpiresAt?: string;
  reasons: string[];
  note: string;
  durationKey?: 'today' | 'few_days' | 'week_plus' | 'ongoing';
  medications: string[];
  allergies: string[];
  questions: string[];
  sharedReportIds: string[];
  attachedPrescriptionId?: string;
  paymentMode: 'online' | 'pay_at_clinic';
  paymentMethod: 'upi' | 'card' | 'netbanking';
  useWallet: boolean;
  caregiverReminders?: boolean;
  specialtyAnswers?: Record<string, string>;
  attachedPhotoDataUrl?: string;
  attachedPhotoName?: string;
  photoConsentGranted?: boolean;
  couponCode?: string;
  couponDiscount?: number;
  firstVisitOfferApplied?: boolean;
  acceptedCancellationPolicy?: boolean;
  pendingAppointmentId?: string;
  lastConfirmedAppointmentId?: string;
  consultReportId?: string;
  updatedAt?: string;
}

export type NavigateTarget =
  | 'home'
  | 'sathi'
  | 'myHealth'
  | 'care'
  | 'tests'
  | 'packages'
  | 'doctors'
  | 'journeys'
  | 'records'
  | 'profile'
  | NavScreen['type']
  | 'cart'
  | 'notifications'
  | 'search'
  | 'uploadPrescription'
  | 'uploadReport'
  | 'reportStory';

export interface CartItem {
  id: string;
  type: 'test' | 'package';
  name: string;
  price: number;
  reportHours: number;
  fasting: string;
  patientName?: string;
  homeCollection?: boolean;
  mrp?: number;
  memberCount?: 1 | 2 | 4;
  memberLabel?: string;
  memberNames?: string[];
  customTestIds?: string[];
  customDiscountPct?: number;
}

export interface Appointment {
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
  lifecycleState?: AppointmentState;
  paymentState?: AppointmentPaymentState;
  paymentMode?: PaymentMode;
  paymentMethod?: PaymentMethod;
  paymentId?: string;
  checkInToken?: string;
  briefId?: string;
  visitSummaryId?: string;
  stillComingConfirmed?: boolean;
  clinicDelayMinutes?: number;
  ratedReviewId?: string;
  cancellationReason?: string;
  notes?: string;
  testsAdvised?: Array<{ id: string; name: string; price: number; reportHours?: number; fasting?: string }>;
  sharedReports?: Array<{ id: string; title: string; date: string }>;
}

export type PrescriptionStatus =
  | 'Received'
  | 'Reviewing'
  | 'Tests found'
  | 'Needs a clearer photo'
  | 'Booked'
  | 'Closed';

export interface PrescriptionThumbnail {
  id: string;
  name: string;
  source: 'camera' | 'gallery' | 'pdf';
  size: string;
  previewUrl?: string;
  mimeType?: string;
  clarity?: 'good' | 'blurry' | 'dark' | 'glare';
  documentMode?: boolean;
  rotationDeg?: number;
}

export interface PrescriptionMatchedItem {
  id: string;
  type: 'test' | 'package';
  writtenText?: string;
  confidence?: 'matched' | 'check_this';
}

export interface PrescriptionOfflineDraft {
  id: string;
  pages: PrescriptionThumbnail[];
  patientName: string;
  notes?: string;
  createdAt: string;
  status: 'queued' | 'ready';
}

export interface OpenPrescriptionOptions {
  patientName?: string;
  notes?: string;
  replaceRxId?: string;
  resumeRxId?: string;
  initialStep?: 'entry' | 'scanner' | 'tests' | 'advisor';
  clinicVisit?: {
    appointmentId?: string;
    doctorName: string;
    date: string;
    patientName?: string;
    tests: Array<{ id: string; name: string }>;
  };
}

export interface PrescriptionRequest {
  id: string;
  patientName: string;
  createdAt: string;
  createdTimestamp?: number;
  status: PrescriptionStatus;
  trackingStage?: RxTrackingStage;
  thumbnails: PrescriptionThumbnail[];
  notes?: string;
  matchedItems?: PrescriptionMatchedItem[];
  unavailableLines?: Array<{ writtenText: string; nearestTestId?: string }>;
  unmatchedLines?: string[];
  prescribedBy?: string;
  prescribedDate?: string;
  clarityReason?: string;
  clarityReasonHi?: string;
  linkedOrderId?: string;
  advisorRequested?: boolean;
  advisorEtaText?: string;
  consentAccepted?: boolean;
  partnerCallbackOrder?: boolean;
  smartSavingPkgId?: string;
  smartSavingAmount?: number;
  statusTimes?: {
    received?: string;
    reviewing?: string;
    testsFound?: string;
    testsConfirmed?: string;
    booked?: string;
    collected?: string;
    reportReady?: string;
  };
}

export interface AppNotification {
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

export interface UploadedRecord {
  id: string;
  title: string;
  date: string;
  patientName: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  source: string;
}

export const AVAILABLE_COUPONS: CouponDefinition[] = [
  {
    code: 'SROTAS15',
    titleEn: '15% off on health checkups',
    titleHi: 'हेल्थ चेकअप पर 15% छूट',
    descEn: 'Save 15% up to ₹350 on orders ₹999 and above.',
    descHi: '₹999 या अधिक के ऑर्डर पर ₹350 तक 15% की बचत।',
    discountPct: 15,
    maxDiscount: 350,
    minOrder: 999,
  },
  {
    code: 'CARE100',
    titleEn: 'Flat ₹100 off on lab tests',
    titleHi: 'लैब टेस्ट पर ₹100 की सीधी छूट',
    descEn: 'Valid on orders ₹599 and above.',
    descHi: '₹599 या अधिक के ऑर्डर पर मान्य।',
    flatDiscount: 100,
    minOrder: 599,
  },
  {
    code: 'FAMILY250',
    titleEn: 'Flat ₹250 off for families',
    titleHi: 'परिवार बुकिंग पर ₹250 की छूट',
    descEn: 'Valid on orders ₹1,999 and above.',
    descHi: '₹1,999 या अधिक के ऑर्डर पर मान्य।',
    flatDiscount: 250,
    minOrder: 1999,
  },
];

export interface AppContextType {
  // Localization & Theme
  language: Language;
  setLanguage: (lang: Language) => void;
  strings: typeof en;
  theme: Theme;
  setTheme: (t: Theme) => void;

  // Navigation Stack & Blueprint URL routing
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  navStack: NavScreen[];
  currentNavScreen: NavScreen | null;
  pushNav: (screen: NavScreen) => void;
  popNav: () => void;
  resetNav: () => void;
  goToPage: (pageId: BlueprintPageId, params?: Record<string, any>) => void;

  // S4 Navigation Contract & FlowContext
  flowContext: FlowContext | null;
  setFlowContext: (ctx: FlowContext | null) => void;
  clearFlowContext: () => void;
  returnFromFlow: () => void;
  navigate: (target: NavigateTarget, params?: Record<string, any>, context?: FlowContext) => void;
  getSpecialtiesFromReport: (recordId: string) => string[];
  getResolvedRecordById: (recordId: string) => RecordItem | undefined;
  doctorBookingDraft: DoctorBookingDraft | null;
  setDoctorBookingDraft: (draft: DoctorBookingDraft | null) => void;
  updateDoctorBookingDraft: (partial: Partial<DoctorBookingDraft>) => void;

  // Care list state persistence across navigation
  careListState: CareListState;
  updateCareListState: (partial: Partial<CareListState>) => void;

  // Doctors Discovery Filters & Sort (DR6/DR7/DR8)
  doctorFilterState: DoctorFilterState;
  updateDoctorFilterState: (partial: Partial<DoctorFilterState>) => void;
  resetDoctorFilterState: () => void;
  doctorSortOption: DoctorSortOption;
  setDoctorSortOption: (sort: DoctorSortOption) => void;

  // Package Compare
  comparedPackageIds: string[];
  toggleComparePackage: (id: string) => void;
  clearComparePackages: () => void;
  setComparePackages: (ids: string[]) => void;

  // User & Family
  user: DemoUser;
  activePatient: string;
  setActivePatient: (name: string) => void;
  familyMembers: FamilyMember[];
  addFamilyMember: (member: FamilyMember) => void;
  deleteFamilyMember: (name: string) => void;

  // Saved Addresses
  savedAddresses: SavedAddress[];
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  deleteSavedAddress: (id: string) => void;
  setDefaultSavedAddress: (id: string) => void;

  // Notification Preferences
  notificationPrefs: NotificationPreferences;
  updateNotificationPref: (key: keyof NotificationPreferences, value: boolean) => void;

  // Cart, Coupons, Booking Draft & Collection Policy
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartItem: (id: string, partial: Partial<CartItem>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartTotal: number;
  appliedCouponCode: string | null;
  setAppliedCouponCode: (code: string | null) => void;
  couponDiscount: number;
  useWalletInCart: boolean;
  setUseWalletInCart: (use: boolean) => void;
  bookingDraft: BookingDraft;
  updateBookingDraft: (partial: Partial<BookingDraft>) => void;
  attachedPrescriptionId: string | null;
  setAttachedPrescriptionId: (id: string | null) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  collectionMode: 'home' | 'lab';
  setCollectionMode: (mode: 'home' | 'lab') => void;
  preferredCollectionMode: 'home' | 'lab';
  setPreferredCollectionMode: (mode: 'home' | 'lab') => void;

  // Orders & Appointments
  orders: DemoOrder[];
  addOrder: (order: DemoOrder) => void;
  updateOrder: (orderId: string, partial: Partial<DemoOrder>) => void;
  rescheduleOrder: (orderId: string, newSlot: string) => void;
  cancelOrder: (orderId: string) => void;
  appointments: Appointment[];
  addAppointment: (appt: Appointment) => void;
  syncAppointmentRecord: (record: AppointmentRecord) => void;
  refreshAppointments: () => void;

  // Prescription Uploads & S0-S9 State
  prescriptionRequests: PrescriptionRequest[];
  addPrescriptionRequest: (req: PrescriptionRequest) => void;
  upsertPrescriptionRequest: (req: PrescriptionRequest) => void;
  updatePrescriptionRequest: (id: string, partial: Partial<PrescriptionRequest>) => void;
  submitPrescriptionUpload: (input: {
    thumbnails: PrescriptionThumbnail[];
    patientName: string;
    notes?: string;
    replaceRxId?: string;
  }) => PrescriptionRequest;
  deletePrescriptionRequest: (id: string) => void;
  hasAcceptedRxConsent: boolean;
  setHasAcceptedRxConsent: (accepted: boolean) => void;
  rxOfflineDraft: PrescriptionOfflineDraft | null;
  queueOfflineRxDraft: (draft: Omit<PrescriptionOfflineDraft, 'status'>) => void;
  clearOfflineRxDraft: () => void;
  isUploadPrescriptionOpen: boolean;
  uploadPrescriptionPrefill: OpenPrescriptionOptions | null;
  openUploadPrescription: (options?: OpenPrescriptionOptions | unknown) => void;
  closeUploadPrescription: () => void;

  // In-app Notifications
  appNotifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  refreshNotifications: () => void;

  // User-Uploaded Records
  uploadedRecords: UploadedRecord[];
  addUploadedRecord: (rec: UploadedRecord) => void;
  deleteUploadedRecord: (id: string) => void;
  isUploadReportOpen: boolean;
  openUploadReport: () => void;
  closeUploadReport: () => void;

  // Report Story Walkthrough
  isReportStoryOpen: boolean;
  openReportStory: () => void;
  closeReportStory: () => void;

  // Location & Serviceable Pincode
  selectedPincode: string;
  setSelectedPincode: (pin: string) => void;
  isLocationSheetOpen: boolean;
  setIsLocationSheetOpen: (open: boolean) => void;

  // Help & Support
  isHelpSheetOpen: boolean;
  helpContextString: string;
  helpPreselectedAction: 'overview' | 'call' | 'whatsapp' | 'callback' | 'upload' | 'faqs';
  openHelp: (options?: {
    context?: string;
    preselected?: 'overview' | 'call' | 'whatsapp' | 'callback' | 'upload' | 'faqs';
  }) => void;
  closeHelp: () => void;

  // Share & Refer
  isShareSheetOpen: boolean;
  shareOptions: { title?: string; text?: string; url?: string };
  openShare: (options?: { title?: string; text?: string; url?: string }) => void;
  closeShare: () => void;

  // Notification Preferences
  whatsAppUpdatesEnabled: boolean;
  setWhatsAppUpdatesEnabled: (enabled: boolean) => void;

  // Home & Member State
  walletBalance: number;
  deductWallet: (amount: number) => void;
  hasAnimatedWalletOnLaunch: boolean;
  markWalletAnimated: () => void;
  hasHomeLoadedOnce: boolean;
  markHomeLoaded: () => void;
  hasUserCreatedOrder: boolean;
  recentlyViewed: Array<{ id: string; type: 'test' | 'package' }>;
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  hasCompletedMemberPrompt: boolean;
  isKnowYouBetterOpen: boolean;
  openKnowYouBetter: () => void;
  closeKnowYouBetter: () => void;
  triggerBookNowWithMemberCheck: (onProceed: () => void) => void;
  completeKnowYouBetter: (member?: { name: string; age: number; gender: string; referralCode?: string }) => void;
  isCallToBookOpen: boolean;
  openCallToBook: () => void;
  closeCallToBook: () => void;

  // Phase 1: Callback tickets (H3), Verified reviews (RV2), Scroll/skeleton tracking
  callbackTickets: CallbackTicket[];
  submitCallbackTicket: (ticket: Omit<CallbackTicket, 'id' | 'createdAt' | 'status'>) => CallbackTicket;
  verifiedReviews: VerifiedReviewItem[];
  hasVisitedScreen: (screenKey: string) => boolean;
  markScreenVisited: (screenKey: string) => void;
  services: SrotasServiceContainer;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function navScreenToHash(tab: NavTab, screen: NavScreen | null): string {
  if (!screen) {
    switch (tab) {
      case 'home': return buildPathForPage('H1');
      case 'doctors': return buildPathForPage('DR1');
      case 'sathi': return buildPathForPage('SA1');
      case 'myHealth': return buildPathForPage('MH1');
      case 'profile': return buildPathForPage('P1');
    }
  }
  switch (screen.type) {
    case 'packageDetail': return buildPathForPage('C10', { id: screen.id });
    case 'testDetail': return buildPathForPage('C11', { id: screen.id });
    case 'tileLanding':
      return buildPathForPage(
        screen.tileId === 'blood'
          ? 'C3'
          : screen.tileId === 'specialized'
          ? 'C4'
          : screen.tileId === 'fullbody'
          ? 'C5'
          : 'C6'
      );
    case 'allergyLanding': return buildPathForPage('C9');
    case 'allConcerns': return buildPathForPage('C8');
    case 'allTests': return buildPathForPage('C_ALL_TESTS');
    case 'destination': return buildPathForPage('C7', { axis: screen.axis, slug: screen.slug });
    case 'makeYourOwnPackage': return buildPathForPage('H2');
    case 'homeCollectionLanding': return buildPathForPage('H3');
    case 'campaignPage': return buildPathForPage('C15', { slug: screen.slug });
    case 'verifiedReviewsPage': return buildPathForPage('RV2');
    case 'doctorProfile': return buildPathForPage('CN5', { id: screen.id });
    case 'comparePackages': return buildPathForPage('C14');
    case 'cartPage': return buildPathForPage('B2');
    case 'notificationsPage': return buildPathForPage('N1');
    case 'searchPage': return buildPathForPage('C1');
    case 'filterPage': return buildPathForPage('C_FILTER');
    case 'sortPage': return buildPathForPage('C_SORT');
    case 'selectMembersPage': return buildPathForPage('B1');
    case 'couponsPage': return buildPathForPage('B3');
    case 'reportTimesPage': return buildPathForPage('C13');
    case 'selectAddressPage': return buildPathForPage('B4');
    case 'addAddressPage': return buildPathForPage('B5');
    case 'selectSlotPage': return buildPathForPage('B6');
    case 'reviewPayPage': return buildPathForPage('B7');
    case 'paymentProcessingPage': return buildPathForPage('B8');
    case 'paymentFailedPage': return buildPathForPage('B9');
    case 'bookingConfirmedPage': return buildPathForPage('B10');
    case 'orderDetail': return buildPathForPage('B11', { orderId: screen.orderId });
    case 'reschedulePage': return buildPathForPage('B12', { orderId: screen.orderId });
    case 'cancelBookingPage': return buildPathForPage('B13', { orderId: screen.orderId });
    case 'prescriptionFlow': return buildPathForPage('RX');
    case 'locationPage': return buildPathForPage('F8');
    case 'firstProfilePage': return buildPathForPage('F7');
    case 'languagePage': return buildPathForPage('F2');
    case 'walletPage': return buildPathForPage('P9');
    case 'settingsPage': return buildPathForPage('P13');
    case 'callbackPage': return buildPathForPage('CL2');
    case 'bookingsPage': return buildPathForPage('P6');
    case 'healthRecordsPage': return buildPathForPage('MH17');
    case 'reportsInvoicesPage': return buildPathForPage('P7');
    case 'recordDetail': return buildPathForPage('P8', { recordId: screen.recordId });
    case 'doctorVisitDetail': return buildPathForPage('CN10', { id: screen.appointmentId });
    case 'prescriptionStatus': return buildPathForPage('MH15');
    case 'aboutBrand': return buildPathForPage('P17');
    case 'aboutSubpage': return buildPathForPage('P14');
    case 'profileSubpage':
      switch (screen.page) {
        case 'help': return buildPathForPage('P12');
        case 'family': return buildPathForPage('P3');
        case 'addresses': return buildPathForPage('P5');
        case 'orders': return buildPathForPage('P6');
        case 'appointments': return buildPathForPage('P10');
        case 'prescriptions': return buildPathForPage('MH15');
        case 'notifications': return buildPathForPage('N2');
        case 'faqs': return buildPathForPage('P12');
        default: return buildPathForPage('P1');
      }
    case 'systemPage': return buildPathForPage(screen.pageId);
    case 'doctorsHome': return buildPathForPage('DR1');
    case 'doctorsSearch': return buildPathForPage('DR2');
    case 'doctorsSpecialities': return buildPathForPage('DR3');
    case 'doctorConcerns': return buildPathForPage('DR_CONCERNS');
    case 'doctorCheckups': return buildPathForPage('DR_CHECKUPS');
    case 'doctorMatch': return buildPathForPage('DR5');
    case 'doctorsList': return buildPathForPage('DR6');
    case 'doctorsFilters': return buildPathForPage('DR7');
    case 'doctorsSort': return buildPathForPage('DR8');
    case 'doctorsNotifyMe': return buildPathForPage('DR27');
    case 'doctorsEmergency': return buildPathForPage('DR_EMERGENCY');
    case 'doctorReportConsult': return buildPathForPage('DR_REPORT');
    case 'doctorClinic': return buildPathForPage('DR_CLINIC', { id: screen.clinicId });
    case 'doctorReviews': return buildPathForPage('DR_REVIEWS', { id: screen.doctorId });
    case 'doctorBooking':
      return screen.step === 4
        ? buildPathForPage('CN7', { doctorId: screen.doctorId })
        : buildPathForPage('CN6', { doctorId: screen.doctorId, step: String(screen.step) });
    case 'doctorBookingConfirmed':
      return buildPathForPage('CN8', { appointmentId: screen.appointmentId });
    case 'doctorReceipt':
      return buildPathForPage('CN_RECEIPT', { appointmentId: screen.appointmentId });
    case 'doctorVisits':
      return buildPathForPage('DR_VISITS');
    case 'myDoctors':
      return buildPathForPage('MH14');
    case 'doctorReschedule':
      return buildPathForPage('DR_RESCHEDULE', { id: screen.appointmentId });
    case 'doctorCancelVisit':
      return buildPathForPage('DR_CANCEL', { id: screen.appointmentId });
    case 'doctorRateVisit':
      return buildPathForPage('DR_RATE', { id: screen.appointmentId });
    case 'medicineReminders':
      return buildPathForPage('MH13');
    case 'adminPortal':
      return buildPathForPage('ADMIN');
    case 'blueprintPage': return buildPathForPage(screen.pageId, screen.params);
    default: return buildPathForPage('H1');
  }
}

function computeCouponDiscount(code: string | null, subtotal: number): number {
  if (!code || subtotal <= 0) return 0;
  const c = AVAILABLE_COUPONS.find((x) => x.code.toUpperCase() === code.toUpperCase());
  if (!c || subtotal < c.minOrder) return 0;
  if (c.flatDiscount) return Math.min(c.flatDiscount, subtotal);
  if (c.discountPct) {
    const raw = Math.round((subtotal * c.discountPct) / 100);
    return c.maxDiscount ? Math.min(raw, c.maxDiscount) : raw;
  }
  return 0;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [navStack, setNavStack] = useState<NavScreen[]>([]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const currentNavScreen = useMemo(
    () => (navStack.length > 0 ? navStack[navStack.length - 1] : null),
    [navStack]
  );

  // Keep URL hash synced with current tab/page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const targetHash = navScreenToHash(activeTab, currentNavScreen);
    if (window.location.hash !== targetHash) {
      try {
        window.history.replaceState(window.history.state, '', targetHash);
      } catch {
        // ignore iframe sandbox restrictions
      }
    }
  }, [activeTab, currentNavScreen]);

  const [careListState, setCareListState] = useState<CareListState>({
    activeSegment: 'tests',
    searchQuery: '',
    selectedGoal: 'All',
    sortOption: 'popular',
    destinationSortOption: 'popular',
    filterState: {
      category: 'All',
      selectedCategories: [],
      forTarget: 'Everyone',
      fasting: 'all',
      collectionMode: 'all',
      priceRange: 'all',
    },
    comparedPackageIds: [],
    scrollY: 0,
    selectedGroupId: 'all',
    selectedCategoryId: 'all',
    derivedSpecialties: undefined,
    selectedDoctorSpecialty: 'All',
  });

  const [flowContext, setFlowContextState] = useState<FlowContext | null>(() => {
    try {
      const raw = srotasServices.storage.getItem('srotas_doctor_flow_context_v3');
      return raw ? (JSON.parse(raw) as FlowContext) : null;
    } catch {
      return null;
    }
  });
  const setFlowContext = useCallback((ctx: FlowContext | null) => {
    setFlowContextState(ctx);
    try {
      if (ctx) {
        srotasServices.storage.setItem(
          'srotas_doctor_flow_context_v3',
          JSON.stringify({ type: ctx.type, id: ctx.id, label: ctx.label, specialties: ctx.specialties })
        );
      } else {
        srotasServices.storage.removeItem('srotas_doctor_flow_context_v3');
      }
    } catch {
      // ignore
    }
  }, []);

  const [doctorBookingDraft, setDoctorBookingDraftState] = useState<DoctorBookingDraft | null>(() => {
    try {
      const raw = srotasServices.storage.getItem('srotas_doctor_booking_draft_v3');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as DoctorBookingDraft;
      if (parsed?.updatedAt) {
        const ageMs = Date.now() - Date.parse(parsed.updatedAt);
        if (Number.isFinite(ageMs) && ageMs > 24 * 60 * 60 * 1000) {
          srotasServices.storage.removeItem('srotas_doctor_booking_draft_v3');
          return null;
        }
      }
      return parsed;
    } catch {
      return null;
    }
  });
  const setDoctorBookingDraft = useCallback((draft: DoctorBookingDraft | null) => {
    if (draft) {
      const stamped: DoctorBookingDraft = {
        ...draft,
        updatedAt: new Date().toISOString(),
      };
      setDoctorBookingDraftState(stamped);
      try {
        srotasServices.storage.setItem('srotas_doctor_booking_draft_v3', JSON.stringify(stamped));
      } catch {
        // ignore
      }
    } else {
      setDoctorBookingDraftState(null);
      try {
        srotasServices.storage.removeItem('srotas_doctor_booking_draft_v3');
      } catch {
        // ignore
      }
    }
  }, []);
  const updateDoctorBookingDraft = useCallback((partial: Partial<DoctorBookingDraft>) => {
    setDoctorBookingDraftState((prev) => {
      if (!prev) return prev;
      const next: DoctorBookingDraft = {
        ...prev,
        ...partial,
        updatedAt: new Date().toISOString(),
      };
      try {
        srotasServices.storage.setItem('srotas_doctor_booking_draft_v3', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  const [comparedPackageIds, setComparedPackageIds] = useState<string[]>([]);

  const toggleComparePackage = useCallback((id: string) => {
    setComparedPackageIds((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.filter((pId) => pId !== id);
      } else if (prev.length >= 3) {
        next = [prev[1], prev[2], id];
        try {
          window.dispatchEvent(new CustomEvent('srotas:compare-replaced'));
        } catch {
          // ignore
        }
      } else {
        next = [...prev, id];
      }
      setCareListState((cls) => ({ ...cls, comparedPackageIds: next }));
      return next;
    });
  }, []);

  const clearComparePackages = useCallback(() => {
    setComparedPackageIds([]);
    setCareListState((cls) => ({ ...cls, comparedPackageIds: [] }));
  }, []);

  const setComparePackages = useCallback((ids: string[]) => {
    const next = ids.slice(0, 3);
    setComparedPackageIds(next);
    setCareListState((cls) => ({ ...cls, comparedPackageIds: next }));
  }, []);

  const updateCareListState = useCallback((partial: Partial<CareListState>) => {
    setCareListState((prev) => {
      const updated = { ...prev, ...partial };
      if (partial.comparedPackageIds !== undefined) {
        setComparedPackageIds(partial.comparedPackageIds);
      }
      return updated;
    });
  }, []);

  const [doctorFilterState, setDoctorFilterState] = useState<DoctorFilterState>(DEFAULT_DOCTOR_FILTERS);
  const [doctorSortOption, setDoctorSortOption] = useState<DoctorSortOption>('fit');

  const updateDoctorFilterState = useCallback((partial: Partial<DoctorFilterState>) => {
    setDoctorFilterState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetDoctorFilterState = useCallback(() => {
    setDoctorFilterState(DEFAULT_DOCTOR_FILTERS);
  }, []);

  const [scrollPositions, setScrollPositions] = useState<number[]>([]);

  const activeTabRef = useRef<NavTab>(activeTab);
  activeTabRef.current = activeTab;
  const navStackRef = useRef<NavScreen[]>(navStack);
  navStackRef.current = navStack;
  const scrollPositionsRef = useRef<number[]>(scrollPositions);
  scrollPositionsRef.current = scrollPositions;
  const careListStateRef = useRef<CareListState>(careListState);
  careListStateRef.current = careListState;
  const flowContextRef = useRef<FlowContext | null>(flowContext);
  flowContextRef.current = flowContext;

  const isSameNavScreen = (a: NavScreen | undefined, b: NavScreen): boolean => {
    if (!a || a.type !== b.type) return false;
    switch (a.type) {
      case 'testDetail':
      case 'doctorProfile':
        return a.id === (b as any).id;
      case 'packageDetail':
        return a.id === (b as any).id && a.initialSection === (b as any).initialSection;
      case 'tileLanding':
        return a.tileId === (b as any).tileId;
      case 'allConcerns':
        return a.initialTab === (b as any).initialTab;
      case 'allTests':
        return a.tileId === (b as any).tileId;
      case 'destination':
        return a.axis === (b as any).axis && a.slug === (b as any).slug;
      case 'campaignPage':
        return a.slug === (b as any).slug;
      case 'verifiedReviewsPage':
        return a.itemId === (b as any).itemId;
      case 'recordDetail':
      case 'recordLabReport':
        return a.recordId === (b as any).recordId;
      case 'recordTrends':
        return a.recordId === (b as any).recordId && a.parameter === (b as any).parameter;
      case 'recordResultDetail':
        return a.recordId === (b as any).recordId && a.testName === (b as any).testName;
      case 'prescriptionStatus':
        return a.recordId === (b as any).recordId && a.focusSection === (b as any).focusSection;
      case 'doctorVisitDetail':
        return a.appointmentId === (b as any).appointmentId;
      case 'orderDetail':
      case 'reschedulePage':
      case 'cancelBookingPage':
      case 'bookingConfirmedPage':
        return a.orderId === (b as any).orderId;
      case 'aboutSubpage':
        return a.subpage === (b as any).subpage && a.legalDoc === (b as any).legalDoc;
      case 'profileSubpage':
        return a.page === (b as any).page;
      case 'blueprintPage':
        return a.pageId === (b as any).pageId;
      case 'systemPage':
        return a.pageId === (b as any).pageId;
      case 'selectMembersPage':
        return a.packageId === (b as any).packageId;
      case 'doctorsList':
        return (
          a.initialSpecialty === (b as any).initialSpecialty &&
          a.initialLocality === (b as any).initialLocality &&
          a.initialConcern === (b as any).initialConcern
        );
      case 'doctorsSpecialities':
        return a.initialSegment === (b as any).initialSegment;
      case 'doctorConcerns':
        return a.reasonId === (b as any).reasonId;
      case 'doctorCheckups':
        return true;
      case 'doctorMatch':
        return (
          a.initialMemberId === (b as any).initialMemberId &&
          a.initialReportId === (b as any).initialReportId &&
          a.initialConcern === (b as any).initialConcern &&
          a.initialRegion === (b as any).initialRegion
        );
      case 'doctorsEmergency':
        return a.mode === (b as any).mode;
      case 'doctorsNotifyMe':
        return a.initialTopic === (b as any).initialTopic;
      case 'doctorReportConsult':
        return a.initialReportId === (b as any).initialReportId;
      case 'doctorClinic':
        return a.clinicId === (b as any).clinicId;
      case 'doctorReviews':
        return a.doctorId === (b as any).doctorId;
      case 'doctorBooking':
        return (
          a.doctorId === (b as any).doctorId &&
          a.step === (b as any).step &&
          a.initialDateISO === (b as any).initialDateISO &&
          a.initialSlotId === (b as any).initialSlotId
        );
      case 'doctorBookingConfirmed':
      case 'doctorReceipt':
      case 'doctorReschedule':
      case 'doctorCancelVisit':
      case 'doctorRateVisit':
        return a.appointmentId === (b as any).appointmentId;
      case 'doctorVisits':
        return a.initialTab === (b as any).initialTab;
      case 'medicineReminders':
        return a.appointmentId === (b as any).appointmentId;
      case 'adminPortal':
        return a.section === (b as any).section && a.doctorId === (b as any).doctorId;
      case 'myDoctors':
        return true;
      default:
        return true;
    }
  };

  const [recentlyViewed, setRecentlyViewed] = useState<Array<{ id: string; type: 'test' | 'package' }>>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) =>
      [trimmed, ...prev.filter((q) => q.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6)
    );
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const visitedScreenKeysRef = useRef<Set<string>>(new Set());
  const hasVisitedScreen = useCallback((screenKey: string) => {
    return visitedScreenKeysRef.current.has(screenKey);
  }, []);
  const markScreenVisited = useCallback((screenKey: string) => {
    visitedScreenKeysRef.current.add(screenKey);
  }, []);

  const restoreScrollPosition = useCallback((targetY: number) => {
    const scrollNow = () => window.scrollTo({ top: targetY, behavior: 'auto' });
    requestAnimationFrame(() => {
      requestAnimationFrame(scrollNow);
    });
    setTimeout(scrollNow, 65);
  }, []);

  const pushNav = useCallback((screen: NavScreen) => {
    const currentStack = navStackRef.current;
    if (currentStack.length > 0 && isSameNavScreen(currentStack[currentStack.length - 1], screen)) {
      return;
    }
    if (screen.type === 'testDetail' || screen.type === 'packageDetail') {
      const itemType: 'test' | 'package' = screen.type === 'testDetail' ? 'test' : 'package';
      setRecentlyViewed((prev) =>
        [
          { id: screen.id, type: itemType },
          ...prev.filter((entry) => !(entry.id === screen.id && entry.type === itemType)),
        ].slice(0, 8)
      );
    }
    const currentY = window.scrollY || document.documentElement.scrollTop || 0;
    setScrollPositions((prev) => [...prev, currentY]);
    setNavStack((prev) => [...prev, screen]);
    try {
      const targetHash = navScreenToHash(activeTabRef.current, screen);
      window.history.pushState({ srotasNavScreen: screen }, '', targetHash);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const popNav = useCallback(() => {
    const prevScrolls = scrollPositionsRef.current;
    const lastY = prevScrolls[prevScrolls.length - 1] ?? 0;
    setScrollPositions((prev) => prev.slice(0, prev.length - 1));
    setNavStack((prev) => {
      if (prev.length <= 1) return [];
      return prev.slice(0, prev.length - 1);
    });
    restoreScrollPosition(lastY);
  }, [restoreScrollPosition]);

  const resetNav = useCallback(() => {
    setScrollPositions([]);
    setNavStack([]);
  }, []);

  const clearFlowContext = useCallback(() => {
    setFlowContext(null);
    setDoctorBookingDraft(null);
    setCareListState((prev) => ({
      ...prev,
      derivedSpecialties: undefined,
    }));
  }, []);

  // Resolve a Blueprint Page ID directly to its screen or tab root
  const goToPage = useCallback(
    (pageId: BlueprintPageId, params?: Record<string, any>) => {
      switch (pageId) {
        case 'H1':
          resetNav();
          setActiveTab('home');
          return;
        case 'H2':
          pushNav({ type: 'makeYourOwnPackage' });
          return;
        case 'H3':
          pushNav({ type: 'homeCollectionLanding' });
          return;
        case 'DR1':
          resetNav();
          setActiveTab('doctors');
          return;
        case 'DR2':
          pushNav({ type: 'doctorsSearch', initialQuery: params?.query });
          return;
        case 'DR3':
          pushNav({ type: 'doctorsSpecialities', initialSegment: params?.segment });
          return;
        case 'DR_CONCERNS':
          pushNav({
            type: 'doctorConcerns',
            reasonId: params?.reasonId,
            title: params?.title,
          });
          return;
        case 'DR_CHECKUPS':
          pushNav({ type: 'doctorCheckups' });
          return;
        case 'DR5':
          pushNav({
            type: 'doctorMatch',
            initialMemberId: params?.memberId,
            initialReportId: params?.reportId,
            initialConcern: params?.concern,
            initialRegion: params?.initialRegion,
          });
          return;
        case 'DR6':
          pushNav({
            type: 'doctorsList',
            initialSpecialty: params?.specialty,
            initialLocality: params?.locality,
            initialConcern: params?.concern,
          });
          return;
        case 'DR7':
          pushNav({ type: 'doctorsFilters' });
          return;
        case 'DR8':
          pushNav({ type: 'doctorsSort' });
          return;
        case 'DR27':
          pushNav({
            type: 'doctorsNotifyMe',
            initialTopic: params?.topic === 'specialty' ? 'specialty' : 'more_clinics',
          });
          return;
        case 'DR_EMERGENCY':
          pushNav({ type: 'doctorsEmergency', mode: params?.mode });
          return;
        case 'DR_REPORT':
          pushNav({ type: 'doctorReportConsult', initialReportId: params?.reportId });
          return;
        case 'DR_CLINIC':
          pushNav({ type: 'doctorClinic', clinicId: params?.id || 'clinic-gp' });
          return;
        case 'DR_REVIEWS':
          pushNav({ type: 'doctorReviews', doctorId: params?.id || 'd1' });
          return;
        case 'DR_VISITS':
          pushNav({ type: 'doctorVisits', initialTab: params?.tab });
          return;
        case 'DR_RESCHEDULE':
          pushNav({ type: 'doctorReschedule', appointmentId: params?.id || 'APT-3001' });
          return;
        case 'DR_CANCEL':
          pushNav({ type: 'doctorCancelVisit', appointmentId: params?.id || 'APT-3001' });
          return;
        case 'DR_RATE':
          pushNav({ type: 'doctorRateVisit', appointmentId: params?.id || 'APT-0918' });
          return;
        case 'SA1':
          resetNav();
          setActiveTab('sathi');
          return;
        case 'MH1':
          resetNav();
          setActiveTab('myHealth');
          return;
        case 'P1':
          resetNav();
          setActiveTab('profile');
          return;
        case 'F2':
          pushNav({ type: 'languagePage' });
          return;
        case 'F7':
          pushNav({ type: 'firstProfilePage' });
          return;
        case 'F8':
          pushNav({ type: 'locationPage' });
          return;
        case 'CL2':
          pushNav({ type: 'callbackPage', initialTopic: params?.topic });
          return;
        case 'C1':
        case 'C2':
          pushNav({ type: 'searchPage', initialQuery: params?.query });
          return;
        case 'C3':
          pushNav({ type: 'tileLanding', tileId: 'blood' });
          return;
        case 'C4':
          pushNav({ type: 'tileLanding', tileId: 'specialized' });
          return;
        case 'C5':
          pushNav({ type: 'tileLanding', tileId: 'fullbody' });
          return;
        case 'C6':
          pushNav({ type: 'tileLanding', tileId: 'scans' });
          return;
        case 'C7':
          pushNav({
            type: 'destination',
            axis: params?.axis || 'Health Concern',
            slug: params?.slug || 'diabetes',
          });
          return;
        case 'C8':
          pushNav({ type: 'allConcerns', initialTab: params?.initialTab });
          return;
        case 'C9':
          pushNav({ type: 'allergyLanding' });
          return;
        case 'C10':
          pushNav({ type: 'packageDetail', id: params?.id || 'P001' });
          return;
        case 'C11':
        case 'C12':
          pushNav({ type: 'testDetail', id: params?.id || 'T001' });
          return;
        case 'C13':
          pushNav({ type: 'reportTimesPage' });
          return;
        case 'C14':
          pushNav({ type: 'comparePackages', packageIds: params?.packageIds });
          return;
        case 'C15':
          pushNav({ type: 'campaignPage', slug: params?.slug || 'winter' });
          return;
        case 'RV2':
          pushNav({
            type: 'verifiedReviewsPage',
            itemId: params?.itemId,
            itemType: params?.itemType,
            itemName: params?.itemName,
          });
          return;
        case 'C_ALL_TESTS':
          pushNav({ type: 'allTests', tileId: params?.tileId });
          return;
        case 'C_FILTER':
          pushNav({ type: 'filterPage' });
          return;
        case 'C_SORT':
          pushNav({ type: 'sortPage', segment: params?.segment, target: params?.target });
          return;
        case 'B1':
          pushNav({ type: 'selectMembersPage', packageId: params?.packageId });
          return;
        case 'B2':
          pushNav({ type: 'cartPage' });
          return;
        case 'B3':
          pushNav({ type: 'couponsPage' });
          return;
        case 'B4':
          pushNav({ type: 'selectAddressPage' });
          return;
        case 'B5':
          pushNav({ type: 'addAddressPage', addressId: params?.addressId });
          return;
        case 'B6':
          pushNav({ type: 'selectSlotPage' });
          return;
        case 'B7':
          pushNav({ type: 'reviewPayPage' });
          return;
        case 'B8':
          pushNav({ type: 'paymentProcessingPage', amount: params?.amount || 0 });
          return;
        case 'B9':
          pushNav({ type: 'paymentFailedPage', reason: params?.reason });
          return;
        case 'B10':
          pushNav({ type: 'bookingConfirmedPage', orderId: params?.orderId || 'ORD-1042' });
          return;
        case 'B11':
          pushNav({ type: 'orderDetail', orderId: params?.orderId || 'ORD-1042' });
          return;
        case 'B12':
          pushNav({ type: 'reschedulePage', orderId: params?.orderId || 'ORD-1042' });
          return;
        case 'B13':
          pushNav({ type: 'cancelBookingPage', orderId: params?.orderId || 'ORD-1042' });
          return;
        case 'RX':
          pushNav({ type: 'prescriptionFlow', options: params || null });
          return;
        case 'P3':
          pushNav({ type: 'profileSubpage', page: 'family' });
          return;
        case 'P5':
          pushNav({ type: 'profileSubpage', page: 'addresses' });
          return;
        case 'P6':
          pushNav({ type: 'bookingsPage' });
          return;
        case 'P7':
          pushNav({ type: 'reportsInvoicesPage', initialTab: params?.initialTab });
          return;
        case 'P8':
          pushNav({ type: 'recordDetail', recordId: params?.recordId || 'rec-1' });
          return;
        case 'P9':
          pushNav({ type: 'walletPage' });
          return;
        case 'P10':
          pushNav({ type: 'doctorVisits' });
          return;
        case 'P12':
          pushNav({ type: 'profileSubpage', page: 'help' });
          return;
        case 'P13':
          pushNav({ type: 'settingsPage' });
          return;
        case 'P14':
          pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: params?.legalDoc || 'terms' });
          return;
        case 'P17':
          pushNav({ type: 'aboutBrand' });
          return;
        case 'MH13':
          pushNav({ type: 'medicineReminders', appointmentId: params?.appointmentId });
          return;
        case 'MH14':
          pushNav({ type: 'myDoctors' });
          return;
        case 'MH15':
          pushNav({ type: 'profileSubpage', page: 'prescriptions' });
          return;
        case 'MH17':
          pushNav({ type: 'healthRecordsPage' });
          return;
        case 'CN1':
          resetNav();
          setActiveTab('doctors');
          return;
        case 'CN2':
          pushNav({ type: 'doctorsSpecialities' });
          return;
        case 'CN3':
          pushNav({ type: 'doctorMatch' });
          return;
        case 'CN4':
          if (params?.specialty) {
            setDoctorFilterState((prev) => ({ ...prev, specialty: params.specialty }));
          }
          pushNav({ type: 'doctorsList', initialSpecialty: params?.specialty });
          return;
        case 'CN5':
          pushNav({ type: 'doctorProfile', id: params?.id || 'd1' });
          return;
        case 'CN6': {
          const stepNum = Math.min(4, Math.max(1, Number(params?.step || 1))) as 1 | 2 | 3 | 4;
          pushNav({ type: 'doctorBooking', doctorId: params?.doctorId || params?.id || 'd1', step: stepNum });
          return;
        }
        case 'CN7':
          pushNav({ type: 'doctorBooking', doctorId: params?.doctorId || params?.id || 'd1', step: 4 });
          return;
        case 'CN8':
          pushNav({ type: 'doctorBookingConfirmed', appointmentId: params?.appointmentId || params?.id || '' });
          return;
        case 'CN_RECEIPT':
          pushNav({ type: 'doctorReceipt', appointmentId: params?.appointmentId || params?.id || '' });
          return;
        case 'CN9':
          setDoctorFilterState({ ...DEFAULT_DOCTOR_FILTERS, specialty: 'Diet and Nutrition' });
          pushNav({ type: 'doctorsList', initialSpecialty: 'Diet and Nutrition' });
          return;
        case 'CN10':
          pushNav({ type: 'doctorVisitDetail', appointmentId: params?.id || 'APT-3001' });
          return;
        case 'N1':
          pushNav({ type: 'notificationsPage' });
          return;
        case 'N2':
          pushNav({ type: 'profileSubpage', page: 'notifications' });
          return;
        case 'S1':
        case 'S2':
        case 'S3':
        case 'S4':
        case 'S5':
        case 'S6':
          pushNav({ type: 'systemPage', pageId });
          return;
        case 'ADMIN':
          pushNav({ type: 'adminPortal', section: params?.section, doctorId: params?.doctorId });
          return;
        default: {
          const rawId = String(pageId).toUpperCase();
          if (rawId === 'CL1') {
            resetNav();
            setActiveTab('doctors');
            return;
          }
          if (/^CM([1-9]|10)$/.test(rawId)) {
            resetNav();
            setActiveTab('sathi');
            return;
          }
          const meta = getRouteMeta(pageId);
          if (!meta) return;
          pushNav({ type: 'blueprintPage', pageId, params });
          return;
        }
      }
    },
    [pushNav, resetNav]
  );

  // Parse initial URL (hash or pathname) on cold load & listen to hashchange / popstate
  useEffect(() => {
    const syncFromLocation = () => {
      const raw =
        window.location.hash && window.location.hash !== '#'
          ? window.location.hash
          : window.location.pathname;
      const parsed = resolveUrlToBlueprint(raw);
      if (parsed && parsed.pageId !== 'H1') {
        goToPage(parsed.pageId, parsed.params);
      }
    };
    syncFromLocation();

    const handlePopState = () => {
      if (navStackRef.current.length > 0) {
        const prevScrolls = scrollPositionsRef.current;
        const lastY = prevScrolls[prevScrolls.length - 1] ?? 0;
        setScrollPositions((prev) => prev.slice(0, prev.length - 1));
        setNavStack((prev) => prev.slice(0, prev.length - 1));
        restoreScrollPosition(lastY);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [goToPage, restoreScrollPosition]);

  // Global Doctor Match hook for Report Story, Care Flow and Sathi
  useEffect(() => {
    registerDoctorMatchHandler((options?: OpenDoctorMatchOptions) => {
      if (options?.reportId && !options.concern && !options.initialRegion) {
        pushNav({
          type: 'doctorReportConsult',
          initialReportId: options.reportId,
        });
        return;
      }
      pushNav({
        type: 'doctorMatch',
        initialMemberId: options?.memberId,
        initialReportId: options?.reportId,
        initialConcern: options?.concern,
        initialRegion: options?.initialRegion,
      });
    });
    return () => registerDoctorMatchHandler(null);
  }, [pushNav]);

  // Real reviews (empty at launch — never invent reviews) backed by repository and H3 callback tickets
  const [verifiedReviews] = useState<VerifiedReviewItem[]>(() => {
    return repositories.reviews.getVerified().map((r) => ({
      id: r.id,
      targetId: r.targetId,
      targetType: r.targetType === 'package' || r.targetType === 'test' ? r.targetType : undefined,
      targetName: r.targetName,
      rating: r.rating,
      text: r.text,
      customerName: r.customerName,
      createdAt: r.createdAt,
      verified: r.verified,
      isPilotTestimonial: r.isPilotTestimonial,
      tags: r.tags,
      srotasReply: r.srotasReply,
    }));
  });
  const [callbackTickets, setCallbackTickets] = useState<CallbackTicket[]>([]);
  const submitCallbackTicket = useCallback(
    (ticket: Omit<CallbackTicket, 'id' | 'createdAt' | 'status'>): CallbackTicket => {
      const created: CallbackTicket = {
        ...ticket,
        id: `CB-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: formatUiDate(new Date()),
        status: 'open',
      };
      setCallbackTickets((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const initialUser = useMemo(() => dataService.getDemoUser(), []);
  const [user] = useState<DemoUser>(initialUser);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(initialUser.family || []);
  const [activePatient, setActivePatient] = useState<string>(initialUser.name);

  // Wallet, launch guards, First Profile / Know You Better, Talk to Us
  const [walletBalance, setWalletBalance] = useState<number>(() => {
    try {
      const raw = srotasServices.storage.getItem('srotas_wallet_balance_v1');
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // ignore
    }
    return SROTAS_CONFIG.decisions.D4_welcomeSrotasCash;
  });
  const deductWallet = useCallback((amount: number) => {
    const clean = Math.max(0, Math.round(amount));
    if (clean <= 0) return;
    setWalletBalance((prev) => {
      const next = Math.max(0, prev - clean);
      try {
        srotasServices.storage.setItem('srotas_wallet_balance_v1', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  const [hasAnimatedWalletOnLaunch, setHasAnimatedWalletOnLaunch] = useState<boolean>(false);
  const markWalletAnimated = useCallback(() => setHasAnimatedWalletOnLaunch(true), []);
  const [hasHomeLoadedOnce, setHasHomeLoadedOnce] = useState<boolean>(false);
  const markHomeLoaded = useCallback(() => setHasHomeLoadedOnce(true), []);
  const [hasUserCreatedOrder, setHasUserCreatedOrder] = useState<boolean>(false);
  const [hasCompletedMemberPrompt, setHasCompletedMemberPrompt] = useState<boolean>(false);
  const pendingBookActionRef = useRef<(() => void) | null>(null);
  const initialFamilyCountRef = useRef<number>(initialUser.family?.length || 0);

  const isKnowYouBetterOpen = currentNavScreen?.type === 'firstProfilePage';
  const isCallToBookOpen = currentNavScreen?.type === 'callbackPage';

  const openKnowYouBetter = useCallback(() => {
    pushNav({ type: 'firstProfilePage' });
  }, [pushNav]);

  const closeKnowYouBetter = useCallback(() => {
    pendingBookActionRef.current = null;
    if (navStackRef.current[navStackRef.current.length - 1]?.type === 'firstProfilePage') {
      popNav();
    }
  }, [popNav]);

  const openCallToBook = useCallback(() => {
    pushNav({ type: 'callbackPage' });
  }, [pushNav]);

  const closeCallToBook = useCallback(() => {
    if (navStackRef.current[navStackRef.current.length - 1]?.type === 'callbackPage') {
      popNav();
    }
  }, [popNav]);

  const triggerBookNowWithMemberCheck = useCallback(
    (onProceed: () => void) => {
      if (hasCompletedMemberPrompt || familyMembers.length > initialFamilyCountRef.current) {
        onProceed();
        return;
      }
      pendingBookActionRef.current = onProceed;
      pushNav({ type: 'firstProfilePage' });
    },
    [hasCompletedMemberPrompt, familyMembers.length, pushNav]
  );

  const completeKnowYouBetter = useCallback(
    (member?: { name: string; age: number; gender: string; referralCode?: string }) => {
      if (member && member.name.trim()) {
        const cleanName = member.name.trim();
        const normalized = cleanName.toLowerCase();
        const existingSelf = user.name.trim().toLowerCase() === normalized;
        const existingFamily = familyMembers.find((m) => m.name.trim().toLowerCase() === normalized);
        if (!existingSelf && !existingFamily) {
          const approxYear = Math.max(1920, new Date().getFullYear() - member.age);
          setFamilyMembers((prev) => [
            ...prev,
            {
              name: cleanName,
              relation: 'Family',
              dob: `${approxYear}-01-01`,
              gender: member.gender || 'Other',
            },
          ]);
          setActivePatient(cleanName);
        } else if (existingFamily) {
          setActivePatient(existingFamily.name);
        } else {
          setActivePatient(user.name);
        }
      }
      setHasCompletedMemberPrompt(true);
      if (navStackRef.current[navStackRef.current.length - 1]?.type === 'firstProfilePage') {
        popNav();
      }
      const pending = pendingBookActionRef.current;
      pendingBookActionRef.current = null;
      if (pending) {
        pending();
      }
    },
    [user.name, familyMembers, popNav]
  );

  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>('SROTAS15');
  const [useWalletInCart, setUseWalletInCart] = useState<boolean>(false);
  const [preferredCollectionMode, setPreferredCollectionMode] = useState<'home' | 'lab'>('home');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Home',
      addressLine: 'B-42, Near Gulmohar Park',
      locality: 'Green Park, New Delhi',
      pincode: '110016',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Work',
      addressLine: 'Tower 4, 3rd Floor, Cyber City',
      locality: 'DLF Phase 2, Delhi NCR',
      pincode: '110037',
      isDefault: false,
    },
  ]);

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>(() => ({
    selectedDateIndex: 0,
    selectedDateLabel: formatUiDate(new Date(Date.now() + 86400000)),
    selectedSlot: '07:00-08:00',
    selectedAddressId: 'addr-1',
    selectedCentreId: 'c1',
    paymentMethod: 'upi',
    memberCount: 1,
    selectedMemberNames: [initialUser.name],
  }));

  const updateBookingDraft = useCallback((partial: Partial<BookingDraft>) => {
    setBookingDraft((prev) => ({ ...prev, ...partial }));
  }, []);

  const [orders, setOrders] = useState<DemoOrder[]>(() => {
    const persisted = repositories.orders.getAll();
    if (persisted.length > 0) {
      return persisted;
    }

    const baseDemo = dataService.getDemoOrder();
    const initialOrders: PersistedOrderRecord[] = [
      {
        ...baseDemo,
        date: formatUiDate(baseDemo.date),
        reportExpectedTime: formatUiDateTime(baseDemo.reportExpectedTime),
        stepTimes: baseDemo.stepTimes
          ? Object.fromEntries(
              Object.entries(baseDemo.stepTimes).map(([k, v]) => [k, formatUiDateTime(v)])
            )
          : undefined,
        createdAt: Date.now() - 3600 * 1000,
      },
      {
        id: 'ORD-0948',
        type: 'home_collection',
        collectionMode: 'home',
        collectionFee: 0,
        subtotal: 1499,
        total: 1499,
        patient: initialUser.name,
        address: 'A-14, Green Park Main, New Delhi 110016',
        labName: 'City Diagnostics Lab',
        otp: '4829',
        date: '20 Sep 2026',
        reportExpectedTime: '20 Sep 2026, 8:30 PM',
        reportId: 'rec-1',
        items: ['Full Body Checkup'],
        slot: '07:00-08:00 AM',
        status: 'Report ready',
        exception: 'none',
        createdAt: Date.now() - 10 * 24 * 3600 * 1000,
        timeline: [
          'Booked',
          'Collector assigned',
          'Sample collected',
          'Received at lab',
          'Testing',
          'Report ready',
        ],
        stepTimes: {
          booked: '19 Sep 2026, 9:00 PM',
          assigned: '19 Sep 2026, 9:30 PM',
          collected: '20 Sep 2026, 7:25 AM',
          at_lab: '20 Sep 2026, 9:15 AM',
          testing: '20 Sep 2026, 11:30 AM',
          ready: '20 Sep 2026, 6:40 PM',
        },
        collector: {
          name: 'Imran',
          phone: '+91 98765 43210',
        },
      },
    ];
    repositories.orders.saveMany(initialOrders);
    return initialOrders;
  });

  const mapRecordToAppointment = useCallback((rec: AppointmentRecord): Appointment => ({
    id: rec.id,
    doctorId: rec.doctorId,
    doctorName: rec.doctorName,
    specialty: rec.specialty,
    clinicId: rec.clinicId,
    clinic: rec.clinic,
    address: rec.address,
    slotId: rec.slotId,
    slot: rec.slot,
    dateISO: rec.dateISO,
    scheduledAtISO: rec.scheduledAtISO,
    patientName: rec.patientName,
    memberId: rec.memberId,
    fee: rec.fee,
    walletApplied: rec.walletApplied,
    payableAmount: rec.payableAmount,
    date: rec.date,
    status: rec.status,
    lifecycleState: rec.lifecycleState,
    paymentState: rec.paymentState,
    paymentMode: rec.paymentMode,
    paymentMethod: rec.paymentMethod,
    paymentId: rec.paymentId,
    checkInToken: rec.checkInToken,
    briefId: rec.briefId,
    visitSummaryId: rec.visitSummaryId,
    stillComingConfirmed: rec.stillComingConfirmed,
    clinicDelayMinutes: rec.clinicDelayMinutes,
    ratedReviewId: rec.ratedReviewId,
    cancellationReason: rec.cancellationReason,
    notes: rec.notes,
    testsAdvised: rec.testsAdvised,
    sharedReports: rec.sharedReports,
  }), []);

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const persisted = repositories.appointments.getAll();
    return persisted.map((rec) => ({
      id: rec.id,
      doctorId: rec.doctorId,
      doctorName: rec.doctorName,
      specialty: rec.specialty,
      clinicId: rec.clinicId,
      clinic: rec.clinic,
      address: rec.address,
      slotId: rec.slotId,
      slot: rec.slot,
      dateISO: rec.dateISO,
      scheduledAtISO: rec.scheduledAtISO,
      patientName: rec.patientName,
      memberId: rec.memberId,
      fee: rec.fee,
      walletApplied: rec.walletApplied,
      payableAmount: rec.payableAmount,
      date: rec.date,
      status: rec.status,
      lifecycleState: rec.lifecycleState,
      paymentState: rec.paymentState,
      paymentMode: rec.paymentMode,
      paymentMethod: rec.paymentMethod,
      paymentId: rec.paymentId,
      checkInToken: rec.checkInToken,
      briefId: rec.briefId,
      visitSummaryId: rec.visitSummaryId,
      stillComingConfirmed: rec.stillComingConfirmed,
      clinicDelayMinutes: rec.clinicDelayMinutes,
      ratedReviewId: rec.ratedReviewId,
      cancellationReason: rec.cancellationReason,
      notes: rec.notes,
      testsAdvised: rec.testsAdvised,
      sharedReports: rec.sharedReports,
    }));
  });

  const strings = useMemo(() => (language === 'hi' ? (hi as unknown as typeof en) : en), [language]);

  const addToCart = (item: CartItem) => {
    const enrichedItem: CartItem = { ...item };
    if (enrichedItem.type === 'test') {
      const testData = dataService.getTestById(enrichedItem.id);
      if (testData) {
        if (dataService.isPartnerOnly(testData)) return;
        if (enrichedItem.homeCollection === undefined) {
          enrichedItem.homeCollection = testData.homeCollection;
        }
        if (enrichedItem.mrp === undefined) {
          enrichedItem.mrp = testData.mrp;
        }
      } else if (enrichedItem.homeCollection === undefined) {
        enrichedItem.homeCollection = true;
      }
    } else if (enrichedItem.customTestIds && enrichedItem.customTestIds.length > 0) {
      if (enrichedItem.homeCollection === undefined) {
        enrichedItem.homeCollection = true;
      }
    } else {
      const pkgData = dataService.getPackageById(enrichedItem.id);
      if (pkgData) {
        if (dataService.isPartnerOnly(pkgData)) return;
        const memberCount = enrichedItem.memberCount || 1;
        const memberPrice = dataService.getPackageMemberPrice(pkgData, memberCount);
        enrichedItem.memberCount = memberCount;
        if (!enrichedItem.price) enrichedItem.price = memberPrice.total;
        if (enrichedItem.mrp === undefined) {
          enrichedItem.mrp = pkgData.mrp * memberCount;
        }
        if (enrichedItem.homeCollection === undefined) {
          enrichedItem.homeCollection = pkgData.homeCollection;
        }
      } else if (enrichedItem.homeCollection === undefined) {
        enrichedItem.homeCollection = true;
      }
    }

    setCart((prev) => {
      const existingIdx = prev.findIndex((c) => c.id === enrichedItem.id);
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = enrichedItem;
        return next;
      }
      return [...prev, enrichedItem];
    });
    try {
      window.dispatchEvent(new CustomEvent('srotas:add-to-cart', { detail: enrichedItem }));
    } catch {
      // ignore
    }
  };

  const updateCartItem = useCallback((id: string, partial: Partial<CartItem>) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...partial } : item))
    );
  }, []);

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  useEffect(() => {
    const handleUndoRemove = (e: any) => {
      if (e.detail?.id) {
        removeFromCart(e.detail.id);
      }
    };
    const handleOpenTerms = () => {
      pushNav({ type: 'aboutSubpage', subpage: 'legal', legalDoc: 'terms' });
    };
    window.addEventListener('srotas:remove-from-cart', handleUndoRemove);
    window.addEventListener('srotas:open-terms', handleOpenTerms);
    return () => {
      window.removeEventListener('srotas:remove-from-cart', handleUndoRemove);
      window.removeEventListener('srotas:open-terms', handleOpenTerms);
    };
  }, [pushNav]);

  const clearCart = () => setCart([]);

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, curr) => acc + curr.price, 0);
  }, [cart]);

  const couponDiscount = useMemo(() => {
    return computeCouponDiscount(appliedCouponCode, cartTotal);
  }, [appliedCouponCode, cartTotal]);

  const addFamilyMember = (member: FamilyMember) => {
    setFamilyMembers((prev) => [...prev, member]);
  };

  const deleteFamilyMember = (name: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.name !== name));
    if (activePatient === name) {
      setActivePatient(user.name);
    }
  };

  const addSavedAddress = (addr: Omit<SavedAddress, 'id'>) => {
    const newAddr: SavedAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    if (newAddr.isDefault) {
      setSavedAddresses((prev) => [
        ...prev.map((a) => ({ ...a, isDefault: false })),
        newAddr,
      ]);
    } else {
      setSavedAddresses((prev) => [...prev, newAddr]);
    }
    setBookingDraft((prev) => ({ ...prev, selectedAddressId: newAddr.id }));
  };

  const deleteSavedAddress = (id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const setDefaultSavedAddress = (id: string) => {
    setSavedAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
    setBookingDraft((prev) => ({ ...prev, selectedAddressId: id }));
  };

  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPreferences>({
    bookingUpdates: true,
    reportAlerts: true,
    reminders: true,
    whatsAppUpdates: false,
    offers: false,
  });

  const [whatsAppUpdatesEnabled, setWhatsAppUpdatesState] = useState<boolean>(() =>
    srotasServices.consent.hasActiveConsent(initialUser.name, 'whatsapp_updates')
  );

  const setWhatsAppUpdatesEnabled = useCallback(
    (enabled: boolean) => {
      setWhatsAppUpdatesState(enabled);
      srotasServices.consent.record({
        member: activePatient || user.name,
        source: 'profile_settings',
        scope: 'whatsapp_updates',
        granted: enabled,
      });
    },
    [activePatient, user.name]
  );

  const updateNotificationPref = (key: keyof NotificationPreferences, value: boolean) => {
    setNotificationPrefs((prev) => ({ ...prev, [key]: value }));
    if (key === 'whatsAppUpdates') {
      setWhatsAppUpdatesEnabled(value);
    }
  };

  const [attachedPrescriptionId, setAttachedPrescriptionId] = useState<string | null>(null);

  // Full-page Cart replacement: openCart navigates to B2 cartPage
  const isCartOpen = currentNavScreen?.type === 'cartPage';
  const openCart = useCallback(() => {
    pushNav({ type: 'cartPage' });
  }, [pushNav]);
  const closeCart = useCallback(() => {
    if (navStackRef.current[navStackRef.current.length - 1]?.type === 'cartPage') {
      popNav();
    }
  }, [popNav]);

  const addOrder = useCallback(
    (order: DemoOrder) => {
      setHasUserCreatedOrder(true);
      const paymentResult = srotasServices.booking.processLabOrderPayment({
        order: { createdAt: Date.now(), ...order },
        paymentMethod: bookingDraft.paymentMethod,
        idempotencyKey: `lab_${order.id}_${order.total ?? order.subtotal ?? 0}`,
      });
      const orderToStore = paymentResult.order || { createdAt: Date.now(), ...order };
      setOrders((prev) => [orderToStore, ...prev]);

      if (order.prescriptionId) {
        const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setPrescriptionRequests((prev) =>
          prev.map((rx) =>
            rx.id === order.prescriptionId
              ? {
                  ...rx,
                  status: 'Booked',
                  trackingStage: 'slot_booked',
                  linkedOrderId: order.id,
                  statusTimes: {
                    ...rx.statusTimes,
                    testsConfirmed: rx.statusTimes?.testsConfirmed || nowTime,
                    booked: nowTime,
                  },
                }
              : rx
          )
        );
        setAttachedPrescriptionId(null);
      }
    },
    [bookingDraft.paymentMethod]
  );

  const updateOrder = useCallback((orderId: string, partial: Partial<DemoOrder>) => {
    repositories.orders.update(orderId, {
      ...partial,
      updatedAt: new Date().toISOString(),
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...partial } : o)));
  }, []);

  const rescheduleOrder = useCallback((orderId: string, newSlot: string) => {
    const updated = srotasServices.booking.rescheduleLabOrder(orderId, newSlot);
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (updated) return updated;
        return {
          ...o,
          slot: newSlot,
          arrivalWindow: newSlot,
          delayWindow: undefined,
          freshSampleReason: undefined,
          exception: 'none',
          status:
            o.exception === 'fresh_sample'
              ? o.collectionMode === 'lab'
                ? 'Booked'
                : 'Collector assigned'
              : o.status,
        };
      })
    );
  }, []);

  const cancelOrder = useCallback((orderId: string) => {
    const cancelRes = srotasServices.booking.cancelLabOrderWithRefund(
      orderId,
      'Cancelled by patient'
    );
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (cancelRes.order) return cancelRes.order;
        return {
          ...o,
          status: 'Cancelled',
          exception: 'cancelled',
        };
      })
    );
  }, []);

  const addAppointment = useCallback((appt: Appointment) => {
    const saved = srotasServices.booking.bookAppointmentFromLegacyScreen(appt);
    setAppointments((prev) => [mapRecordToAppointment(saved), ...prev]);
  }, [mapRecordToAppointment]);

  const syncAppointmentRecord = useCallback((saved: AppointmentRecord) => {
    const mapped = mapRecordToAppointment(saved);
    setAppointments((prev) => {
      const exists = prev.some((a) => a.id === mapped.id);
      if (exists) {
        return prev.map((a) => (a.id === mapped.id ? mapped : a));
      }
      return [mapped, ...prev];
    });
  }, [mapRecordToAppointment]);

  const refreshAppointments = useCallback(() => {
    setAppointments(repositories.appointments.getAll().map(mapRecordToAppointment));
  }, [mapRecordToAppointment]);

  const [appNotifications, setAppNotifications] = useState<AppNotification[]>(() => {
    const persisted = repositories.notifications.getAll();
    if (persisted.length > 0) {
      return persisted;
    }

    const initialNotifs: PersistedNotification[] = [
      {
        id: 'notif-report-ready',
        type: 'report_ready',
        titleEn: 'Report ready',
        titleHi: 'रिपोर्ट तैयार',
        bodyEn: 'Full Body Checkup report is ready. Tap to view your report.',
        bodyHi: 'फुल बॉडी चेकअप की रिपोर्ट तैयार है। रिपोर्ट देखने के लिए टैप करें।',
        timeEn: 'Just now',
        timeHi: 'अभी',
        recordId: 'rec-1',
        read: false,
      },
      {
        id: 'notif-rx-9101',
        type: 'rx_tests_found',
        rxId: 'RX-9101',
        titleEn: 'Tests found',
        titleHi: 'जाँचें मिलीं',
        bodyEn: 'We found tests in prescription RX-9101. Tap to review and book.',
        bodyHi: 'पर्चा RX-9101 में जाँचें मिल गई हैं। समीक्षा व बुकिंग के लिए टैप करें।',
        timeEn: '5m ago',
        timeHi: '5 मिनट पहले',
        read: false,
      },
      {
        id: 'notif-collector-imran',
        type: 'order_update',
        orderId: 'ORD-1042',
        titleEn: 'Collector on the way',
        titleHi: 'कलेक्टर रास्ते में हैं',
        bodyEn: 'Imran is on the way for your morning home collection. Tap to track order ORD-1042.',
        bodyHi: 'इमरान आपके होम कलेक्शन के लिए रास्ते में हैं। ऑर्डर ORD-1042 ट्रैक करने के लिए टैप करें।',
        timeEn: '10m ago',
        timeHi: '10 मिनट पहले',
        read: false,
      },
      {
        id: 'notif-fasting',
        type: 'reminder',
        titleEn: 'Fasting Reminder',
        titleHi: 'फास्टिंग रिमाइंडर',
        bodyEn: 'Remember to start overnight 10-12 hour fasting after 9:00 PM tonight. Plain water is permitted.',
        bodyHi: 'आज रात 9:00 बजे के बाद 10-12 घंटे का उपवास शुरू करें। केवल सादा पानी पी सकते हैं।',
        timeEn: '1h ago',
        timeHi: '1 घंटा पहले',
        read: true,
      },
      {
        id: 'notif-offer-srotas15',
        type: 'offer',
        titleEn: 'Save 15% with SROTAS15',
        titleHi: 'SROTAS15 के साथ 15% बचाएँ',
        bodyEn: 'Apply coupon SROTAS15 on orders ₹999+ for instant savings and free home collection.',
        bodyHi: '₹999+ के ऑर्डर पर कूपन SROTAS15 लागू करें और मुफ़्त होम कलेक्शन पाएँ।',
        timeEn: '4h ago',
        timeHi: '4 घंटे पहले',
        read: true,
      },
      {
        id: 'notif-blog-vitd',
        type: 'blog',
        titleEn: 'Early signs of Vitamin D deficiency',
        titleHi: 'विटामिन D की कमी के शुरुआती संकेत',
        bodyEn: '3-minute guide on fatigue, bone health, and when to check 25-OH Vitamin D.',
        bodyHi: 'थकान, हड्डियों की सेहत और 25-OH विटामिन D जाँच कब कराएँ।',
        timeEn: formatUiDate(new Date(Date.now() - 86400000)),
        timeHi: formatUiDate(new Date(Date.now() - 86400000)),
        read: true,
      },
    ];
    repositories.notifications.saveMany(initialNotifs);
    return initialNotifs;
  });

  useEffect(() => {
    const unsubscribe = srotasServices.reminderScheduler.subscribeNotifications((delivered) => {
      setAppNotifications((prev) => {
        if (prev.some((n) => n.id === delivered.id)) return prev;
        return [delivered, ...prev];
      });
    });
    srotasServices.reminderScheduler.processDueReminders();
    return unsubscribe;
  }, []);

  const refreshNotifications = useCallback(() => {
    setAppNotifications(repositories.notifications.getAll());
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    repositories.notifications.markRead(id);
    setAppNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    repositories.notifications.markAllRead();
    setAppNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const [prescriptionRequests, setPrescriptionRequests] = useState<PrescriptionRequest[]>(() => {
    const todayDate = formatUiDate(new Date());
    const yesterdayDate = formatUiDate(new Date(Date.now() - 86400000));
    return [
      {
        id: 'RX-9120',
        patientName: initialUser.name,
        createdAt: `${todayDate}, 10:05 AM`,
        createdTimestamp: Date.now() - 1 * 3600 * 1000,
        status: 'Needs a clearer photo',
        trackingStage: 'uploaded',
        clarityReason: 'Part of the page is blurred.',
        clarityReasonHi: 'पर्चे का कुछ हिस्सा धुंधला है।',
        thumbnails: [
          {
            id: 'th-9120-1',
            name: 'Prescription_Photo_1.jpg',
            source: 'camera',
            size: '2.0 MB',
            clarity: 'blurry',
          },
        ],
        notes: 'Routine blood panel',
        consentAccepted: true,
        statusTimes: {
          received: `${todayDate}, 10:05 AM`,
          reviewing: `${todayDate}, 10:07 AM`,
        },
      },
      {
        id: 'RX-9101',
        patientName: initialUser.name,
        createdAt: `${yesterdayDate}, 05:40 PM`,
        createdTimestamp: Date.now() - 20 * 3600 * 1000,
        status: 'Tests found',
        trackingStage: 'reviewed',
        prescribedBy: 'Dr. Rohan Mehta',
        prescribedDate: '20 Nov 2026',
        thumbnails: [
          {
            id: 'th-9101-1',
            name: 'Dr_Rohan_Mehta_Rx.jpg',
            source: 'camera',
            size: '1.8 MB',
            clarity: 'good',
          },
        ],
        matchedItems: [
          { id: 'T001', type: 'test', writtenText: 'Complete Blood Count', confidence: 'matched' },
          { id: 'T009', type: 'test', writtenText: 'HbA1c', confidence: 'matched' },
          { id: 'T014', type: 'test', writtenText: 'Thyroid Profile', confidence: 'matched' },
        ],
        unmatchedLines: ['Vit B complex'],
        consentAccepted: true,
        statusTimes: {
          received: `${yesterdayDate}, 5:40 PM`,
          reviewing: `${yesterdayDate}, 5:42 PM`,
          testsFound: `${yesterdayDate}, 5:55 PM`,
        },
      },
      {
        id: 'RX-9082',
        patientName: initialUser.name,
        createdAt: `${todayDate}, 09:15 AM`,
        createdTimestamp: Date.now() - 2 * 3600 * 1000,
        status: 'Reviewing',
        trackingStage: 'uploaded',
        advisorRequested: true,
        advisorEtaText: 'within 30 minutes, 7 AM to 10 PM; otherwise by 9 AM',
        thumbnails: [
          {
            id: 'th-9082-1',
            name: 'Prescription_Clinic_Slip.pdf',
            source: 'pdf',
            size: '1.4 MB',
          },
        ],
        notes: 'Doctor wrote fasting checkup profile',
        consentAccepted: true,
        statusTimes: {
          received: `${todayDate}, 09:15 AM`,
          reviewing: `${todayDate}, 09:18 AM`,
        },
      },
    ];
  });

  const [hasAcceptedRxConsent, setHasAcceptedRxConsentState] = useState<boolean>(() =>
    srotasServices.consent.hasActiveConsent(initialUser.name, 'prescription_review')
  );

  const setHasAcceptedRxConsent = useCallback(
    (accepted: boolean) => {
      setHasAcceptedRxConsentState(accepted);
      srotasServices.consent.record({
        member: activePatient || user.name,
        source: 'rx_upload',
        scope: 'prescription_review',
        granted: accepted,
      });
    },
    [activePatient, user.name]
  );
  const [rxOfflineDraft, setRxOfflineDraft] = useState<PrescriptionOfflineDraft | null>(null);

  const queueOfflineRxDraft = useCallback((draft: Omit<PrescriptionOfflineDraft, 'status'>) => {
    setRxOfflineDraft({ ...draft, status: 'queued' });
  }, []);

  const clearOfflineRxDraft = useCallback(() => {
    setRxOfflineDraft(null);
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setRxOfflineDraft((prev) => (prev ? { ...prev, status: 'ready' } : prev));
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const addPrescriptionRequest = useCallback((req: PrescriptionRequest) => {
    setPrescriptionRequests((prev) => [req, ...prev]);
  }, []);

  const upsertPrescriptionRequest = useCallback((req: PrescriptionRequest) => {
    setPrescriptionRequests((prev) => {
      const exists = prev.some((r) => r.id === req.id);
      if (exists) return prev.map((r) => (r.id === req.id ? req : r));
      return [req, ...prev];
    });
  }, []);

  const updatePrescriptionRequest = useCallback((id: string, partial: Partial<PrescriptionRequest>) => {
    setPrescriptionRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...partial } : r)));
  }, []);

  const submitPrescriptionUpload = useCallback(
    (input: {
      thumbnails: PrescriptionThumbnail[];
      patientName: string;
      notes?: string;
      replaceRxId?: string;
    }): PrescriptionRequest => {
      const nowTime = `${formatUiDate(new Date())}, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const trimmedNotes = input.notes?.trim() || undefined;

      if (input.replaceRxId) {
        const updatedReq: PrescriptionRequest = {
          id: input.replaceRxId,
          patientName: input.patientName,
          createdAt: nowTime,
          createdTimestamp: Date.now(),
          status: 'Received',
          trackingStage: 'uploaded',
          thumbnails: [...input.thumbnails],
          notes: trimmedNotes,
          consentAccepted: true,
          statusTimes: { received: nowTime },
        };
        setPrescriptionRequests((prev) =>
          prev.map((r) => (r.id === input.replaceRxId ? updatedReq : r))
        );
        return updatedReq;
      }

      const newReq: PrescriptionRequest = {
        id: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
        patientName: input.patientName,
        createdAt: nowTime,
        createdTimestamp: Date.now(),
        status: 'Received',
        trackingStage: 'uploaded',
        thumbnails: [...input.thumbnails],
        notes: trimmedNotes,
        consentAccepted: true,
        statusTimes: { received: nowTime },
      };
      setPrescriptionRequests((prev) => [newReq, ...prev]);
      return newReq;
    },
    []
  );

  const deletePrescriptionRequest = useCallback((id: string) => {
    setPrescriptionRequests((prev) => prev.filter((r) => r.id !== id));
    setAttachedPrescriptionId((prev) => (prev === id ? null : prev));
  }, []);

  const [uploadPrescriptionPrefill, setUploadPrescriptionPrefill] =
    useState<OpenPrescriptionOptions | null>(null);
  const isUploadPrescriptionOpen = currentNavScreen?.type === 'prescriptionFlow';

  const openUploadPrescription = useCallback(
    (options?: OpenPrescriptionOptions | unknown) => {
      let opts: OpenPrescriptionOptions | null = null;
      if (
        options &&
        typeof options === 'object' &&
        !('nativeEvent' in options) &&
        ('patientName' in options ||
          'notes' in options ||
          'replaceRxId' in options ||
          'resumeRxId' in options ||
          'initialStep' in options ||
          'clinicVisit' in options)
      ) {
        opts = options as OpenPrescriptionOptions;
      }
      setUploadPrescriptionPrefill(opts);
      pushNav({ type: 'prescriptionFlow', options: opts });
    },
    [pushNav]
  );

  const closeUploadPrescription = useCallback(() => {
    setUploadPrescriptionPrefill(null);
    if (navStackRef.current[navStackRef.current.length - 1]?.type === 'prescriptionFlow') {
      popNav();
    }
  }, [popNav]);

  const [uploadedRecords, setUploadedRecords] = useState<UploadedRecord[]>([
    {
      id: 'UR-101',
      title: 'Previous Lipid Profile Report',
      date: '12 Sep 2025',
      patientName: initialUser.name,
      fileName: 'Lipid_Panel_Sep2025.pdf',
      fileSize: '1.2 MB',
      uploadedAt: 'Uploaded by you',
      source: 'PDF Report',
    },
  ]);

  const addUploadedRecord = useCallback((rec: UploadedRecord) => {
    setUploadedRecords((prev) => [rec, ...prev]);
  }, []);

  const deleteUploadedRecord = useCallback((id: string) => {
    setUploadedRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const [isUploadReportOpen, setIsUploadReportOpen] = useState(false);
  const openUploadReport = useCallback(() => setIsUploadReportOpen(true), []);
  const closeUploadReport = useCallback(() => setIsUploadReportOpen(false), []);

  const [isReportStoryOpen, setIsReportStoryOpen] = useState(false);
  const openReportStory = useCallback(() => setIsReportStoryOpen(true), []);
  const closeReportStory = useCallback(() => setIsReportStoryOpen(false), []);

  // Location & Serviceable Pincode (page route F8)
  const [selectedPincode, setSelectedPincode] = useState<string>(initialUser.pincode || '110016');
  const isLocationSheetOpen = currentNavScreen?.type === 'locationPage';
  const setIsLocationSheetOpen = useCallback(
    (open: boolean) => {
      if (open) {
        pushNav({ type: 'locationPage' });
      } else if (navStackRef.current[navStackRef.current.length - 1]?.type === 'locationPage') {
        popNav();
      }
    },
    [pushNav, popNav]
  );

  const [isHelpSheetOpen, setIsHelpSheetOpen] = useState(false);
  const [helpContextString, setHelpContextString] = useState('Home');
  const [helpPreselectedAction, setHelpPreselectedAction] = useState<
    'overview' | 'call' | 'whatsapp' | 'callback' | 'upload' | 'faqs'
  >('overview');

  const openHelp = useCallback(
    (options?: {
      context?: string;
      preselected?: 'overview' | 'call' | 'whatsapp' | 'callback' | 'upload' | 'faqs';
    }) => {
      if (options?.context) setHelpContextString(options.context);
      setHelpPreselectedAction(options?.preselected || 'overview');
      setIsHelpSheetOpen(true);
    },
    []
  );

  const closeHelp = useCallback(() => setIsHelpSheetOpen(false), []);

  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const [shareOptions, setShareOptions] = useState<{ title?: string; text?: string; url?: string }>({
    title: brand.name,
    text: `Book lab tests and doctor visits with ${brand.name}. ${brand.tagline}`,
    url: brand.inviteUrl,
  });

  const openShare = useCallback((options?: { title?: string; text?: string; url?: string }) => {
    if (options) setShareOptions((prev) => ({ ...prev, ...options }));
    setIsShareSheetOpen(true);
  }, []);

  const closeShare = useCallback(() => setIsShareSheetOpen(false), []);

  const uploadedRecordsRef = useRef<UploadedRecord[]>(uploadedRecords);
  uploadedRecordsRef.current = uploadedRecords;

  const getResolvedRecordById = useCallback(
    (recordId: string): RecordItem | undefined => {
      const base = getRecordById(recordId);
      if (base) return base;
      const ur = uploadedRecordsRef.current.find((u) => u.id === recordId);
      if (!ur) return undefined;
      return {
        id: ur.id,
        type: 'report',
        title: ur.title,
        date: formatUiDate(ur.date),
        dateFormatted: formatUiDate(ur.date),
        monthKey: 'Uploaded',
        patient: ur.patientName || initialUser.name,
        lab: ur.source || 'Uploaded by you',
        status: 'ready',
        summary: 'Uploaded health record',
      };
    },
    [initialUser.name]
  );

  const getSpecialtiesFromReport = useCallback(
    (recordId: string): string[] => {
      const rec = getResolvedRecordById(recordId);
      const toDiscuss = (rec?.values || []).filter((v) => v.status !== 'in');
      const allTests = dataService.getTests();

      const mapCategoryToSpecialty = (category: string): string => {
        if (category === 'Diabetes' || category === 'Thyroid' || category === 'Hormones') {
          return 'Endocrinology & Diabetes';
        }
        if (category === 'Pregnancy & Fertility') return 'Gynaecology';
        if (category === 'Joint & Autoimmune') return 'Orthopaedics';
        if (category === 'Allergy' || category === 'Food Intolerance') return 'Dermatology';
        return 'General Medicine';
      };

      const resolveCategoryForResultName = (resultName: string): string => {
        const q = resultName.toLowerCase().trim();
        const matchedTest = allTests.find(
          (t) =>
            t.name.toLowerCase() === q ||
            t.name.toLowerCase().includes(q) ||
            (t.alsoKnownAs || []).some((a) => a.toLowerCase() === q || q.includes(a.toLowerCase()))
        );
        if (matchedTest) return matchedTest.category;
        if (q.includes('hba1c') || q.includes('glucose') || q.includes('sugar')) return 'Diabetes';
        if (q.includes('tsh') || q.includes('t3') || q.includes('t4') || q.includes('thyroid')) return 'Thyroid';
        if (
          q.includes('fsh') ||
          q.includes('lh') ||
          q.includes('prolactin') ||
          q.includes('testosterone') ||
          q.includes('hormone') ||
          q.includes('amh')
        ) {
          return 'Hormones';
        }
        if (q.includes('women') || q.includes('pap') || q.includes('pcod') || q.includes('pregnan')) {
          return 'Pregnancy & Fertility';
        }
        if (q.includes('calcium') || q.includes('uric') || q.includes('bone') || q.includes('joint')) {
          return 'Joint & Autoimmune';
        }
        if (q.includes('ige') || q.includes('allerg')) return 'Allergy';
        return 'General';
      };

      const counts: Record<string, number> = {};
      for (const item of toDiscuss) {
        const cat = resolveCategoryForResultName(item.test);
        const spec = mapCategoryToSpecialty(cat);
        if (spec !== 'General Medicine') {
          counts[spec] = (counts[spec] || 0) + 1;
        }
      }

      const sortedSpecialists = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([spec]) => spec);

      const deduplicated = Array.from(new Set(sortedSpecialists)).filter(
        (s) => s !== 'General Medicine'
      );
      deduplicated.push('General Medicine');
      return deduplicated;
    },
    [getResolvedRecordById]
  );

  const navigate = useCallback(
    (target: NavigateTarget, params?: Record<string, any>, context?: FlowContext) => {
      const currentY = window.scrollY || document.documentElement.scrollTop || 0;

      if (context) {
        const origin: FlowOrigin = context.returnTo || {
          tab: activeTabRef.current,
          navStack: [...navStackRef.current],
          scrollY: currentY,
          careListState: careListStateRef.current,
        };
        setFlowContext({ ...context, returnTo: origin });
        setDoctorBookingDraft(null);
      }

      if (target === 'cart' || target === 'cartPage') {
        pushNav({ type: 'cartPage' });
        return;
      }
      if (target === 'notifications' || target === 'notificationsPage') {
        pushNav({ type: 'notificationsPage' });
        return;
      }
      if (target === 'search' || target === 'searchPage') {
        pushNav({ type: 'searchPage', initialQuery: params?.query });
        return;
      }
      if (target === 'uploadPrescription' || target === 'prescriptionFlow') {
        openUploadPrescription(params);
        return;
      }
      if (target === 'uploadReport') {
        setIsUploadReportOpen(true);
        return;
      }
      if (target === 'reportStory') {
        setIsReportStoryOpen(true);
        return;
      }

      // New 5 tabs
      if (
        target === 'home' ||
        target === 'sathi' ||
        target === 'myHealth' ||
        target === 'profile'
      ) {
        resetNav();
        setActiveTab(target);
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 20);
        return;
      }

      // Retired Journeys & Records tabs map cleanly to Profile > Bookings (P6) and My Health > Records (MH17)
      if (target === 'journeys' || target === 'bookingsPage') {
        pushNav({ type: 'bookingsPage' });
        return;
      }
      if (target === 'records' || target === 'healthRecordsPage') {
        pushNav({ type: 'healthRecordsPage' });
        return;
      }

      // Doctors discovery routing (DR1 / DR6)
      if (target === 'doctors') {
        const chosenSpecialty = Array.isArray(params?.specialties) && params.specialties.length > 0
          ? params.specialties[0]
          : params?.specialty;
        if (chosenSpecialty || params?.locality) {
          setDoctorFilterState({
            ...DEFAULT_DOCTOR_FILTERS,
            specialty: chosenSpecialty || 'All',
            locality: params?.locality || 'All',
          });
          pushNav({
            type: 'doctorsList',
            initialSpecialty: chosenSpecialty,
            initialLocality: params?.locality,
          });
          return;
        }
        resetNav();
        setActiveTab('doctors');
        return;
      }

      // Retired Care tab routes to full-page Care/Catalogue landing routes
      if (target === 'care' || target === 'tests' || target === 'packages') {
        const segment: 'tests' | 'packages' | 'doctors' =
          target === 'packages'
            ? 'packages'
            : target === 'tests'
            ? 'tests'
            : params?.type || careListStateRef.current.activeSegment || 'tests';

        setCareListState((prev) => {
          const next: CareListState = {
            ...prev,
            activeSegment: segment,
            scrollY: 0,
            searchQuery: params?.searchQuery !== undefined ? params.searchQuery : '',
          };

          next.derivedSpecialties = undefined;

          if (params?.category || params?.categories || params?.concern || params?.forTarget || params?.groupId) {
            const cat = params?.category || params?.categories?.[0] || 'All';
            next.selectedGoal = params?.concern || params?.category || 'All';
            next.selectedGroupId = params?.groupId || 'all';
            next.selectedCategoryId = params?.category || 'all';
            next.filterState = {
              ...prev.filterState,
              category: cat,
              selectedCategories: params?.categories || (params?.category ? [params.category] : []),
              forTarget: params?.forTarget || 'Everyone',
            };
          } else if (context?.type === 'cart') {
            next.selectedGoal = 'All';
            next.selectedGroupId = 'all';
            next.selectedCategoryId = 'all';
            next.filterState = {
              category: 'All',
              selectedCategories: [],
              forTarget: 'Everyone',
              fasting: 'all',
              collectionMode: 'all',
              priceRange: 'all',
              sampleType: 'all',
              reportTime: 'all',
            };
          }

          return next;
        });

        pushNav({ type: 'tileLanding', tileId: 'blood' });
        return;
      }

      switch (target) {
        case 'testDetail':
          pushNav({ type: 'testDetail', id: params?.id });
          break;
        case 'packageDetail':
          pushNav({ type: 'packageDetail', id: params?.id });
          break;
        case 'tileLanding':
          pushNav({ type: 'tileLanding', tileId: params?.tileId || 'blood' });
          break;
        case 'allergyLanding':
          pushNav({ type: 'allergyLanding' });
          break;
        case 'allConcerns':
          pushNav({ type: 'allConcerns', initialTab: params?.initialTab });
          break;
        case 'allTests':
          pushNav({ type: 'allTests', tileId: params?.tileId });
          break;
        case 'destination':
          pushNav({ type: 'destination', axis: params?.axis, slug: params?.slug });
          break;
        case 'makeYourOwnPackage':
          pushNav({ type: 'makeYourOwnPackage' });
          break;
        case 'homeCollectionLanding':
          pushNav({ type: 'homeCollectionLanding' });
          break;
        case 'campaignPage':
          pushNav({ type: 'campaignPage', slug: params?.slug || 'winter' });
          break;
        case 'verifiedReviewsPage':
          pushNav({
            type: 'verifiedReviewsPage',
            itemId: params?.itemId,
            itemType: params?.itemType,
            itemName: params?.itemName,
          });
          break;
        case 'doctorProfile':
          pushNav({
            type: 'doctorProfile',
            id: params?.id,
            autoScrollToBooking: params?.autoScrollToBooking,
          });
          break;
        case 'comparePackages':
          pushNav({ type: 'comparePackages', packageIds: params?.packageIds });
          break;
        case 'assetCheck':
          pushNav({ type: 'assetCheck' });
          break;
        case 'aboutBrand':
          pushNav({ type: 'aboutBrand' });
          break;
        case 'aboutSubpage':
          pushNav({ type: 'aboutSubpage', subpage: params?.subpage, legalDoc: params?.legalDoc });
          break;
        case 'profileSubpage':
          pushNav({ type: 'profileSubpage', page: params?.page });
          break;
        case 'recordDetail':
          pushNav({ type: 'recordDetail', recordId: params?.recordId || params?.id });
          break;
        case 'doctorVisitDetail':
          pushNav({
            type: 'doctorVisitDetail',
            appointmentId: params?.appointmentId || params?.id,
          });
          break;
        case 'doctorVisits':
          pushNav({ type: 'doctorVisits', initialTab: params?.initialTab });
          break;
        case 'myDoctors':
          pushNav({ type: 'myDoctors' });
          break;
        case 'doctorReschedule':
          pushNav({
            type: 'doctorReschedule',
            appointmentId: params?.appointmentId || params?.id,
          });
          break;
        case 'doctorCancelVisit':
          pushNav({
            type: 'doctorCancelVisit',
            appointmentId: params?.appointmentId || params?.id,
          });
          break;
        case 'doctorRateVisit':
          pushNav({
            type: 'doctorRateVisit',
            appointmentId: params?.appointmentId || params?.id,
          });
          break;
        case 'medicineReminders':
          pushNav({
            type: 'medicineReminders',
            appointmentId: params?.appointmentId,
          });
          break;
        case 'recordLabReport':
          pushNav({ type: 'recordLabReport', recordId: params?.recordId || params?.id });
          break;
        case 'recordTrends':
          pushNav({
            type: 'recordTrends',
            recordId: params?.recordId || params?.id,
            parameter: params?.parameter,
          });
          break;
        case 'recordResultDetail':
          pushNav({
            type: 'recordResultDetail',
            recordId: params?.recordId,
            testName: params?.testName,
          });
          break;
        case 'prescriptionStatus':
          pushNav({
            type: 'prescriptionStatus',
            recordId: params?.recordId || params?.id,
            focusSection: params?.focusSection,
          });
          break;
        case 'orderDetail':
          pushNav({ type: 'orderDetail', orderId: params?.orderId || params?.id });
          break;
        case 'blueprintPage':
          pushNav({ type: 'blueprintPage', pageId: params?.pageId, params: params?.params });
          break;
        case 'adminPortal':
          pushNav({ type: 'adminPortal', section: params?.section, doctorId: params?.doctorId });
          break;
        default:
          break;
      }
    },
    [pushNav, resetNav, openUploadPrescription]
  );

  const returnFromFlow = useCallback(() => {
    const ctx = flowContextRef.current;
    clearFlowContext();
    if (ctx?.returnTo) {
      const origin = ctx.returnTo;
      if (origin.careListState) {
        setCareListState(origin.careListState);
      }
      setActiveTab(origin.tab);
      setNavStack(origin.navStack);
      setScrollPositions([]);
      setTimeout(() => {
        window.scrollTo({ top: origin.scrollY || 0, behavior: 'instant' });
      }, 60);
      return;
    }
    if (ctx?.type === 'report' && ctx.id) {
      setActiveTab('myHealth');
      setNavStack([{ type: 'recordDetail', recordId: ctx.id }]);
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 60);
      return;
    }
    resetNav();
  }, [clearFlowContext, resetNav]);

  const value: AppContextType = {
    language,
    setLanguage,
    strings,
    theme,
    setTheme,
    activeTab,
    setActiveTab,
    navStack,
    currentNavScreen,
    pushNav,
    popNav,
    resetNav,
    goToPage,
    flowContext,
    setFlowContext,
    clearFlowContext,
    returnFromFlow,
    navigate,
    getSpecialtiesFromReport,
    getResolvedRecordById,
    doctorBookingDraft,
    setDoctorBookingDraft,
    updateDoctorBookingDraft,
    careListState,
    updateCareListState,
    doctorFilterState,
    updateDoctorFilterState,
    resetDoctorFilterState,
    doctorSortOption,
    setDoctorSortOption,
    comparedPackageIds,
    toggleComparePackage,
    clearComparePackages,
    setComparePackages,
    user,
    activePatient,
    setActivePatient,
    familyMembers,
    addFamilyMember,
    deleteFamilyMember,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultSavedAddress,
    notificationPrefs,
    updateNotificationPref,
    cart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    cartTotal,
    appliedCouponCode,
    setAppliedCouponCode,
    couponDiscount,
    useWalletInCart,
    setUseWalletInCart,
    bookingDraft,
    updateBookingDraft,
    attachedPrescriptionId,
    setAttachedPrescriptionId,
    isCartOpen,
    openCart,
    closeCart,
    collectionMode: preferredCollectionMode,
    setCollectionMode: setPreferredCollectionMode,
    preferredCollectionMode,
    setPreferredCollectionMode,
    orders,
    addOrder,
    updateOrder,
    rescheduleOrder,
    cancelOrder,
    appointments,
    addAppointment,
    syncAppointmentRecord,
    refreshAppointments,
    prescriptionRequests,
    addPrescriptionRequest,
    upsertPrescriptionRequest,
    updatePrescriptionRequest,
    submitPrescriptionUpload,
    deletePrescriptionRequest,
    hasAcceptedRxConsent,
    setHasAcceptedRxConsent,
    rxOfflineDraft,
    queueOfflineRxDraft,
    clearOfflineRxDraft,
    isUploadPrescriptionOpen,
    uploadPrescriptionPrefill,
    openUploadPrescription,
    closeUploadPrescription,
    appNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshNotifications,
    uploadedRecords,
    addUploadedRecord,
    deleteUploadedRecord,
    isUploadReportOpen,
    openUploadReport,
    closeUploadReport,
    isReportStoryOpen,
    openReportStory,
    closeReportStory,
    selectedPincode,
    setSelectedPincode,
    isLocationSheetOpen,
    setIsLocationSheetOpen,
    isHelpSheetOpen,
    helpContextString,
    helpPreselectedAction,
    openHelp,
    closeHelp,
    isShareSheetOpen,
    shareOptions,
    openShare,
    closeShare,
    whatsAppUpdatesEnabled,
    setWhatsAppUpdatesEnabled,
    walletBalance,
    deductWallet,
    hasAnimatedWalletOnLaunch,
    markWalletAnimated,
    hasHomeLoadedOnce,
    markHomeLoaded,
    hasUserCreatedOrder,
    recentlyViewed,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    hasCompletedMemberPrompt,
    isKnowYouBetterOpen,
    openKnowYouBetter,
    closeKnowYouBetter,
    triggerBookNowWithMemberCheck,
    completeKnowYouBetter,
    isCallToBookOpen,
    openCallToBook,
    closeCallToBook,
    callbackTickets,
    submitCallbackTicket,
    verifiedReviews,
    hasVisitedScreen,
    markScreenVisited,
    services: srotasServices,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
