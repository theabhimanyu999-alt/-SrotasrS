export interface RecordTestValue {
  test: string;
  value: number;
  unit: string;
  range_low: number;
  range_high: number;
  status: 'above' | 'below' | 'in';
  history?: Array<{ date: string; value: number }>;
  normalLimit?: number;
  showsNote: string;
}

export interface RecordItem {
  id: string;
  type: 'report' | 'prescription';
  title: string;
  date: string;
  dateFormatted: string;
  monthKey: string;
  patient: string;
  lab: string;
  status: 'ready' | 'processing' | 'under_review';
  summary?: string;
  values?: RecordTestValue[];
  prescriptionDetails?: {
    rxNumber: string;
    doctorName: string;
    clinic: string;
    notes: string;
  };
  expectedReadyTime?: string;
}

export const initialRecords: RecordItem[] = [
  {
    id: 'rec-1',
    type: 'report',
    title: 'Full Body Checkup',
    date: '2026-09-20',
    dateFormatted: '20 Sep 2026',
    monthKey: 'September 2026',
    patient: 'Rahul Sharma',
    lab: 'City Diagnostics Lab',
    status: 'ready',
    summary: '4 in range, 1 to discuss',
    values: [
      {
        test: 'Fasting glucose',
        value: 92,
        unit: 'mg/dL',
        range_low: 70,
        range_high: 100,
        status: 'in',
        showsNote: 'Measures blood glucose concentration after an 8 to 10-hour overnight fast.',
      },
      {
        test: 'TSH',
        value: 2.4,
        unit: 'mIU/L',
        range_low: 0.4,
        range_high: 4.0,
        status: 'in',
        showsNote: 'Evaluates thyroid-stimulating hormone produced by the pituitary gland.',
      },
      {
        test: 'Hemoglobin',
        value: 14.2,
        unit: 'g/dL',
        range_low: 13.0,
        range_high: 17.0,
        status: 'in',
        showsNote: 'Measures the oxygen-carrying protein inside red blood cells to assess blood health.',
      },
      {
        test: 'Total Cholesterol',
        value: 185,
        unit: 'mg/dL',
        range_low: 0,
        range_high: 200,
        status: 'in',
        showsNote: 'Measures blood lipids to evaluate cardiovascular wellness balance.',
      },
      {
        test: 'HbA1c',
        value: 5.9,
        unit: '%',
        range_low: 4.0,
        range_high: 5.6,
        status: 'above',
        history: [
          { date: '18 Sep 2025', value: 5.6 },
          { date: '10 Mar 2026', value: 5.8 },
          { date: '20 Sep 2026', value: 5.9 },
        ],
        normalLimit: 5.6,
        showsNote: 'Shows average blood glucose level over the previous 2 to 3 months to monitor glycemic trend.',
      },
    ],
  },
  {
    id: 'rec-2',
    type: 'report',
    title: 'Thyroid Profile',
    date: '2026-08-14',
    dateFormatted: '14 Aug 2026',
    monthKey: 'August 2026',
    patient: 'Rahul Sharma',
    lab: 'City Diagnostics Lab',
    status: 'ready',
    summary: '3 in range, 0 to discuss',
    values: [
      {
        test: 'TSH',
        value: 2.1,
        unit: 'mIU/L',
        range_low: 0.4,
        range_high: 4.0,
        status: 'in',
        history: [
          { date: '15 Aug 2025', value: 2.3 },
          { date: '14 Aug 2026', value: 2.1 },
        ],
        normalLimit: 4.0,
        showsNote: 'Measures pituitary thyroid-stimulating hormone regulation.',
      },
      {
        test: 'Total T3',
        value: 1.2,
        unit: 'ng/mL',
        range_low: 0.8,
        range_high: 2.0,
        status: 'in',
        showsNote: 'Measures circulating triiodothyronine active hormone in blood.',
      },
      {
        test: 'Total T4',
        value: 8.4,
        unit: 'ug/dL',
        range_low: 5.1,
        range_high: 14.1,
        status: 'in',
        showsNote: 'Measures thyroxine to assess overall thyroid secretion.',
      },
    ],
  },
];

export const getRecordById = (id: string): RecordItem | undefined => {
  return initialRecords.find((r) => r.id === id);
};

export const getRecordDisclaimer = (): string => {
  return 'Ranges are as printed by the lab. This is not a diagnosis. Please discuss your results with a doctor.';
};
