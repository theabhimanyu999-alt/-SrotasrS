/**
 * Utility formatters for Srotas
 * In accordance with Section 2 & 4 of the Bible:
 * - Currency: Rs or ₹ with tabular numbers
 * - Package savings: mrp - price
 * - No diagnosis claims, no fake urgency
 */

export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function calculateSavings(sumIndividual: number, packagePrice: number): number {
  return Math.max(0, sumIndividual - packagePrice);
}

export function formatReportTime(hours: number): string {
  if (hours < 24) {
    return `${hours} hrs`;
  }
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function formatWaitTime(mins: number): string {
  return `~${mins} min wait`;
}

const UI_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatUiDate(input: string | Date | number | undefined | null): string {
  const formatDateObj = (d: Date): string =>
    `${d.getDate()} ${UI_MONTHS[d.getMonth()]} ${d.getFullYear()}`;

  if (input === undefined || input === null || input === '') {
    return formatDateObj(new Date());
  }
  if (input instanceof Date || typeof input === 'number') {
    const d = input instanceof Date ? input : new Date(input);
    return isNaN(d.getTime()) ? '' : formatDateObj(d);
  }

  const raw = String(input).trim();
  if (!raw) return formatDateObj(new Date());

  const lower = raw.toLowerCase();
  const base = new Date();
  if (lower.startsWith('today') || raw.startsWith('आज')) {
    return formatDateObj(base);
  }
  if (lower.startsWith('tomorrow') || (raw.startsWith('कल') && !raw.includes(':'))) {
    const d = new Date(base);
    d.setDate(d.getDate() + 1);
    return formatDateObj(d);
  }
  if (lower.startsWith('yesterday')) {
    const d = new Date(base);
    d.setDate(d.getDate() - 1);
    return formatDateObj(d);
  }
  if (lower.startsWith('day after')) {
    const d = new Date(base);
    d.setDate(d.getDate() + 2);
    return formatDateObj(d);
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    if (month >= 0 && month < 12 && day >= 1 && day <= 31) {
      return `${day} ${UI_MONTHS[month]} ${year}`;
    }
  }

  const dMonYear = raw.match(/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/);
  if (dMonYear) {
    const day = Number(dMonYear[1]);
    const monIdx = UI_MONTHS.findIndex((m) => m.toLowerCase() === dMonYear[2].slice(0, 3).toLowerCase());
    if (monIdx !== -1) {
      return `${day} ${UI_MONTHS[monIdx]} ${dMonYear[3]}`;
    }
  }

  const dMonNoYear = raw.match(/(?:[A-Za-z]{3},\s*)?(\d{1,2})\s+([A-Za-z]{3,9})(?:\b|$)/);
  if (dMonNoYear) {
    const day = Number(dMonNoYear[1]);
    const monIdx = UI_MONTHS.findIndex((m) => m.toLowerCase() === dMonNoYear[2].slice(0, 3).toLowerCase());
    if (monIdx !== -1) {
      return `${day} ${UI_MONTHS[monIdx]} ${base.getFullYear()}`;
    }
  }

  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    return formatDateObj(parsed);
  }

  return raw;
}

export function formatUiDateTime(input: string | undefined | null): string {
  if (!input) return '';
  const raw = String(input).trim();
  const bulletIdx = raw.indexOf('•');
  if (bulletIdx !== -1) {
    const datePart = raw.slice(0, bulletIdx).trim();
    const rest = raw.slice(bulletIdx + 1).trim();
    return `${formatUiDate(datePart)} • ${rest}`;
  }
  const commaIdx = raw.indexOf(',');
  if (commaIdx !== -1) {
    const datePart = raw.slice(0, commaIdx).trim();
    const rest = raw.slice(commaIdx + 1).trim();
    if (/^\d{1,2}:\d{2}/.test(rest)) {
      return `${formatUiDate(datePart)}, ${rest}`;
    }
  }
  if (/^\d{1,2}:\d{2}\s*(AM|PM)$/i.test(raw)) {
    return `${formatUiDate(new Date())}, ${raw}`;
  }
  if (/^just now$/i.test(raw)) {
    return formatUiDate(new Date());
  }
  return formatUiDate(raw);
}

