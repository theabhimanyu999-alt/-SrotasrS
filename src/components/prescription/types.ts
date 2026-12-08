import type {
  MatchedTestRow,
  UnavailableTestRow,
  VisionAnalysisResponse,
} from '../../utils/prescriptionMatcher';
import type { PackageItem } from '../../data/dataService';

export type RxFlowStep = 's0' | 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8';

export interface RxPageDraft {
  id: string;
  name: string;
  source: 'camera' | 'gallery' | 'pdf';
  originalDataUrl: string;
  processedDataUrl: string;
  mimeType: string;
  sizeBytes: number;
  wasCompressed?: boolean;
  clarity: 'good' | 'blurry' | 'dark' | 'glare';
  rotationDeg: number;
  documentMode: boolean;
  crop: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface RxWorkingSession {
  rxId: string;
  pages: RxPageDraft[];
  notes: string;
  patientName: string;
  guardianName: string;
  selectedAddressId: string;
  selectedDateIndex: number;
  selectedSlot: string;
  useWallet: boolean;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'pay_at_collection';
  doctorName: string;
  clinicName: string;
  prescribedDate: string;
  detectedPatientName: string;
  visionResult: VisionAnalysisResponse | null;
  matchedRows: MatchedTestRow[];
  unavailableRows: UnavailableTestRow[];
  needsTeamLines: string[];
  switchedPackage: PackageItem | null;
  dismissedSmartSaving: boolean;
  confirmedOrderId: string | null;
  confirmedPartnerCallback: boolean;
  advisorReason?: 'timeout' | 'unreadable' | 'user_requested' | 'error';
}
