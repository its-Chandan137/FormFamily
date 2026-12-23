import type { CSSProperties } from 'react';
import type { FormSettings } from '@/types';

export interface LandingFontOption {
  value: string;
  label: string;
  cssFont: string;
}

export const LANDING_PAGE_FONTS: LandingFontOption[] = [
  { value: '', label: 'Page theme default', cssFont: '' },
  {
    value: 'inter',
    label: 'Inter (Clean SaaS)',
    cssFont: "var(--font-sans), 'Inter', sans-serif",
  },
  {
    value: 'exo',
    label: 'Exo (Geometric / JSOC)',
    cssFont: "var(--font-exo), 'Exo', sans-serif",
  },
  {
    value: 'open-sans',
    label: 'Open Sans (Classic)',
    cssFont: "var(--font-open-sans), 'Open Sans', sans-serif",
  },
  {
    value: 'jakarta',
    label: 'Plus Jakarta Sans (Modern)',
    cssFont: "var(--font-jakarta), 'Plus Jakarta Sans', sans-serif",
  },
  {
    value: 'poppins',
    label: 'Poppins (Friendly)',
    cssFont: "var(--font-poppins), 'Poppins', sans-serif",
  },
  {
    value: 'montserrat',
    label: 'Montserrat (Bold Display)',
    cssFont: "var(--font-montserrat), 'Montserrat', sans-serif",
  },
  {
    value: 'dm-sans',
    label: 'DM Sans (Minimal)',
    cssFont: "var(--font-dm-sans), 'DM Sans', sans-serif",
  },
  {
    value: 'roboto',
    label: 'Roboto (Neutral)',
    cssFont: "var(--font-roboto), 'Roboto', sans-serif",
  },
  {
    value: 'lato',
    label: 'Lato (Warm)',
    cssFont: "var(--font-lato), 'Lato', sans-serif",
  },
  {
    value: 'raleway',
    label: 'Raleway (Elegant)',
    cssFont: "var(--font-raleway), 'Raleway', sans-serif",
  },
  {
    value: 'playfair',
    label: 'Playfair Display (Editorial Serif)',
    cssFont: "var(--font-playfair), 'Playfair Display', serif",
  },
  {
    value: 'merriweather',
    label: 'Merriweather (Readable Serif)',
    cssFont: "var(--font-merriweather), 'Merriweather', serif",
  },
];

export const SECTION_FONT_SIZES = [
  { value: '', label: 'Default', px: '' },
  { value: 'sm', label: 'Small (14px)', px: '14px' },
  { value: 'base', label: 'Medium (16px)', px: '16px' },
  { value: 'lg', label: 'Large (18px)', px: '18px' },
  { value: 'xl', label: 'Extra large (20px)', px: '20px' },
] as const;

export const SECTION_FONT_STYLES = [
  { value: '', label: 'Default' },
  { value: 'normal', label: 'Regular' },
  { value: 'medium', label: 'Medium' },
  { value: 'semibold', label: 'Semi-bold' },
  { value: 'bold', label: 'Bold' },
  { value: 'italic', label: 'Italic' },
] as const;

export const GRADIENT_PRESETS = [
  {
    label: 'Royal Indigo',
    value: 'linear-gradient(135deg, #252b69 0%, #10165e 100%)',
  },
  {
    label: 'Crimson Sunset',
    value: 'linear-gradient(135deg, #a3232d 0%, #252b69 100%)',
  },
  {
    label: 'Ocean Breeze',
    value: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
  },
  {
    label: 'Soft Pearl',
    value: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)',
  },
  {
    label: 'Emerald Mint',
    value: 'linear-gradient(135deg, #059669 0%, #0f766e 100%)',
  },
  {
    label: 'Warm Slate',
    value: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
  },
];

export function getSectionAppearanceStyle(
  props: Record<string, unknown>,
  settings: Partial<FormSettings>,
): CSSProperties {
  const style: CSSProperties = {};

  const fontKey =
    typeof props.sectionFontFamily === 'string' ? props.sectionFontFamily : '';
  const fontMatch = LANDING_PAGE_FONTS.find((f) => f.value === fontKey);
  if (fontMatch?.cssFont) {
    style.fontFamily = fontMatch.cssFont;
  } else if (settings.fontFamily === 'exo') {
    style.fontFamily = "var(--font-exo), 'Exo', sans-serif";
  } else if (settings.fontFamily === 'inter') {
    style.fontFamily = "var(--font-sans), 'Inter', sans-serif";
  }

  const sizeKey =
    typeof props.sectionFontSize === 'string' ? props.sectionFontSize : '';
  const sizeMatch = SECTION_FONT_SIZES.find((s) => s.value === sizeKey);
  if (sizeMatch?.px) {
    style.fontSize = sizeMatch.px;
  }

  const fontStyleKey =
    typeof props.sectionFontStyle === 'string' ? props.sectionFontStyle : '';
  if (fontStyleKey === 'italic') {
    style.fontStyle = 'italic';
  } else if (fontStyleKey === 'normal') {
    style.fontWeight = 400;
    style.fontStyle = 'normal';
  } else if (fontStyleKey === 'medium') {
    style.fontWeight = 500;
  } else if (fontStyleKey === 'semibold') {
    style.fontWeight = 600;
  } else if (fontStyleKey === 'bold') {
    style.fontWeight = 700;
  }

  const textColor =
    typeof props.sectionTextColor === 'string'
      ? props.sectionTextColor.trim()
      : '';
  if (textColor) {
    style.color = textColor;
  }

  const bgMode =
    typeof props.sectionBgMode === 'string' ? props.sectionBgMode : '';
  const bgColor =
    typeof props.sectionBgColor === 'string' ? props.sectionBgColor.trim() : '';
  const bgGradient =
    typeof props.sectionBgGradient === 'string'
      ? props.sectionBgGradient.trim()
      : '';
  const bgImageUrl =
    typeof props.sectionBgImageUrl === 'string'
      ? props.sectionBgImageUrl.trim()
      : '';

  if (bgMode === 'gradient' && bgGradient) {
    style.backgroundImage = bgGradient;
  } else if (bgMode === 'image' && bgImageUrl) {
    style.backgroundImage = `url(${bgImageUrl})`;
    style.backgroundSize = 'cover';
    style.backgroundPosition = 'center';
  } else if (bgMode === 'solid' && bgColor) {
    style.backgroundColor = bgColor;
  } else {
    // Legacy fallback when sectionBgMode is unset
    if (bgGradient) {
      style.backgroundImage = bgGradient;
    } else if (bgColor) {
      style.backgroundColor = bgColor;
    }
  }

  if (
    typeof props.sectionMinHeight === 'number' &&
    props.sectionMinHeight > 0
  ) {
    style.minHeight = `${props.sectionMinHeight}px`;
  }

  if (typeof props.sectionPadding === 'number' && props.sectionPadding >= 0) {
    style.paddingTop = `${props.sectionPadding}px`;
    style.paddingBottom = `${props.sectionPadding}px`;
  }

  return style;
}

export interface CardBgConfig {
  bgMode?: 'none' | 'solid' | 'gradient' | 'image';
  bgColor?: string;
  bgGradient?: string;
  bgImageUrl?: string;
  bgOverlayColor?: string;
  bgOverlayOpacity?: number;
}

export function getCardBgAppearance(card: CardBgConfig): {
  style: CSSProperties;
  hasCustomBg: boolean;
  hasBgImage: boolean;
  overlayColor: string;
  overlayOpacity: number;
} {
  const mode = card.bgMode ?? '';
  const bgColor = typeof card.bgColor === 'string' ? card.bgColor.trim() : '';
  const bgGradient =
    typeof card.bgGradient === 'string' ? card.bgGradient.trim() : '';
  const bgImageUrl =
    typeof card.bgImageUrl === 'string' ? card.bgImageUrl.trim() : '';

  const style: CSSProperties = {};
  let hasCustomBg = false;
  let hasBgImage = false;

  if (mode === 'gradient' && bgGradient) {
    style.backgroundImage = bgGradient;
    hasCustomBg = true;
  } else if (mode === 'image' && bgImageUrl) {
    style.backgroundImage = `url(${bgImageUrl})`;
    style.backgroundSize = 'cover';
    style.backgroundPosition = 'center';
    hasCustomBg = true;
    hasBgImage = true;
  } else if (mode === 'solid' && bgColor) {
    style.backgroundColor = bgColor;
    hasCustomBg = true;
  } else if (!mode) {
    if (bgGradient) {
      style.backgroundImage = bgGradient;
      hasCustomBg = true;
    } else if (bgImageUrl) {
      style.backgroundImage = `url(${bgImageUrl})`;
      style.backgroundSize = 'cover';
      style.backgroundPosition = 'center';
      hasCustomBg = true;
      hasBgImage = true;
    } else if (bgColor) {
      style.backgroundColor = bgColor;
      hasCustomBg = true;
    }
  }

  return {
    style,
    hasCustomBg,
    hasBgImage,
    overlayColor:
      typeof card.bgOverlayColor === 'string' && card.bgOverlayColor.trim()
        ? card.bgOverlayColor
        : '#0f172a',
    overlayOpacity:
      typeof card.bgOverlayOpacity === 'number' ? card.bgOverlayOpacity : 0.45,
  };
}
