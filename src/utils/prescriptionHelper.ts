import dataService from '../data/dataService';
import type { PrescriptionStatus, PrescriptionMatchedItem } from '../state/AppContext';
import { formatFastingLabel } from './careHelpers';

export const PRESCRIPTION_STATUS_LIST: PrescriptionStatus[] = [
  'Received',
  'Reviewing',
  'Tests found',
  'Needs a clearer photo',
  'Booked',
  'Closed',
];

export type RxTrackingStage =
  | 'uploaded'
  | 'reviewed'
  | 'tests_confirmed'
  | 'slot_booked'
  | 'collected'
  | 'report_ready';

export const RX_SIX_STAGE_ORDER: RxTrackingStage[] = [
  'uploaded',
  'reviewed',
  'tests_confirmed',
  'slot_booked',
  'collected',
  'report_ready',
];

export interface RxStageLabel {
  key: RxTrackingStage;
  en: string;
  hi: string;
}

export const RX_SIX_STAGE_LABELS: RxStageLabel[] = [
  { key: 'uploaded', en: 'Uploaded', hi: 'अपलोड हुआ' },
  { key: 'reviewed', en: 'Reviewed', hi: 'समीक्षित' },
  { key: 'tests_confirmed', en: 'Tests confirmed', hi: 'जाँचें पक्की' },
  { key: 'slot_booked', en: 'Slot booked', hi: 'स्लॉट बुक' },
  { key: 'collected', en: 'Collected', hi: 'सैंपल लिया गया' },
  { key: 'report_ready', en: 'Report ready', hi: 'रिपोर्ट तैयार' },
];

export function resolveRxTrackingStage(
  req: {
    status: PrescriptionStatus | string;
    trackingStage?: RxTrackingStage;
    linkedOrderId?: string;
  },
  linkedOrder?: { status?: string } | null
): RxTrackingStage {
  if (linkedOrder?.status) {
    const os = linkedOrder.status.toLowerCase();
    if (os.includes('ready') || os.includes('report')) return 'report_ready';
    if (os.includes('collect') || os.includes('lab') || os.includes('testing')) return 'collected';
    if (os.includes('booked') || os.includes('assign') || os.includes('way')) return 'slot_booked';
  }
  if (req.trackingStage) return req.trackingStage;
  switch (req.status) {
    case 'Booked':
      return 'slot_booked';
    case 'Tests found':
      return 'reviewed';
    case 'Reviewing':
    case 'Received':
    case 'Needs a clearer photo':
    default:
      return 'uploaded';
  }
}

export function getRxStageLabel(stage: RxTrackingStage, language: string = 'en'): string {
  const found = RX_SIX_STAGE_LABELS.find((s) => s.key === stage);
  if (!found) return stage;
  return language === 'hi' ? found.hi : found.en;
}

export interface PrescriptionStatusStyle {
  bg: string;
  text: string;
  border: string;
  dot: string;
  kind: 'received' | 'reviewing' | 'found' | 'clearer' | 'booked' | 'closed';
}

export function getPrescriptionStatusLabel(
  status: PrescriptionStatus | string,
  strings?: any,
  language: string = 'en'
): string {
  const rxStr = strings?.rxStatus;
  switch (status) {
    case 'Received':
      return rxStr?.received || (language === 'hi' ? 'प्राप्त' : 'Received');
    case 'Reviewing':
    case 'Under review':
      return rxStr?.reviewing || (language === 'hi' ? 'समीक्षा में' : 'Reviewing');
    case 'Tests found':
      return rxStr?.testsFound || (language === 'hi' ? 'जाँचें मिलीं' : 'Tests found');
    case 'Needs a clearer photo':
      return (
        rxStr?.needsClearerPhoto ||
        (language === 'hi' ? 'साफ़ फ़ोटो चाहिए' : 'Needs a clearer photo')
      );
    case 'Booked':
      return rxStr?.booked || (language === 'hi' ? 'बुक हुई' : 'Booked');
    case 'Closed':
      return rxStr?.closed || (language === 'hi' ? 'बंद' : 'Closed');
    default:
      return rxStr?.reviewing || (language === 'hi' ? 'समीक्षा में' : 'Reviewing');
  }
}

export function getPrescriptionStatusStyle(
  status: PrescriptionStatus | string
): PrescriptionStatusStyle {
  switch (status) {
    case 'Received':
      return {
        bg: 'bg-[#EAF6F6]',
        text: 'text-[#0C6478]',
        border: 'border-[#0C6478]/20',
        dot: 'bg-[#0C6478]',
        kind: 'received',
      };
    case 'Reviewing':
    case 'Under review':
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-800',
        border: 'border-amber-200',
        dot: 'bg-amber-500',
        kind: 'reviewing',
      };
    case 'Tests found':
      return {
        bg: 'bg-[#1E9E6A]/12',
        text: 'text-[#1E9E6A]',
        border: 'border-[#1E9E6A]/25',
        dot: 'bg-[#1E9E6A]',
        kind: 'found',
      };
    case 'Needs a clearer photo':
      return {
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
        dot: 'bg-rose-600',
        kind: 'clearer',
      };
    case 'Booked':
      return {
        bg: 'bg-[#1E9E6A]/12',
        text: 'text-[#1E9E6A]',
        border: 'border-[#1E9E6A]/25',
        dot: 'bg-[#1E9E6A]',
        kind: 'booked',
      };
    case 'Closed':
    default:
      return {
        bg: 'bg-gray-100',
        text: 'text-[#5B7186]',
        border: 'border-gray-200',
        dot: 'bg-[#5B7186]',
        kind: 'closed',
      };
  }
}

export interface ResolvedMatchedItem {
  id: string;
  type: 'test' | 'package';
  name: string;
  localizedName: string;
  writtenText?: string;
  price: number;
  fastingRaw: string;
  fastingLabel: string;
  reportHours: number;
  homeCollection: boolean;
  mrp?: number;
}

/**
 * Resolves PrescriptionMatchedItem[] against the live v2.4 catalogue.
 */
export function resolveMatchedCatalogueItems(
  matchedItems: PrescriptionMatchedItem[] | undefined,
  language: string = 'en'
): ResolvedMatchedItem[] {
  if (!matchedItems || matchedItems.length === 0) return [];

  const resolved: ResolvedMatchedItem[] = [];

  for (const entry of matchedItems) {
    if (entry.type === 'package') {
      const pkg = dataService.getPackageById(entry.id);
      if (!pkg) continue;
      resolved.push({
        id: pkg.id,
        type: 'package',
        name: pkg.name,
        localizedName: dataService.getPackageName(pkg, language),
        writtenText: entry.writtenText,
        price: pkg.price,
        fastingRaw: pkg.fasting,
        fastingLabel: formatFastingLabel(pkg.fasting, language),
        reportHours: pkg.reportHours,
        homeCollection: !dataService.isPartnerOnly(pkg),
        mrp: pkg.mrp,
      });
    } else {
      const test = dataService.getTestById(entry.id);
      if (!test) continue;
      resolved.push({
        id: test.id,
        type: 'test',
        name: test.name,
        localizedName: dataService.getTestName(test, language),
        writtenText: entry.writtenText,
        price: test.price,
        fastingRaw: test.fasting,
        fastingLabel: formatFastingLabel(test.fasting, language),
        reportHours: test.reportHours,
        homeCollection: !dataService.isPartnerOnly(test),
        mrp: test.mrp,
      });
    }
  }

  return resolved;
}
