'use client';

import type { ReactNode } from 'react';
import {
  Award,
  Check,
  ExternalLink,
  Menu,
  Minus,
  Play,
  Plus,
  Quote,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  getCardBgAppearance,
  type CardBgConfig,
} from '@/lib/builder/sectionStyles';
import { cn } from '@/lib/utils';
import {
  RichHtml,
  SafeImage,
  PillarIcon,
  StatIcon,
  str,
  stripHtml,
  bool,
  num,
  arr,
  type PageSectionRenderContext,
} from './shared';

export function renderHeroSection(
  ctx: PageSectionRenderContext,
): ReactNode | undefined {
  const {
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
  } = ctx;
  switch (element.type) {
    case 'page_header': {
      const logoUrl = str(p.logoUrl);
      const brandName = str(p.brandName, settings.companyName || 'Brand');
      const brandAlt = stripHtml(brandName) || 'Brand';
      const tagline = str(p.tagline);
      const utilityText = str(p.utilityText);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#apply');
      const rawButtons = arr<{ label?: string; href?: string }>(p.buttons);
      const headerButtons =
        rawButtons.length > 0
          ? rawButtons.filter((b) => Boolean(b.label?.trim()))
          : ctaLabel
            ? [{ label: ctaLabel, href: ctaHref }]
            : [];
      const bgStyle = str(p.backgroundStyle, 'light-gradient');
      return (
        <header className="w-full">
          {utilityText ? (
            <div
              className="w-full px-6 py-1.5 text-center text-xs text-white/95"
              style={{ backgroundColor: secondary }}
            >
              <div className="mx-auto max-w-6xl">{utilityText}</div>
            </div>
          ) : null}
          <div
            className={cn(
              'w-full border-b border-black/5 px-6 py-4',
              bgStyle === 'white' && 'bg-white',
              bgStyle === 'dark' && 'text-white',
            )}
            style={
              bgStyle === 'dark'
                ? { backgroundColor: primary }
                : bgStyle === 'light-gradient'
                  ? {
                      background:
                        'linear-gradient(to bottom, #ffffff 0%, rgba(188, 190, 192, 0.3) 100%)',
                    }
                  : undefined
            }
          >
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4">
              <div className="flex flex-1 items-center justify-center gap-3">
                {(() => {
                  const logoImg = (
                    <SafeImage
                      src={logoUrl}
                      alt={brandAlt}
                      className="h-16 w-auto object-contain sm:h-20"
                      fallback={
                        <div className="flex items-center gap-3">
                          <div
                            className="flex size-11 items-center justify-center rounded-md text-sm font-bold tracking-wider text-white"
                            style={{ backgroundColor: primary }}
                          >
                            {(brandAlt || 'BR').slice(0, 2).toUpperCase()}
                          </div>
                          <div className="text-left">
                            <RichHtml
                              html={brandName}
                              className="text-lg font-extrabold tracking-widest uppercase"
                              style={{
                                color: bgStyle === 'dark' ? '#ffffff' : primary,
                              }}
                            />
                            {tagline ? (
                              <RichHtml
                                html={tagline}
                                className="text-xs tracking-wider text-slate-500 uppercase"
                              />
                            ) : null}
                          </div>
                        </div>
                      }
                    />
                  );
                  const logoLink = str(p.logoLinkUrl);
                  return logoLink ? (
                    <a
                      href={logoLink}
                      target={logoLink.startsWith('#') ? undefined : '_blank'}
                      rel={
                        logoLink.startsWith('#')
                          ? undefined
                          : 'noopener noreferrer'
                      }
                      className="inline-flex items-center"
                    >
                      {logoImg}
                    </a>
                  ) : (
                    logoImg
                  );
                })()}
              </div>
              {headerButtons.length > 0 ? (
                <div className="relative flex items-center gap-2.5">
                  {headerButtons.slice(0, 2).map((btn, idx) => (
                    <a
                      key={idx}
                      href={btn.href || '#apply'}
                      className="rounded px-5 py-2 text-xs font-bold tracking-wider text-white uppercase transition hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      {btn.label}
                    </a>
                  ))}
                  {headerButtons.length > 2 ? (
                    <>
                      <button
                        type="button"
                        aria-label={headerMenuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={headerMenuOpen}
                        onClick={() => setHeaderMenuOpen((v) => !v)}
                        className={cn(
                          'inline-flex size-9 items-center justify-center rounded border transition',
                          bgStyle === 'dark'
                            ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100',
                        )}
                      >
                        {headerMenuOpen ? (
                          <X className="size-4" />
                        ) : (
                          <Menu className="size-4" />
                        )}
                      </button>
                      {headerMenuOpen ? (
                        <div className="absolute top-full right-0 z-50 mt-2 min-w-[200px] overflow-hidden rounded-lg border border-slate-200 bg-white py-1.5 shadow-xl">
                          {headerButtons.map((btn, idx) => (
                            <a
                              key={idx}
                              href={btn.href || '#apply'}
                              onClick={() => setHeaderMenuOpen(false)}
                              className="block px-4 py-2 text-xs font-bold tracking-wider text-slate-800 uppercase transition hover:bg-slate-100"
                            >
                              {btn.label}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </header>
      );
    }

    case 'hero_banner': {
      const badgeUrl = str(p.badgeUrl);
      const badgeText = str(p.badgeText);
      const heading = str(p.heading);
      const body = str(p.body);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#apply');
      const secondaryCtaLabel = str(p.secondaryCtaLabel);
      const secondaryCtaHref = str(p.secondaryCtaHref, '#overview');
      const bgImg = str(p.backgroundImageUrl);
      const overlayColor = str(p.overlayColor, secondary);
      const overlayOpacity = num(p.overlayOpacity, 0.82);
      const textAlign = str(p.textAlign, 'center');

      return (
        <section
          className="relative w-full overflow-hidden px-6 py-16 text-white md:py-24"
          style={{ backgroundColor: overlayColor }}
        >
          {bgImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bgImg}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              aria-hidden
            />
          ) : null}
          {!hasCustomBg ? (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
          ) : null}
          <div
            className={cn(
              'relative z-10 mx-auto max-w-4xl space-y-6',
              textAlign === 'left' ? 'text-left' : 'text-center',
            )}
          >
            {badgeUrl || badgeText ? (
              <div
                className={cn(
                  'flex',
                  textAlign === 'left' ? 'justify-start' : 'justify-center',
                )}
              >
                {(() => {
                  const badgeImg = (
                    <SafeImage
                      src={badgeUrl}
                      alt={badgeText || 'Program Badge'}
                      className="h-32 w-auto object-contain drop-shadow-md sm:h-36"
                      fallback={
                        badgeText ? (
                          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase backdrop-blur-sm">
                            <ShieldCheck className="size-4" />
                            {badgeText}
                          </div>
                        ) : null
                      }
                    />
                  );
                  const badgeLink = str(p.badgeLinkUrl);
                  return badgeLink ? (
                    <a
                      href={badgeLink}
                      target={badgeLink.startsWith('#') ? undefined : '_blank'}
                      rel={
                        badgeLink.startsWith('#')
                          ? undefined
                          : 'noopener noreferrer'
                      }
                      className="inline-flex"
                    >
                      {badgeImg}
                    </a>
                  ) : (
                    badgeImg
                  );
                })()}
              </div>
            ) : null}
            {heading ? (
              <RichHtml
                html={heading}
                className="text-2xl leading-tight font-bold tracking-wider uppercase sm:text-3xl md:text-4xl"
              />
            ) : null}
            {body ? (
              <RichHtml
                html={body}
                className="mx-auto max-w-3xl text-base leading-relaxed text-white/90 sm:text-lg"
              />
            ) : null}
            {ctaLabel || secondaryCtaLabel ? (
              <div
                className={cn(
                  'flex flex-wrap items-center gap-3 pt-2',
                  textAlign === 'left' ? 'justify-start' : 'justify-center',
                )}
              >
                {ctaLabel ? (
                  <a
                    href={ctaHref}
                    className="inline-block rounded px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase shadow-lg transition hover:brightness-110"
                    style={{ backgroundColor: accent }}
                  >
                    {ctaLabel}
                  </a>
                ) : null}
                {secondaryCtaLabel ? (
                  <a
                    href={secondaryCtaHref}
                    className="inline-block rounded border border-white/60 bg-white/95 px-8 py-3.5 text-sm font-bold tracking-widest uppercase shadow-lg transition hover:bg-white"
                    style={{ color: primary }}
                  >
                    {secondaryCtaLabel}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'sticky_nav': {
      const bg = str(p.backgroundColor, secondary);
      const sticky = bool(p.sticky, true);
      const links = arr<{ label?: string; href?: string }>(p.links);
      return (
        <nav
          className={cn(
            'z-30 w-full px-4 py-3.5 shadow-md',
            sticky && 'sticky top-0',
          )}
          style={{ backgroundColor: bg }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3">
            {links.map((link, idx) => (
              <a
                key={`${link.label ?? idx}-${idx}`}
                href={link.href || '#'}
                className="rounded px-4 py-2 text-center text-xs font-bold tracking-wider text-white uppercase transition hover:brightness-110"
                style={{
                  backgroundColor: accent,
                  fontFamily: "var(--font-open-sans), 'Open Sans', sans-serif",
                }}
              >
                {link.label || `Link ${idx + 1}`}
              </a>
            ))}
          </div>
        </nav>
      );
    }

    case 'banner_cta': {
      const anchorId = str(p.anchorId);
      const heading = str(p.heading);
      const subtitle = str(p.subtitle);
      const body = str(p.body);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#apply');
      const tone = str(p.tone, 'light');
      const bg = str(p.backgroundColor, tone === 'dark' ? primary : '#f3f4f6');
      const bgImg = str(p.backgroundImageUrl);
      const overlayColor = str(p.overlayColor, bg);
      const overlayOpacity = num(p.overlayOpacity, 0.8);
      const isDark = tone === 'dark';

      return (
        <section
          id={anchorId || undefined}
          className={cn(
            'relative w-full overflow-hidden px-6 py-14 text-center md:py-16',
            isDark ? 'text-white' : 'text-slate-800',
          )}
          style={{ backgroundColor: bg }}
        >
          {bgImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bgImg}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              aria-hidden
            />
          ) : null}
          {bgImg ? (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: overlayOpacity,
              }}
              aria-hidden
            />
          ) : null}
          <div className="relative z-10 mx-auto max-w-4xl space-y-4">
            {heading ? (
              <RichHtml
                html={heading}
                className="text-2xl font-bold tracking-wider uppercase sm:text-3xl"
                style={{ color: isDark ? '#ffffff' : primary }}
              />
            ) : null}
            {subtitle ? (
              <RichHtml
                html={subtitle}
                className={cn(
                  'text-base font-medium sm:text-lg',
                  isDark ? 'text-white/90' : 'text-slate-600',
                )}
              />
            ) : null}
            {body ? (
              <RichHtml
                html={body}
                className={cn(
                  'mx-auto max-w-3xl text-sm leading-relaxed sm:text-base',
                  isDark ? 'text-white/85' : 'text-slate-700',
                )}
              />
            ) : null}
            {ctaLabel ? (
              <div className="pt-2">
                <a
                  href={ctaHref}
                  className="inline-block rounded px-7 py-3 text-xs font-bold tracking-widest text-white uppercase shadow transition hover:brightness-110"
                  style={{ backgroundColor: accent }}
                >
                  {ctaLabel}
                </a>
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'split_feature': {
      const anchorId = str(p.anchorId);
      const imagePosition = str(p.imagePosition, 'left');
      const imageUrl = str(p.imageUrl);
      const imageAlt = str(p.imageAlt, 'Feature image');
      const bgImg = str(p.backgroundImageUrl);
      const eyebrow = str(p.eyebrow);
      const heading = str(p.heading);
      const leadText = str(p.leadText);
      const bullets = arr<string>(p.bullets);
      const features = arr<{ title?: string; description?: string }>(
        p.features,
      );
      const closingNote = str(p.closingNote);
      const buttons = arr<{
        label?: string;
        href?: string;
        videoUrl?: string;
      }>(p.buttons);

      const imageBlock = (
        <div className="relative min-h-[300px] w-full overflow-hidden bg-slate-200 md:min-h-[460px]">
          <SafeImage
            src={imageUrl}
            alt={imageAlt}
            className="h-full w-full object-cover"
            fallback={
              <div
                className="flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-2 p-8 text-center text-white/80"
                style={{
                  background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
                }}
              >
                <Award className="size-12 opacity-60" />
                <span className="text-sm font-medium">{imageAlt}</span>
              </div>
            }
          />
        </div>
      );

      const contentBlock = (
        <div className="relative flex flex-col justify-center overflow-hidden bg-white px-8 py-12 md:px-12 md:py-14">
          {bgImg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgImg}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
              <div className="absolute inset-0 bg-white/50" aria-hidden />
            </>
          ) : null}
          <div className="relative z-10 space-y-4">
            {eyebrow ? (
              <span
                className="inline-block rounded-sm px-3 py-1 text-xs font-bold tracking-widest text-white uppercase"
                style={{ backgroundColor: accent }}
              >
                {eyebrow}
              </span>
            ) : null}
            {heading ? (
              <RichHtml
                html={heading}
                className="text-2xl font-bold tracking-wide uppercase sm:text-3xl"
                style={{ color: primary }}
              />
            ) : null}
            {leadText ? (
              <RichHtml
                html={leadText}
                className="text-sm leading-relaxed text-slate-600 sm:text-base"
              />
            ) : null}
            {bullets.length > 0 ? (
              <ul className="space-y-2 pt-1 text-sm text-slate-700">
                {bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 size-4 shrink-0"
                      style={{ color: accent }}
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {features.length > 0 ? (
              <div className="space-y-4 pt-2">
                {features.map((feat, idx) => (
                  <div key={idx} className="space-y-1">
                    {feat.title ? (
                      <RichHtml
                        html={feat.title}
                        className="text-xs font-bold tracking-wider text-slate-900 uppercase"
                      />
                    ) : null}
                    {feat.description ? (
                      <RichHtml
                        html={feat.description}
                        className="text-sm leading-relaxed text-slate-600"
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
            {closingNote ? (
              <RichHtml
                html={closingNote}
                className="pt-1 text-sm font-semibold text-slate-800"
              />
            ) : null}
            {buttons.length > 0 ? (
              <div className="flex flex-col items-start gap-2.5 pt-3">
                {buttons.map((btn, idx) =>
                  btn.videoUrl ? (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setVideoModalUrl(btn.videoUrl!)}
                      className="inline-flex items-center gap-2 rounded px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:brightness-110"
                      style={{ backgroundColor: accent }}
                    >
                      <Play className="size-3.5 fill-current" />
                      {btn.label || 'Watch Video'}
                    </button>
                  ) : (
                    <a
                      key={idx}
                      href={btn.href || '#'}
                      className="inline-flex items-center gap-2 rounded px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:brightness-110"
                      style={{ backgroundColor: accent }}
                    >
                      {btn.label || 'Learn More'}
                    </a>
                  ),
                )}
              </div>
            ) : null}
          </div>
        </div>
      );

      return (
        <section
          id={anchorId || undefined}
          className="w-full overflow-hidden border-y border-slate-100 bg-white"
        >
          <div
            className={cn(
              'grid',
              isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
            )}
          >
            {imagePosition === 'right' && !isMobile ? (
              <>
                {contentBlock}
                {imageBlock}
              </>
            ) : (
              <>
                {imageBlock}
                {contentBlock}
              </>
            )}
          </div>

          {videoModalUrl ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
              onClick={() => setVideoModalUrl(null)}
            >
              <div
                className="relative w-full max-w-3xl overflow-hidden rounded-lg bg-black shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setVideoModalUrl(null)}
                  className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-900 hover:bg-white"
                  aria-label="Close video"
                >
                  <X className="size-4" />
                </button>
                <div className="aspect-video w-full">
                  <iframe
                    src={videoModalUrl}
                    className="h-full w-full"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    title="Program video"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </section>
      );
    }

    default:
      return undefined;
  }
}
