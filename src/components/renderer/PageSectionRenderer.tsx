'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  GraduationCap,
  Heart,
  Minus,
  Play,
  Plus,
  Quote,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { AnimationStyle, FormSettings, LayoutElement } from '@/types';
import { getSectionAppearanceStyle } from '@/lib/builder/sectionStyles';
import { cn } from '@/lib/utils';

function animationClass(style?: AnimationStyle): string {
  switch (style) {
    case 'none':
      return '';
    case 'fade-up':
      return 'ff-anim-fade-up';
    case 'luxury-scale':
      return 'ff-anim-luxury-scale';
    case 'slide-stagger':
      return 'ff-anim-slide-stagger';
    case 'blur-reveal':
    default:
      return 'ff-anim-blur-reveal';
  }
}

function AnimatedSection({
  style,
  immediate = false,
  children,
}: {
  style?: AnimationStyle;
  immediate?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate || style === 'none');

  useEffect(() => {
    if (visible || style === 'none') return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, style]);

  const cls =
    style === 'none' ? '' : visible ? animationClass(style) : 'opacity-0';
  return (
    <div ref={ref} className={cls}>
      {children}
    </div>
  );
}

interface PageSectionRendererProps {
  element: LayoutElement;
  settings: FormSettings;
  previewMode?: 'desktop' | 'mobile';
  /** For `form_section`, the rendered form fields & submit button are passed as children. */
  formChildren?: ReactNode;
}

function SafeImage({
  src,
  alt,
  className,
  fallback,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <>{fallback ?? null}</>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function bool(val: unknown, fallback = false): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function num(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function arr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function PillarIcon({ icon }: { icon: string }) {
  const cls = 'size-12 text-white';
  switch (icon) {
    case 'clock':
      return <Clock className={cls} strokeWidth={1.5} />;
    case 'heart':
      return <Heart className={cls} strokeWidth={1.5} />;
    case 'dollar':
      return <DollarSign className={cls} strokeWidth={1.5} />;
    case 'chart':
      return <BarChart3 className={cls} strokeWidth={1.5} />;
    case 'graduation':
      return <GraduationCap className={cls} strokeWidth={1.5} />;
    case 'users':
      return <Users className={cls} strokeWidth={1.5} />;
    case 'check':
      return <CheckCircle2 className={cls} strokeWidth={1.5} />;
    case 'shield':
      return <ShieldCheck className={cls} strokeWidth={1.5} />;
    default:
      return <Award className={cls} strokeWidth={1.5} />;
  }
}

function StatIcon({ icon, accent }: { icon: string; accent: string }) {
  const style = { color: accent };
  const cls = 'size-9';
  switch (icon) {
    case 'chart':
      return <BarChart3 className={cls} style={style} strokeWidth={1.75} />;
    case 'dollar':
      return <DollarSign className={cls} style={style} strokeWidth={1.75} />;
    case 'graduation':
      return <GraduationCap className={cls} style={style} strokeWidth={1.75} />;
    case 'users':
      return <Users className={cls} style={style} strokeWidth={1.75} />;
    case 'clock':
      return <Clock className={cls} style={style} strokeWidth={1.75} />;
    case 'check':
      return <CheckCircle2 className={cls} style={style} strokeWidth={1.75} />;
    default:
      return <Award className={cls} style={style} strokeWidth={1.75} />;
  }
}

export function PageSectionRenderer({
  element,
  settings,
  previewMode,
  formChildren,
}: PageSectionRendererProps) {
  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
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

  const renderInner = (): ReactNode => {
    switch (element.type) {
      case 'page_header': {
        const logoUrl = str(p.logoUrl);
        const brandName = str(p.brandName, settings.companyName || 'Brand');
        const tagline = str(p.tagline);
        const ctaLabel = str(p.ctaLabel);
        const ctaHref = str(p.ctaHref, '#apply');
        const bgStyle = str(p.backgroundStyle, 'light-gradient');
        return (
          <header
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
                <SafeImage
                  src={logoUrl}
                  alt={brandName}
                  className="h-16 w-auto object-contain sm:h-20"
                  fallback={
                    <div className="flex items-center gap-3">
                      <div
                        className="flex size-11 items-center justify-center rounded-md text-sm font-bold tracking-wider text-white"
                        style={{ backgroundColor: primary }}
                      >
                        {brandName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <div
                          className="text-lg font-extrabold tracking-widest uppercase"
                          style={{
                            color: bgStyle === 'dark' ? '#ffffff' : primary,
                          }}
                        >
                          {brandName}
                        </div>
                        {tagline ? (
                          <div className="text-xs tracking-wider text-slate-500 uppercase">
                            {tagline}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  }
                />
              </div>
              {ctaLabel ? (
                <a
                  href={ctaHref}
                  className="rounded px-5 py-2 text-xs font-bold tracking-wider text-white uppercase transition hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  {ctaLabel}
                </a>
              ) : null}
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
        const bgImg = str(p.backgroundImageUrl);
        const overlayColor = str(p.overlayColor, primary);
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
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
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
                </div>
              ) : null}
              {heading ? (
                <h1 className="text-2xl leading-tight font-bold tracking-wider uppercase sm:text-3xl md:text-4xl">
                  {heading}
                </h1>
              ) : null}
              {body ? (
                <p className="mx-auto max-w-3xl text-base leading-relaxed text-white/90 sm:text-lg">
                  {body}
                </p>
              ) : null}
              {ctaLabel ? (
                <div className="pt-2">
                  <a
                    href={ctaHref}
                    className="inline-block rounded px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase shadow-lg transition hover:brightness-110"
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
                    fontFamily:
                      "var(--font-open-sans), 'Open Sans', sans-serif",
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
        const bg = str(
          p.backgroundColor,
          tone === 'dark' ? primary : '#f3f4f6',
        );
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
                <h2
                  className="text-2xl font-bold tracking-wider uppercase sm:text-3xl"
                  style={{ color: isDark ? '#ffffff' : primary }}
                >
                  {heading}
                </h2>
              ) : null}
              {subtitle ? (
                <p
                  className={cn(
                    'text-base font-medium sm:text-lg',
                    isDark ? 'text-white/90' : 'text-slate-600',
                  )}
                >
                  {subtitle}
                </p>
              ) : null}
              {body ? (
                <p
                  className={cn(
                    'mx-auto max-w-3xl text-sm leading-relaxed sm:text-base',
                    isDark ? 'text-white/85' : 'text-slate-700',
                  )}
                >
                  {body}
                </p>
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
                <h2
                  className="text-2xl font-bold tracking-wide uppercase sm:text-3xl"
                  style={{ color: primary }}
                >
                  {heading}
                </h2>
              ) : null}
              {leadText ? (
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  {leadText}
                </p>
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
                        <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">
                          {feat.title}
                        </h4>
                      ) : null}
                      {feat.description ? (
                        <p className="text-sm leading-relaxed text-slate-600">
                          {feat.description}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {closingNote ? (
                <p className="pt-1 text-sm font-semibold text-slate-800">
                  {closingNote}
                </p>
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

      case 'testimonial': {
        const eyebrowHeading = str(p.eyebrowHeading);
        const eyebrowSubtitle = str(p.eyebrowSubtitle);
        const quote = str(p.quote);
        const attribution = str(p.attribution);
        const imageUrl = str(p.imageUrl);
        const imageAlt = str(p.imageAlt, 'Testimonial');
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
                  <h2
                    className="text-2xl font-bold tracking-wider uppercase"
                    style={{ color: primary }}
                  >
                    {eyebrowHeading}
                  </h2>
                  {eyebrowSubtitle ? (
                    <p className="text-sm text-slate-600 sm:text-base">
                      {eyebrowSubtitle}
                    </p>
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
                  <blockquote className="text-lg leading-snug font-bold tracking-wide text-slate-900 uppercase sm:text-xl">
                    “{quote}”
                  </blockquote>
                  {attribution ? (
                    <p className="text-sm font-medium text-slate-500">
                      — {attribution}
                    </p>
                  ) : null}
                </div>
                <div className="overflow-hidden rounded-lg shadow-md md:col-span-6">
                  <SafeImage
                    src={imageUrl}
                    alt={imageAlt}
                    className="h-64 w-full object-cover md:h-72"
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
        const overlayColor = str(p.overlayColor, primary);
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
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
            <div className="relative z-10 mx-auto max-w-5xl space-y-10">
              <div className="space-y-3">
                {heading ? (
                  <h2 className="text-2xl font-bold tracking-wider uppercase sm:text-3xl">
                    {heading}
                  </h2>
                ) : null}
                {subtitle ? (
                  <p className="mx-auto max-w-2xl text-sm text-white/90 sm:text-base">
                    {subtitle}
                  </p>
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
                    <h3 className="text-lg font-bold tracking-wider uppercase">
                      {pillar.title}
                    </h3>
                    {pillar.description ? (
                      <p className="text-xs text-white/80">
                        {pillar.description}
                      </p>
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
        const introColor = str(p.introColor, primary);
        const stats = arr<{
          icon?: string;
          iconUrl?: string;
          value?: string;
          description?: string;
        }>(p.stats);

        return (
          <section className="w-full bg-[#f7f7f7]">
            <div
              className={cn(
                'grid',
                isMobile
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
              )}
            >
              <div
                className="flex flex-col justify-center space-y-3 p-8 text-white"
                style={{ backgroundColor: introColor }}
              >
                {introTitle ? (
                  <h3 className="text-lg font-bold tracking-wider uppercase">
                    {introTitle}
                  </h3>
                ) : null}
                {introBody ? (
                  <p className="text-sm text-white/90">{introBody}</p>
                ) : null}
                {introFootnote ? (
                  <p className="text-xs text-white/70 italic">
                    {introFootnote}
                  </p>
                ) : null}
              </div>
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'flex flex-col items-center justify-center space-y-3 border-t border-slate-200/80 p-8 text-center sm:border-t-0 sm:border-l',
                    idx % 2 === 1 ? 'bg-[#f2f2f2]' : 'bg-[#f7f7f7]',
                  )}
                >
                  {stat.iconUrl ? (
                    <SafeImage
                      src={stat.iconUrl}
                      alt={stat.value || 'Stat icon'}
                      className="h-14 w-auto object-contain"
                    />
                  ) : (
                    <StatIcon icon={stat.icon || 'award'} accent={primary} />
                  )}
                  <div
                    className="text-4xl font-extrabold tracking-tight"
                    style={{ color: primary }}
                  >
                    {stat.value}
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {stat.description}
                  </p>
                </div>
              ))}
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
                <h3
                  className="text-xl font-bold tracking-wider uppercase"
                  style={{ color: primary }}
                >
                  {heading}
                </h3>
              ) : null}
              {subtitle ? (
                <p className="text-sm text-slate-600">{subtitle}</p>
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
                      {row.map((logo, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'flex items-center justify-center',
                            !isMobile && 'md:min-w-0 md:flex-1',
                          )}
                        >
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
                        </div>
                      ))}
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
        const bg = str(
          p.backgroundColor,
          tone === 'dark' ? primary : '#f3f4f6',
        );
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
                    <h3
                      className="text-xl font-bold tracking-wider uppercase"
                      style={{ color: isDark ? '#ffffff' : primary }}
                    >
                      {col.heading}
                    </h3>
                  ) : null}
                  {(col.blocks ?? []).map((blk, bIdx) => (
                    <div key={bIdx} className="space-y-2">
                      {blk.subheading ? (
                        <h4
                          className="text-sm font-bold"
                          style={{ color: isDark ? '#e2e8f0' : primary }}
                        >
                          {blk.subheading}
                        </h4>
                      ) : null}
                      {blk.text ? (
                        <p
                          className={cn(
                            'text-sm leading-relaxed',
                            isDark ? 'text-white/90' : 'text-slate-700',
                          )}
                        >
                          {blk.text}
                        </p>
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
          tone === 'dark' ? primary : '#ffffff',
        );
        const isDark = tone === 'dark';
        const items = arr<{
          title?: string;
          intro?: string;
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
                <h2
                  className="text-center text-2xl font-bold tracking-wider uppercase"
                  style={{ color: isDark ? '#ffffff' : primary }}
                >
                  {heading}
                </h2>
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
                        <span className="text-sm font-bold tracking-wider uppercase sm:text-base">
                          {item.title}
                        </span>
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
                          {item.intro ? <p>{item.intro}</p> : null}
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
        const disclaimerText = str(p.disclaimerText);
        const contactEmail = str(p.contactEmail);

        return (
          <section id={anchorId} className="w-full bg-white">
            <div className="mx-auto max-w-4xl px-6 py-14">
              <div className="mb-8 space-y-3 text-center">
                {heading ? (
                  <h2
                    className="text-2xl font-bold tracking-wider uppercase sm:text-3xl"
                    style={{ color: primary }}
                  >
                    {heading}
                  </h2>
                ) : null}
                {urgencyNote ? (
                  <p className="text-xs text-slate-500 italic">{urgencyNote}</p>
                ) : null}
                {subheading ? (
                  <p className="text-base font-bold text-slate-800">
                    {subheading}
                  </p>
                ) : null}
                {introText ? (
                  <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600">
                    {introText}
                  </p>
                ) : null}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-10">
                {formChildren}
              </div>

              {disclaimerText ? (
                <p className="mt-8 text-center text-xs leading-relaxed text-slate-500">
                  {disclaimerText}
                </p>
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
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
            <div
              className={cn(
                'relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8',
                isMobile && 'flex-col items-start',
              )}
            >
              <div className="max-w-xl space-y-3">
                {heading ? (
                  <h2 className="text-2xl font-bold tracking-wider uppercase sm:text-3xl">
                    {heading}
                  </h2>
                ) : null}
                {subtext ? (
                  <p className="text-xs tracking-wider text-white/85 uppercase">
                    {subtext}
                  </p>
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
                'relative z-10 mx-auto grid max-w-6xl gap-8 px-6 py-12',
                isMobile
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
              )}
            >
              <div>
                <SafeImage
                  src={logoUrl}
                  alt={brandName}
                  className="h-12 w-auto object-contain"
                  fallback={
                    <div className="text-base font-extrabold tracking-widest text-white uppercase">
                      {brandName}
                    </div>
                  }
                />
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed">
                <div className="font-semibold text-white">{brandName}</div>
                {addressLines
                  .filter((line) => line.trim().length > 0)
                  .map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
              </div>
              <div className="divide-y divide-white/10 text-xs">
                {links.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.href || '#'}
                    className="block py-2 text-slate-300 transition hover:text-white"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="space-y-3">
                <div className="text-xs font-bold tracking-wider text-white uppercase">
                  {newsletterHeading}
                </div>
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
              <div
                className="relative z-10 border-t border-white/10 px-6 py-4 text-center text-[11px] text-[#adadad]"
                style={{ backgroundColor: copyrightBg }}
              >
                {copyrightText}
              </div>
            ) : null}
          </footer>
        );
      }

      default:
        return null;
    }
  };

  const content = renderInner();
  if (!content) return null;

  const appearanceStyle = getSectionAppearanceStyle(p, settings);
  const hasCustomBg = Boolean(
    typeof p.sectionBgColor === 'string' && p.sectionBgColor.trim(),
  );
  const hasCustomText = Boolean(
    typeof p.sectionTextColor === 'string' && p.sectionTextColor.trim(),
  );
  const hasCustomFontSize = Boolean(
    typeof p.sectionFontSize === 'string' && p.sectionFontSize.trim(),
  );
  const hasCustomFontStyle = Boolean(
    typeof p.sectionFontStyle === 'string' && p.sectionFontStyle.trim(),
  );

  const styledContent = (
    <div
      style={appearanceStyle}
      className={cn(
        hasCustomBg && '[&>*]:!bg-transparent [&>*]:!bg-none',
        hasCustomText && '[&_*]:!text-inherit',
        hasCustomFontSize && '[&_li]:!text-[1em] [&_p]:!text-[1em]',
        hasCustomFontStyle &&
          '[&_*]:!font-[inherit] [&_*]:![font-style:inherit]',
      )}
    >
      {content}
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
