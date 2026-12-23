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

export function renderFormFooterCardSection(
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
    case 'form_section': {
      const heading = str(props.heading, "LET'S GET STARTED");
      const anchorId = str(props.anchorId, 'apply');
      const urgencyNote = str(props.urgencyNote);
      const subheading = str(props.subheading);
      const introText = str(props.introText);
      const disclaimerText = str(props.disclaimerText);
      const contactEmail = str(props.contactEmail);
      const submitLabel = str(props.submitLabel, 'Submit');

      return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl px-6 py-10">
            {!disabled ? (
              <div className="mb-4 flex items-center justify-center">
                <label className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] text-slate-600">
                  <Link2 className="size-3 text-[#2563EB]" />
                  <span className="font-medium">Jump link ID:</span>
                  <span className="text-slate-400">#</span>
                  <input
                    type="text"
                    value={anchorId}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      setProp(
                        'anchorId',
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-_]/g, ''),
                        true,
                      )
                    }
                    placeholder="apply"
                    className="w-24 bg-transparent font-mono font-semibold text-[#2563EB] focus:outline-none"
                  />
                </label>
              </div>
            ) : null}
            <div className="mb-8 space-y-2.5 text-center">
              <WordRichTextEditor
                value={heading}
                disabled={disabled}
                compact
                onChange={(v) => setProp('heading', v, true)}
                editorClassName="text-center text-2xl font-bold tracking-wider text-[#252b69] uppercase sm:text-3xl"
              />
              {urgencyNote || !disabled ? (
                <WordRichTextEditor
                  value={urgencyNote}
                  disabled={disabled}
                  compact
                  placeholder="Optional urgency note (e.g. Apply soon...)"
                  onChange={(v) => setProp('urgencyNote', v, true)}
                  editorClassName="text-center text-xs italic text-slate-500"
                />
              ) : null}
              {subheading || !disabled ? (
                <WordRichTextEditor
                  value={subheading}
                  disabled={disabled}
                  compact
                  placeholder="Optional bold subheading..."
                  onChange={(v) => setProp('subheading', v, true)}
                  editorClassName="text-center text-base font-bold text-slate-800"
                />
              ) : null}
              <WordRichTextEditor
                value={
                  introText ||
                  '<p>Fill out the fields below and click submit.</p>'
                }
                disabled={disabled}
                compact
                onChange={(v) => setProp('introText', v, true)}
                editorClassName="mx-auto max-w-2xl text-center text-sm leading-relaxed text-slate-600"
              />
            </div>

            {/* Form Card matching preview */}
            <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold text-slate-700">
                    Form Fields ({formFields.length})
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Click any field name to rename it. Toggle{' '}
                    <strong>Half Row</strong> to put 2 fields side-by-side.
                  </p>
                </div>
                {!disabled && onAddFormField ? (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setAddFieldOpen((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1d4ed8]"
                    >
                      <Plus className="size-3.5" /> Add Field
                    </button>
                    {addFieldOpen ? (
                      <div className="absolute right-0 z-30 mt-1 max-h-60 w-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                        {QUICK_FIELD_TYPES.map((ft) => (
                          <button
                            key={ft.type}
                            type="button"
                            onClick={() => {
                              onAddFormField(ft.type, ft.label);
                              setAddFieldOpen(false);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100"
                          >
                            <span>{ft.label}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {formFields.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No fields yet. Click <strong>+ Add Field</strong> above to add
                  inputs to this form.
                </p>
              ) : (
                <div
                  className={cn(
                    'grid gap-4',
                    isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
                  )}
                >
                  {formFields.map((field) => {
                    const isOwnField = field.origin === 'own';
                    const isFullWidth = field.colSpan === 2;
                    return (
                      <div
                        key={field.key}
                        className={cn(
                          'group/fld space-y-1.5 rounded-xl border border-slate-200/90 bg-slate-50/40 p-3 transition hover:border-[#2563EB]/50 hover:bg-white',
                          isFullWidth && !isMobile && 'md:col-span-2',
                        )}
                      >
                        {/* Top row: Editable Label + Quick Width Toggle */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-center gap-1">
                            <input
                              type="text"
                              disabled={disabled || !isOwnField}
                              value={field.label}
                              onPointerDown={(e) => e.stopPropagation()}
                              onChange={(e) =>
                                onUpdateFormField?.(field.key, {
                                  label: e.target.value,
                                })
                              }
                              className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-slate-800 hover:border-slate-300 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                              placeholder="Field name / label"
                            />
                            {field.required ? (
                              <span className="text-destructive text-sm font-bold">
                                *
                              </span>
                            ) : null}
                          </div>

                          {!disabled && isOwnField ? (
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                title={
                                  isFullWidth
                                    ? 'Currently full row. Click to make Half Row (2 per line)'
                                    : 'Currently half row (2 per line). Click to make Full Row'
                                }
                                onClick={() =>
                                  onUpdateFormField?.(field.key, {
                                    colSpan: isFullWidth ? 1 : 2,
                                  })
                                }
                                className={cn(
                                  'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold transition',
                                  isFullWidth
                                    ? 'border-slate-300 bg-white text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]'
                                    : 'border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100',
                                )}
                              >
                                {isFullWidth ? (
                                  <>
                                    <RectangleHorizontal className="size-3" />
                                    Full
                                  </>
                                ) : (
                                  <>
                                    <Columns2 className="size-3" />½ Row
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onMoveFormField?.(field.key, 'up')
                                }
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                title="Move field earlier"
                              >
                                <ArrowUp className="size-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onMoveFormField?.(field.key, 'down')
                                }
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                title="Move field later"
                              >
                                <ArrowDown className="size-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveFormField?.(field.key)}
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                title="Remove field"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          ) : null}
                        </div>

                        {/* Simulated Input with editable placeholder */}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            disabled={disabled || !isOwnField}
                            value={field.placeholder ?? ''}
                            onPointerDown={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              onUpdateFormField?.(field.key, {
                                placeholder: e.target.value,
                              })
                            }
                            className="h-9 flex-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-500 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                            placeholder={`Placeholder (${field.type})...`}
                          />
                          <label className="flex shrink-0 cursor-pointer items-center gap-1 text-[11px] text-slate-600">
                            <input
                              type="checkbox"
                              disabled={disabled || !isOwnField}
                              checked={field.required}
                              onChange={(e) =>
                                onUpdateFormField?.(field.key, {
                                  required: e.target.checked,
                                })
                              }
                            />
                            Required
                          </label>
                        </div>

                        {/* Inline options editor for Dropdown / Radio / Checkbox Group */}
                        {OPTION_FIELD_TYPES.has(field.type) ? (
                          <FieldOptionsEditor
                            options={field.options ?? []}
                            disabled={disabled || !isOwnField}
                            onChange={(nextOpts) =>
                              onUpdateFormField?.(field.key, {
                                options: nextOpts,
                              })
                            }
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Editable Submit Button matching preview */}
              <div className="flex items-center justify-end pt-3">
                <div
                  className="inline-flex items-center gap-1.5 rounded-md px-5 py-2.5 shadow-sm"
                  style={{ backgroundColor: accent }}
                >
                  <Pencil className="size-3 shrink-0 text-white/75" />
                  <input
                    type="text"
                    disabled={disabled}
                    value={submitLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      setProp('submitLabel', e.target.value, true)
                    }
                    placeholder="SUBMIT"
                    className="min-w-[100px] bg-transparent text-center text-sm font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                    style={{
                      width: `${Math.max(8, Math.min(30, submitLabel.length + 1))}ch`,
                    }}
                  />
                </div>
              </div>
            </div>

            {disclaimerText || !disabled ? (
              <WordRichTextEditor
                value={disclaimerText}
                disabled={disabled}
                compact
                placeholder="Optional privacy or disclaimer note below form..."
                onChange={(v) => setProp('disclaimerText', v, true)}
                editorClassName="mt-6 text-center text-xs leading-relaxed text-slate-500"
              />
            ) : null}
          </div>

          {/* Contact Email footer strip matching preview */}
          {contactEmail || !disabled ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-200 bg-[#f2f3f5] px-6 py-3.5 text-xs text-slate-600">
              <span>Please contact</span>
              <input
                type="text"
                disabled={disabled}
                value={contactEmail}
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setProp('contactEmail', e.target.value, true)}
                placeholder="email@example.org"
                style={{ color: accent }}
                className="min-w-[160px] rounded border border-transparent bg-transparent px-1.5 py-0.5 text-center font-semibold underline hover:border-slate-300 focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
              <span>if you have questions.</span>
            </div>
          ) : null}
        </div>
      );
    }

    case 'site_footer': {
      const brandName = str(props.brandName, settings.companyName || 'Brand');
      const logoUrl = str(props.logoUrl);
      const watermarkUrl = str(props.watermarkUrl);
      const footerBg = str(props.backgroundColor, '#313233');
      const copyrightBg = str(props.copyrightBackgroundColor, '#1F1F1F');
      const addressLines = arr<string>(props.addressLines);
      const links = arr<{ label?: string; href?: string }>(props.links);
      const newsletterHeading = str(
        props.newsletterHeading,
        'JOIN OUR MISSION',
      );
      const showNewsletter = bool(props.showNewsletter, true);
      const copyrightText = str(props.copyrightText);

      return (
        <footer
          className="relative overflow-hidden rounded-xl text-[#CCCCCC]"
          style={{ backgroundColor: footerBg }}
        >
          {watermarkUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={watermarkUrl}
              alt=""
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-auto -translate-x-1/2 -translate-y-1/2 object-contain opacity-15"
            />
          ) : null}

          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl gap-6 px-6 py-10',
              isMobile
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)]',
            )}
          >
            {/* Col 1: Logo */}
            <div className="space-y-2">
              <div
                className={cn(
                  str(props.logoBackdrop) === 'light' &&
                    logoUrl &&
                    'inline-block rounded-lg bg-white p-2 shadow-sm',
                )}
              >
                <InlineImageUpload
                  src={logoUrl}
                  alt={brandName.replace(/<[^>]+>/g, '').trim() || 'Brand'}
                  placeholder="Footer Logo"
                  disabled={disabled}
                  className="h-14 w-36"
                  onChangeUrl={(url) => setProp('logoUrl', url)}
                />
              </div>
              {!disabled && logoUrl ? (
                <label className="flex cursor-pointer items-center gap-1.5 text-[10px] text-white/70">
                  <input
                    type="checkbox"
                    checked={str(props.logoBackdrop) === 'light'}
                    onChange={(e) =>
                      setProp(
                        'logoBackdrop',
                        e.target.checked ? 'light' : 'none',
                      )
                    }
                  />
                  Light logo box
                </label>
              ) : null}
            </div>

            {/* Col 2: Brand name + Address lines */}
            <div className="min-w-0 space-y-1.5 text-xs">
              <WordRichTextEditor
                value={brandName}
                disabled={disabled}
                compact
                onChange={(v) => setProp('brandName', v, true)}
                editorClassName="prose-invert text-xs font-semibold text-white"
              />
              {addressLines.map((line, idx) => (
                <div key={idx} className="group/addr flex items-center gap-1">
                  <input
                    type="text"
                    disabled={disabled}
                    value={line}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...addressLines];
                      next[idx] = e.target.value;
                      setProp('addressLines', next, true);
                    }}
                    className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs text-[#CCCCCC] hover:border-white/20 focus:border-white/40 focus:outline-none"
                  />
                  {!disabled ? (
                    <button
                      type="button"
                      onClick={() =>
                        setProp(
                          'addressLines',
                          addressLines.filter((_, i) => i !== idx),
                        )
                      }
                      className="rounded p-0.5 text-white/40 opacity-0 group-hover/addr:opacity-100 hover:text-red-300"
                      title="Remove line"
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
                    setProp('addressLines', [...addressLines, 'New line'])
                  }
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <Plus className="size-2.5" /> Add Line
                </button>
              ) : null}
            </div>

            {/* Col 3: Links */}
            <div className="min-w-0 divide-y divide-white/10 text-xs">
              {links.map((link, idx) => (
                <div
                  key={idx}
                  className="group/fl flex items-center gap-1.5 py-1.5"
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={link.label ?? ''}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setProp('links', next, true);
                    }}
                    placeholder="Link text"
                    className="min-w-0 flex-1 bg-transparent text-slate-200 placeholder:text-white/40 focus:outline-none"
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={link.href ?? ''}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...next[idx], href: e.target.value };
                      setProp('links', next, true);
                    }}
                    placeholder="#href"
                    className="w-20 bg-transparent text-right text-[10px] text-white/50 placeholder:text-white/30 focus:outline-none"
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
                      className="rounded p-0.5 text-white/40 opacity-0 group-hover/fl:opacity-100 hover:text-red-300"
                      title="Remove link"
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
                    setProp('links', [
                      ...links,
                      { label: 'New Link', href: '#overview' },
                    ])
                  }
                  className="mt-1 inline-flex items-center gap-1 rounded px-1.5 py-1 text-[10px] text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <Plus className="size-2.5" /> Add Link
                </button>
              ) : null}
            </div>

            {/* Col 4: Newsletter */}
            <div className="min-w-0 space-y-2.5">
              <input
                type="text"
                disabled={disabled}
                value={newsletterHeading}
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) =>
                  setProp('newsletterHeading', e.target.value, true)
                }
                className="w-full bg-transparent text-xs font-bold tracking-wider text-white uppercase focus:outline-none"
              />
              {showNewsletter ? (
                <div className="flex gap-2">
                  <input
                    type="email"
                    disabled
                    placeholder="Email"
                    className="w-full rounded bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400"
                  />
                  <span
                    className="shrink-0 rounded px-3 py-1.5 text-xs font-bold text-white uppercase"
                    style={{ backgroundColor: accent }}
                  >
                    Submit
                  </span>
                </div>
              ) : null}
              {!disabled ? (
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-white/70">
                  <input
                    type="checkbox"
                    checked={showNewsletter}
                    onChange={(e) =>
                      setProp('showNewsletter', e.target.checked)
                    }
                  />
                  Show email signup box
                </label>
              ) : null}
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div
            className="relative z-10 border-t border-white/10 px-6 py-3.5 text-center text-[11px] text-[#adadad]"
            style={{ backgroundColor: copyrightBg }}
          >
            <WordRichTextEditor
              value={copyrightText || '<p>© 2026 All rights reserved.</p>'}
              disabled={disabled}
              compact
              onChange={(v) => setProp('copyrightText', v, true)}
              editorClassName="prose-invert text-center text-[11px] text-[#adadad]"
            />
          </div>
        </footer>
      );
    }

    case 'process_steps': {
      const eyebrow = str(props.eyebrow);
      const heading = str(props.heading);
      const subtitle = str(props.subtitle);
      const steps = arr<{
        number?: string;
        color?: string;
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
      }>(props.steps);

      return (
        <div className="rounded-xl border border-slate-200/80 bg-white px-6 py-10">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="space-y-2 text-center">
              <input
                type="text"
                disabled={disabled}
                value={eyebrow}
                placeholder="EYEBROW (e.g. OUR PROCESS)"
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setProp('eyebrow', e.target.value, true)}
                style={{ color: primary }}
                className="w-full bg-transparent text-center text-xs font-bold tracking-widest uppercase focus:outline-none"
              />
              <WordRichTextEditor
                value={heading || '<h2>Our Simple 4-Step Process</h2>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('heading', v, true)}
                editorClassName="text-center text-2xl font-bold text-slate-900"
              />
              <WordRichTextEditor
                value={subtitle}
                disabled={disabled}
                compact
                placeholder="Optional subtitle..."
                onChange={(v) => setProp('subtitle', v, true)}
                editorClassName="mx-auto max-w-2xl text-center text-sm text-slate-600"
              />
            </div>

            <div
              className={cn(
                'grid gap-6',
                isMobile
                  ? 'grid-cols-1'
                  : steps.length === 2
                    ? 'sm:grid-cols-2'
                    : steps.length === 3
                      ? 'sm:grid-cols-3'
                      : 'sm:grid-cols-2 lg:grid-cols-4',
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
                      'group/stp relative flex flex-col items-center rounded-2xl border border-slate-200/80 p-5 pt-7 text-center shadow-sm',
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
                    <div className="absolute top-2 left-16 z-20 opacity-0 transition group-hover/stp:opacity-100">
                      <CardBackgroundPicker
                        value={step as CardBgConfig}
                        settings={settings}
                        disabled={disabled}
                        onChange={(patch) => {
                          const next = [...steps];
                          next[idx] = { ...next[idx], ...patch };
                          setProp('steps', next);
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      disabled={disabled}
                      value={step.number ?? String(idx + 1).padStart(2, '0')}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], number: e.target.value };
                        setProp('steps', next, true);
                      }}
                      style={{ backgroundColor: badgeColor }}
                      className="absolute -top-3.5 left-5 w-11 rounded-full px-2 py-0.5 text-center text-xs font-extrabold text-white shadow-sm focus:outline-none"
                    />
                    <IconOrImagePicker
                      icon={step.icon || 'check'}
                      iconUrl={step.iconUrl || ''}
                      alt={step.title || `Step ${idx + 1}`}
                      dark={false}
                      accentColor={badgeColor}
                      size="md"
                      disabled={disabled}
                      onChangeIcon={(nextIcon) => {
                        const next = [...steps];
                        next[idx] = {
                          ...next[idx],
                          icon: nextIcon,
                          iconUrl: '',
                        };
                        setProp('steps', next);
                      }}
                      onChangeIconUrl={(nextUrl) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], iconUrl: nextUrl };
                        setProp('steps', next);
                      }}
                      onSelectIcon={(nextIcon) => {
                        const next = [...steps];
                        next[idx] = {
                          ...next[idx],
                          icon: nextIcon,
                          iconUrl: '',
                        };
                        setProp('steps', next);
                      }}
                    />
                    <input
                      type="text"
                      disabled={disabled}
                      value={step.title ?? ''}
                      placeholder="Step title"
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setProp('steps', next, true);
                      }}
                      className="mt-2 w-full bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={step.description ?? ''}
                      placeholder="Step description..."
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setProp('steps', next, true);
                      }}
                      className="mt-1 w-full resize-none bg-transparent text-center text-xs leading-relaxed text-slate-600 focus:outline-none"
                    />
                    {!disabled && steps.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'steps',
                            steps.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute top-2 right-2 rounded p-1 text-slate-300 opacity-0 transition group-hover/stp:opacity-100 hover:bg-red-50 hover:text-red-600"
                        title="Remove step"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {!disabled ? (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() =>
                    setProp('steps', [
                      ...steps,
                      {
                        number: String(steps.length + 1).padStart(2, '0'),
                        color: primary,
                        icon: 'check',
                        title: `Step ${steps.length + 1}`,
                        description: 'Describe this step...',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <Plus className="size-3.5" /> Add Step
                </button>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    case 'service_cards': {
      const eyebrow = str(props.eyebrow);
      const heading = str(props.heading);
      const subtitle = str(props.subtitle);
      const tone = str(props.tone, 'light');
      const isDark = tone === 'dark';
      const columns = num(props.columns, 3);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#apply');
      const cards = arr<{
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
        linkLabel?: string;
        linkHref?: string;
      }>(props.cards);

      return (
        <div
          className={cn(
            'rounded-xl border px-6 py-10',
            isDark
              ? 'border-white/10 text-white'
              : 'border-slate-200/80 bg-[#f5f6f8] text-slate-900',
          )}
          style={isDark ? { backgroundColor: secondary } : undefined}
        >
          <div className="mx-auto max-w-6xl space-y-6">
            {!disabled ? (
              <div className="flex flex-wrap items-center justify-end gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setProp('columns', columns === 2 ? 3 : 2)}
                  className={cn(
                    'rounded-md border px-2 py-1 font-medium',
                    isDark
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  Layout: {columns} columns
                </button>
                <button
                  type="button"
                  onClick={() => setProp('tone', isDark ? 'light' : 'dark')}
                  className={cn(
                    'rounded-md border px-2 py-1 font-medium',
                    isDark
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  Theme: {isDark ? 'Dark' : 'Light'}
                </button>
              </div>
            ) : null}

            <div className="space-y-2 text-center">
              <input
                type="text"
                disabled={disabled}
                value={eyebrow}
                placeholder="EYEBROW (e.g. OUR SERVICES)"
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setProp('eyebrow', e.target.value, true)}
                style={{ color: isDark ? accent : primary }}
                className="w-full bg-transparent text-center text-xs font-bold tracking-widest uppercase focus:outline-none"
              />
              <WordRichTextEditor
                value={heading || '<h2>Our Services</h2>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('heading', v, true)}
                editorClassName={cn(
                  'text-center text-2xl font-bold',
                  isDark ? 'prose-invert text-white' : 'text-slate-900',
                )}
              />
              <WordRichTextEditor
                value={subtitle}
                disabled={disabled}
                compact
                placeholder="Optional subtitle..."
                onChange={(v) => setProp('subtitle', v, true)}
                editorClassName={cn(
                  'mx-auto max-w-2xl text-center text-sm',
                  isDark ? 'prose-invert text-white/80' : 'text-slate-600',
                )}
              />
            </div>

            <div
              className={cn(
                'grid gap-5',
                isMobile
                  ? 'grid-cols-1'
                  : columns === 2
                    ? 'md:grid-cols-2'
                    : 'sm:grid-cols-2 lg:grid-cols-3',
              )}
            >
              {cards.map((card, idx) => {
                const cardBg = getCardBgAppearance(card as CardBgConfig);
                return (
                  <div
                    key={idx}
                    style={cardBg.style}
                    className={cn(
                      'group/sc relative flex flex-col rounded-2xl border p-5',
                      isDark
                        ? cn(
                            'border-white/15 text-white',
                            !cardBg.hasCustomBg && 'bg-white/5',
                          )
                        : cn(
                            'border-slate-200/80 text-slate-900 shadow-xs',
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
                    <div className="absolute top-2.5 right-10 z-20 opacity-0 transition group-hover/sc:opacity-100">
                      <CardBackgroundPicker
                        value={card as CardBgConfig}
                        settings={settings}
                        disabled={disabled}
                        onChange={(patch) => {
                          const next = [...cards];
                          next[idx] = { ...next[idx], ...patch };
                          setProp('cards', next);
                        }}
                      />
                    </div>
                    <div className="relative z-10 mb-3 self-start">
                      <IconOrImagePicker
                        icon={card.icon || 'award'}
                        iconUrl={card.iconUrl || ''}
                        alt={card.title || `Service ${idx + 1}`}
                        dark={isDark}
                        accentColor={primary}
                        size="md"
                        disabled={disabled}
                        onChangeIcon={(nextIcon) => {
                          const next = [...cards];
                          next[idx] = {
                            ...next[idx],
                            icon: nextIcon,
                            iconUrl: '',
                          };
                          setProp('cards', next);
                        }}
                        onChangeIconUrl={(nextUrl) => {
                          const next = [...cards];
                          next[idx] = { ...next[idx], iconUrl: nextUrl };
                          setProp('cards', next);
                        }}
                        onSelectIcon={(nextIcon) => {
                          const next = [...cards];
                          next[idx] = {
                            ...next[idx],
                            icon: nextIcon,
                            iconUrl: '',
                          };
                          setProp('cards', next);
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      disabled={disabled}
                      value={card.title ?? ''}
                      placeholder="Service title"
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...cards];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setProp('cards', next, true);
                      }}
                      className={cn(
                        'w-full bg-transparent text-base font-bold focus:outline-none',
                        isDark ? 'text-white' : 'text-slate-900',
                      )}
                    />
                    <textarea
                      rows={3}
                      disabled={disabled}
                      value={card.description ?? ''}
                      placeholder="Short service description..."
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...cards];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setProp('cards', next, true);
                      }}
                      className={cn(
                        'mt-1.5 flex-1 resize-none bg-transparent text-xs leading-relaxed focus:outline-none',
                        isDark ? 'text-white/80' : 'text-slate-600',
                      )}
                    />
                    <div className="mt-3 flex items-center gap-2 border-t border-slate-200/40 pt-2">
                      <input
                        type="text"
                        disabled={disabled}
                        value={card.linkLabel ?? ''}
                        placeholder="Read More →"
                        onPointerDown={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const next = [...cards];
                          next[idx] = {
                            ...next[idx],
                            linkLabel: e.target.value,
                          };
                          setProp('cards', next, true);
                        }}
                        style={{ color: isDark ? accent : primary }}
                        className="w-28 bg-transparent text-xs font-bold focus:outline-none"
                      />
                      <input
                        type="text"
                        disabled={disabled}
                        value={card.linkHref ?? ''}
                        placeholder="#apply"
                        onPointerDown={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const next = [...cards];
                          next[idx] = {
                            ...next[idx],
                            linkHref: e.target.value,
                          };
                          setProp('cards', next, true);
                        }}
                        className={cn(
                          'min-w-0 flex-1 bg-transparent text-[11px] focus:outline-none',
                          isDark
                            ? 'text-white/60 placeholder:text-white/35'
                            : 'text-slate-400 placeholder:text-slate-300',
                        )}
                      />
                    </div>
                    {!disabled && cards.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'cards',
                            cards.filter((_, i) => i !== idx),
                          )
                        }
                        className="absolute top-3 right-3 rounded p-1 text-slate-400 opacity-0 transition group-hover/sc:opacity-100 hover:bg-red-50 hover:text-red-600"
                        title="Remove card"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {!disabled ? (
                <button
                  type="button"
                  onClick={() =>
                    setProp('cards', [
                      ...cards,
                      {
                        icon: 'award',
                        iconUrl: '',
                        title: `Service ${cards.length + 1}`,
                        description: 'Describe this service...',
                        linkLabel: 'Read More →',
                        linkHref: '#apply',
                      },
                    ])
                  }
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-1.5 text-xs font-medium',
                    isDark
                      ? 'border-white/30 text-white/85 hover:bg-white/10'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]',
                  )}
                >
                  <Plus className="size-3.5" /> Add Service Card
                </button>
              ) : null}
              {ctaLabel || !disabled ? (
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 shadow-sm"
                  style={{ backgroundColor: primary }}
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaLabel', e.target.value, true)}
                    placeholder="Optional bottom CTA"
                    className="min-w-[140px] bg-transparent text-center text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                  />
                  {ctaLabel ? (
                    <input
                      type="text"
                      disabled={disabled}
                      value={ctaHref}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => setProp('ctaHref', e.target.value, true)}
                      placeholder="#apply"
                      className="w-20 border-l border-white/30 bg-transparent pl-2 text-[10px] text-white/90 focus:outline-none"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      );
    }

    case 'contact_split': {
      const anchorId = str(props.anchorId, 'contact');
      const bgImg = str(props.backgroundImageUrl);
      const overlayColor = str(props.overlayColor, secondary);
      const overlayOpacity = num(props.overlayOpacity, 0.5);
      const leftEyebrow = str(props.leftEyebrow);
      const leftHeading = str(props.leftHeading);
      const leftBody = str(props.leftBody);
      const leftContactItems = arr<string>(props.leftContactItems);
      const rightHeading = str(props.rightHeading);
      const rightBody = str(props.rightBody);
      const ctaLabel = str(props.ctaLabel);
      const ctaHref = str(props.ctaHref, '#apply');

      return (
        <div
          className="relative overflow-visible rounded-xl px-6 py-12"
          style={{ backgroundColor: overlayColor }}
        >
          {bgImg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bgImg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full rounded-xl object-cover"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0 rounded-xl"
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
            dark
            onChangeUrl={(url) => setProp('backgroundImageUrl', url)}
          />
          {!disabled ? (
            <div className="relative z-10 mb-4 flex justify-start">
              <label className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-slate-700 shadow-sm">
                <span>Jump ID: #</span>
                <input
                  type="text"
                  value={anchorId}
                  onPointerDown={(e) => e.stopPropagation()}
                  onChange={(e) =>
                    setProp(
                      'anchorId',
                      e.target.value.trim().replace(/^#/, ''),
                      true,
                    )
                  }
                  className="w-20 bg-transparent font-mono text-slate-900 focus:outline-none"
                />
              </label>
            </div>
          ) : null}
          <div
            className={cn(
              'relative z-10 mx-auto grid max-w-6xl items-stretch gap-6',
              isMobile ? 'grid-cols-1' : 'md:grid-cols-2',
            )}
          >
            <div
              className="flex flex-col justify-center space-y-3 rounded-2xl p-7 text-white shadow-xl"
              style={{ backgroundColor: secondary }}
            >
              <input
                type="text"
                disabled={disabled}
                value={leftEyebrow}
                placeholder="EYEBROW"
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => setProp('leftEyebrow', e.target.value, true)}
                style={{ color: accent }}
                className="w-full bg-transparent text-xs font-bold tracking-widest uppercase focus:outline-none"
              />
              <WordRichTextEditor
                value={leftHeading || '<h3>Your Solution Starts Here</h3>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('leftHeading', v, true)}
                editorClassName="prose-invert text-2xl font-bold text-white"
              />
              <WordRichTextEditor
                value={leftBody}
                disabled={disabled}
                compact
                placeholder="Support intro copy..."
                onChange={(v) => setProp('leftBody', v, true)}
                editorClassName="prose-invert text-sm text-white/85"
              />
              <div className="space-y-1.5 border-t border-white/15 pt-3">
                {leftContactItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      disabled={disabled}
                      value={item}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        const next = [...leftContactItems];
                        next[idx] = e.target.value;
                        setProp('leftContactItems', next, true);
                      }}
                      className="flex-1 bg-transparent text-sm text-white/90 focus:outline-none"
                    />
                    {!disabled ? (
                      <button
                        type="button"
                        onClick={() =>
                          setProp(
                            'leftContactItems',
                            leftContactItems.filter((_, i) => i !== idx),
                          )
                        }
                        className="text-white/50 hover:text-red-300"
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
                      setProp('leftContactItems', [
                        ...leftContactItems,
                        'New contact line',
                      ])
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-white/75 hover:text-white"
                  >
                    <Plus className="size-3" /> Add Contact Line
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-3 rounded-2xl border border-white/40 bg-white/90 p-7 text-slate-900 shadow-xl backdrop-blur-md">
              <WordRichTextEditor
                value={rightHeading || '<h3>Get a Free Consultation</h3>'}
                disabled={disabled}
                compact
                onChange={(v) => setProp('rightHeading', v, true)}
                editorClassName="text-2xl font-bold text-slate-900"
              />
              <WordRichTextEditor
                value={rightBody}
                disabled={disabled}
                compact
                placeholder="Call-to-action details..."
                onChange={(v) => setProp('rightBody', v, true)}
                editorClassName="text-sm text-slate-700"
              />
              <div className="pt-2">
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 shadow-sm"
                  style={{ backgroundColor: accent }}
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaLabel}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaLabel', e.target.value, true)}
                    placeholder="CTA BUTTON"
                    className="min-w-[140px] bg-transparent text-center text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={ctaHref}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) => setProp('ctaHref', e.target.value, true)}
                    placeholder="#apply"
                    className="w-20 border-l border-white/30 bg-transparent pl-2 text-[10px] text-white/90 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    case 'divider':
      return <hr className="border-slate-200" />;

    case 'logo': {
      return (
        <InlineImageUpload
          src={str(props.src)}
          alt={str(props.alt, 'Logo')}
          placeholder="Upload logo"
          disabled={disabled}
          className="h-16 w-40"
          onChangeUrl={(url) => setProp('src', url)}
        />
      );
    }

    default:
      return undefined;
  }
}
