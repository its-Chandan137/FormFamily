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

export function renderContentProofSection(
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
    case 'testimonial': {
      const eyebrowHeading = str(props.eyebrowHeading);
      const eyebrowSubtitle = str(props.eyebrowSubtitle);
      const quote = str(props.quote);
      const attribution = str(props.attribution);
      const imageUrl = str(props.imageUrl);
      const imageAlt = str(props.imageAlt, 'Testimonial');
      const imageFit = str(props.imageFit, 'cover');
      const bgImg = str(props.backgroundImageUrl);

      return (
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#eef3f9] via-white to-[#e6edf6] px-6 py-10">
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
          <div className="relative z-10 mx-auto max-w-6xl space-y-6">
            {eyebrowHeading || eyebrowSubtitle || !disabled ? (
              <div className="space-y-1 text-center">
                <WordRichTextEditor
                  value={eyebrowHeading}
                  disabled={disabled}
                  compact
                  placeholder="Optional section heading (e.g. ENROLLING GRADES 8–12)..."
                  onChange={(v) => setProp('eyebrowHeading', v, true)}
                  editorClassName="text-center text-xl font-bold tracking-wider text-[#252b69] uppercase"
                />
                {eyebrowHeading || eyebrowSubtitle ? (
                  <WordRichTextEditor
                    value={eyebrowSubtitle}
                    disabled={disabled}
                    compact
                    placeholder="Optional subtitle..."
                    onChange={(v) => setProp('eyebrowSubtitle', v, true)}
                    editorClassName="text-center text-sm text-slate-600"
                  />
                ) : null}
              </div>
            ) : null}
            <div
              className={cn(
                'grid items-center gap-6',
                isMobile ? 'grid-cols-1' : 'md:grid-cols-12',
              )}
            >
              <div className="space-y-3 md:col-span-6">
                <Quote
                  className="size-8 rotate-180 opacity-80"
                  style={{ color: primary }}
                />
                <WordRichTextEditor
                  value={quote || '<p>"Customer or student quote..."</p>'}
                  disabled={disabled}
                  compact
                  onChange={(v) => setProp('quote', v, true)}
                  editorClassName="text-lg font-bold tracking-wide text-slate-900"
                />
                <WordRichTextEditor
                  value={attribution || '<p>Name (Role)</p>'}
                  disabled={disabled}
                  compact
                  onChange={(v) => setProp('attribution', v, true)}
                  editorClassName="text-sm font-medium text-slate-500"
                />
              </div>
              <div className="relative md:col-span-6">
                <InlineImageUpload
                  src={imageUrl}
                  alt={imageAlt}
                  placeholder="Add testimonial photo"
                  disabled={disabled}
                  imgClassName={
                    imageFit === 'contain'
                      ? 'object-contain p-4'
                      : 'object-cover'
                  }
                  className={cn(
                    'h-56 w-full rounded-lg shadow-md md:h-64',
                    imageFit === 'contain' && 'bg-white',
                  )}
                  onChangeUrl={(url) => setProp('imageUrl', url)}
                  linkUrl={str(props.imageLinkUrl)}
                  onChangeLinkUrl={(url) => setProp('imageLinkUrl', url)}
                />
                {!disabled && imageUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      setProp(
                        'imageFit',
                        imageFit === 'contain' ? 'cover' : 'contain',
                      )
                    }
                    className="absolute right-2.5 bottom-2.5 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white shadow backdrop-blur-sm hover:bg-black/80"
                  >
                    {imageFit === 'contain' ? 'Fit (Logo)' : 'Fill (Photo)'}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'icon_pillars': {
      const heading = str(props.heading);
      const subtitle = str(props.subtitle);
      const bgImg = str(props.backgroundImageUrl);
      const overlayColor = str(props.overlayColor, secondary);
      const overlayOpacity = num(props.overlayOpacity, 0.72);
      const pillars = arr<{
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
      }>(props.pillars);

      return (
        <div
          className="relative overflow-visible rounded-xl px-6 py-12 text-center text-white"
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
          <div className="relative z-10 mx-auto max-w-5xl space-y-8">
            <div className="space-y-2 text-center">
              <WordRichTextEditor
                value={heading || '<h2>Key Pillars &amp; Benefits</h2>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('heading', v, true)}
                editorClassName="prose-invert text-center text-2xl font-bold tracking-wider text-white uppercase"
              />
              <WordRichTextEditor
                value={subtitle || '<p>Three core reasons people choose us</p>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('subtitle', v, true)}
                editorClassName="prose-invert mx-auto max-w-2xl text-center text-sm text-white/90"
              />
            </div>
            <div
              className={cn(
                'grid gap-6',
                isMobile
                  ? 'grid-cols-1'
                  : pillars.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3',
              )}
            >
              {pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="group/pil relative flex flex-col items-center gap-3 rounded-xl px-4 py-4 hover:bg-white/10"
                >
                  <IconOrImagePicker
                    icon={pillar.icon || 'award'}
                    iconUrl={pillar.iconUrl || ''}
                    alt={pillar.title || `Pillar ${idx + 1}`}
                    dark
                    size="lg"
                    disabled={disabled}
                    onChangeIcon={(nextIcon) => {
                      const next = [...pillars];
                      next[idx] = { ...next[idx], icon: nextIcon, iconUrl: '' };
                      setProp('pillars', next);
                    }}
                    onChangeIconUrl={(nextUrl) => {
                      const next = [...pillars];
                      next[idx] = { ...next[idx], iconUrl: nextUrl };
                      setProp('pillars', next);
                    }}
                    onSelectIcon={(nextIcon) => {
                      const next = [...pillars];
                      next[idx] = { ...next[idx], icon: nextIcon, iconUrl: '' };
                      setProp('pillars', next);
                    }}
                  />
                  <WordRichTextEditor
                    value={pillar.title || `<h3>Pillar ${idx + 1}</h3>`}
                    disabled={disabled}
                    compact
                    onChange={(v) => {
                      const next = [...pillars];
                      next[idx] = { ...next[idx], title: v };
                      setProp('pillars', next, true);
                    }}
                    editorClassName="prose-invert text-center text-base font-bold tracking-wider text-white uppercase"
                  />
                  {pillar.description || !disabled ? (
                    <WordRichTextEditor
                      value={pillar.description ?? ''}
                      disabled={disabled}
                      compact
                      placeholder="Optional description..."
                      onChange={(v) => {
                        const next = [...pillars];
                        next[idx] = { ...next[idx], description: v };
                        setProp('pillars', next, true);
                      }}
                      editorClassName="prose-invert text-center text-xs text-white/80"
                    />
                  ) : null}
                  {!disabled && pillars.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setProp(
                          'pillars',
                          pillars.filter((_, i) => i !== idx),
                        )
                      }
                      className="absolute top-2 right-2 rounded p-1 text-white/60 opacity-0 transition group-hover/pil:opacity-100 hover:bg-white/20 hover:text-white"
                      title="Remove pillar"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
            {!disabled ? (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() =>
                    setProp('pillars', [
                      ...pillars,
                      {
                        icon: 'award',
                        iconUrl: '',
                        title: `PILLAR ${pillars.length + 1}`,
                        description: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/35 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  <Plus className="size-3.5" /> Add Pillar
                </button>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    case 'stats_grid': {
      const introTitle = str(props.introTitle);
      const introBody = str(props.introBody);
      const introFootnote = str(props.introFootnote);
      const introColor = str(props.introColor, secondary);
      const stats = arr<{
        icon?: string;
        iconUrl?: string;
        value?: string;
        description?: string;
      }>(props.stats);

      const stackIntroOnTop = stats.length === 4;

      return (
        <div className="space-y-3 overflow-hidden rounded-xl border border-slate-200/80 bg-[#f7f7f7]">
          {stackIntroOnTop ? (
            <div
              style={{ backgroundColor: introColor }}
              className="flex flex-col items-center justify-center space-y-2 px-6 py-7 text-center text-white"
            >
              <WordRichTextEditor
                value={introTitle || '<h3>Proven Results</h3>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('introTitle', v, true)}
                editorClassName="prose-invert text-center text-xl font-bold tracking-wider text-white uppercase"
              />
              <WordRichTextEditor
                value={introBody || '<p>Numbers that speak for themselves.</p>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('introBody', v, true)}
                editorClassName="prose-invert max-w-2xl text-center text-sm text-white/90"
              />
              <WordRichTextEditor
                value={introFootnote}
                disabled={disabled}
                compact
                placeholder="Optional footnote..."
                onChange={(v) => setProp('introFootnote', v, true)}
                editorClassName="prose-invert text-center text-xs italic text-white/75"
              />
            </div>
          ) : null}
          <div
            className={cn(
              'grid',
              isMobile ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-4',
            )}
          >
            {!stackIntroOnTop ? (
              <div
                style={{ backgroundColor: introColor }}
                className="flex flex-col justify-center space-y-2 p-6 text-white"
              >
                <WordRichTextEditor
                  value={introTitle || '<h3>Proven Results</h3>'}
                  disabled={disabled}
                  compact
                  onChange={(v) => setProp('introTitle', v, true)}
                  editorClassName="prose-invert text-lg font-bold tracking-wider text-white uppercase"
                />
                <WordRichTextEditor
                  value={
                    introBody || '<p>Numbers that speak for themselves.</p>'
                  }
                  disabled={disabled}
                  compact
                  onChange={(v) => setProp('introBody', v, true)}
                  editorClassName="prose-invert text-sm text-white/90"
                />
                <WordRichTextEditor
                  value={introFootnote}
                  disabled={disabled}
                  compact
                  placeholder="Optional footnote..."
                  onChange={(v) => setProp('introFootnote', v, true)}
                  editorClassName="prose-invert text-xs italic text-white/75"
                />
              </div>
            ) : null}
            {stats.map((st, idx) => {
              const cardBg = getCardBgAppearance(st as CardBgConfig);
              return (
                <div
                  key={idx}
                  style={cardBg.style}
                  className={cn(
                    'group/st relative flex flex-col items-center justify-center space-y-2 border-t border-slate-200/80 p-6 text-center sm:border-t-0 sm:border-l',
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
                  <div className="absolute top-2 left-2 z-20 opacity-0 transition group-hover/st:opacity-100">
                    <CardBackgroundPicker
                      value={st as CardBgConfig}
                      settings={settings}
                      disabled={disabled}
                      onChange={(patch) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], ...patch };
                        setProp('stats', next);
                      }}
                    />
                  </div>
                  <div className="relative z-10 flex w-full flex-col items-center space-y-2">
                    <IconOrImagePicker
                      icon={st.icon || 'award'}
                      iconUrl={st.iconUrl || ''}
                      alt={st.value || `Stat ${idx + 1}`}
                      dark={false}
                      accentColor={primary}
                      size="md"
                      disabled={disabled}
                      onChangeIcon={(nextIcon) => {
                        const next = [...stats];
                        next[idx] = {
                          ...next[idx],
                          icon: nextIcon,
                          iconUrl: '',
                        };
                        setProp('stats', next);
                      }}
                      onChangeIconUrl={(nextUrl) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], iconUrl: nextUrl };
                        setProp('stats', next);
                      }}
                      onSelectIcon={(nextIcon) => {
                        const next = [...stats];
                        next[idx] = {
                          ...next[idx],
                          icon: nextIcon,
                          iconUrl: '',
                        };
                        setProp('stats', next);
                      }}
                    />
                    <input
                      type="text"
                      disabled={disabled}
                      value={st.value ?? ''}
                      placeholder="96%"
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setProp('stats', next, true);
                      }}
                      style={{ color: primary }}
                      className="w-full bg-transparent text-center text-3xl font-extrabold tracking-tight focus:outline-none"
                    />
                    <WordRichTextEditor
                      value={st.description || '<p>Metric description</p>'}
                      disabled={disabled}
                      compact
                      onChange={(v) => {
                        const next = [...stats];
                        next[idx] = { ...next[idx], description: v };
                        setProp('stats', next, true);
                      }}
                      editorClassName="text-center text-xs leading-relaxed text-slate-600"
                    />
                    {!disabled && stats.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'stats',
                            stats.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute top-2 right-2 rounded p-1 text-slate-400 opacity-0 transition group-hover/st:opacity-100 hover:bg-red-50 hover:text-red-600"
                        title="Remove stat"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          {!disabled ? (
            <div className="px-4 pb-3 text-right">
              <button
                type="button"
                onClick={() =>
                  setProp('stats', [
                    ...stats,
                    {
                      icon: 'award',
                      iconUrl: '',
                      value: '99%',
                      description: 'New metric',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                <Plus className="size-3.5" /> Add Stat
              </button>
            </div>
          ) : null}
        </div>
      );
    }

    case 'logo_strip': {
      const heading = str(props.heading);
      const subtitle = str(props.subtitle);
      const bgImg = str(props.backgroundImageUrl);
      const logos = arr<{ imageUrl?: string; name?: string; href?: string }>(
        props.logos,
      );

      return (
        <div className="relative overflow-hidden rounded-xl border border-slate-100 bg-white px-6 py-10 text-center">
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
          <div className="relative z-10 mx-auto max-w-6xl space-y-5">
            <WordRichTextEditor
              value={heading || '<h2>Our Sponsors &amp; Partners</h2>'}
              disabled={disabled}
              compact
              onChange={(v) => setProp('heading', v, true)}
              editorClassName="text-center text-xl font-bold tracking-wider text-[#252b69] uppercase"
            />
            <WordRichTextEditor
              value={
                subtitle || '<p>Proudly supported by these organizations</p>'
              }
              disabled={disabled}
              compact
              onChange={(v) => setProp('subtitle', v, true)}
              editorClassName="text-center text-sm text-slate-600"
            />
            <div className="flex flex-wrap items-center justify-center gap-6 pt-2">
              {logos.map((logo, idx) => (
                <div
                  key={idx}
                  className="group/logo relative flex w-40 flex-col items-center gap-1.5 rounded-xl border border-slate-200/70 bg-white/80 p-2.5"
                >
                  <InlineImageUpload
                    src={logo.imageUrl ?? ''}
                    alt={logo.name ?? `Sponsor ${idx + 1}`}
                    placeholder="Sponsor Logo"
                    disabled={disabled}
                    className="h-16 w-full"
                    onChangeUrl={(url) => {
                      const next = [...logos];
                      next[idx] = { ...next[idx], imageUrl: url };
                      setProp('logos', next);
                    }}
                    linkUrl={logo.href ?? ''}
                    onChangeLinkUrl={(url) => {
                      const next = [...logos];
                      next[idx] = { ...next[idx], href: url };
                      setProp('logos', next);
                    }}
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={logo.name ?? ''}
                    placeholder="Sponsor name"
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...logos];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setProp('logos', next, true);
                    }}
                    className="w-full rounded border border-transparent bg-transparent px-1.5 py-0.5 text-center text-xs text-slate-600 hover:border-slate-200 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                  {!disabled ? (
                    <button
                      type="button"
                      onClick={() =>
                        setProp(
                          'logos',
                          logos.filter((_, i) => i !== idx),
                        )
                      }
                      className="absolute -top-2 -right-2 hidden rounded-full bg-red-600 p-1 text-white shadow-xs group-hover/logo:block"
                      title="Remove sponsor"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  ) : null}
                </div>
              ))}
              {!disabled ? (
                <button
                  type="button"
                  onClick={() =>
                    setProp('logos', [
                      ...logos,
                      { imageUrl: '', name: `Partner ${logos.length + 1}` },
                    ])
                  }
                  className="flex h-24 w-36 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-white/70 text-xs font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <Plus className="size-4" />
                  Add Sponsor
                </button>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    case 'content_columns': {
      const tone = str(props.tone, 'dark');
      const isDark = tone === 'dark';
      const bg = str(props.backgroundColor, isDark ? primary : '#f3f4f6');
      const bgImg = str(props.backgroundImageUrl);
      const columns = arr<{
        heading?: string;
        blocks?: Array<{
          subheading?: string;
          text?: string;
          bullets?: string[];
        }>;
        footnote?: string;
      }>(props.columns);

      return (
        <div
          className={cn(
            'relative overflow-hidden rounded-xl px-6 py-10',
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
                  backgroundColor: isDark ? primary : '#ffffff',
                  opacity: 0.5,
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
          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl gap-8',
              isMobile ? 'grid-cols-1' : 'md:grid-cols-2',
            )}
          >
            {columns.map((col, cIdx) => {
              const blocks = col.blocks ?? [];
              return (
                <div key={cIdx} className="space-y-4">
                  {col.heading || !disabled ? (
                    <WordRichTextEditor
                      value={col.heading ?? ''}
                      disabled={disabled}
                      compact
                      placeholder={`Column ${cIdx + 1} heading (optional)...`}
                      onChange={(v) => {
                        const next = [...columns];
                        next[cIdx] = { ...next[cIdx], heading: v };
                        setProp('columns', next, true);
                      }}
                      editorClassName={cn(
                        'text-lg font-bold tracking-wider uppercase',
                        isDark ? 'prose-invert text-white' : 'text-[#252b69]',
                      )}
                    />
                  ) : null}

                  {blocks.map((blk, bIdx) => {
                    const blkBullets = blk.bullets ?? [];
                    return (
                      <div
                        key={bIdx}
                        className={cn(
                          'group/blk relative space-y-2 rounded-lg border p-3',
                          isDark
                            ? 'border-white/15 bg-white/5'
                            : 'border-slate-200/80 bg-white/60',
                        )}
                      >
                        {blk.subheading || !disabled ? (
                          <textarea
                            rows={1}
                            disabled={disabled}
                            value={blk.subheading ?? ''}
                            placeholder="Subheading (optional)"
                            onPointerDown={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const next = [...columns];
                              const nextBlocks = [...blocks];
                              nextBlocks[bIdx] = {
                                ...nextBlocks[bIdx],
                                subheading: e.target.value,
                              };
                              next[cIdx] = {
                                ...next[cIdx],
                                blocks: nextBlocks,
                              };
                              setProp('columns', next, true);
                            }}
                            className={cn(
                              'w-full resize-y bg-transparent text-sm font-bold focus:outline-none',
                              isDark
                                ? 'text-slate-100 placeholder:text-white/40'
                                : 'text-[#252b69] placeholder:text-slate-400',
                            )}
                          />
                        ) : null}

                        {blk.text || !disabled ? (
                          <WordRichTextEditor
                            value={blk.text ?? ''}
                            disabled={disabled}
                            compact
                            placeholder="Paragraph text (optional)..."
                            onChange={(v) => {
                              const next = [...columns];
                              const nextBlocks = [...blocks];
                              nextBlocks[bIdx] = {
                                ...nextBlocks[bIdx],
                                text: v,
                              };
                              next[cIdx] = {
                                ...next[cIdx],
                                blocks: nextBlocks,
                              };
                              setProp('columns', next, true);
                            }}
                            editorClassName={cn(
                              'text-sm leading-relaxed',
                              isDark
                                ? 'prose-invert text-white/90'
                                : 'text-slate-700',
                            )}
                          />
                        ) : null}

                        {blkBullets.length > 0 ? (
                          <ul className="space-y-1.5 pl-1">
                            {blkBullets.map((item, iIdx) => (
                              <li
                                key={iIdx}
                                className="group/li flex items-start gap-2"
                              >
                                <span
                                  className={cn(
                                    'mt-2 size-1.5 shrink-0 rounded-full',
                                    isDark ? 'bg-white/75' : 'bg-slate-600',
                                  )}
                                />
                                <textarea
                                  rows={1}
                                  disabled={disabled}
                                  value={item}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    const next = [...columns];
                                    const nextBlocks = [...blocks];
                                    const nextBullets = [...blkBullets];
                                    nextBullets[iIdx] = e.target.value;
                                    nextBlocks[bIdx] = {
                                      ...nextBlocks[bIdx],
                                      bullets: nextBullets,
                                    };
                                    next[cIdx] = {
                                      ...next[cIdx],
                                      blocks: nextBlocks,
                                    };
                                    setProp('columns', next, true);
                                  }}
                                  className={cn(
                                    'flex-1 resize-y rounded border border-transparent bg-transparent px-1 py-0.5 text-sm focus:border-[#2563EB] focus:outline-none',
                                    isDark ? 'text-white/90' : 'text-slate-700',
                                  )}
                                />
                                {!disabled ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [...columns];
                                      const nextBlocks = [...blocks];
                                      nextBlocks[bIdx] = {
                                        ...nextBlocks[bIdx],
                                        bullets: blkBullets.filter(
                                          (_, k) => k !== iIdx,
                                        ),
                                      };
                                      next[cIdx] = {
                                        ...next[cIdx],
                                        blocks: nextBlocks,
                                      };
                                      setProp('columns', next);
                                    }}
                                    className={cn(
                                      'mt-1 rounded p-0.5 opacity-0 transition group-hover/li:opacity-100',
                                      isDark
                                        ? 'text-white/50 hover:text-red-300'
                                        : 'text-slate-400 hover:text-red-600',
                                    )}
                                    title="Remove bullet"
                                  >
                                    <Trash2 className="size-3" />
                                  </button>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        {!disabled ? (
                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...columns];
                                const nextBlocks = [...blocks];
                                nextBlocks[bIdx] = {
                                  ...nextBlocks[bIdx],
                                  bullets: [...blkBullets, 'New bullet point'],
                                };
                                next[cIdx] = {
                                  ...next[cIdx],
                                  blocks: nextBlocks,
                                };
                                setProp('columns', next);
                              }}
                              className={cn(
                                'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium',
                                isDark
                                  ? 'bg-white/10 text-white/80 hover:bg-white/20'
                                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200',
                              )}
                            >
                              <Plus className="size-2.5" /> Add Bullet
                            </button>
                            {blocks.length > 1 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...columns];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    blocks: blocks.filter((_, k) => k !== bIdx),
                                  };
                                  setProp('columns', next);
                                }}
                                className={cn(
                                  'text-[10px] hover:underline',
                                  isDark ? 'text-red-300' : 'text-red-600',
                                )}
                              >
                                Remove block
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {!disabled ? (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...columns];
                        next[cIdx] = {
                          ...next[cIdx],
                          blocks: [
                            ...blocks,
                            { subheading: '', text: '', bullets: [] },
                          ],
                        };
                        setProp('columns', next);
                      }}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md border border-dashed px-2.5 py-1 text-[11px] font-medium',
                        isDark
                          ? 'border-white/30 text-white/80 hover:bg-white/10'
                          : 'border-slate-300 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]',
                      )}
                    >
                      <Plus className="size-3" /> Add Content Block
                    </button>
                  ) : null}

                  {col.footnote || !disabled ? (
                    <input
                      type="text"
                      disabled={disabled}
                      value={col.footnote ?? ''}
                      placeholder="Optional footnote (e.g. *Source name)"
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...columns];
                        next[cIdx] = {
                          ...next[cIdx],
                          footnote: e.target.value,
                        };
                        setProp('columns', next, true);
                      }}
                      className={cn(
                        'w-full bg-transparent text-xs italic focus:outline-none',
                        isDark
                          ? 'text-white/65 placeholder:text-white/40'
                          : 'text-slate-500 placeholder:text-slate-400',
                      )}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'accordion': {
      const heading = str(props.heading);
      const tone = str(props.tone, 'dark');
      const isDark = tone === 'dark';
      const bg = str(props.backgroundColor, isDark ? secondary : '#ffffff');
      const items = arr<{
        title?: string;
        intro?: string;
        body?: string;
        bullets?: string[];
      }>(props.items);

      return (
        <div
          className={cn(
            'w-full rounded-xl px-6 py-10',
            isDark ? 'text-white' : 'text-slate-900',
          )}
          style={{ backgroundColor: bg }}
        >
          <div className="mx-auto max-w-4xl space-y-5">
            {heading || !disabled ? (
              <WordRichTextEditor
                value={heading}
                disabled={disabled}
                compact
                placeholder="Optional accordion heading..."
                onChange={(v) => setProp('heading', v, true)}
                editorClassName={cn(
                  'text-center text-2xl font-bold tracking-wider uppercase',
                  isDark ? 'prose-invert text-white' : 'text-[#252b69]',
                )}
              />
            ) : null}
            <div
              className={cn(
                'divide-y border-y',
                isDark
                  ? 'divide-white/20 border-white/20'
                  : 'divide-slate-200 border-slate-200',
              )}
            >
              {items.map((item, idx) => {
                const introText = item.intro ?? item.body ?? '';
                const itemBullets = item.bullets ?? [];
                return (
                  <div
                    key={idx}
                    className="group/acc relative space-y-2.5 py-4 pr-8"
                  >
                    <WordRichTextEditor
                      value={item.title || `<h4>Item ${idx + 1}</h4>`}
                      disabled={disabled}
                      compact
                      onChange={(v) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], title: v };
                        setProp('items', next, true);
                      }}
                      editorClassName={cn(
                        'text-sm font-bold tracking-wider uppercase sm:text-base',
                        isDark ? 'prose-invert text-white' : 'text-slate-900',
                      )}
                    />
                    <WordRichTextEditor
                      value={introText}
                      disabled={disabled}
                      compact
                      placeholder="Intro / answer text..."
                      onChange={(v) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], intro: v, body: v };
                        setProp('items', next, true);
                      }}
                      editorClassName={cn(
                        'text-sm leading-relaxed',
                        isDark
                          ? 'prose-invert text-white/85'
                          : 'text-slate-600',
                      )}
                    />
                    {itemBullets.length > 0 ? (
                      <ul className="space-y-1.5 pl-2">
                        {itemBullets.map((b, bIdx) => (
                          <li
                            key={bIdx}
                            className="group/ab flex items-start gap-2"
                          >
                            <span
                              className={cn(
                                'mt-2 size-1.5 shrink-0 rounded-full',
                                isDark ? 'bg-white/75' : 'bg-slate-600',
                              )}
                            />
                            <textarea
                              rows={1}
                              disabled={disabled}
                              value={b}
                              onPointerDown={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                const next = [...items];
                                const nextBullets = [...itemBullets];
                                nextBullets[bIdx] = e.target.value;
                                next[idx] = {
                                  ...next[idx],
                                  bullets: nextBullets,
                                };
                                setProp('items', next, true);
                              }}
                              className={cn(
                                'flex-1 resize-y rounded border border-transparent bg-transparent px-1 py-0.5 text-sm focus:border-[#2563EB] focus:outline-none',
                                isDark ? 'text-white/85' : 'text-slate-600',
                              )}
                            />
                            {!disabled ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...items];
                                  next[idx] = {
                                    ...next[idx],
                                    bullets: itemBullets.filter(
                                      (_, k) => k !== bIdx,
                                    ),
                                  };
                                  setProp('items', next);
                                }}
                                className={cn(
                                  'mt-1 rounded p-0.5 opacity-0 transition group-hover/ab:opacity-100',
                                  isDark
                                    ? 'text-white/50 hover:text-red-300'
                                    : 'text-slate-400 hover:text-red-600',
                                )}
                                title="Remove bullet"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...items];
                          next[idx] = {
                            ...next[idx],
                            bullets: [...itemBullets, 'New bullet point'],
                          };
                          setProp('items', next);
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium',
                          isDark
                            ? 'bg-white/10 text-white/80 hover:bg-white/20'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                        )}
                      >
                        <Plus className="size-2.5" /> Add Bullet
                      </button>
                    ) : null}
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'items',
                            items.filter((_, i) => i !== idx),
                          )
                        }
                        className={cn(
                          'absolute top-4 right-0 rounded p-1 opacity-60 transition hover:opacity-100',
                          isDark
                            ? 'text-white/70 hover:text-red-300'
                            : 'text-slate-400 hover:text-red-600',
                        )}
                        title="Remove item"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
            {!disabled ? (
              <button
                type="button"
                onClick={() =>
                  setProp('items', [
                    ...items,
                    {
                      title: 'NEW ITEM',
                      intro: 'Answer or description goes here...',
                      bullets: [],
                    },
                  ])
                }
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-1.5 text-xs font-medium',
                  isDark
                    ? 'border-white/35 text-white/90 hover:bg-white/10'
                    : 'border-slate-300 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]',
                )}
              >
                <Plus className="size-3.5" /> Add Item
              </button>
            ) : null}
          </div>
        </div>
      );
    }

    case 'trust_donate': {
      const heading = str(props.heading);
      const subtext = str(props.subtext);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#donate');
      const bgImg = str(props.backgroundImageUrl);
      const overlayColor = str(props.overlayColor, '#414042');
      const overlayOpacity = num(props.overlayOpacity, 0.55);
      const badges = arr<{
        label?: string;
        imageUrl?: string;
        href?: string;
      }>(props.badges);

      return (
        <div
          className="relative overflow-visible rounded-xl px-6 py-12 text-white"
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
              'relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8',
              isMobile && 'flex-col items-start',
            )}
          >
            <div className="max-w-xl flex-1 space-y-3">
              <WordRichTextEditor
                value={heading || '<h2>SUPPORT OUR MISSION</h2>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('heading', v, true)}
                editorClassName="prose-invert text-2xl font-bold tracking-wider text-white uppercase sm:text-3xl"
              />
              <WordRichTextEditor
                value={
                  subtext ||
                  '<p>100% OF CONTRIBUTIONS GO DIRECTLY TO FAMILIES.</p>'
                }
                disabled={disabled}
                compact
                onChange={(v) => setProp('subtext', v, true)}
                editorClassName="prose-invert text-xs tracking-wider text-white/95 uppercase"
              />
              <div className="pt-2">
                <div
                  className="inline-flex items-center gap-1.5 rounded px-4 py-2 shadow"
                  style={{ backgroundColor: accent }}
                >
                  <Pencil className="size-3 shrink-0 text-white/75" />
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaLabel', e.target.value, true)}
                    placeholder="DONATE NOW"
                    className="w-36 bg-transparent text-xs font-bold tracking-widest text-white uppercase placeholder:text-white/75 focus:outline-none"
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaHref}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaHref', e.target.value, true)}
                    placeholder="https://..."
                    className="w-32 border-l border-white/30 bg-transparent pl-2 text-[10px] text-white/90 placeholder:text-white/60 focus:outline-none"
                  />
                  <ExternalLink className="size-3 text-white/80" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {badges.map((badge, idx) => (
                <div
                  key={idx}
                  className="group/bd relative flex flex-col items-center gap-1 rounded-lg border border-white/20 bg-white/10 p-2 backdrop-blur-xs"
                >
                  <InlineImageUpload
                    src={badge.imageUrl ?? ''}
                    alt={badge.label || 'Trust badge'}
                    placeholder="Badge"
                    disabled={disabled}
                    className="h-20 w-24"
                    onChangeUrl={(url) => {
                      const next = [...badges];
                      next[idx] = { ...next[idx], imageUrl: url };
                      setProp('badges', next);
                    }}
                    linkUrl={badge.href ?? ''}
                    onChangeLinkUrl={(url) => {
                      const next = [...badges];
                      next[idx] = { ...next[idx], href: url };
                      setProp('badges', next);
                    }}
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={badge.label ?? ''}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...badges];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setProp('badges', next, true);
                    }}
                    placeholder="Badge label"
                    className="w-28 bg-transparent text-center text-[10px] text-white/85 placeholder:text-white/50 focus:outline-none"
                  />
                  {!disabled ? (
                    <button
                      type="button"
                      onClick={() =>
                        setProp(
                          'badges',
                          badges.filter((_, i) => i !== idx),
                        )
                      }
                      className="absolute -top-2 -right-2 hidden rounded-full bg-red-600 p-1 text-white shadow group-hover/bd:block"
                      title="Remove badge"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  ) : null}
                </div>
              ))}
              {!disabled ? (
                <button
                  type="button"
                  onClick={() =>
                    setProp('badges', [
                      ...badges,
                      { label: 'New Badge', imageUrl: '', href: 'https://' },
                    ])
                  }
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/35 text-[11px] font-medium text-white/85 hover:bg-white/10"
                >
                  <Plus className="size-4" />
                  Badge
                </button>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    default:
      return undefined;
  }
}
