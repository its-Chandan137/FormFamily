'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { AnimationStyle, FormSettings, LayoutElement } from '@/types';
import { sanitizeHtml } from '@/lib/sanitize-html';
import { PresetIcon } from '@/components/shared/PresetIcon';
import { cn } from '@/lib/utils';

export interface PageSectionRenderContext {
  element: LayoutElement;
  settings: Partial<FormSettings>;
  p: Record<string, unknown>;
  primary: string;
  secondary: string;
  accent: string;
  isMobile: boolean;
  hasCustomBg: boolean;
  formChildren?: ReactNode;
  openAccordion: number | null;
  setOpenAccordion: (v: number | null) => void;
  headerMenuOpen: boolean;
  setHeaderMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  videoModalUrl: string | null;
  setVideoModalUrl: (v: string | null) => void;
  newsletterEmail: string;
  setNewsletterEmail: (v: string) => void;
  newsletterSent: boolean;
  setNewsletterSent: (v: boolean) => void;
}

export function RichHtml({
  html,
  className,
  style,
}: {
  html: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        '[&_h1]:font-inherit [&_h2]:font-inherit [&_h3]:font-inherit [&_h4]:font-inherit whitespace-pre-wrap [&_a]:underline [&_h1]:m-0 [&_h1]:text-[1em] [&_h2]:m-0 [&_h2]:text-[1em] [&_h3]:m-0 [&_h3]:text-[1em] [&_h4]:m-0 [&_h4]:text-[1em] [&_li>p]:inline [&_ol]:list-inside [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-inside [&_ul]:list-disc [&_ul]:pl-4',
        className,
      )}
      style={style}
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}

export function animationClass(style?: AnimationStyle): string {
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

export function AnimatedSection({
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

export function SafeImage({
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

export function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

export function stripHtml(val: string): string {
  return val
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function bool(val: unknown, fallback = false): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

export function num(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

export function arr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

export function PillarIcon({ icon }: { icon: string }) {
  return (
    <PresetIcon icon={icon} className="size-20 text-white" strokeWidth={1.5} />
  );
}

export function StatIcon({
  icon,
  accent,
  className = 'size-14',
}: {
  icon: string;
  accent: string;
  className?: string;
}) {
  return (
    <PresetIcon
      icon={icon}
      className={className}
      style={{ color: accent }}
      strokeWidth={1.75}
    />
  );
}
