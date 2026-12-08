/**
 * Config flags for Srotas Book via Prescription flow (S0-S9).
 * Centralizes unanswered product decisions from Spec Section 8 so
 * operations/policy can change without rewriting UI flow code.
 */
export interface PrescriptionFlowConfig {
  payAtCollection: boolean;
  advisorHours: string;
  advisorHoursHi: string;
  advisorCallbackMinutes: number;
  advisorOpenHour24: number;
  advisorCloseHour24: number;
  nextMorningHourLabel: string;
  nextMorningHourLabelHi: string;
  prescriptionMaxAgeMonths: number;
  allowPdfAndWhatsAppUpload: boolean;
  verifyBookingMode: 'all' | 'flagged';
  maxPages: number;
  compressThresholdBytes: number;
  readingTimeoutMs: number;
  useGeminiVision: boolean;
  minorAgeCutoffYears: number;
}

export const prescriptionConfig: PrescriptionFlowConfig = {
  payAtCollection: false,
  advisorHours: '7 AM to 10 PM',
  advisorHoursHi: 'सुबह 7 से रात 10 बजे',
  advisorCallbackMinutes: 30,
  advisorOpenHour24: 7,
  advisorCloseHour24: 22,
  nextMorningHourLabel: '9 AM',
  nextMorningHourLabelHi: 'सुबह 9 बजे',
  prescriptionMaxAgeMonths: 6,
  allowPdfAndWhatsAppUpload: true,
  verifyBookingMode: 'all',
  maxPages: 5,
  compressThresholdBytes: 5 * 1024 * 1024,
  readingTimeoutMs: 20000,
  useGeminiVision: true,
  minorAgeCutoffYears: 18,
};

export default prescriptionConfig;
