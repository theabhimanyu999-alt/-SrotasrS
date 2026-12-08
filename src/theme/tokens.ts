/**
 * Srotas Design System v1 Tokens
 * Single source of truth for colour, typography, spacing, radius, elevation, and motion.
 */

export const designTokens = {
  colors: {
    teal950: '#072F3A',
    teal900: '#0B3C49',
    teal700: '#0F5C6B',
    teal500: '#138A94',
    mint300: '#7EE0C3',
    mint100: '#D6F3EA',
    mint50: '#EAF7F4',
    surface: '#F3F9F9',
    white: '#FFFFFF',
    ink: '#0B2B33',
    slate: '#5B7480',
    line: '#DCE8EA',
    coral: '#E8503A',
    amber: '#F4A62A',
    success: '#1E9E6A',
    danger: '#D64545',
    lilac100: '#ECE8FA',
    sky100: '#E3F1FB',
    rose100: '#FBE7EE',
  },
  gradients: {
    header: 'linear-gradient(160deg, #072F3A 0%, #0F5C6B 100%)',
    heroMesh: 'linear-gradient(155deg, #072F3A 0%, #0B3C49 52%, #0F5C6B 100%)',
    pillActive: 'linear-gradient(135deg, #0B3C49 0%, #0F5C6B 65%, #138A94 100%)',
  },
  typography: {
    fontFamily:
      '"Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, -apple-system, "Segoe UI", sans-serif',
    scale: {
      display: { size: '28px', weight: 800, lineHeight: '34px' },
      h1: { size: '22px', weight: 700, lineHeight: '28px' },
      h2: { size: '18px', weight: 700, lineHeight: '24px' },
      h3: { size: '16px', weight: 600, lineHeight: '22px' },
      body: { size: '14px', weight: 500, lineHeight: '21px' },
      caption: { size: '12px', weight: 500, lineHeight: '16px' },
      micro: { size: '11px', weight: 600, lineHeight: '14px', tracking: '0.04em' },
    },
  },
  spacing: {
    gridUnit: 4,
    pagePadding: 16,
    cardGap: 12,
    sectionGap: 28,
    maxContentWidth: 480,
    minTapTarget: 44,
    bottomNavHeight: 72,
    bottomNavOffset: 12,
  },
  radius: {
    chip: '999px',
    button: '14px',
    card: '18px',
    hero: '28px',
    sheet: '28px',
    image: '16px',
  },
  elevation: {
    e1: '0 1px 2px rgba(7, 47, 58, 0.06)',
    e2: '0 6px 18px rgba(7, 47, 58, 0.10)',
    e3: '0 14px 36px rgba(7, 47, 58, 0.16)',
  },
  motion: {
    durations: {
      pressMs: 120,
      smallMs: 200,
      pageMs: 320,
      heroMs: 480,
    },
    easing: [0.2, 0.8, 0.2, 1] as const,
    easingCss: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    pressScale: 0.97,
  },
} as const;

export default designTokens;
