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

export function renderContentSection(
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
    case 'testimonial': {
      const eyebrowHeading = str(p.eyebrowHeading);
      const eyebrowSubtitle = str(p.eyebrowSubtitle);
      const quote = str(p.quote);
      const attribution = str(p.attribution);
      const imageUrl = str(p.imageUrl);
      const imageAlt = str(p.imageAlt, 'Testimonial');
      const imageFit = str(p.imageFit, 'cover');
      const bgImg = str(p.backgroundImageUrl);

      return (
        <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#eef3f9] via-white to-[#e6edf6] px-6 py-14">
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
          <div className="relative z-10 mx-auto max-w-6xl space-y-10">
            {eyebrowHeading ? (
              <div className="space-y-2 text-center">
                <RichHtml
                  html={eyebrowHeading}
                  className="text-2xl font-bold tracking-wider uppercase"
                  style={{ color: primary }}
                />
                {eyebrowSubtitle ? (
                  <RichHtml
                    html={eyebrowSubtitle}
                    className="text-sm text-slate-600 sm:text-base"
                  />
                ) : null}
              </div>
            ) : null}

            <div
              className={cn(
                'grid items-center gap-8',
                isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12',
              )}
            >
              <div className="space-y-4 md:col-span-6">
                <Quote
                  className="size-9 rotate-180 opacity-80"
                  style={{ color: primary }}
                />
                <RichHtml
                  html={quote}
                  className="text-lg leading-snug font-bold tracking-wide text-slate-900 sm:text-xl"
                />
                {attribution ? (
                  <RichHtml
                    html={attribution}
                    className="text-sm font-medium text-slate-500"
                  />
                ) : null}
              </div>
              <div
                className={cn(
                  'overflow-hidden rounded-lg shadow-md md:col-span-6',
                  imageFit === 'contain' && 'bg-white p-6',
                )}
              >
                <SafeImage
                  src={imageUrl}
                  alt={imageAlt}
                  className={cn(
                    'h-64 w-full md:h-72',
                    imageFit === 'contain' ? 'object-contain' : 'object-cover',
                  )}
                  fallback={
                    <div className="flex h-64 w-full items-center justify-center bg-slate-200 text-sm text-slate-500">
                      {imageAlt}
                    </div>
                  }
                />
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'icon_pillars': {
      const heading = str(p.heading);
      const subtitle = str(p.subtitle);
      const bgImg = str(p.backgroundImageUrl);
      const overlayColor = str(p.overlayColor, secondary);
      const overlayOpacity = num(p.overlayOpacity, 0.72);
      const pillars = arr<{
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
      }>(p.pillars);

      return (
        <section
          className="relative w-full overflow-hidden px-6 py-16 text-center text-white"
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
          <div className="relative z-10 mx-auto max-w-5xl space-y-10">
            <div className="space-y-3">
              {heading ? (
                <RichHtml
                  html={heading}
                  className="text-2xl font-bold tracking-wider uppercase sm:text-3xl"
                />
              ) : null}
              {subtitle ? (
                <RichHtml
                  html={subtitle}
                  className="mx-auto max-w-2xl text-sm text-white/90 sm:text-base"
                />
              ) : null}
            </div>
            <div
              className={cn(
                'grid gap-8',
                isMobile
                  ? 'grid-cols-1'
                  : pillars.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-3',
              )}
            >
              {pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-3 px-6 py-4"
                >
                  {pillar.iconUrl ? (
                    <SafeImage
                      src={pillar.iconUrl}
                      alt={pillar.title || 'Pillar icon'}
                      className="size-24 object-contain"
                    />
                  ) : (
                    <PillarIcon icon={pillar.icon || 'award'} />
                  )}
                  {pillar.title ? (
                    <RichHtml
                      html={pillar.title}
                      className="text-lg font-bold tracking-wider uppercase"
                    />
                  ) : null}
                  {pillar.description ? (
                    <RichHtml
                      html={pillar.description}
                      className="text-xs text-white/80"
                    />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'stats_grid': {
      const introTitle = str(p.introTitle);
      const introBody = str(p.introBody);
      const introFootnote = str(p.introFootnote);
      const introColor = str(p.introColor, secondary);
      const stats = arr<{
        icon?: string;
        iconUrl?: string;
        value?: string;
        description?: string;
      }>(p.stats);

      const stackIntroOnTop = stats.length === 4;

      return (
        <section className="w-full bg-[#f7f7f7]">
          {stackIntroOnTop && (introTitle || introBody || introFootnote) ? (
            <div
              className="flex flex-col items-center justify-center space-y-2 px-6 py-8 text-center text-white"
              style={{ backgroundColor: introColor }}
            >
              {introTitle ? (
                <RichHtml
                  html={introTitle}
                  className="text-xl font-bold tracking-wider uppercase sm:text-2xl"
                />
              ) : null}
              {introBody ? (
                <RichHtml
                  html={introBody}
                  className="max-w-2xl text-sm text-white/90"
                />
              ) : null}
              {introFootnote ? (
                <RichHtml
                  html={introFootnote}
                  className="text-xs text-white/70 italic"
                />
              ) : null}
            </div>
          ) : null}
          <div
            className={cn(
              'grid',
              isMobile
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
            )}
          >
            {!stackIntroOnTop ? (
              <div
                className="flex flex-col justify-center space-y-3 p-8 text-white"
                style={{ backgroundColor: introColor }}
              >
                {introTitle ? (
                  <RichHtml
                    html={introTitle}
                    className="text-lg font-bold tracking-wider uppercase"
                  />
                ) : null}
                {introBody ? (
                  <RichHtml
                    html={introBody}
                    className="text-sm text-white/90"
                  />
                ) : null}
                {introFootnote ? (
                  <RichHtml
                    html={introFootnote}
                    className="text-xs text-white/70 italic"
                  />
                ) : null}
              </div>
            ) : null}
            {stats.map((stat, idx) => {
              const cardBg = getCardBgAppearance(stat as CardBgConfig);
              return (
                <div
                  key={idx}
                  style={cardBg.style}
                  className={cn(
                    'relative flex flex-col items-center justify-center space-y-3 border-t border-slate-200/80 p-8 text-center sm:border-t-0 sm:border-l',
                    !cardBg.hasCustomBg &&
                      (idx % 2 === 1 ? 'bg-[#f2f2f2]' : 'bg-[#f7f7f7]'),
                  )}
                >
                  {cardBg.hasBgImage ? (
                    <div
                      aria-hidden
                      style={{
                        backgroundColor: cardBg.overlayColor,
                        opacity: cardBg.overlayOpacity,
                      }}
                      className="pointer-events-none absolute inset-0"
                    />
                  ) : null}
                  <div className="relative z-10 flex flex-col items-center space-y-3">
                    {stat.iconUrl ? (
                      <SafeImage
                        src={stat.iconUrl}
                        alt={stat.value || 'Stat icon'}
                        className="h-14 w-auto object-contain"
                      />
                    ) : (
                      <StatIcon icon={stat.icon || 'award'} accent={primary} />
                    )}
                    <RichHtml
                      html={stat.value ?? ''}
                      className="text-4xl font-extrabold tracking-tight"
                      style={{ color: primary }}
                    />
                    {stat.description ? (
                      <RichHtml
                        html={stat.description}
                        className="max-w-xs text-xs leading-relaxed text-slate-600 sm:text-sm"
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    case 'logo_strip': {
      const heading = str(p.heading);
      const subtitle = str(p.subtitle);
      const bannerImageUrl = str(p.bannerImageUrl);
      const bgImg = str(p.backgroundImageUrl);
      const logos = arr<{ name?: string; imageUrl?: string; href?: string }>(
        p.logos,
      );
      const visibleLogos = logos.filter(
        (l) => Boolean(l.imageUrl?.trim()) || Boolean(l.name?.trim()),
      );
      const hasLogoImages = visibleLogos.some((l) =>
        Boolean(l.imageUrl?.trim()),
      );
      const showBanner = Boolean(bannerImageUrl) && !hasLogoImages;
      const showLogosGrid = !showBanner && visibleLogos.length > 0;
      const logoRows: (typeof visibleLogos)[] = [];
      for (let i = 0; i < visibleLogos.length; i += 6) {
        logoRows.push(visibleLogos.slice(i, i + 6));
      }

      return (
        <section className="relative w-full overflow-hidden border-y border-slate-100 bg-white px-6 py-12 text-center">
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
          <div className="relative z-10 mx-auto max-w-6xl space-y-6">
            {heading ? (
              <RichHtml
                html={heading}
                className="text-xl font-bold tracking-wider uppercase"
                style={{ color: primary }}
              />
            ) : null}
            {subtitle ? (
              <RichHtml html={subtitle} className="text-sm text-slate-600" />
            ) : null}
            {showBanner ? (
              <SafeImage
                src={bannerImageUrl}
                alt={heading || 'Sponsors'}
                className="mx-auto max-h-24 w-auto object-contain"
              />
            ) : null}
            {showLogosGrid ? (
              <div className="space-y-6 pt-2">
                {logoRows.map((row, rowIdx) => (
                  <div
                    key={rowIdx}
                    className={cn(
                      'flex items-center justify-center gap-6',
                      isMobile
                        ? 'flex-wrap'
                        : 'flex-wrap md:flex-nowrap md:gap-8',
                    )}
                  >
                    {row.map((logo, idx) => {
                      const logoImg = (
                        <SafeImage
                          src={logo.imageUrl}
                          alt={logo.name || 'Sponsor'}
                          className="h-16 w-auto max-w-full object-contain sm:h-20"
                          fallback={
                            <span className="rounded-lg border border-slate-200/80 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs">
                              {logo.name || `Sponsor ${rowIdx * 6 + idx + 1}`}
                            </span>
                          }
                        />
                      );
                      return (
                        <div
                          key={idx}
                          className={cn(
                            'flex items-center justify-center',
                            !isMobile && 'md:min-w-0 md:flex-1',
                          )}
                        >
                          {logo.href?.trim() ? (
                            <a
                              href={logo.href.trim()}
                              target={
                                logo.href.trim().startsWith('#')
                                  ? undefined
                                  : '_blank'
                              }
                              rel={
                                logo.href.trim().startsWith('#')
                                  ? undefined
                                  : 'noopener noreferrer'
                              }
                              className="inline-flex items-center justify-center"
                            >
                              {logoImg}
                            </a>
                          ) : (
                            logoImg
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case 'content_columns': {
      const anchorId = str(p.anchorId);
      const tone = str(p.tone, 'dark');
      const bg = str(p.backgroundColor, tone === 'dark' ? primary : '#f3f4f6');
      const bgImg = str(p.backgroundImageUrl);
      const isDark = tone === 'dark';
      const columns = arr<{
        heading?: string;
        blocks?: {
          subheading?: string;
          text?: string;
          bullets?: string[];
        }[];
        footnote?: string;
      }>(p.columns);

      return (
        <section
          id={anchorId || undefined}
          className={cn(
            'relative w-full overflow-hidden px-6 py-14',
            isDark ? 'text-white' : 'text-slate-800',
          )}
          style={{ backgroundColor: bg }}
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
                  backgroundColor: isDark ? primary : '#ffffff',
                  opacity: 0.5,
                }}
                aria-hidden
              />
            </>
          ) : null}
          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl gap-10',
              isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
            )}
          >
            {columns.map((col, cIdx) => (
              <div key={cIdx} className="space-y-5">
                {col.heading ? (
                  <RichHtml
                    html={col.heading}
                    className="text-xl font-bold tracking-wider uppercase"
                    style={{ color: isDark ? '#ffffff' : primary }}
                  />
                ) : null}
                {(col.blocks ?? []).map((blk, bIdx) => (
                  <div key={bIdx} className="space-y-2">
                    {blk.subheading ? (
                      <RichHtml
                        html={blk.subheading}
                        className="text-sm font-bold"
                        style={{ color: isDark ? '#e2e8f0' : primary }}
                      />
                    ) : null}
                    {blk.text ? (
                      <RichHtml
                        html={blk.text}
                        className={cn(
                          'text-sm leading-relaxed',
                          isDark ? 'text-white/90' : 'text-slate-700',
                        )}
                      />
                    ) : null}
                    {blk.bullets && blk.bullets.length > 0 ? (
                      <ul
                        className={cn(
                          'list-disc space-y-1.5 pl-5 text-sm',
                          isDark ? 'text-white/85' : 'text-slate-700',
                        )}
                      >
                        {blk.bullets
                          .filter((item) => item.trim().length > 0)
                          .map((item, iIdx) => (
                            <li key={iIdx}>{item}</li>
                          ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
                {col.footnote ? (
                  <p
                    className={cn(
                      'text-xs italic',
                      isDark ? 'text-white/60' : 'text-slate-500',
                    )}
                  >
                    {col.footnote}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'accordion': {
      const anchorId = str(p.anchorId);
      const heading = str(p.heading);
      const tone = str(p.tone, 'dark');
      const bg = str(
        p.backgroundColor,
        tone === 'dark' ? secondary : '#ffffff',
      );
      const isDark = tone === 'dark';
      const items = arr<{
        title?: string;
        intro?: string;
        body?: string;
        bullets?: string[];
      }>(p.items);

      return (
        <section
          id={anchorId || undefined}
          className={cn(
            'w-full px-6 py-14',
            isDark ? 'text-white' : 'text-slate-900',
          )}
          style={{ backgroundColor: bg }}
        >
          <div className="mx-auto max-w-4xl space-y-6">
            {heading ? (
              <RichHtml
                html={heading}
                className="text-center text-2xl font-bold tracking-wider uppercase"
                style={{ color: isDark ? '#ffffff' : primary }}
              />
            ) : null}
            <div
              className={cn(
                'divide-y',
                isDark
                  ? 'divide-white/20 border-y border-white/20'
                  : 'divide-slate-200 border-y border-slate-200',
              )}
            >
              {items.map((item, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div key={idx} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <RichHtml
                        html={item.title ?? ''}
                        className="text-sm font-bold tracking-wider uppercase sm:text-base"
                      />
                      <span
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-full border',
                          isDark
                            ? 'border-white/40 text-white'
                            : 'border-slate-300 text-slate-700',
                        )}
                      >
                        {isOpen ? (
                          <Minus className="size-3.5" />
                        ) : (
                          <Plus className="size-3.5" />
                        )}
                      </span>
                    </button>
                    {isOpen ? (
                      <div
                        className={cn(
                          'mt-3 space-y-2.5 text-sm leading-relaxed',
                          isDark ? 'text-white/85' : 'text-slate-600',
                        )}
                      >
                        {item.intro ? <RichHtml html={item.intro} /> : null}
                        {!item.intro && item.body ? (
                          <RichHtml html={item.body} />
                        ) : null}
                        {item.bullets && item.bullets.length > 0 ? (
                          <ul className="list-disc space-y-1 pl-5">
                            {item.bullets
                              .filter((b) => b.trim().length > 0)
                              .map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'form_section': {
      const anchorId = str(p.anchorId, 'apply');
      const heading = str(p.heading, "LET'S GET STARTED");
      const urgencyNote = str(p.urgencyNote);
      const subheading = str(p.subheading);
      const introText = str(p.introText);
      const rawDisclaimer = str(p.disclaimerText);
      const disclaimerText =
        rawDisclaimer.trim() ===
        'Optional privacy or disclaimer note below form.'
          ? ''
          : rawDisclaimer;
      const contactEmail = str(p.contactEmail);

      return (
        <section id={anchorId} className="w-full bg-white">
          <div className="mx-auto max-w-4xl px-6 py-14">
            <div className="mb-8 space-y-3 text-center">
              {heading ? (
                <RichHtml
                  html={heading}
                  className="text-2xl font-bold tracking-wider uppercase sm:text-3xl"
                  style={{ color: primary }}
                />
              ) : null}
              {urgencyNote ? (
                <RichHtml
                  html={urgencyNote}
                  className="text-xs text-slate-500 italic"
                />
              ) : null}
              {subheading ? (
                <RichHtml
                  html={subheading}
                  className="text-base font-bold text-slate-800"
                />
              ) : null}
              {introText ? (
                <RichHtml
                  html={introText}
                  className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600"
                />
              ) : null}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-10">
              {formChildren}
            </div>

            {disclaimerText ? (
              <RichHtml
                html={disclaimerText}
                className="mt-8 text-center text-xs leading-relaxed text-slate-500"
              />
            ) : null}
          </div>

          {contactEmail ? (
            <div className="border-t border-slate-200 bg-[#f2f3f5] px-6 py-4 text-center text-xs text-slate-600">
              Please contact{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="font-semibold underline"
                style={{ color: accent }}
              >
                {contactEmail}
              </a>{' '}
              if you have questions.
            </div>
          ) : null}
        </section>
      );
    }

    case 'trust_donate': {
      const heading = str(p.heading);
      const subtext = str(p.subtext);
      const ctaLabel = str(p.ctaLabel);
      const ctaHref = str(p.ctaHref, '#donate');
      const bgImg = str(p.backgroundImageUrl);
      const overlayColor = str(p.overlayColor, '#414042');
      const overlayOpacity = num(p.overlayOpacity, 0.55);
      const badges = arr<{
        label?: string;
        imageUrl?: string;
        href?: string;
      }>(p.badges);

      return (
        <section
          className="relative w-full overflow-hidden px-6 py-14 text-white"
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
              'relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8',
              isMobile && 'flex-col items-start',
            )}
          >
            <div className="max-w-xl space-y-3">
              {heading ? (
                <RichHtml
                  html={heading}
                  className="text-2xl font-bold tracking-wider uppercase drop-shadow-xs sm:text-3xl"
                />
              ) : null}
              {subtext ? (
                <RichHtml
                  html={subtext}
                  className="text-xs tracking-wider text-white/95 uppercase drop-shadow-xs"
                />
              ) : null}
              {ctaLabel ? (
                <div className="pt-2">
                  <a
                    href={ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded px-6 py-3 text-xs font-bold tracking-widest text-white uppercase shadow transition hover:brightness-110"
                    style={{ backgroundColor: accent }}
                  >
                    {ctaLabel}
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              ) : null}
            </div>
            {badges.length > 0 ? (
              <div className="flex flex-wrap items-center gap-6">
                {badges.map((badge, idx) => (
                  <a
                    key={idx}
                    href={badge.href || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex items-center gap-2 transition hover:opacity-90',
                      !badge.imageUrl &&
                        'rounded-lg border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white backdrop-blur-xs hover:bg-white/20',
                    )}
                  >
                    <SafeImage
                      src={badge.imageUrl}
                      alt={badge.label || 'Trust badge'}
                      className="h-24 w-auto object-contain drop-shadow-md"
                      fallback={
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="size-5" />
                          {badge.label || 'Verified Non-Profit'}
                        </span>
                      }
                    />
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    default:
      return undefined;
  }
}
