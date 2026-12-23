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

export function renderFooterOrCardSection(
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
    case 'site_footer': {
      const brandName = str(p.brandName, settings.companyName || 'Brand');
      const logoUrl = str(p.logoUrl);
      const watermarkUrl = str(p.watermarkUrl);
      const footerBg = str(p.backgroundColor, '#313233');
      const copyrightBg = str(p.copyrightBackgroundColor, '#1F1F1F');
      const addressLines = arr<string>(p.addressLines);
      const links = arr<{ label?: string; href?: string }>(p.links);
      const newsletterHeading = str(p.newsletterHeading, 'JOIN OUR MISSION');
      const showNewsletter = bool(p.showNewsletter, true);
      const copyrightText = str(p.copyrightText);

      return (
        <footer
          className="relative w-full overflow-hidden text-[#CCCCCC]"
          style={{ backgroundColor: footerBg }}
        >
          {watermarkUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={watermarkUrl}
              alt=""
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-auto -translate-x-1/2 -translate-y-1/2 object-contain opacity-15"
            />
          ) : null}
          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl gap-6 px-6 py-12',
              isMobile
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)]',
            )}
          >
            <div>
              {str(p.logoBackdrop) === 'light' && logoUrl ? (
                <div className="inline-flex rounded-lg bg-white p-2.5 shadow-sm">
                  <SafeImage
                    src={logoUrl}
                    alt={stripHtml(brandName) || 'Brand'}
                    className="h-10 w-auto object-contain"
                  />
                </div>
              ) : (
                <SafeImage
                  src={logoUrl}
                  alt={stripHtml(brandName) || 'Brand'}
                  className="h-12 w-auto object-contain"
                  fallback={
                    <RichHtml
                      html={brandName}
                      className="text-base font-extrabold tracking-widest text-white uppercase"
                    />
                  }
                />
              )}
            </div>
            <div className="min-w-0 space-y-1.5 text-xs leading-relaxed break-words">
              <RichHtml html={brandName} className="font-semibold text-white" />
              {addressLines
                .filter((line) => line.trim().length > 0)
                .map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
            </div>
            <div className="min-w-0 divide-y divide-white/10 text-xs">
              {links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.href || '#'}
                  className="block py-2 break-words text-slate-300 transition hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="min-w-0 space-y-3">
              <RichHtml
                html={newsletterHeading}
                className="text-xs font-bold tracking-wider text-white uppercase"
              />
              {showNewsletter ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        setNewsletterSent(false);
                      }}
                      placeholder="Email"
                      className="w-full rounded bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newsletterEmail.trim()) {
                          setNewsletterSent(true);
                          setNewsletterEmail('');
                        }
                      }}
                      className="shrink-0 rounded px-3 py-1.5 text-xs font-bold text-white uppercase transition hover:brightness-110"
                      style={{ backgroundColor: accent }}
                    >
                      Submit
                    </button>
                  </div>
                  {newsletterSent ? (
                    <p className="text-[11px] text-emerald-400">
                      Subscribed to updates.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          {copyrightText ? (
            <RichHtml
              html={copyrightText}
              className="relative z-10 border-t border-white/10 px-6 py-4 text-center text-[11px] text-[#adadad]"
              style={{ backgroundColor: copyrightBg }}
            />
          ) : null}
        </footer>
      );
    }

    case 'process_steps': {
      const eyebrow = str(p.eyebrow);
      const heading = str(p.heading);
      const subtitle = str(p.subtitle);
      const steps = arr<{
        number?: string;
        color?: string;
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
      }>(p.steps);

      return (
        <section className="w-full bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="space-y-2.5 text-center">
              {eyebrow ? (
                <p
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: primary }}
                >
                  {eyebrow}
                </p>
              ) : null}
              {heading ? (
                <RichHtml
                  html={heading}
                  className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                />
              ) : null}
              {subtitle ? (
                <RichHtml
                  html={subtitle}
                  className="mx-auto max-w-2xl text-sm text-slate-600"
                />
              ) : null}
            </div>
            <div
              className={cn(
                'grid gap-6',
                isMobile
                  ? 'grid-cols-1'
                  : steps.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : steps.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
              )}
            >
              {steps.map((step, idx) => {
                const badgeColor =
                  step.color ||
                  ['#0ABBBC', '#089FD1', primary, accent][idx % 4];
                const cardBg = getCardBgAppearance(step as CardBgConfig);
                return (
                  <div
                    key={idx}
                    style={cardBg.style}
                    className={cn(
                      'relative flex flex-col items-center rounded-2xl border border-slate-200/80 p-6 pt-8 text-center shadow-sm',
                      !cardBg.hasCustomBg && 'bg-white',
                    )}
                  >
                    {cardBg.hasBgImage ? (
                      <div
                        aria-hidden
                        style={{
                          backgroundColor: cardBg.overlayColor,
                          opacity: cardBg.overlayOpacity,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-2xl"
                      />
                    ) : null}
                    <span
                      className="absolute relative -top-4 left-6 z-10 rounded-full px-3 py-1 text-xs font-extrabold tracking-wider text-white shadow-sm"
                      style={{ backgroundColor: badgeColor }}
                    >
                      {step.number || String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-slate-50">
                      {step.iconUrl ? (
                        <SafeImage
                          src={step.iconUrl}
                          alt={stripHtml(step.title || 'Step icon')}
                          className="size-8 object-contain"
                        />
                      ) : (
                        <StatIcon
                          icon={step.icon || 'check'}
                          accent={badgeColor}
                          className="size-8"
                        />
                      )}
                    </div>
                    {step.title ? (
                      <RichHtml
                        html={step.title}
                        className="text-base font-bold text-slate-900"
                      />
                    ) : null}
                    {step.description ? (
                      <RichHtml
                        html={step.description}
                        className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm"
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'service_cards': {
      const eyebrow = str(p.eyebrow);
      const heading = str(p.heading);
      const subtitle = str(p.subtitle);
      const tone = str(p.tone, 'light');
      const isDark = tone === 'dark';
      const columns = num(p.columns, 3);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#apply');
      const cards = arr<{
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
        linkLabel?: string;
        linkHref?: string;
      }>(p.cards);

      return (
        <section
          className={cn(
            'w-full px-6 py-14',
            isDark ? 'text-white' : 'bg-[#f5f6f8] text-slate-900',
          )}
          style={isDark ? { backgroundColor: secondary } : undefined}
        >
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="space-y-2.5 text-center">
              {eyebrow ? (
                <p
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: isDark ? accent : primary }}
                >
                  {eyebrow}
                </p>
              ) : null}
              {heading ? (
                <RichHtml
                  html={heading}
                  className={cn(
                    'text-2xl font-bold tracking-tight sm:text-3xl',
                    isDark ? 'text-white' : 'text-slate-900',
                  )}
                />
              ) : null}
              {subtitle ? (
                <RichHtml
                  html={subtitle}
                  className={cn(
                    'mx-auto max-w-2xl text-sm',
                    isDark ? 'text-white/80' : 'text-slate-600',
                  )}
                />
              ) : null}
            </div>
            <div
              className={cn(
                'grid gap-6',
                isMobile
                  ? 'grid-cols-1'
                  : columns === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
              )}
            >
              {cards.map((card, idx) => {
                const cardBg = getCardBgAppearance(card as CardBgConfig);
                return (
                  <div
                    key={idx}
                    style={cardBg.style}
                    className={cn(
                      'relative flex flex-col rounded-2xl border p-6 shadow-xs transition hover:shadow-md',
                      isDark
                        ? cn(
                            'border-white/15 text-white',
                            !cardBg.hasCustomBg && 'bg-white/5',
                          )
                        : cn(
                            'border-slate-200/80 text-slate-900',
                            !cardBg.hasCustomBg && 'bg-white',
                          ),
                    )}
                  >
                    {cardBg.hasBgImage ? (
                      <div
                        aria-hidden
                        style={{
                          backgroundColor: cardBg.overlayColor,
                          opacity: cardBg.overlayOpacity,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-2xl"
                      />
                    ) : null}
                    <div className="relative z-10 flex flex-1 flex-col">
                      <div
                        className={cn(
                          'mb-4 flex size-12 items-center justify-center rounded-xl',
                          isDark ? 'bg-white/10' : 'bg-slate-100',
                        )}
                      >
                        {card.iconUrl ? (
                          <SafeImage
                            src={card.iconUrl}
                            alt={stripHtml(card.title || 'Service icon')}
                            className="size-8 object-contain"
                          />
                        ) : (
                          <StatIcon
                            icon={card.icon || 'award'}
                            accent={isDark ? '#ffffff' : primary}
                            className="size-8"
                          />
                        )}
                      </div>
                      {card.title ? (
                        <RichHtml
                          html={card.title}
                          className="text-lg font-bold"
                        />
                      ) : null}
                      {card.description ? (
                        <RichHtml
                          html={card.description}
                          className={cn(
                            'mt-2 flex-1 text-sm leading-relaxed',
                            isDark ? 'text-white/80' : 'text-slate-600',
                          )}
                        />
                      ) : null}
                      {card.linkLabel ? (
                        <a
                          href={card.linkHref || '#apply'}
                          className="mt-4 inline-flex items-center text-xs font-bold tracking-wide hover:underline"
                          style={{ color: isDark ? accent : primary }}
                        >
                          {card.linkLabel}
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
            {ctaLabel ? (
              <div className="text-center">
                <a
                  href={ctaHref}
                  className="inline-block rounded-full px-7 py-3 text-xs font-bold tracking-wider text-white uppercase shadow transition hover:brightness-110"
                  style={{ backgroundColor: primary }}
                >
                  {ctaLabel}
                </a>
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'contact_split': {
      const anchorId = str(p.anchorId, 'contact');
      const bgImg = str(p.backgroundImageUrl);
      const overlayColor = str(p.overlayColor, secondary);
      const overlayOpacity = num(p.overlayOpacity, 0.5);
      const leftEyebrow = str(p.leftEyebrow);
      const leftHeading = str(p.leftHeading);
      const leftBody = str(p.leftBody);
      const leftContactItems = arr<string>(p.leftContactItems);
      const rightHeading = str(p.rightHeading);
      const rightBody = str(p.rightBody);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#apply');

      return (
        <section
          id={anchorId || undefined}
          className="relative w-full overflow-hidden px-6 py-16"
          style={{ backgroundColor: overlayColor }}
        >
          {bgImg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgImg}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: overlayColor,
                  opacity: overlayOpacity,
                }}
                aria-hidden
              />
            </>
          ) : null}
          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl items-stretch gap-8',
              isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
            )}
          >
            <div
              className="flex flex-col justify-center space-y-4 rounded-2xl p-8 text-white shadow-xl"
              style={{ backgroundColor: secondary }}
            >
              {leftEyebrow ? (
                <p
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: accent }}
                >
                  {leftEyebrow}
                </p>
              ) : null}
              {leftHeading ? (
                <RichHtml
                  html={leftHeading}
                  className="text-2xl leading-tight font-bold sm:text-3xl"
                />
              ) : null}
              {leftBody ? (
                <RichHtml
                  html={leftBody}
                  className="text-sm leading-relaxed text-white/85"
                />
              ) : null}
              {leftContactItems.filter((x) => x.trim()).length > 0 ? (
                <ul className="space-y-2 border-t border-white/15 pt-4 text-sm text-white/90">
                  {leftContactItems
                    .filter((x) => x.trim())
                    .map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                </ul>
              ) : null}
            </div>

            <div className="flex flex-col justify-center space-y-4 rounded-2xl border border-white/40 bg-white/90 p-8 text-slate-900 shadow-xl backdrop-blur-md">
              {rightHeading ? (
                <RichHtml
                  html={rightHeading}
                  className="text-2xl leading-tight font-bold"
                  style={{ color: primary }}
                />
              ) : null}
              {rightBody ? (
                <RichHtml
                  html={rightBody}
                  className="text-sm leading-relaxed text-slate-700"
                />
              ) : null}
              {ctaLabel ? (
                <div className="pt-2">
                  <a
                    href={ctaHref}
                    className="inline-block rounded-full px-7 py-3 text-xs font-bold tracking-wider text-white uppercase shadow transition hover:brightness-110"
                    style={{ backgroundColor: accent }}
                  >
                    {ctaLabel}
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      );
    }

    case 'section':
    case 'richtext':
    case 'heading': {
      const html =
        str(p.html) ||
        (str(p.title)
          ? `<h2>${str(p.title)}</h2>${str(p.description) ? `<p>${str(p.description)}</p>` : ''}`
          : '') ||
        (str(p.text) ? `<h2>${str(p.text)}</h2>` : '');
      return (
        <section className="w-full px-6 py-8">
          {html ? (
            <div className="mx-auto max-w-6xl">
              <RichHtml html={html} />
            </div>
          ) : null}
        </section>
      );
    }

    default:
      return undefined;
  }
}
