/**
 * Single switch controlling customer-visible demo labels.
 * Leave true to show demo tags; set to false to show clean names and hide demo-only labels.
 */
export const SHOW_DEMO_LABELS = false;

const STANDALONE_DEMO_LABELS = new Set([
  'partner lab (demo)',
  'पार्टनर लैब (डेमो)',
  'demo partner',
  'डेमो पार्टनर',
  'demo content',
  'डेमो सामग्री',
  'demo link',
  'डेमो लिंक',
]);

/**
 * Formats customer-visible text that contains demo tags or demo-only labels.
 * When SHOW_DEMO_LABELS is true, returns the input unchanged.
 * When SHOW_DEMO_LABELS is false:
 * - Standalone demo-only badges/labels return "" so UI badges can be hidden.
 * - Inline tags like "(Demo)", "(demo)", "(डेमो)", "(demo no. ...)", "-DEMO-" are removed cleanly.
 */
export function formatDemoLabel(value: string): string {
  if (!value || SHOW_DEMO_LABELS) return value;

  const trimmed = value.trim();
  if (STANDALONE_DEMO_LABELS.has(trimmed.toLowerCase())) {
    return '';
  }

  return trimmed
    .replace(/\s*\(demo no\.[^)]*\)/gi, '')
    .replace(/\s*\((?:demo|डेमो)\)/gi, '')
    .replace(/-DEMO-/gi, '-')
    .replace(/\bdemo\s+/gi, '')
    .replace(/डेमो\s+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
