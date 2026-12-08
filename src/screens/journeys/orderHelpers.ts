import { DemoOrder, dataService, CollectionCentre } from '../../data/dataService';
import { formatDemoLabel } from '../../config/demo';
import contactConfig from '../../config/contact';
import { formatUiDate, formatUiDateTime } from '../../utils/formatters';

export type OrderStage =
  | 'booked'
  | 'assigned'
  | 'on_the_way'
  | 'visit_day'
  | 'collected'
  | 'at_lab'
  | 'testing'
  | 'ready'
  | 'cancelled';

export interface StepperRowData {
  key: 'booked' | 'assigned' | 'collected' | 'at_lab' | 'testing' | 'ready';
  title: string;
  description: string;
  timeText: string;
  state: 'done' | 'current' | 'upcoming';
}

export interface ResolvedOrderView {
  stage: OrderStage;
  isLab: boolean;
  isCancelled: boolean;
  isCompleted: boolean;
  isBeforeCollection: boolean;
  showOtpInContactCard: boolean;
  headline: string;
  etaLine: string;
  collectorName: string;
  collectorInitial: string;
  collectorPhone: string;
  labName: string;
  centreName: string;
  centreAddress: string;
  centreHours: string;
  centrePhone: string;
  address: string;
  otpCode: string;
  requiresFasting: boolean;
  stepperRows: StepperRowData[];
}

export function normalizeOrderStage(order: DemoOrder): OrderStage {
  if (order.exception === 'cancelled') return 'cancelled';
  const raw = (order.status || 'Booked').toLowerCase().trim();
  if (raw.includes('cancel')) return 'cancelled';
  if (raw.includes('ready') || raw === 'completed') return 'ready';
  if (raw.includes('test') || raw.includes('process')) return 'testing';
  if (raw.includes('at the lab') || raw.includes('at lab') || raw.includes('received')) return 'at_lab';
  if (raw.includes('collect') && !raw.includes('collector')) return 'collected';
  if (raw.includes('way')) return 'on_the_way';
  if (raw.includes('visit')) return 'visit_day';
  if (raw.includes('collector') || raw.includes('slot') || raw.includes('centre') || raw.includes('assign')) {
    return 'assigned';
  }
  return 'booked';
}

export function orderRequiresFasting(items: string[]): boolean {
  for (const item of items) {
    const pkg = dataService
      .getPackages()
      .find((p) => p.name.toLowerCase() === item.toLowerCase() || p.id.toLowerCase() === item.toLowerCase());
    if (pkg && pkg.fasting && !pkg.fasting.toLowerCase().includes('none')) {
      return true;
    }
    const test = dataService
      .getTests()
      .find((t) => t.name.toLowerCase() === item.toLowerCase() || t.id.toLowerCase() === item.toLowerCase());
    if (test && test.fasting && !test.fasting.toLowerCase().includes('none')) {
      return true;
    }
  }
  return items.some((i) => i.toLowerCase().includes('body') || i.toLowerCase().includes('checkup'));
}

export function getLocalizedOrderItems(items: string[], language: 'en' | 'hi'): string[] {
  return items.map((name) => {
    const pkg = dataService
      .getPackages()
      .find((p) => p.name.toLowerCase() === name.toLowerCase() || p.id.toLowerCase() === name.toLowerCase());
    if (pkg) return dataService.getPackageName(pkg, language);
    const test = dataService
      .getTests()
      .find((t) => t.name.toLowerCase() === name.toLowerCase() || t.id.toLowerCase() === name.toLowerCase());
    if (test) return dataService.getTestName(test, language);
    return name;
  });
}

function getDefaultCentre(selectedCentreName?: string): CollectionCentre | undefined {
  const centres = dataService.getCollectionCentres();
  if (!centres.length) return undefined;
  if (selectedCentreName) {
    const found = centres.find((c) => c.name.toLowerCase() === selectedCentreName.toLowerCase());
    if (found) return found;
  }
  return centres[0];
}

function localizeTimeLabel(text: string, language: 'en' | 'hi'): string {
  const formatted = formatUiDateTime(text);
  if (language !== 'hi') return formatted;
  return formatted
    .replace(/\bJan\b/gi, 'जनवरी')
    .replace(/\bFeb\b/gi, 'फ़रवरी')
    .replace(/\bMar\b/gi, 'मार्च')
    .replace(/\bApr\b/gi, 'अप्रैल')
    .replace(/\bMay\b/gi, 'मई')
    .replace(/\bJun\b/gi, 'जून')
    .replace(/\bJul\b/gi, 'जुलाई')
    .replace(/\bAug\b/gi, 'अगस्त')
    .replace(/\bSep\b/gi, 'सितम्बर')
    .replace(/\bOct\b/gi, 'अक्टूबर')
    .replace(/\bNov\b/gi, 'नवम्बर')
    .replace(/\bDec\b/gi, 'दिसम्बर');
}

function formatStepTime(
  rawTime: string | undefined,
  defaultTime: string,
  state: 'done' | 'current' | 'upcoming',
  aboutTemplate: string,
  language: 'en' | 'hi'
): string {
  const base = localizeTimeLabel(rawTime || defaultTime, language);
  const cleanActual = base.replace(/^About\s+/i, '').replace(/^लगभग\s+/, '');
  if (state === 'done') {
    return cleanActual;
  }
  if (state === 'upcoming') {
    if (language === 'hi') {
      return base.startsWith('लगभग') ? base : aboutTemplate.replace('{time}', cleanActual);
    }
    return /^About\s+/i.test(base) ? base : aboutTemplate.replace('{time}', cleanActual);
  }
  return base;
}

export function resolveOrderView(
  order: DemoOrder,
  strings: any,
  language: 'en' | 'hi'
): ResolvedOrderView {
  const t = strings.journeysFlow || {};
  const st = t.statuses || {};
  const stage = normalizeOrderStage(order);
  const isLab = order.collectionMode === 'lab' || order.type === 'centre_visit';
  const isCancelled = stage === 'cancelled';
  const isCompleted = stage === 'ready';
  const hasFreshSample = order.exception === 'fresh_sample';

  const isBeforeCollection =
    !isCancelled &&
    !hasFreshSample &&
    (stage === 'booked' || stage === 'assigned' || stage === 'on_the_way' || stage === 'visit_day');

  const showOtpInContactCard = isLab
    ? isBeforeCollection
    : !isCancelled && !hasFreshSample && (stage === 'assigned' || stage === 'on_the_way');

  const rawCollectorName = order.collector?.name || (t.collectorDefault || 'Imran');
  const collectorName = formatDemoLabel(rawCollectorName) || rawCollectorName;
  const collectorInitial = collectorName.replace(/^Dr\.\s*/i, '').charAt(0).toUpperCase() || 'C';
  const collectorPhone = order.collector?.phone && !order.collector.phone.includes('X')
    ? order.collector.phone
    : contactConfig.phone;

  const rawLabName = order.labName || 'City Diagnostics Lab';
  const labName = formatDemoLabel(rawLabName) || rawLabName;

  const matchedCentre = getDefaultCentre(order.selectedCentre);
  const centreName = order.selectedCentre || matchedCentre?.name || 'Green Park Collection Centre';
  const centreAddress =
    order.centreAddress || matchedCentre?.address || 'A-12, Green Park Main Market, New Delhi 110016';
  const centreHours = order.centreHours || matchedCentre?.hours || '6:30 AM - 8:00 PM';
  const centrePhone = order.centrePhone || contactConfig.phone;
  const address = order.address || 'A-14, Green Park Main, New Delhi 110016';
  const otpCode = order.otp || '4829';
  const dateLabel = localizeTimeLabel(formatUiDate(order.date), language);
  const windowStr = order.arrivalWindow || order.slot || '07:00-08:00 AM';
  const expectedTime = localizeTimeLabel(
    order.reportExpectedTime || `${formatUiDate(new Date())}, 8:30 PM`,
    language
  );

  let headline = '';
  let etaLine = '';

  if (isCancelled) {
    headline = st.cancelledHeadline || 'Order cancelled';
    etaLine = st.cancelledEta || 'This order was cancelled.';
  } else if (hasFreshSample) {
    headline = st.freshSampleHeadline || 'We need a fresh sample';
    etaLine = st.freshSampleEta || 'Please choose a new slot.';
  } else if (stage === 'ready') {
    headline = st.readyHeadline || 'Your report is ready';
    etaLine = st.readyEta || 'Ready to view.';
  } else if (stage === 'testing') {
    headline = st.testingHeadline || 'Testing in progress';
    etaLine = (st.testingEta || 'Report expected {time}.').replace('{time}', expectedTime);
  } else if (stage === 'at_lab') {
    headline = st.atLabHeadline || 'Received at the lab';
    etaLine = (st.atLabEta || '{lab}.').replace('{lab}', labName);
  } else if (stage === 'collected') {
    headline = st.collectedHeadline || 'Sample collected';
    etaLine = st.collectedEta || 'On its way to the lab.';
  } else if (isLab) {
    if (stage === 'visit_day') {
      headline = st.visitDayHeadline || 'Visit the lab today';
      etaLine = (st.visitDayEta || '{centre}, {hours}.')
        .replace('{centre}', centreName)
        .replace('{hours}', centreHours);
    } else {
      headline = st.slotConfirmedHeadline || 'Slot confirmed';
      etaLine = (st.slotConfirmedEta || '{centre}, {date} {time}.')
        .replace('{centre}', centreName)
        .replace('{date}', dateLabel)
        .replace('{time}', order.slot || '09:00 AM');
    }
  } else {
    if (stage === 'on_the_way') {
      headline = st.onTheWayHeadline || 'On the way';
      etaLine = (st.onTheWayEta || 'Arriving {window}.').replace('{window}', windowStr);
    } else if (stage === 'assigned') {
      headline = st.assignedHeadline || 'Collector assigned';
      etaLine = (st.assignedEta || '{name} will visit you {slot}.')
        .replace('{name}', collectorName)
        .replace('{slot}', order.slot || '07:00-08:00 AM');
    } else {
      headline = st.bookedHomeHeadline || 'Booking confirmed';
      etaLine = st.bookedHomeEta || 'We are assigning your collector.';
    }
  }

  // Stepper index calculation (0..5, 6 when ready)
  let currentIdx = 0;
  if (stage === 'ready') currentIdx = 6;
  else if (stage === 'testing') currentIdx = 4;
  else if (stage === 'at_lab') currentIdx = 3;
  else if (stage === 'collected') currentIdx = 2;
  else if (stage === 'assigned' || stage === 'on_the_way' || stage === 'visit_day') currentIdx = 1;
  else currentIdx = 0;

  const aboutTemplate = t.aboutTimePrefix || (language === 'hi' ? 'लगभग {time}' : 'About {time}');
  const stepTimes = order.stepTimes || {};

  const rawSteps: Array<{
    key: StepperRowData['key'];
    title: string;
    description: string;
    defaultTime: string;
    customTime?: string;
  }> = [
    {
      key: 'booked',
      title: t.stepBooked || 'Booked',
      description: t.stepBookedDesc || 'Your booking is confirmed.',
      defaultTime: `${formatUiDate(new Date(Date.now() - 86400000))}, 9:00 PM`,
      customTime: stepTimes.booked,
    },
    {
      key: 'assigned',
      title: isLab ? t.stepSlotConfirmed || 'Slot confirmed' : t.stepAssigned || 'Collector assigned',
      description: isLab
        ? t.stepSlotConfirmedDesc || 'Your visit is scheduled.'
        : (t.stepAssignedDesc || '{name} will visit you.').replace('{name}', collectorName),
      defaultTime: `${formatUiDate(new Date(Date.now() - 86400000))}, 9:30 PM`,
      customTime: stepTimes.assigned,
    },
    {
      key: 'collected',
      title: t.stepCollected || 'Sample collected',
      description: t.stepCollectedDesc || 'Your sample has been taken.',
      defaultTime: language === 'hi' ? 'सुबह 7:30 बजे' : '7:30 AM',
      customTime: stepTimes.collected,
    },
    {
      key: 'at_lab',
      title: t.stepAtLab || 'At the lab',
      description: (t.stepAtLabDesc || 'Received at {lab}.').replace('{lab}', labName),
      defaultTime: language === 'hi' ? 'सुबह 9:30 बजे' : '9:30 AM',
      customTime: stepTimes.at_lab,
    },
    {
      key: 'testing',
      title: t.stepTesting || 'Testing',
      description: t.stepTestingDesc || 'Your sample is being tested.',
      defaultTime: language === 'hi' ? 'सुबह 11:00 बजे' : '11:00 AM',
      customTime: stepTimes.testing,
    },
    {
      key: 'ready',
      title: t.stepReportReady || 'Report ready',
      description: t.stepReportReadyDesc || 'Your report is ready to view.',
      defaultTime: language === 'hi' ? 'रात 8:30 बजे' : '8:30 PM',
      customTime: stepTimes.ready,
    },
  ];

  const stepperRows: StepperRowData[] = rawSteps.map((row, idx) => {
    const state: StepperRowData['state'] =
      isCancelled
        ? idx === 0
          ? 'done'
          : 'upcoming'
        : idx < currentIdx
        ? 'done'
        : idx === currentIdx
        ? 'current'
        : 'upcoming';

    return {
      key: row.key,
      title: row.title,
      description: row.description,
      timeText: formatStepTime(row.customTime, row.defaultTime, state, aboutTemplate, language),
      state,
    };
  });

  return {
    stage,
    isLab,
    isCancelled,
    isCompleted,
    isBeforeCollection,
    showOtpInContactCard,
    headline,
    etaLine,
    collectorName,
    collectorInitial,
    collectorPhone,
    labName,
    centreName,
    centreAddress,
    centreHours,
    centrePhone,
    address,
    otpCode,
    requiresFasting: orderRequiresFasting(order.items),
    stepperRows,
  };
}
