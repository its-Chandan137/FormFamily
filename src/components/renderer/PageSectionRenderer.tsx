'use client';

import { useState, type ReactNode } from 'react';
import type { FormSettings, FreeformBlock, LayoutElement } from '@/types';
import { getSectionAppearanceStyle } from '@/lib/builder/sectionStyles';
import {
  FreeformObjectLayer,
  getFreeformMinHeight,
} from '@/components/builder/FreeformObjectLayer';
import { cn } from '@/lib/utils';
import {
  AnimatedSection,
  type PageSectionRenderContext,
} from './sections/shared';
import { renderHeroSection } from './sections/heroSections';
import { renderContentSection } from './sections/contentSections';
import { renderFooterOrCardSection } from './sections/footerAndCardsSections';

interface PageSectionRendererProps {
  element: LayoutElement;
  settings: Partial<FormSettings>;
  previewMode?: 'desktop' | 'mobile';
  formChildren?: ReactNode;
}

export function PageSectionRenderer({
  element,
  settings,
  previewMode,
  formChildren,
}: PageSectionRendererProps) {
  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSent, setNewsletterSent] = useState(false);

  if (element.hidden) return null;

  const primary = settings.primaryColor || '#252b69';
  const secondary = settings.secondaryColor || '#10165e';
  const accent = settings.accentColor || '#a52225';
  const animStyle = settings.animationStyle ?? 'blur-reveal';
  const isMobile = previewMode === 'mobile';
  const p = element.props ?? {};

  const appearanceStyle = getSectionAppearanceStyle(p, settings);
  const bgMode = typeof p.sectionBgMode === 'string' ? p.sectionBgMode : '';
  const hasCustomBg = Boolean(
    (typeof p.sectionBgColor === 'string' && p.sectionBgColor.trim()) ||
    bgMode === 'solid' ||
    bgMode === 'gradient' ||
    bgMode === 'image',
  );
  const bgImageUrl =
    typeof p.sectionBgImageUrl === 'string' ? p.sectionBgImageUrl : '';
  const bgOverlayColor =
    typeof p.sectionBgOverlayColor === 'string'
      ? p.sectionBgOverlayColor
      : '#0f172a';
  const bgOverlayOpacity =
    typeof p.sectionBgOverlayOpacity === 'number'
      ? p.sectionBgOverlayOpacity
      : 0.45;

  const ctx: PageSectionRenderContext = {
    element,
    settings,
    p,
    primary,
    secondary,
    accent,
    isMobile,
    hasCustomBg,
    formChildren,
    openAccordion,
    setOpenAccordion,
    headerMenuOpen,
    setHeaderMenuOpen,
    videoModalUrl,
    setVideoModalUrl,
    newsletterEmail,
    setNewsletterEmail,
    newsletterSent,
    setNewsletterSent,
  };

  const content =
    renderHeroSection(ctx) ??
    renderContentSection(ctx) ??
    renderFooterOrCardSection(ctx) ??
    null;
  if (!content) return null;

  const freeformBlocks = Array.isArray(p.freeformBlocks)
    ? (p.freeformBlocks as FreeformBlock[])
    : [];
  const hasCustomText = Boolean(
    typeof p.sectionTextColor === 'string' && p.sectionTextColor.trim(),
  );
  const hasCustomFontSize = Boolean(
    typeof p.sectionFontSize === 'string' && p.sectionFontSize.trim(),
  );
  const hasCustomFontStyle = Boolean(
    typeof p.sectionFontStyle === 'string' && p.sectionFontStyle.trim(),
  );

  const isCompactStrip =
    typeof p.sectionMinHeight === 'number' &&
    p.sectionMinHeight > 0 &&
    p.sectionMinHeight <= 80;

  const styledContent = (
    <div
      style={appearanceStyle}
      className={cn(
        'relative',
        hasCustomBg && '[&>div>*]:!bg-transparent [&>div>*]:!bg-none',
        isCompactStrip &&
          '[&_footer]:!py-1.5 [&_header]:!py-1.5 [&_section]:!py-1.5',
        hasCustomText && '[&_*]:!text-inherit',
        hasCustomFontSize && '[&_li]:!text-[1em] [&_p]:!text-[1em]',
        hasCustomFontStyle &&
          '[&_*]:!font-[inherit] [&_*]:![font-style:inherit]',
      )}
    >
      {bgMode === 'image' && bgImageUrl ? (
        <div
          aria-hidden
          style={{
            backgroundColor: bgOverlayColor,
            opacity: bgOverlayOpacity,
          }}
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
      <div
        className="relative z-10"
        style={
          freeformBlocks.length > 0
            ? { minHeight: `${getFreeformMinHeight(freeformBlocks)}px` }
            : undefined
        }
      >
        {content}
        {freeformBlocks.length > 0 ? (
          <FreeformObjectLayer blocks={freeformBlocks} overlay />
        ) : null}
      </div>
    </div>
  );

  if (element.type === 'sticky_nav') return styledContent;

  return (
    <AnimatedSection
      key={`${element.id}-${animStyle}`}
      style={animStyle}
      immediate={
        element.type === 'page_header' || element.type === 'hero_banner'
      }
    >
      {styledContent}
    </AnimatedSection>
  );
}
