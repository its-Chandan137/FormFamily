import type { AnimationStyle } from '@/types';

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function paletteFromHue(hue: number): {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
} {
  const h = ((hue % 360) + 360) % 360;
  return {
    primaryColor: hslToHex(h, 52, 24),
    secondaryColor: hslToHex(h, 64, 16),
    accentColor: hslToHex((h + 165) % 360, 70, 42),
  };
}

export function hueFromHex(hex?: string): number {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return 235;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 235;
  const d = max - min;
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return Math.round(h * 60);
}

export const QUICK_COLOR_SWATCHES = [
  {
    name: 'Navy & Crimson',
    primaryColor: '#252b69',
    secondaryColor: '#10165e',
    accentColor: '#a52225',
  },
  {
    name: 'Indigo & Coral',
    primaryColor: '#1e1b4b',
    secondaryColor: '#312e81',
    accentColor: '#e11d48',
  },
  {
    name: 'Emerald & Amber',
    primaryColor: '#14532d',
    secondaryColor: '#052e16',
    accentColor: '#d97706',
  },
  {
    name: 'Charcoal & Gold',
    primaryColor: '#18181b',
    secondaryColor: '#09090b',
    accentColor: '#ca8a04',
  },
  {
    name: 'Ocean & Teal',
    primaryColor: '#0f3d5e',
    secondaryColor: '#08263d',
    accentColor: '#0d9488',
  },
] as const;

export const ANIMATION_OPTIONS: {
  value: AnimationStyle;
  label: string;
  description: string;
}[] = [
  {
    value: 'blur-reveal',
    label: 'Cinematic Blur Reveal',
    description: 'Soft focus-in with subtle lift as sections scroll into view',
  },
  {
    value: 'luxury-scale',
    label: 'Luxury Editorial Scale',
    description: 'Silky deceleration with gentle scale-in for high-end polish',
  },
  {
    value: 'fade-up',
    label: 'Smooth Fade Up',
    description: 'Classic crisp upward reveal on scroll',
  },
  {
    value: 'slide-stagger',
    label: 'Editorial Slide In',
    description: 'Refined horizontal glide as each section enters',
  },
  {
    value: 'none',
    label: 'No Animation',
    description: 'Instant static rendering without motion',
  },
];
