'use client';

import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Columns2,
  ExternalLink,
  ImagePlus,
  Link2,
  Pencil,
  Play,
  Plus,
  Quote,
  RectangleHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { FieldType, OwnField, ResolvedField } from '@/types';
import {
  getCardBgAppearance,
  type CardBgConfig,
} from '@/lib/builder/sectionStyles';
import { cn } from '@/lib/utils';
import { WordRichTextEditor } from '../WordRichTextEditor';
import { CardBackgroundPicker } from '../CardBackgroundPicker';
import {
  QUICK_FIELD_TYPES,
  OPTION_FIELD_TYPES,
  str,
  bool,
  num,
  arr,
  BgImageButton,
  InlineImageUpload,
  FieldOptionsEditor,
  IconOrImagePicker,
  type EditableSectionRenderContext,
} from './shared';

export function renderHeaderHeroSection(
  ctx: EditableSectionRenderContext,
): React.ReactNode | undefined {
  const {
    element,
    settings,
    props,
    disabled,
    isMobile,
    hasCustomBg,
    primary,
    secondary,
    accent,
    formFields,
    addFieldOpen,
    setAddFieldOpen,
    setProp,
    onUpdateProps,
    onAddFormField,
    onUpdateFormField,
    onRemoveFormField,
    onMoveFormField,
  } = ctx;
  switch (element.type) {
    case 'section':
    case 'richtext':
    case 'heading': {
      const html =
        str(props.html) ||
        (str(props.title)
          ? `<h2>${str(props.title)}</h2><p>${str(props.description)}</p>`
          : '') ||
        (str(props.text) ? `<h2>${str(props.text)}</h2>` : '') ||
        '';

      const isStrip =
        typeof props.sectionMinHeight === 'number' &&
        props.sectionMinHeight > 0 &&
        props.sectionMinHeight <= 80;

      return (
        <WordRichTextEditor
          value={html}
          disabled={disabled}
          compact={isStrip}
          onChange={(nextHtml) => setProp('html', nextHtml, true)}
          placeholder="Click here to start typing, or add pictures & movable text boxes..."
          editorClassName={cn(
            'text-slate-800',
            isStrip ? 'min-h-[26px]' : 'min-h-[96px]',
          )}
        />
      );
    }

    case 'page_header': {
      const logoUrl = str(props.logoUrl);
      const brandName = str(props.brandName);
      const tagline = str(props.tagline);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#apply');
      const rawButtons = arr<{ label?: string; href?: string }>(props.buttons);
      const headerButtons =
        rawButtons.length > 0
          ? rawButtons
          : ctaLabel
            ? [{ label: ctaLabel, href: ctaHref }]
            : [];

      const updateHeaderButtons = (
        next: Array<{ label?: string; href?: string }>,
        coalesce = false,
      ) => {
        onUpdateProps(
          {
            buttons: next,
            ctaLabel: next[0]?.label ?? '',
            ctaHref: next[0]?.href ?? '#apply',
          },
          coalesce ? `el.${element.id}.buttons` : undefined,
        );
      };

      const bgStyle = str(props.backgroundStyle, 'light-gradient');
      const utilityText = str(props.utilityText);

      return (
        <header className="w-full overflow-hidden rounded-xl border border-black/5">
          {utilityText || !disabled ? (
            <div
              className="w-full px-6 py-1.5 text-center text-xs text-white/95"
              style={{ backgroundColor: secondary }}
            >
              <input
                type="text"
                disabled={disabled}
                value={utilityText}
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setProp('utilityText', e.target.value, true)}
                placeholder="Optional top bar text (e.g. Address | Phone | Email)..."
                className="mx-auto w-full max-w-4xl bg-transparent text-center text-xs text-white placeholder:text-white/50 focus:outline-none"
              />
            </div>
          ) : null}
          <div
            className={cn(
              'w-full px-6 py-4',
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
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
              <div className="flex flex-1 items-center justify-center gap-3">
                <InlineImageUpload
                  src={logoUrl}
                  alt={brandName || 'Brand logo'}
                  placeholder="Logo"
                  disabled={disabled}
                  className="h-16 w-48 shrink-0 sm:h-20"
                  onChangeUrl={(url) => setProp('logoUrl', url)}
                  linkUrl={str(props.logoLinkUrl)}
                  onChangeLinkUrl={(url) => setProp('logoLinkUrl', url)}
                />
                {!logoUrl ? (
                  <div className="min-w-[160px] space-y-0.5">
                    <WordRichTextEditor
                      value={brandName || '<h2>Your Brand Name</h2>'}
                      disabled={disabled}
                      compact
                      onChange={(v) => setProp('brandName', v, true)}
                      editorClassName={cn(
                        bgStyle === 'dark' && 'prose-invert text-white',
                      )}
                    />
                    <WordRichTextEditor
                      value={tagline || '<p>Optional tagline or subtitle</p>'}
                      disabled={disabled}
                      compact
                      onChange={(v) => setProp('tagline', v, true)}
                      editorClassName={cn(
                        bgStyle === 'dark' && 'prose-invert text-white/80',
                      )}
                    />
                  </div>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {headerButtons.map((btn, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1 rounded px-2.5 py-1 shadow-xs"
                    style={{ backgroundColor: accent }}
                  >
                    <input
                      type="text"
                      disabled={disabled}
                      value={btn.label ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...headerButtons];
                        next[idx] = { ...btn, label: e.target.value };
                        updateHeaderButtons(next, true);
                      }}
                      placeholder="BUTTON TEXT"
                      className="h-7 w-24 bg-transparent text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                    />
                    <input
                      type="text"
                      disabled={disabled}
                      value={btn.href ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...headerButtons];
                        next[idx] = { ...btn, href: e.target.value };
                        updateHeaderButtons(next, true);
                      }}
                      placeholder="#apply"
                      className="h-7 w-20 border-l border-white/30 bg-transparent pl-1.5 text-[11px] text-white/90 placeholder:text-white/60 focus:outline-none"
                    />
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateHeaderButtons(
                            headerButtons.filter((_, i) => i !== idx),
                          )
                        }
                        className="rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
                        title="Remove button"
                      >
                        ×
                      </button>
                    ) : null}
                  </div>
                ))}
                {!disabled ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateHeaderButtons([
                        ...headerButtons,
                        {
                          label: `Button ${headerButtons.length + 1}`,
                          href: '#apply',
                        },
                      ])
                    }
                    className="inline-flex h-8 items-center gap-1 rounded border border-dashed border-slate-300 bg-white/80 px-2.5 text-[11px] font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <Plus className="size-3" /> Button
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </header>
      );
    }

    case 'hero_banner': {
      const heading = str(props.heading);
      const body = str(props.body);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#apply');
      const secondaryCtaLabel = str(props.secondaryCtaLabel);
      const secondaryCtaHref = str(props.secondaryCtaHref, '#overview');
      const badgeUrl = str(props.badgeUrl);
      const badgeText = str(props.badgeText);
      const bgImg = str(props.backgroundImageUrl);
      const overlayColor = str(props.overlayColor, secondary);
      const overlayOpacity = num(props.overlayOpacity, 0.82);
      const textAlign = str(props.textAlign, 'center');

      return (
        <div
          className="relative overflow-visible rounded-xl px-6 py-12 text-white md:py-16"
          style={{ backgroundColor: overlayColor }}
        >
          {bgImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bgImg}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full rounded-xl object-cover"
              aria-hidden
            />
          ) : null}
          {!hasCustomBg ? (
            <div
              className="pointer-events-none absolute inset-0 rounded-xl"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
          ) : null}
          <BgImageButton
            imageUrl={bgImg}
            disabled={disabled}
            dark
            onChangeUrl={(url) => setProp('backgroundImageUrl', url)}
          />
          <div
            className={cn(
              'relative z-10 mx-auto max-w-4xl space-y-5',
              textAlign === 'left' ? 'text-left' : 'text-center',
            )}
          >
            <div
              className={cn(
                'flex flex-col items-center gap-2',
                textAlign === 'left' && 'items-start',
              )}
            >
              {badgeUrl || !disabled ? (
                <InlineImageUpload
                  src={badgeUrl}
                  alt={badgeText || 'Program Badge'}
                  placeholder="Optional badge"
                  disabled={disabled}
                  className={
                    badgeUrl ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-16 w-32'
                  }
                  onChangeUrl={(url) => setProp('badgeUrl', url)}
                  linkUrl={str(props.badgeLinkUrl)}
                  onChangeLinkUrl={(url) => setProp('badgeLinkUrl', url)}
                />
              ) : null}
            </div>
            <WordRichTextEditor
              value={heading || '<h1>Hero Headline Goes Here</h1>'}
              disabled={disabled}
              compact
              onChange={(v) => setProp('heading', v, true)}
              editorClassName="prose-invert text-center text-2xl font-bold tracking-wider text-white uppercase sm:text-3xl"
            />
            <WordRichTextEditor
              value={
                body ||
                '<p>Add a compelling subheadline or description for your visitors.</p>'
              }
              disabled={disabled}
              compact
              onChange={(v) => setProp('body', v, true)}
              editorClassName="prose-invert mx-auto max-w-3xl text-center text-base leading-relaxed text-white/90"
            />
            <div
              className={cn(
                'flex flex-wrap items-center gap-3 pt-2',
                textAlign === 'left' ? 'justify-start' : 'justify-center',
              )}
            >
              <div
                className="inline-flex items-center gap-1.5 rounded px-4 py-2 shadow-lg"
                style={{ backgroundColor: accent }}
              >
                <Pencil className="size-3 shrink-0 text-white/75" />
                <input
                  type="text"
                  disabled={disabled}
                  value={ctaLabel}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) => setProp('ctaLabel', e.target.value, true)}
                  placeholder="PRIMARY BUTTON"
                  style={{
                    width: `${Math.max(14, Math.min(34, (ctaLabel.length || 14) + 2))}ch`,
                  }}
                  className="bg-transparent text-center text-sm font-bold tracking-widest text-white uppercase placeholder:text-white/70 focus:outline-none"
                />
                <input
                  type="text"
                  disabled={disabled}
                  value={ctaHref}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) => setProp('ctaHref', e.target.value, true)}
                  placeholder="#apply"
                  className="w-24 border-l border-white/30 bg-transparent pl-2 text-xs text-white/90 placeholder:text-white/60 focus:outline-none"
                  title="Button link destination (e.g. #apply or https://...)"
                />
              </div>
              {secondaryCtaLabel || !disabled ? (
                <div className="inline-flex items-center gap-1.5 rounded border border-white/60 bg-white/95 px-4 py-2 shadow-lg">
                  <input
                    type="text"
                    disabled={disabled}
                    value={secondaryCtaLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      setProp('secondaryCtaLabel', e.target.value, true)
                    }
                    placeholder="+ 2nd Button (optional)"
                    style={{
                      color: primary,
                      width: `${Math.max(16, Math.min(34, (secondaryCtaLabel.length || 18) + 2))}ch`,
                    }}
                    className="bg-transparent text-center text-sm font-bold tracking-widest uppercase placeholder:text-slate-400 focus:outline-none"
                  />
                  {secondaryCtaLabel ? (
                    <input
                      type="text"
                      disabled={disabled}
                      value={secondaryCtaHref}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        setProp('secondaryCtaHref', e.target.value, true)
                      }
                      placeholder="#overview"
                      className="w-24 border-l border-slate-300 bg-transparent pl-2 text-xs text-slate-600 focus:outline-none"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    case 'sticky_nav': {
      const bg = str(props.backgroundColor, secondary);
      const links = arr<{ label?: string; href?: string }>(props.links);
      return (
        <nav
          className="w-full rounded-xl px-4 py-3.5 shadow-md"
          style={{ backgroundColor: bg }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3">
            {links.map((lk, idx) => (
              <div
                key={idx}
                className="flex flex-col items-stretch overflow-hidden rounded shadow-sm"
                style={{ backgroundColor: accent }}
              >
                <div className="flex items-center gap-1 px-3 py-1.5">
                  <input
                    type="text"
                    disabled={disabled}
                    value={lk.label ?? ''}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setProp('links', next, true);
                    }}
                    placeholder="BUTTON TEXT"
                    className="min-w-[120px] bg-transparent text-center text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                    style={{
                      width: `${Math.max(12, Math.min(44, (lk.label?.length ?? 10) + 1))}ch`,
                    }}
                  />
                  {!disabled ? (
                    <button
                      type="button"
                      onClick={() =>
                        setProp(
                          'links',
                          links.filter((_, i) => i !== idx),
                        )
                      }
                      title="Remove button"
                      className="rounded p-0.5 text-white/75 hover:bg-white/20 hover:text-white"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  ) : null}
                </div>
                {!disabled ? (
                  <div className="flex items-center gap-1 border-t border-white/20 bg-black/20 px-2 py-0.5">
                    <Link2 className="size-2.5 shrink-0 text-white/70" />
                    <input
                      type="text"
                      value={lk.href ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...links];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setProp('links', next, true);
                      }}
                      placeholder="#section-id or URL"
                      className="w-full bg-transparent text-[10px] text-white/90 placeholder:text-white/50 focus:outline-none"
                    />
                  </div>
                ) : null}
              </div>
            ))}
            {!disabled ? (
              <button
                type="button"
                onClick={() =>
                  setProp('links', [
                    ...links,
                    { label: `BUTTON ${links.length + 1}`, href: '#apply' },
                  ])
                }
                className="inline-flex h-9 items-center gap-1 rounded border border-dashed border-white/40 px-3 text-xs font-semibold text-white/90 hover:bg-white/10"
              >
                <Plus className="size-3.5" /> Add Button
              </button>
            ) : null}
          </div>
        </nav>
      );
    }

    case 'banner_cta': {
      const heading = str(props.heading);
      const subtitle = str(props.subtitle);
      const body = str(props.body);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#apply');
      const tone = str(props.tone, 'light');
      const isDark = tone === 'dark';
      const bg = str(props.backgroundColor, isDark ? primary : '#f3f4f6');
      const bgImg = str(props.backgroundImageUrl);
      const overlayColor = str(props.overlayColor, bg);
      const overlayOpacity = num(props.overlayOpacity, 0.8);

      return (
        <div
          className={cn(
            'relative overflow-hidden rounded-xl px-6 py-12 text-center',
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
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundColor: overlayColor,
                  opacity: overlayOpacity,
                }}
                aria-hidden
              />
            </>
          ) : null}
          <BgImageButton
            imageUrl={bgImg}
            disabled={disabled}
            dark={isDark}
            onChangeUrl={(url) => setProp('backgroundImageUrl', url)}
          />
          <div className="relative z-10 mx-auto max-w-4xl space-y-3">
            <WordRichTextEditor
              value={heading || '<h2>Statement Banner Heading</h2>'}
              disabled={disabled}
              compact
              onChange={(v) => setProp('heading', v, true)}
              editorClassName={cn(
                'text-center text-2xl font-bold tracking-wider uppercase',
                isDark ? 'prose-invert text-white' : 'text-[#252b69]',
              )}
            />
            {subtitle || !disabled ? (
              <WordRichTextEditor
                value={subtitle}
                disabled={disabled}
                compact
                placeholder="Optional subtitle (leave blank to hide)..."
                onChange={(v) => setProp('subtitle', v, true)}
                editorClassName={cn(
                  'text-center text-base font-medium',
                  isDark ? 'prose-invert text-white/90' : 'text-slate-600',
                )}
              />
            ) : null}
            {body || !disabled ? (
              <WordRichTextEditor
                value={body}
                disabled={disabled}
                compact
                placeholder="Optional supporting paragraph (leave blank to hide)..."
                onChange={(v) => setProp('body', v, true)}
                editorClassName={cn(
                  'mx-auto max-w-3xl text-center text-sm leading-relaxed',
                  isDark ? 'prose-invert text-white/85' : 'text-slate-700',
                )}
              />
            ) : null}
            {ctaLabel || !disabled ? (
              <div className="pt-2">
                <div
                  className="inline-flex items-center gap-1.5 rounded px-4 py-2 shadow"
                  style={{ backgroundColor: accent }}
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaLabel', e.target.value, true)}
                    placeholder="Optional CTA button label"
                    style={{
                      width: `${Math.max(20, Math.min(36, (ctaLabel.length || 22) + 2))}ch`,
                    }}
                    className="bg-transparent text-center text-xs font-bold tracking-widest text-white uppercase placeholder:text-white/75 focus:outline-none"
                  />
                  {ctaLabel ? (
                    <input
                      type="text"
                      disabled={disabled}
                      value={ctaHref}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => setProp('ctaHref', e.target.value, true)}
                      placeholder="#apply"
                      className="w-24 border-l border-white/30 bg-transparent pl-2 text-[11px] text-white/90 placeholder:text-white/60 focus:outline-none"
                    />
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    case 'split_feature': {
      const eyebrow = str(props.eyebrow);
      const heading = str(props.heading);
      const leadText = str(props.leadText);
      const closingNote = str(props.closingNote);
      const imageUrl = str(props.imageUrl);
      const imageAlt = str(props.imageAlt, 'Feature image');
      const imagePosition = str(props.imagePosition, 'left');
      const bgImg = str(props.backgroundImageUrl);
      const bullets = arr<string>(props.bullets);
      const features = arr<{ title?: string; description?: string }>(
        props.features,
      );
      const buttons = arr<{
        label?: string;
        href?: string;
        videoUrl?: string;
      }>(props.buttons);

      const imageCol = (
        <div
          className={cn(
            'relative min-h-[280px] w-full bg-slate-200',
            imagePosition === 'right' && !isMobile && 'md:order-2',
          )}
        >
          <InlineImageUpload
            src={imageUrl}
            alt={imageAlt}
            placeholder="Add feature photo"
            disabled={disabled}
            imgClassName="object-cover"
            className="h-full min-h-[280px] w-full"
            onChangeUrl={(url) => setProp('imageUrl', url)}
          />
          {!disabled ? (
            <button
              type="button"
              onClick={() =>
                setProp(
                  'imagePosition',
                  imagePosition === 'left' ? 'right' : 'left',
                )
              }
              className="absolute bottom-3 left-3 z-20 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white shadow backdrop-blur-sm hover:bg-black/80"
            >
              Move photo to {imagePosition === 'left' ? 'right' : 'left'}
            </button>
          ) : null}
        </div>
      );

      const textCol = (
        <div className="relative flex flex-col justify-center overflow-hidden bg-white px-6 py-8 md:px-10 md:py-10">
          {bgImg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgImg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0 bg-white/50"
                aria-hidden
              />
            </>
          ) : null}
          <BgImageButton
            imageUrl={bgImg}
            disabled={disabled}
            dark={false}
            onChangeUrl={(url) => setProp('backgroundImageUrl', url)}
          />

          <div className="relative z-10 space-y-3.5">
            {eyebrow || !disabled ? (
              <div>
                <input
                  type="text"
                  disabled={disabled}
                  value={eyebrow}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) => setProp('eyebrow', e.target.value, true)}
                  placeholder="EYEBROW BADGE (optional)"
                  style={
                    eyebrow
                      ? { backgroundColor: accent }
                      : { backgroundColor: '#e2e8f0', color: '#475569' }
                  }
                  className="rounded-sm px-3 py-1 text-xs font-bold tracking-widest text-white uppercase placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            ) : null}

            <WordRichTextEditor
              value={heading || '<h2>Split Feature Heading</h2>'}
              disabled={disabled}
              compact
              onChange={(v) => setProp('heading', v, true)}
              editorClassName="text-xl font-bold tracking-wide text-[#252b69] uppercase sm:text-2xl"
            />

            {leadText || !disabled ? (
              <WordRichTextEditor
                value={leadText}
                disabled={disabled}
                compact
                placeholder="Optional intro paragraph..."
                onChange={(v) => setProp('leadText', v, true)}
                editorClassName="text-sm leading-relaxed text-slate-600"
              />
            ) : null}

            {/* Bullets List */}
            {bullets.length > 0 ? (
              <div className="space-y-2 pt-1">
                {bullets.map((bullet, idx) => (
                  <div key={idx} className="group/b flex items-start gap-2">
                    <Check
                      className="mt-2 size-4 shrink-0"
                      style={{ color: accent }}
                    />
                    <textarea
                      rows={1}
                      disabled={disabled}
                      value={bullet}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...bullets];
                        next[idx] = e.target.value;
                        setProp('bullets', next, true);
                      }}
                      className="flex-1 resize-y rounded border border-transparent bg-transparent px-1.5 py-1 text-sm text-slate-700 hover:border-slate-200 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'bullets',
                            bullets.filter((_, i) => i !== idx),
                          )
                        }
                        className="mt-1.5 rounded p-1 text-slate-300 opacity-0 transition group-hover/b:opacity-100 hover:bg-red-50 hover:text-red-600"
                        title="Remove bullet"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {/* Feature Items (e.g. Section 18: 7 features) */}
            {features.length > 0 ? (
              <div className="space-y-3 pt-2">
                {features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="group/f relative rounded-lg border border-slate-200/70 bg-white/75 p-2.5 pr-8"
                  >
                    <input
                      type="text"
                      disabled={disabled}
                      value={feat.title ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...features];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setProp('features', next, true);
                      }}
                      placeholder="FEATURE TITLE"
                      className="w-full bg-transparent text-xs font-bold tracking-wider text-slate-900 uppercase focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={feat.description ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...features];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setProp('features', next, true);
                      }}
                      placeholder="Feature description..."
                      className="mt-0.5 w-full resize-y bg-transparent text-sm leading-relaxed text-slate-600 focus:outline-none"
                    />
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'features',
                            features.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute top-2 right-2 rounded p-1 text-slate-300 opacity-0 transition group-hover/f:opacity-100 hover:bg-red-50 hover:text-red-600"
                        title="Remove feature"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {!disabled ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setProp('bullets', [...bullets, 'New bullet point'])
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <Plus className="size-3" /> Add Bullet
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setProp('features', [
                      ...features,
                      {
                        title: 'NEW FEATURE',
                        description: 'Describe this feature...',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <Plus className="size-3" /> Add Feature Block
                </button>
              </div>
            ) : null}

            {closingNote || !disabled ? (
              <WordRichTextEditor
                value={closingNote}
                disabled={disabled}
                compact
                placeholder="Optional closing note..."
                onChange={(v) => setProp('closingNote', v, true)}
                editorClassName="pt-1 text-sm font-semibold text-slate-800"
              />
            ) : null}

            {/* Buttons */}
            {buttons.length > 0 || !disabled ? (
              <div className="flex flex-col items-start gap-2 pt-2">
                {buttons.map((btn, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center gap-1.5 rounded px-3 py-1.5 shadow-sm"
                    style={{ backgroundColor: accent }}
                  >
                    {btn.videoUrl ? (
                      <Play className="size-3 fill-current text-white" />
                    ) : null}
                    <input
                      type="text"
                      disabled={disabled}
                      value={btn.label ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...buttons];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setProp('buttons', next, true);
                      }}
                      placeholder="BUTTON LABEL"
                      className="min-w-[140px] bg-transparent text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                    />
                    <input
                      type="text"
                      disabled={disabled}
                      value={btn.videoUrl ?? btn.href ?? ''}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...buttons];
                        const val = e.target.value;
                        if (
                          btn.videoUrl !== undefined ||
                          val.includes('vimeo') ||
                          val.includes('youtube')
                        ) {
                          next[idx] = { ...next[idx], videoUrl: val };
                        } else {
                          next[idx] = { ...next[idx], href: val };
                        }
                        setProp('buttons', next, true);
                      }}
                      placeholder="#link or video URL"
                      className="w-32 border-l border-white/30 bg-transparent pl-2 text-[10px] text-white/90 placeholder:text-white/60 focus:outline-none"
                    />
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'buttons',
                            buttons.filter((_, i) => i !== idx),
                          )
                        }
                        className="rounded p-0.5 text-white/75 hover:bg-white/20 hover:text-white"
                        title="Remove button"
                      >
                        ×
                      </button>
                    ) : null}
                  </div>
                ))}
                {!disabled ? (
                  <button
                    type="button"
                    onClick={() =>
                      setProp('buttons', [
                        ...buttons,
                        { label: 'LEARN MORE', href: '#apply' },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <Plus className="size-3" /> Add Button
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      );

      return (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
          <div
            className={cn(
              'grid',
              isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
            )}
          >
            {imageCol}
            {textCol}
          </div>
        </div>
      );
    }

    default:
      return undefined;
  }
}
